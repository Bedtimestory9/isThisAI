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

	// serve random files
	http.HandleFunc("/sample.xliff", func(w http.ResponseWriter, h *http.Request) {
		http.ServeFile(w, h, "./filesToServe/vendor-review_lilt_aem_xlf_en-US_zh-CN_Tran_safety-certification.xlf.zhCN.xliff")
	})

	sm := session.InitSessManager()

	http.Handle("/", sm.CookieMiddleware(sm.ImageHandler()))
	// INFO: For now the only way to hide the answer is to hide this endpoint
	http.Handle("/answer", sm.CookieMiddleware(sm.AnswerMiddleware(sm.AfterAnswerHandler())))

	log.Fatal(http.ListenAndServe(":4321", nil))
}
