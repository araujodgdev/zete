package migrations

import (
	"context"
	"go.laravel.com/db"
)

func study(ctx context.Context) error {
	for _, sql := range []string{
		"create table entries (owner bigint references users on delete cascade, name text, content text not null, revision bigint not null,primary key(owner,name))",
		"create table responses (owner bigint references users on delete cascade, fingerprint text, content text not null, primary key(owner,fingerprint))",
		"create table usage_daily (owner bigint references users on delete cascade, day date, amount integer, primary key(owner,day))",
	} {
		if _, err := db.Exec(ctx, sql); err != nil {
			return err
		}
	}
	return nil
}
