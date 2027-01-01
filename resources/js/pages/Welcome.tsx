import { Zete } from '../Zete';
import { setSound, useSound } from '../sound';
import { useEffect, useState } from 'react';
import { session, post, questions, day, type Entry, type Store, type Q } from '../study';
import Landing from '../Landing';
import Question from '../Question';
import Lesson from '../Lesson';
import {
    House,
    BookOpen,
    NotebookPen,
    ClipboardList,
    ChartNoAxesColumn,
    CalendarDays,
    Settings2,
    LogOut,
} from 'lucide-react';
import Home, { Art } from '../Home';
import Planner from '../Plan';
import Dashboard from '../Dashboard';
import Exams from '../Exams';
import Essay from '../Essay';
import { ThemeIcon, notebooks, Wordmark } from '../Brand';
const icons = [House, BookOpen, ClipboardList, NotebookPen, ChartNoAxesColumn, CalendarDays];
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
            <Zete mood={mode === 'forgot' ? 'curious' : 'focus'} />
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
    const sound = useSound();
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
        void sync();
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

    useEffect(() => {
        const retry = setInterval(sync, 9000);
        window.addEventListener('online', sync);
        void sync();
        if (user) {
            if (sessionStorage.targetCourse) {
                if (data.course == null) save('course', Number(sessionStorage.targetCourse));
                sessionStorage.removeItem('targetCourse');
            }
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
    function guided(item: Q) {
        filter([
            item.subject,
            data.plan?.topic === item.name ? item.name : '',
            data.plan?.level && item.level === data.plan.level ? item.level : '',
            '',
            '',
        ]);
        start(item);
    }
    const values = (i: Q) => [i.subject, i.name, i.level, String(i.year)];
    const available = questions.filter((i) =>
        filters.every(
            (v, j) => !v || (j === 4 ? (v === 'Ainda não fiz' ? !data[i.id] : data[i.id]?.wrong) : values(i)[j] === v),
        ),
    );
    const due = questions.filter(
        (i) =>
            data[i.id] &&
            data[i.id].choice !== i.answer &&
            Date.now() - data[i.id].at >= (data.plan?.review || 3) * day,
    );
    const next = available.find((i) => !data[i.id]) || available[(available.indexOf(q!) + 1) % available.length];

    return (
        <div
            className={
                'shell ' + (user ? 'workspace ' : !mode ? 'showLanding ' : '') + color + (dark ? ' darkmode' : '')
            }
        >
            <svg width="0" height="0" className="absolute" aria-hidden="true">
                <defs>
                    <filter id="zete-night" colorInterpolationFilters="sRGB">
                        <feColorMatrix values="1.7 -1.6 1 0 0  .76 -.75 1.12 0 0  0 0 1.7 0 0  0 0 0 1 0" />
                    </filter>
                </defs>
            </svg>
            <header>
                <div className="wrap row">
                    <button className="brand" onClick={() => navigate('Hoje')}>
                        <Wordmark />
                    </button>
                    {!user && !mode && (
                        <nav className="publicLinks" aria-label="Conheça o zete">
                            <a href="#assuntos">Assuntos</a>
                            <a href="#provas">Provas</a>
                            <a href="#plano">Plano de estudos</a>
                        </nav>
                    )}
                    {user && (
                        <nav className="appNav" aria-label="Principal">
                            {menu.map((v, i) => {
                                const Icon = icons[i];
                                return (
                                    <button
                                        key={v}
                                        aria-current={v === page ? 'page' : undefined}
                                        onClick={() => navigate(v)}
                                    >
                                        <Icon size={21} strokeWidth={2} aria-hidden />
                                        {v}
                                    </button>
                                );
                            })}
                        </nav>
                    )}
                    <div className="row tools">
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
                            <details
                                className="preferences"
                                onKeyDown={(e) => {
                                    if (e.key === 'Escape') {
                                        e.currentTarget.open = false;
                                        e.currentTarget.querySelector('summary')?.focus();
                                    }
                                }}
                                onBlur={(e) => {
                                    if (!e.currentTarget.contains(e.relatedTarget as Node))
                                        e.currentTarget.open = false;
                                }}
                            >
                                <summary aria-label="Preferências da conta">
                                    <Settings2 size={21} />
                                </summary>
                                <div className="accountMenu">
                                    <strong>{user.email}</strong>
                                    <label className="soundSetting">
                                        Efeitos sonoros
                                        <input
                                            type="checkbox"
                                            checked={sound}
                                            onChange={(event) => setSound(event.currentTarget.checked)}
                                        />
                                    </label>
                                    <small>Cor do caderno</small>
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
                                        <LogOut size={17} /> Sair
                                    </button>
                                </div>
                            </details>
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
            </header>
            {status && <div role="status">{status}</div>}
            <main className="wrap">
                {!user ? (
                    mode ? (
                        <Access key={mode} mode={mode} set={set} />
                    ) : (
                        <Landing
                            color={color}
                            choose={(c) => {
                                localStorage.color = c;
                                paint(c);
                            }}
                            join={() => {
                                set('signup');
                                scrollTo(0, 0);
                            }}
                        />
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
                                review={data.plan?.review || 3}
                                memoText={data['note' + q.id]}
                                initial={initial}
                                submit={(a) => answer(q, a)}
                                note={(s) => save('note' + q.id, s)}
                                next={() => {
                                    const upcoming = available.find((i) => !data[i.id] && i.area === q.area) || next;
                                    if (upcoming) start(upcoming);
                                    else open(undefined);
                                }}
                            />
                        </>
                    ) : (
                        <section className="training">
                            <div className="pageTitle">
                                <h1>Treino</h1>
                                <span>
                                    {available.length} {available.length === 1 ? 'questão' : 'questões'}
                                </span>
                            </div>
                            <div className="deskGrid practiceGrid">
                                <div className="flow practiceTop">
                                    <div className="subjectStrip">
                                        {notebooks.map((b) => (
                                            <button
                                                key={b.id}
                                                className={b.color}
                                                aria-pressed={filters[0] === b.subject}
                                                onClick={() =>
                                                    filter([
                                                        filters[0] === b.subject ? '' : b.subject,
                                                        '',
                                                        ...filters.slice(2),
                                                    ])
                                                }
                                            >
                                                <svg
                                                    viewBox="0 0 24 24"
                                                    width="21"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    aria-hidden
                                                >
                                                    {b.icon}
                                                </svg>
                                                {b.subject}
                                            </button>
                                        ))}
                                    </div>
                                    {next ? (
                                        <section
                                            className={
                                                'feature ' + notebooks.find((b) => b.subject === next.subject)?.color
                                            }
                                        >
                                            <div className="featureText">
                                                <b>{next.subject}</b>
                                                <h2>{next.name}</h2>
                                                <p>
                                                    Enem {next.year} · Questão {next.n} · {next.level}
                                                </p>
                                                <button className="primary" onClick={() => start(next)}>
                                                    {data[next.id] ? 'Refazer questão' : 'Resolver questão'}
                                                </button>
                                            </div>
                                            <Art subject={next.subject} />
                                        </section>
                                    ) : (
                                        <div className="module">
                                            <h2>Nenhuma questão encontrada</h2>
                                            <button className="secondary" onClick={() => filter([])}>
                                                Limpar filtros
                                            </button>
                                        </div>
                                    )}
                                    {filters[1] && available[0] && (
                                        <Lesson
                                            key={filters[1]}
                                            id={available[0].topic}
                                            kind="topic"
                                            enabled={enabled}
                                        />
                                    )}
                                </div>
                                <aside className="module filterBox">
                                    <div className="split">
                                        <h2>Filtros</h2>
                                        <button onClick={() => filter([])}>Limpar</button>
                                    </div>
                                    {data.plan && (
                                        <button
                                            className="secondary"
                                            onClick={() => {
                                                const p = data.plan;
                                                const subject =
                                                    questions.find(
                                                        (q) => q.name === p.topic && p.focus.includes(q.subject),
                                                    )?.subject || p.focus[0];
                                                filter([subject, p.topic, p.level === 'Mista' ? '' : p.level, '', '']);
                                            }}
                                        >
                                            Usar foco do plano
                                        </button>
                                    )}
                                    <div className="filterFields">
                                        {['Matéria', 'Assunto', 'Dificuldade', 'Ano', 'Situação'].map((name, j) => (
                                            <label hidden={j === 0} key={name}>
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
                                </aside>
                                {available.length > 0 && (
                                    <div className="dotMap">
                                        <div className="split">
                                            <h2>Mapa de questões</h2>
                                            <small>
                                                {available.filter((q) => data[q.id]).length} de {available.length}{' '}
                                                feitas
                                            </small>
                                        </div>
                                        {[...new Set(available.map((q) => q.year))]
                                            .sort((a, b) => b - a)
                                            .map((year) => (
                                                <div key={year} className="mapYear">
                                                    <strong>Enem {year}</strong>
                                                    <div className="gridDots">
                                                        {available
                                                            .filter((i) => i.year === year)
                                                            .map((i) => (
                                                                <button
                                                                    key={i.id}
                                                                    className={data[i.id] ? 'ink' : ''}
                                                                    title={i.id + ' · ' + i.name}
                                                                    aria-label={
                                                                        i.id +
                                                                        ' ' +
                                                                        i.name +
                                                                        (data[i.id] ? ' · Respondida' : '')
                                                                    }
                                                                    onClick={() => start(i)}
                                                                />
                                                            ))}
                                                    </div>
                                                </div>
                                            ))}
                                    </div>
                                )}
                            </div>
                        </section>
                    )
                ) : page === 'Provas' ? (
                    <Exams {...{ data, save }} />
                ) : page === 'Redação' ? (
                    <Essay {...{ data, save, enabled }} />
                ) : page === 'Progresso' ? (
                    <Dashboard data={data} navigate={navigate} start={guided} />
                ) : page === 'Plano' ? (
                    <Planner {...{ data, save, enabled, navigate }} start={guided} />
                ) : (
                    <Home {...{ data, due, navigate }} start={guided} />
                )}
            </main>
        </div>
    );
}
