package routes

import (
	"net/http"

	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/welcome"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", welcome.Show)
	route.Get("/nova-senha/{token}", welcome.Show).Name("password.reset")
	route.Post("/conta", welcome.Account)
	route.Post("/salvar", welcome.Save)
	route.Post("/claude", welcome.Explain)

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
