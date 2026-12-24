// Package session is about session
package session

import (
	"context"
	"encoding/json"
	"fmt"
	"html/template"
	"io"
	"log"
	"net/http"
	"sync"

	"github.com/google/uuid"
)

type SessionManager struct {
	l        sync.Mutex
	sessions map[string]*Session
}

type Session struct {
	SessID      string
	TotalImages int
	Data        *ImageToGuess
}

type sessIDKey struct{}

func InitSessManager() *SessionManager {
	return &SessionManager{
		sessions: make(map[string]*Session),
	}
}

func (s *SessionManager) GetSess(sessid string) (*Session, bool) {
	s.l.Lock()
	defer s.l.Unlock()

	sess, ok := s.sessions[sessid]
	return sess, ok
}

func (s *SessionManager) CreateSess(w http.ResponseWriter, r *http.Request) *Session {
	s.l.Lock()
	defer s.l.Unlock()

	initSess := InitSess(15)
	s.sessions[initSess.SessID] = initSess

	s.WriteCookie(w, r, initSess.SessID)
	return initSess
}

func (s *SessionManager) WriteCookie(w http.ResponseWriter, r *http.Request, sessid string) {
	cookie := &http.Cookie{
		Name:     "sess-cookie",
		Value:    sessid,
		MaxAge:   172_800,
		Path:     "/",
		SameSite: http.SameSiteNoneMode,
		Secure:   true,
	}

	http.SetCookie(w, cookie)
}

func (s *SessionManager) FillinEmptySess(w http.ResponseWriter, r *http.Request, existedSessid string) {
	s.l.Lock()
	defer s.l.Unlock()

	s.sessions[existedSessid] = &Session{
		TotalImages: InitSess(15).TotalImages,
		SessID:      existedSessid,
		Data:        initImage(),
	}
}

func InitSess(imageNum int) *Session {
	uuid := uuid.NewString()

	return &Session{
		SessID:      uuid,
		TotalImages: imageNum,
		Data:        initImage(),
	}
}

func ContextWithSessID(ctx context.Context, sessid string) context.Context {
	return context.WithValue(ctx, sessIDKey{}, sessid)
}

func SessIDFromContext(ctx context.Context) (string, bool) {
	sessid, ok := ctx.Value(sessIDKey{}).(string)
	return sessid, ok
}

func (s *SessionManager) CookieMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// INFO: For in memory data structure monitor only
		fmt.Println("sessions map size: ", len(s.sessions))

		cookie, err := r.Cookie("sess-cookie")
		if err != nil {
			session := s.CreateSess(w, r)

			ctx := r.Context()
			ctx = ContextWithSessID(ctx, session.SessID)
			r = r.WithContext(ctx)
		} else {
			cookieAsID := cookie.Value

			ctx := r.Context()
			ctx = ContextWithSessID(ctx, cookieAsID)
			r = r.WithContext(ctx)
		}

		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:4321")
		// w.Header().Set("Access-Control-Allow-Credentials", "true")

		next.ServeHTTP(w, r)
	})
}

func (s *SessionManager) ImageHandler() http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ctx := r.Context()

		sessid, ok := SessIDFromContext(ctx)
		if !ok {
			w.WriteHeader(http.StatusInternalServerError)
			return
		}

		var session *Session
		session, ok = s.GetSess(sessid)
		if !ok {
			// TODO:
			// This is a temporary fix for in memory data structure
			// it should probably be removed in favor of database
			s.FillinEmptySess(w, r, sessid)
			session, ok = s.GetSess(sessid)
			if !ok {
				w.WriteHeader(http.StatusInternalServerError)
				return
			}
		}

		t, err := template.ParseFiles("./page/index.html")
		if err != nil {
			log.Fatal(err)
		}

		// Wrap session in byte
		// b, err := json.Marshal(session)
		// if err != nil {
		// 	log.Fatal("marshalling session in image handler failed!")
		// }
		// // Using an interface{} type to pass this session as JSON value
		// m := map[string]any{}
		// err = json.Unmarshal(b, &m)
		// if err != nil {
		// 	log.Fatal("unmarshalling map in image handler failed!")
		// }
		// fmt.Println("m value:", m)
		//
		// t.Execute(w, m)

		t.Execute(w, session)

	})
}

// Session Image Functions

// GetSessImageTotalAndID only get totalImage & id for use in "/" endpoint
func (s *Session) GetSessImageTotalAndID() *Session {
	return &Session{
		TotalImages: InitSess(15).TotalImages,
		Data: &ImageToGuess{
			ID: s.Data.ID,
		},
	}
}

// SessGetImage get all of the data of image
func (s *Session) SessGetImage() *ImageToGuess {
	return &ImageToGuess{
		ID:       s.Data.ID,
		IsThisAI: s.Data.getAnswerFromJSON().IsThisAI,
	}
}

func (s *Session) SessNextImage() *Session {
	s.Data.ID++
	s.Data.IsThisAI = s.Data.getAnswerFromJSON().IsThisAI

	return s
}

func (s *Session) SessResetImage() *Session {
	s.Data.ID = initImage().ID
	return s
}

func (s *Session) SessGetImageAnswer() bool {
	imageData := lookUpAnswerFromFile()
	s.Data.IsThisAI = imageData[s.Data.ID-1].IsThisAI // using traditional index meaning it will start with 0

	return s.Data.IsThisAI
}

func (s *SessionManager) AnswerMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ctx := r.Context()
		sessid, ok := SessIDFromContext(ctx)
		if !ok {
			w.WriteHeader(http.StatusInternalServerError)
			return
		}

		session, ok := s.GetSess(sessid)
		if !ok {
			w.WriteHeader(http.StatusInternalServerError)
			return
		}

		i := session.SessGetImage()

		imageJSON, err := json.Marshal(i)
		if err != nil {
			log.Fatal("Marshalling image failed!", err)
		}
		w.Write(imageJSON)

		ctx = ContextWithSessID(ctx, sessid)
		r = r.WithContext(ctx)
		next.ServeHTTP(w, r)
	})
}

func (s *SessionManager) AfterAnswerHandler() http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		answerReq, err := io.ReadAll(r.Body)
		if err != nil {
			log.Fatal("Reading answer response failed!", err)
		}
		reqObj := &ImageToGuess{}
		err = json.Unmarshal(answerReq, reqObj)
		if err != nil {
			log.Fatal("Unmarshalling answer response to image object failed!", err)
		}

		ctx := r.Context()
		sessid, ok := SessIDFromContext(ctx)
		if !ok {
			w.WriteHeader(http.StatusInternalServerError)
			return
		}

		session, ok := s.GetSess(sessid)
		if !ok {
			w.WriteHeader(http.StatusInternalServerError)
			return
		}

		actualAnswer := session.SessGetImageAnswer()

		if reqObj.IsThisAI == actualAnswer {
			if session.Data.ID <= session.TotalImages {
				session.SessNextImage()
			} else {
				session.SessResetImage()
			}
		} else {
			session.SessResetImage()
		}
	})
}
