package welcome

import (
	"app/models"
	"context"
	"encoding/json"
	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	mailer "go.laravel.com/mail"
	"go.laravel.com/model"
	"go.laravel.com/web"
	"net/mail"
	"os"
	"strings"
)

type Entry struct {
	Name     string `json:"name"`
	Content  string `json:"content"`
	Revision int64  `json:"revision"`
}

func Show(r *web.Request) *web.Response {
	u := models.CurrentUser(r)
	var entries []Entry
	if u != nil {
		var err error
		entries, err = db.Select[Entry](r, "select name,content,revision from entries where owner=?", u.ID)
		if err != nil {
			return web.Fail(err)
		}
	}
	return inertia.Render("Welcome", inertia.Props{"user": u, "entries": entries, "enabled": os.Getenv("ANTHROPIC_API_KEY") != ""}).WithHeader("Cache-Control", "private, no-store")
}
func problem(s string) *web.Response { return web.JSON(s).WithStatus(422) }

type credentials struct {
	Action   string `json:"action"`
	Email    string `json:"email"`
	Password string `json:"password"`
	Token    string `json:"token"`
}

func Account(r *web.Request) *web.Response {
	f, err := r.Bind[credentials]()
	if err != nil {
		return problem("Confira os campos.")
	}
	if f.Action == "logout" {
		if auth.Logout(r) != nil {
			return problem("Atualize e tente sair de novo.")
		}
		return web.JSON(true)
	}
	f.Email = strings.ToLower(strings.TrimSpace(f.Email))
	if a, e := mail.ParseAddress(f.Email); e != nil || a.Address != f.Email || len(f.Email) > 254 {
		return problem("Digite um e-mail válido.")
	}
	if f.Action == "forgot" {
		if auth.SendResetLinkWith(r, f.Email, func(ctx context.Context, user *models.User, link string) error {
			return mailer.To(user).Queue(ctx, mailer.Message{Subject: "Gabarita · Redefinir senha", Text: "Abra o link para escolher uma nova senha. Se você não pediu a troca, ignore este e-mail.\n" + link})
		}) != nil {
			return problem("Aguarde um minuto e tente novamente.")
		}
		return web.JSON(true)
	}
	if len(f.Password) < 8 || len(f.Password) > 72 {
		return problem("Use de 8 a 72 bytes na senha.")
	}
	switch f.Action {
	case "signup":
		p, e := hash.Make(r, f.Password)
		if e != nil {
			return problem("Escolha outra senha.")
		}
		u := models.User{Name: strings.Split(f.Email, "@")[0], Email: f.Email, Password: p}
		if model.Create(r, &u) != nil {
			return problem("Não foi possível cadastrar. Tente entrar ou recuperar a senha.")
		}
		err = auth.Login(r, &u, false)
	case "login":
		err = auth.Attempt(r, f.Email, f.Password, false)
	case "reset":
		_, err = auth.ResetPassword[models.User](r, f.Email, f.Token, f.Password)
		if err != nil {
			return problem("Link inválido ou vencido. Peça outro e-mail.")
		}
	default:
		return web.Abort(400)
	}
	if err != nil {
		return problem("Confira e-mail e senha. Após cinco tentativas, aguarde um minuto.")
	}
	return web.JSON(true)
}
func Save(r *web.Request) *web.Response {
	u := models.CurrentUser(r)
	if u == nil || r.Header.Get("X-Study-Account") != u.AuthIdentifier() {
		return web.Abort(401)
	}
	f, e := r.Bind[Entry]()
	if e != nil || len(f.Name) > 100 || len(f.Content) > 150000 || !json.Valid([]byte(f.Content)) {
		return problem("Revise os dados antes de salvar.")
	}
	_, e = db.Exec(r, "insert into entries(owner,name,content,revision) values(?,?,?,?) on conflict(owner,name) do update set content=excluded.content,revision=excluded.revision where entries.revision<excluded.revision", u.ID, f.Name, f.Content, f.Revision)
	if e != nil {
		return web.Fail(e)
	}
	return web.JSON(true)
}
