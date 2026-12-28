import { Zete } from './Zete';
import { ArrowRight, Check, ChevronRight, CalendarDays } from 'lucide-react';
import { session, type Store, type Q, questions, day, today } from './study';
import { notebooks } from './Brand';
import { agenda, completion, weekday, weekdays, monday, defaults, type Task } from './planner';
import { Schedule } from './Plan';
import { essays } from './Essay';
import { cards } from './Exams';
export function Art({ subject }: { subject: string }) {
    return (
        <svg className="scienceArt" viewBox="0 0 260 220" aria-hidden="true">
            <g stroke="currentColor" strokeWidth="1" opacity=".16">
                {Array.from({ length: 9 }, (_, i) => (
                    <path key={i} d={'M' + (40 + i * 23) + ' 14v186M24 ' + (19 + i * 23) + 'h212'} />
                ))}
            </g>
            <g stroke="#162033" strokeWidth="3" strokeLinejoin="round">
                {subject === 'Biologia' ? (
                    <g transform="rotate(26 130 110)">
                        {Array.from({ length: 12 }, (_, i) => {
                            const y = 20 + i * 16;
                            const x = 49 * Math.cos(i * 0.48);
                            return (
                                <path
                                    key={i}
                                    d={'M' + (130 - x) + ' ' + y + 'h' + 2 * x}
                                    stroke={i % 2 ? '#162033' : '#138463'}
                                    strokeWidth="8"
                                    strokeLinecap="round"
                                />
                            );
                        })}
                        {[1, -1].map((n) => (
                            <path
                                key={n}
                                d={Array.from(
                                    { length: 111 },
                                    (_, i) =>
                                        (i ? 'L' : 'M') + (130 + n * 49 * Math.cos(i * 0.048)) + ' ' + (20 + i * 1.6),
                                ).join(' ')}
                                stroke={n === 1 ? '#11a572' : '#182c52'}
                                fill="none"
                                strokeWidth="15"
                                strokeLinecap="round"
                            />
                        ))}
                    </g>
                ) : subject === 'Química' ? (
                    <g transform="rotate(12 130 110)">
                        <path d="M108 29h44v60l53 84q8 18-15 18H70q-23 0-15-18l53-84Z" fill="#fff" />
                        <path d="M87 132q25-17 48-2t42 2l28 41q8 18-15 18H70q-23 0-15-18Z" fill="#ff86bb" />
                        <rect x="98" y="24" width="64" height="14" rx="7" fill="#ffe57d" />
                        <circle cx="116" cy="101" r="8" fill="#fff" />
                        <circle cx="148" cy="154" r="11" fill="#fff" />
                        <circle cx="103" cy="163" r="6" fill="#fff" />
                    </g>
                ) : subject === 'Física' ? (
                    <g>
                        <circle cx="130" cy="110" r="27" fill="#ffac24" />
                        {[0, 60, 120].map((angle, i) => (
                            <g key={i} transform={'rotate(' + angle + ' 130 110)'}>
                                <ellipse cx="130" cy="110" rx="102" ry="38" fill="none" />
                                <circle cx="216" cy="90" r="10" fill={['#385af2', '#fff', '#fc785d'][i]} />
                            </g>
                        ))}
                    </g>
                ) : (
                    <>
                        <path d="M54 169h146L127 31Z" fill="#7a97ff" />
                        <path d="M127 31l16 143 72-38Z" fill="#3457ef" />
                        <path d="M127 31l16 143-89-5Z" fill="#a6bcff" />
                        <path d="M41 187Q123 169 200 49" fill="none" strokeDasharray="5 6" />
                        <circle cx="69" cy="70" r="29" fill="#ffcf47" />
                        <path d="M44 65q31 2 37 29" fill="none" />
                        <circle cx="195" cy="56" r="9" fill="#fff" />
                        <circle cx="172" cy="176" r="20" fill="#ff8578" />
                    </>
                )}
            </g>
        </svg>
    );
}
export default function Home({
    data,
    due,
    start,
    navigate,
}: {
    data: Store;
    due: Q[];
    start: (q: Q) => void;
    navigate: (p: string) => void;
}) {
    const p = data.plan;
    const tasks = agenda(p || defaults(data), data);
    const goal = tasks.find((t) => t.done < t.target && t.weekday <= weekday) || tasks.find((t) => t.done < t.target);
    const next = due[0] || goal?.next;
    const stats = completion(tasks);
    const practice = questions.filter((q) => data[q.id]);
    const open = cards(data).find((c) => !c.end);
    const name = next?.subject || goal?.name || 'Resumo';
    const recent = [
        ...practice.map((q) => data[q.id].at),
        ...essays(data).map((e) => e.at),
        ...cards(data).map((c) => c.end || c.start),
    ];
    const done = practice.filter((q) => data[q.id].choice === q.answer);
    function run(t: Task) {
        if (t.next) start(t.next);
        else navigate(t.name);
    }
    return (
        <div className="homeArea">
            <div className="pageTitle">
                <h1>Hoje</h1>
                <span>
                    {new Date(today()).toLocaleDateString('pt-BR', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        timeZone: 'UTC',
                    })}
                </span>
            </div>
            <div className="deskGrid">
                <div className="flow">
                    <section className={'feature ' + (notebooks.find((n) => n.subject === name)?.color || 'Azul')}>
                        <div className="featureText">
                            <b>
                                {due.length ? 'Revisão · ' : ''}
                                {name}
                            </b>
                            <h2>
                                {next?.name ||
                                    (goal
                                        ? name === 'Redação'
                                            ? 'Praticar a escrita'
                                            : 'Simulado do Enem'
                                        : tasks.length
                                          ? 'Semana concluída'
                                          : 'Atualize seu calendário')}
                            </h2>
                            <p>
                                {next
                                    ? 'Enem ' + next.year + ' · Questão ' + next.n + ' · ' + next.level
                                    : goal
                                      ? 'Atividade do plano'
                                      : tasks.length
                                        ? 'Você completou todas as metas.'
                                        : 'Escolha uma nova data de prova.'}
                            </p>
                            <button
                                className="primary"
                                onClick={() =>
                                    next
                                        ? start(next)
                                        : goal
                                          ? run(goal)
                                          : navigate(tasks.length ? 'Progresso' : 'Plano')
                                }
                            >
                                {next
                                    ? due.length
                                        ? 'Revisar questão'
                                        : 'Resolver questão'
                                    : goal
                                      ? 'Começar'
                                      : tasks.length
                                        ? 'Ver progresso'
                                        : 'Ajustar plano'}{' '}
                                <ArrowRight size={19} />
                            </button>
                        </div>
                        <Art subject={name} />
                    </section>
                    {open && (
                        <button
                            className="resume"
                            onClick={() => {
                                sessionStorage['activeExam:' + session.account] = 'exam:' + open.start;
                                navigate('Provas');
                            }}
                        >
                            Continuar Enem {open.year} · {open.day}º dia <ChevronRight />
                        </button>
                    )}
                    <section className="paths">
                        <h2>Treinar por matéria</h2>
                        {notebooks.map((b) => {
                            const pool = questions.filter((q) => q.subject === b.subject),
                                count = pool.filter((q) => data[q.id]).length;
                            const item = pool.find((q) => !data[q.id]) || pool[0];
                            return (
                                <button className={'pathItem ' + b.color} key={b.id} onClick={() => start(item)}>
                                    <span className="subjectIcon">
                                        <svg
                                            viewBox="0 0 24 24"
                                            width="26"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            aria-hidden
                                        >
                                            {b.icon}
                                        </svg>
                                    </span>
                                    <span>
                                        <strong>{b.subject}</strong>
                                        <small>{item.name}</small>
                                    </span>
                                    <span className="pathStats">
                                        {count}/{pool.length}
                                        <progress value={count} max={pool.length} aria-label={b.subject} />
                                    </span>
                                    <ChevronRight size={18} />
                                </button>
                            );
                        })}
                    </section>
                </div>
                <aside className="flow">
                    <section className="module week">
                        <h2>Esta semana</h2>
                        <div className="weekdays">
                            {weekdays.map((v, i) => {
                                const active = recent.some(
                                    (t) => today(t) === new Date(monday + i * day).toISOString().slice(0, 10),
                                );
                                return (
                                    <div key={v} className={i === weekday ? 'current' : ''}>
                                        <small>{v}</small>
                                        <span className={active ? 'activeDay' : ''}>
                                            {active ? <Check size={17} /> : new Date(monday + i * day).getUTCDate()}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                        {p ? (
                            <>
                                <b>
                                    {stats.done} de {stats.total} atividades
                                </b>
                                <progress value={stats.percent} max={100} aria-label="Progresso semanal" />
                                {stats.percent === 100 ? (
                                    <p>Metas da semana concluídas.</p>
                                ) : (
                                    <Schedule tasks={tasks.filter((t) => t.done < t.target).slice(0, 2)} run={run} />
                                )}
                            </>
                        ) : (
                            <p>
                                {practice.length
                                    ? done.length +
                                      ' de ' +
                                      practice.length +
                                      ' questões com a última resposta correta.'
                                    : 'Resolva a primeira questão para registrar seu dia de estudo.'}
                            </p>
                        )}
                        <button className="secondary" onClick={() => navigate('Plano')}>
                            <CalendarDays size={19} />
                            {p ? 'Ver meu plano' : 'Montar meu plano'}
                        </button>
                    </section>
                    <section className="module">
                        <h2>
                            Revisões
                            <Zete mood={due.length ? 'focus' : 'rest'} />
                        </h2>
                        {due.length > 0 ? (
                            due.map((q) => (
                                <button className="line" key={q.id} onClick={() => start(q)}>
                                    {q.name}
                                    <ChevronRight size={18} />
                                </button>
                            ))
                        ) : (
                            <p>
                                Nenhuma revisão para hoje. Os erros voltam após {p?.review || 3}{' '}
                                {p?.review === 1 ? 'dia' : 'dias'}.
                            </p>
                        )}
                        <button className="textAction" onClick={() => navigate('Progresso')}>
                            Ver progresso <ArrowRight size={16} />
                        </button>
                    </section>
                </aside>
            </div>
        </div>
    );
}
