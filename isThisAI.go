package main

import (
	"example/user/isThisAI/server/session"
	"log"
	"net/http"
)

func main() {
	// init static files
	staticFS := http.FileServer(http.Dir("./static"))
	http.Handle("/static/", http.StripPrefix("/static/", staticFS))
	assetFS := http.FileServer(http.Dir("./asset"))
	http.Handle("/asset/", http.StripPrefix("/asset/", assetFS))

	sm := session.InitSessManager()

	http.Handle("/", sm.CookieMiddleware(sm.PageHandler()))
	// INFO: For now the only way to hide the answer is to hide this endpoint
	http.Handle("/answer", sm.CookieMiddleware(sm.AnswerMiddleware(sm.AfterAnswerHandler())))

	log.Fatal(http.ListenAndServe(":4321", nil))
}
