package feature_test

import (
	"app/database/factories"
	"app/tests"
	"crypto/rand"
	"encoding/json"
	"fmt"
	"go.laravel.com/mail"
	"go.laravel.com/mailtest"
	"io"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"
)

func TestAccountBoundary(t *testing.T) {
	client := tests.New(t)
	a, b := client.Create(factories.User), client.Create(factories.User)
	row := map[string]any{"name": "note2025-92", "content": "\"private-note\"", "revision": 123}
	client.ActingAs(&a).WithHeader("X-Study-Account", a.AuthIdentifier()).PostJSON("/salvar", row).AssertOK()
	client.ActingAs(&a).Get("/").AssertSee("private-note")
	client.ActingAs(&b).WithHeader("X-Study-Account", a.AuthIdentifier()).PostJSON("/salvar", row).AssertStatus(401)
	client.ActingAs(&b).Get("/").AssertDontSee("private-note")
}

type localTransport struct {
	target *url.URL
	base   http.RoundTripper
}

func (l localTransport) RoundTrip(r *http.Request) (*http.Response, error) {
	if r.URL.Host != "api.anthropic.com" {
		return nil, fmt.Errorf("unexpected host")
	}
	r.URL.Scheme = l.target.Scheme
	r.URL.Host = l.target.Host
	return l.base.RoundTrip(r)
}
func TestConsultations(t *testing.T) {
	t.Chdir("../..")
	client := tests.New(t)
	user := client.Create(factories.User)
	t.Setenv("ANTHROPIC_API_KEY", rand.Text())
	calls := 0
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls++
		raw, _ := io.ReadAll(r.Body)
		var payload struct {
			Messages []struct{ Content []struct{ Text, Type string } }
		}
		if json.Unmarshal(raw, &payload) != nil || len(payload.Messages) == 0 {
			t.Error("missing messages")
			return
		}
		blocks := payload.Messages[0].Content
		prompt := blocks[len(blocks)-1].Text
		if r.URL.Path != "/v1/messages" || !strings.Contains(string(raw), "\"stream\":true") || strings.Contains(string(raw), "temperature") {
			t.Error("bad request")
		}
		if calls == 1 && (len(blocks) != 7 || !strings.Contains(prompt, "marcada B") || !strings.Contains(prompt, "\"answer\"") || !strings.Contains(prompt, "2022-103")) {
			t.Error("incomplete question")
		}
		if calls == 2 && !strings.Contains(prompt, "Operações") {
			t.Error("missing topic")
		}
		if calls == 3 && !strings.Contains(prompt, "intervenção") {
			t.Error("missing rubric")
		}
		fmt.Fprint(w, "data: {\"type\":\"content_block_delta\",\"delta\":{\"text\":\"Explicação\"}}\n\n")
		w.(http.Flusher).Flush()
		fmt.Fprint(w, "data: {\"type\":\"message_stop\"}\n\n")
	}))
	defer server.Close()
	target, _ := url.Parse(server.URL)
	base := http.DefaultTransport
	http.DefaultTransport = localTransport{target, base}
	defer func() { http.DefaultTransport = base }()
	for _, input := range []map[string]string{{"kind": "question", "id": "2022-103", "choice": "B"}, {"kind": "topic", "id": "ops"}, {"kind": "essay", "id": "Tema e texto"}, {"kind": "topic", "id": "ops"}} {
		client.ActingAs(&user).WithHeader("X-Study-Account", user.AuthIdentifier()).PostJSON("/claude", input).AssertOK().AssertSee("Explicação")
	}
	if calls != 3 {
		t.Fatalf("expected cached reply, got %d requests", calls)
	}
}
func TestRecoveryAndThrottle(t *testing.T) {
	client := tests.New(t)
	emails := mailtest.New(client)
	user := client.Create(factories.User)
	client.PostJSON("/conta", map[string]string{"action": "forgot", "email": user.Email}).AssertOK()
	queued := emails.Queued[mail.Message]()
	if len(queued) != 1 {
		t.Fatal("missing reset email")
	}
	_, link, _ := strings.Cut(queued[0].Mailable.Text, "\n")
	u, err := url.Parse(link)
	if err != nil {
		t.Fatal(err)
	}
	input := map[string]string{"action": "reset", "email": user.Email, "token": strings.TrimPrefix(u.Path, "/nova-senha/"), "password": rand.Text()}
	client.PostJSON("/conta", input).AssertOK()
	client.PostJSON("/conta", input).AssertStatus(422)
	input["action"] = "login"
	client.PostJSON("/conta", input).AssertOK().AssertAuthenticated()
	client.PostJSON("/conta", map[string]string{"action": "logout"}).AssertOK()
	for range 5 {
		client.PostJSON("/conta", map[string]string{"action": "login", "email": user.Email, "password": rand.Text()}).AssertStatus(422)
	}
	client.PostJSON("/conta", input).AssertStatus(422)
}
