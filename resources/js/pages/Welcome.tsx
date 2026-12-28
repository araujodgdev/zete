import { useEffect, useState } from 'react';
import { session, post, questions, day, type Entry, type Store, type Q } from '../study';
import Question from '../Question';
import Lesson from '../Lesson';
import Dashboard from '../Dashboard';
import Exams from '../Exams';
import Essay from '../Essay';
import { ThemeIcon, notebooks, Wordmark, SubjectPicker } from '../Brand';
const menu = ['Hoje', 'Treino', 'Provas', 'Redação', 'Progresso', 'Plano'];
function Access({ mode, set }: { mode: string; set: (v: string) => void }) {
    const [error, fail] = useState(''),
        [busy, wait] = useState(false);
    const titles: Record<string, string> = {
        signup: 'Criar conta',
        login: 'Entrar',
        forgot: 'Enviar link',
        reset: 'Salvar senha',
    };
    return (
        <form
            className="paper access"
            onSubmit={async (e) => {
                e.preventDefault();
                wait(true);
                fail('');
                try {
                    await post('conta', {
                        ...Object.fromEntries(new FormData(e.currentTarget)),
                        action: mode,
                        token: location.pathname.split('/').pop(),
                    });
                    if (mode === 'forgot')
                        fail('Se o e-mail estiver cadastrado, você receberá um link. Confira o spam.');
                    else location.replace(mode === 'reset' ? '/?entrar' : '/');
                } catch (err) {
                    fail((err as Error).message);
                } finally {
                    wait(false);
                }
            }}
        >
            <h2>{mode === 'forgot' ? 'Recuperar senha' : mode === 'reset' ? 'Nova senha' : titles[mode]}</h2>
            <label>
                E-mail
                <input
                    autoFocus
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    defaultValue={new URLSearchParams(location.search).get('email') || ''}
                />
            </label>
            {mode !== 'forgot' && (
                <label>
                    Senha
                    <input
                        required
                        name="password"
                        minLength={8}
                        placeholder="Pelo menos 8 caracteres"
                        type="password"
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    />
                </label>
            )}
            {error && <p role="alert">{error}</p>}
            <button disabled={busy} className="primary">
                {busy ? 'Aguarde…' : titles[mode]}
            </button>
            <div className="row">
                {['login', 'signup', 'forgot']
                    .filter((v) => v !== mode)
                    .map((v) => (
                        <button type="button" key={v} onClick={() => set(v)}>
                            {v === 'forgot' ? 'Esqueci a senha' : titles[v]}
                        </button>
                    ))}
            </div>
        </form>
    );
}
export default function Welcome({
    user,
    entries,
    enabled,
}: {
    user?: { id: number; email: string };
    entries: Entry[];
    enabled: boolean;
}) {
    session.account = String(user?.id || '');
    const active = 'activeExam:' + session.account;
    const [mode, set] = useState(
            location.pathname.startsWith('/nova-senha/') ? 'reset' : location.search === '?entrar' ? 'login' : '',
        ),
        [page, go] = useState(sessionStorage[active] ? 'Provas' : 'Hoje'),
        [q, open] = useState<Q>(),
        [initial, init] = useState(''),
        [round, bump] = useState(0);
    const [color, paint] = useState(localStorage.color || 'Azul'),
        [dark, toggle] = useState(localStorage.dark === 'true'),
        [filters, filter] = useState<string[]>([]),
        [status, report] = useState('');
    const prefix = 'study:' + user?.id + ':';
    const [data, update] = useState<Store>(() => {
        const map = new Map((entries || []).map((e) => [e.name, e]));
        for (const key of Object.keys(localStorage).filter((k) => k.startsWith(prefix))) {
            const row = JSON.parse(localStorage[key]);
            if ((map.get(row.name)?.revision || 0) < row.revision) map.set(row.name, row);
        }
        return Object.fromEntries([...map.values()].map((e) => [e.name, JSON.parse(e.content)]));
    });
    async function sync() {
        if (!user) return;
        try {
            for (const k of Object.keys(localStorage).filter((k) => k.startsWith(prefix))) {
                const v = localStorage[k];
                if (!v) continue;
                await post('salvar', JSON.parse(v));
                if (localStorage[k] === v) localStorage.removeItem(k);
            }
            report('');
        } catch {
            report(
                navigator.onLine
                    ? 'Não foi possível sincronizar. Confira sua conta e recarregue a página.'
                    : 'Sem conexão. Suas alterações estão neste aparelho.',
            );
        }
    }
    function save(name: string, value: any) {
        update((d) => ({ ...d, [name]: value }));
        localStorage[prefix + name] = JSON.stringify({
            name,
            content: JSON.stringify(value),
            revision: Math.floor((performance.timeOrigin + performance.now()) * 1000),
        });
        sync();
    }
    function answer(question: Q, choice: string) {
        const old = data[question.id];
        save(question.id, {
            first: old?.first || choice,
            choice,
            at: Date.now(),
            count: (old?.count || 0) + 1,
            wrong: (old?.wrong || 0) + Number(choice !== question.answer),
        });
    }
    const current = notebooks.find((n) => n.color === color) || notebooks[0];
    const demo = questions.find((item) => item.id === current.id)!;
    useEffect(() => {
        const retry = setInterval(sync, 9000);
        window.addEventListener('online', sync);
        sync();
        if (user) {
            const answered = notebooks
                .map((n) => questions.find((item) => item.id === n.id)!)
                .filter((item) => sessionStorage['demo:' + item.id]);
            const last = answered.find((item) => item.id === sessionStorage.lastDemo) || answered.at(-1);
            if (last) start(last, sessionStorage['demo:' + last.id]);
            for (const item of answered) {
                const value = sessionStorage['demo:' + item.id];
                if (!data[item.id]) answer(item, value);
                sessionStorage.removeItem('demo:' + item.id);
            }
            sessionStorage.removeItem('lastDemo');
        }
        return () => {
            clearInterval(retry);
            window.removeEventListener('online', sync);
        };
    }, []);
    function navigate(p: string) {
        if (p !== 'Provas') sessionStorage.removeItem(active);
        go(p);
        open(undefined);
        set('');
        window.scrollTo(0, 0);
    }
    function start(item: Q, a = '') {
        sessionStorage.removeItem(active);
        go('Treino');
        open(item);
        init(a);
        bump((r) => r + 1);
        window.scrollTo(0, 0);
    }
    const values = (i: Q) => [i.subject, i.name, i.level, String(i.year)];
    const available = questions.filter((i) =>
        filters.every(
            (v, j) => !v || (j === 4 ? (v === 'Ainda não fiz' ? !data[i.id] : data[i.id]?.wrong) : values(i)[j] === v),
        ),
    );
    const due = questions.filter(
        (i) => data[i.id] && data[i.id].choice !== i.answer && Date.now() - data[i.id].at >= 3 * day,
    );
    const next = available.find((i) => !data[i.id]) || available[(available.indexOf(q!) + 1) % available.length];
    const demoAnswer = sessionStorage['demo:' + demo.id] || '';
    return (
        <div className={'shell ' + color + (dark ? ' darkmode' : '')}>
            <header>
                <div className="wrap row">
                    <button className="brand" onClick={() => navigate('Hoje')}>
                        <Wordmark />
                    </button>
                    {!user && !mode && (
                        <SubjectPicker
                            color={color}
                            choose={(c) => {
                                localStorage.color = c;
                                paint(c);
                            }}
                        />
                    )}
                    <div className="row tools">
                        {user && (
                            <div className="row swatches" role="group" aria-label="Cor do caderno">
                                {notebooks.map(({ color: c }) => (
                                    <button
                                        key={c}
                                        title={c}
                                        aria-label={c}
                                        aria-pressed={color === c}
                                        className={c}
                                        onClick={() => {
                                            localStorage.color = c;
                                            paint(c);
                                        }}
                                    />
                                ))}
                            </div>
                        )}
                        <button
                            className="themeToggle"
                            type="button"
                            aria-label={dark ? 'Ativar modo claro' : 'Ativar modo escuro'}
                            title={dark ? 'Ativar modo claro' : 'Ativar modo escuro'}
                            onClick={() => {
                                localStorage.dark = !dark;
                                toggle(!dark);
                            }}
                        >
                            <ThemeIcon dark={dark} />
                        </button>
                        {user ? (
                            <button
                                title={user.email}
                                onClick={async () => {
                                    await sync();
                                    try {
                                        await post('conta', { action: 'logout' });
                                        sessionStorage.removeItem(active);
                                        location.replace('/');
                                    } catch {
                                        report('Conecte-se para sair da conta.');
                                    }
                                }}
                            >
                                Sair
                            </button>
                        ) : (
                            <>
                                <button onClick={() => set('login')}>Entrar</button>
                                <button
                                    className="primary"
                                    onClick={() => {
                                        set('signup');
                                        scrollTo(0, 0);
                                    }}
                                >
                                    Criar conta
                                </button>
                            </>
                        )}
                    </div>
                </div>
                {user && (
                    <nav className="wrap">
                        {menu.map((v) => (
                            <button key={v} aria-current={v === page ? 'page' : undefined} onClick={() => navigate(v)}>
                                {v}
                            </button>
                        ))}
                    </nav>
                )}
            </header>
            {status && <div role="status">{status}</div>}
            <main className="wrap">
                {!user ? (
                    mode ? (
                        <Access key={mode} mode={mode} set={set} />
                    ) : (
                        <div className="landing">
                            <div className="cover">
                                <div className="row justify-between">
                                    <b>Enem 2027</b>
                                    <span>Caderno {color.toLowerCase()}</span>
                                </div>
                                <h1>
                                    <Wordmark />
                                </h1>
                                <div className="dots" aria-hidden>
                                    {Array.from({ length: 180 }, (_, i) => (
                                        <i
                                            key={i}
                                            className={
                                                Math.abs(Math.floor(i / 18) - (8 - Math.abs((i % 18) - 7))) < 1.6 &&
                                                i % 18 > 1 &&
                                                i % 18 < 16
                                                    ? 'ink'
                                                    : ''
                                            }
                                        />
                                    ))}
                                </div>
                                <p>247 questões de treino. 24 cadernos do Inep.</p>
                                <button
                                    className="primary"
                                    onClick={() => {
                                        set('signup');
                                        scrollTo(0, 0);
                                    }}
                                >
                                    Criar conta
                                </button>
                            </div>
                            <Question
                                enabled={false}
                                key={demo.id}
                                q={demo}
                                initial={demoAnswer}
                                submit={(a) => {
                                    sessionStorage['demo:' + demo.id] = a;
                                    sessionStorage.lastDemo = demo.id;
                                }}
                                join={() => {
                                    sessionStorage.lastDemo = demo.id;
                                    set('signup');
                                    scrollTo(0, 0);
                                }}
                            />
                        </div>
                    )
                ) : page === 'Treino' ? (
                    q ? (
                        <>
                            <button onClick={() => open(undefined)}>← Voltar aos filtros</button>
                            <Question
                                key={round}
                                previous={!initial ? data[q.id]?.choice : ''}
                                enabled={enabled}
                                q={q}
                                memoText={data['note' + q.id]}
                                initial={initial}
                                submit={(a) => answer(q, a)}
                                note={(s) => save('note' + q.id, s)}
                                next={() => {
                                    const upcoming = available.find((i) => !data[i.id] && i.area === q.area) || next;
                                    upcoming ? start(upcoming) : open(undefined);
                                }}
                            />
                        </>
                    ) : (
                        <section className="paper">
                            <h1>Treino</h1>
                            <div className="grid gap-5 sm:grid-cols-2">
                                {['Matéria', 'Assunto', 'Dificuldade', 'Ano', 'Situação'].map((name, j) => (
                                    <label key={name}>
                                        {name}
                                        <select
                                            value={filters[j] || ''}
                                            onChange={(e) => {
                                                const f = filters.slice();
                                                f[j] = e.target.value;
                                                if (!j) f[1] = '';
                                                filter(f);
                                            }}
                                        >
                                            <option value="">Sem filtro</option>
                                            {(j === 4
                                                ? ['Ainda não fiz', 'Já errei']
                                                : [
                                                      ...new Set(
                                                          questions
                                                              .filter(
                                                                  (i) =>
                                                                      j !== 1 ||
                                                                      !filters[0] ||
                                                                      i.subject === filters[0],
                                                              )
                                                              .map((i) => values(i)[j]),
                                                      ),
                                                  ]
                                            ).map((v) => (
                                                <option key={v}>{v}</option>
                                            ))}
                                        </select>
                                    </label>
                                ))}
                            </div>
                            <div className="row">
                                <button className="primary" disabled={!next} onClick={() => start(next)}>
                                    Começar · {available.length}
                                </button>
                                <button onClick={() => filter([])}>Limpar filtros</button>
                            </div>
                            {!next && <p>Nenhuma questão. Retire um filtro para continuar.</p>}
                            {filters[1] && available[0] && (
                                <Lesson key={filters[1]} id={available[0].topic} kind="topic" enabled={enabled} />
                            )}
                            <div className="gridDots">
                                {available.map((i) => (
                                    <button
                                        key={i.id}
                                        className={data[i.id] ? 'ink' : ''}
                                        title={i.id + ' · ' + i.name}
                                        aria-label={i.id + ' ' + i.name + (data[i.id] ? ' · Respondida' : '')}
                                        onClick={() => start(i)}
                                    />
                                ))}
                            </div>
                        </section>
                    )
                ) : page === 'Provas' ? (
                    <Exams {...{ data, save }} />
                ) : page === 'Redação' ? (
                    <Essay {...{ data, save, enabled }} />
                ) : (
                    <Dashboard
                        {...{ data, save, due, page, navigate }}
                        start={(item) => {
                            filter(['', '', '', '', '']);
                            start(item);
                        }}
                    />
                )}
            </main>
        </div>
    );
}
