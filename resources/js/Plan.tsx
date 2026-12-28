import { useState } from 'react';
import { Bot, CalendarDays, ArrowLeft, ArrowRight, Check, Send, SlidersHorizontal } from 'lucide-react';
import { questions, post, today, day, type Q, type Store, type Save } from './study';
import {
    defaults,
    agenda,
    completion,
    weekdays,
    subjects,
    levels,
    valid,
    readPlan,
    displayDate,
    monday,
    type Plan,
    type Task,
} from './planner';
type Props = { data: Store; save: Save; enabled: boolean; start: (q: Q) => void; navigate: (s: string) => void };
const prompts = [
    'O que você quer alcançar?',
    'Quais matérias merecem mais atenção?',
    'Quando você consegue estudar?',
    'Como quer organizar o treino?',
    'Vamos conferir sua semana?',
];
const options = ['Reforçar a base', 'Subir a nota no Enem', 'Preparar um vestibular'];
function toggle<T>(list: T[], x: T) {
    return list.includes(x) ? list.filter((v) => v !== x) : [...list, x];
}
export function Schedule({ tasks, run }: { tasks: Task[]; run?: (t: Task) => void }) {
    return (
        <div className="taskList">
            {tasks.map((t, i) => {
                const done = t.target === t.done;
                const body = (
                    <>
                        <span className="taskDay">{weekdays[t.weekday]}</span>
                        <span>
                            <b>{t.name === 'Provas' ? 'Simulado' : t.name}</b>
                            <small>
                                {t.next
                                    ? t.done + ' de ' + t.target + ' questões'
                                    : done
                                      ? 'Concluído'
                                      : t.name === 'Redação'
                                        ? 'Registrar um texto'
                                        : 'Concluir um dia de prova'}
                            </small>
                        </span>
                        {done ? <Check /> : run ? <ArrowRight /> : null}
                    </>
                );
                return run && !done ? (
                    <button key={i} onClick={() => run(t)}>
                        {body}
                    </button>
                ) : (
                    <div key={i}>{body}</div>
                );
            })}
            {!tasks.length && <p>Não há sessões até a data escolhida. Ajuste a data ou os dias da semana.</p>}
        </div>
    );
}
export default function Planner({ data, save, enabled, start, navigate }: Props) {
    const current: Plan | undefined = data.plan;
    const draft = data.planDraft;
    const [p, set] = useState<Plan>(draft?.plan || current || defaults(data));
    const [step, go] = useState<number>(draft?.step ?? (current ? -1 : 0));
    const [busy, wait] = useState(false),
        [error, fail] = useState(''),
        [message, type] = useState(''),
        [reason, explain] = useState(draft?.reason || ''),
        [offset, flip] = useState(0);
    const subjectsUsed = Array.from(
        new Set(questions.filter((q) => p.focus.includes(q.subject)).map((q) => q.name)),
    ).sort();
    const tasks = agenda(step < 0 ? p : { ...p, startWeek: monday }, data, step < 0 ? offset : 0);
    const progress = completion(tasks);
    const weeks = Math.max(1, 1 + Math.floor((Date.parse(p.date) - monday) / (7 * day)) || 1);
    function edit(plan: Plan, stage = step, why = '') {
        if (stage !== step) window.scrollTo(0, 0);
        set(plan);
        go(stage);
        explain(why);
        fail('');
        save('planDraft', { plan, step: stage, reason: why });
    }
    function change(update: Partial<Plan>) {
        edit({ ...p, ...update });
    }
    function back() {
        save('planDraft', null);
        set(current || defaults(data));
        go(current ? -1 : 0);
        fail('');
        type('');
        explain('');
        flip(0);
    }
    async function ask() {
        if (!enabled || busy) return;
        wait(true);
        fail('');
        try {
            const errors = questions.filter((q) => data[q.id]?.wrong).map((q) => q.name);
            const context = {
                hoje: today(),
                plan: p,
                progresso: agenda(p, data).map(({ name, target, done }) => ({ name, target, done })),
                erros: errors.slice(-20),
                assuntos: [...new Set(questions.map((q) => q.name))],
            };
            const response = await post('claude', {
                kind: 'plan',
                id: JSON.stringify(context),
                question:
                    message.trim() ||
                    'Personalize minha proposta com base nas respostas da entrevista e nos erros recentes.',
            });
            const text = await response.text();
            if (text.includes('[Resposta interrompida')) throw Error('Resposta interrompida. Tente novamente.');
            const { plan, reason: why } = readPlan(text);
            window.scrollTo(0, 0);
            edit(plan, 4, why);
            type('');
        } catch (e) {
            fail(
                e instanceof SyntaxError ? 'Não consegui interpretar a proposta. Tente de novo.' : (e as Error).message,
            );
        } finally {
            wait(false);
        }
    }
    function apply() {
        if (!valid(p) || !tasks.length) return;
        save('plan', { ...p, startWeek: monday });
        save('planDraft', null);
        go(-1);
        flip(0);
        type('');
        scrollTo(0, 0);
    }
    const conversation = (
        <section className="coach">
            <h3>
                <Bot /> Assistente de estudos
            </h3>
            {enabled ? (
                <>
                    <label>
                        {step === 0 ? 'Como é sua rotina e o que quer aprender?' : 'O que quer mudar?'}
                        <textarea
                            maxLength={1400}
                            placeholder="Quero priorizar física, estudar 40 minutos de segunda a quarta e revisar em dois dias."
                            value={message}
                            onChange={(e) => type(e.target.value)}
                        />
                    </label>
                    <small>
                        O Claude recebe seu pedido, metas e assuntos em que errou. Você decide se aplica a proposta.
                    </small>
                    <button className="primary" disabled={busy} onClick={ask}>
                        <Send size={17} />
                        {busy
                            ? 'Preparando proposta…'
                            : message
                              ? step === 0
                                  ? 'Montar proposta'
                                  : 'Pedir ajuste'
                              : 'Personalizar com IA'}
                    </button>
                </>
            ) : (
                <p>
                    A conversa livre com IA precisa da chave da Anthropic no servidor. A entrevista guiada e os ajustes
                    manuais estão disponíveis.
                </p>
            )}
            {error && <p role="alert">{error}</p>}
        </section>
    );
    const blocked = [
        !p.goal.trim(),
        !p.focus.length,
        !p.days.length || p.minutes < 10 || p.minutes > 240 || !Number.isInteger(p.minutes),
        !valid(p),
        !valid(p) || !tasks.length,
    ][step];
    const answers = [
        p.goal,
        p.focus.join(', '),
        p.days.map((i) => weekdays[i]).join(', ') + ' · ' + p.minutes + ' min',
        p.level + ' · revisão em ' + p.review + (p.review === 1 ? ' dia' : ' dias'),
    ];
    return (
        <div className="planArea">
            <h1>{step < 0 ? 'Meu plano' : current ? 'Ajustar plano' : 'Monte seu plano'}</h1>
            {step < 0 ? (
                <div className="deskGrid">
                    <section className="module">
                        <h2>{p.goal}</h2>
                        <p>
                            {p.minutes} min por sessão · Revisão após {p.review} {p.review === 1 ? 'dia' : 'dias'} ·{' '}
                            {p.level === 'Mista' ? 'Dificuldade variada' : 'Nível ' + p.level.toLowerCase()}
                        </p>
                        {p.topic && <p>Prioridade em {p.topic}</p>}
                        <small>
                            Até {p.date.split('-').reverse().join('/')} · {weeks} semanas no calendário
                        </small>
                        <div className="weekPicker">
                            <button
                                disabled={offset === 0}
                                aria-label="Semana anterior"
                                onClick={() => flip(offset - 1)}
                            >
                                <ArrowLeft />
                            </button>
                            <b>
                                {offset === 0
                                    ? 'Esta semana'
                                    : displayDate(monday + offset * 7 * day) +
                                      ' a ' +
                                      displayDate(Math.min(Date.parse(p.date), monday + (offset * 7 + 6) * day))}
                            </b>
                            <button
                                aria-label="Próxima semana"
                                disabled={offset >= weeks - 1}
                                onClick={() => flip(offset + 1)}
                            >
                                <ArrowRight />
                            </button>
                        </div>
                        <strong>{progress.percent}% das atividades concluídas</strong>
                        <progress aria-label="Progresso do plano" value={progress.percent} max={100} />
                        <Schedule
                            tasks={tasks}
                            run={offset ? undefined : (t) => (t.next ? start(t.next) : navigate(t.name))}
                        />
                        <button className="secondary" disabled={busy} onClick={() => edit(p, 0)}>
                            <SlidersHorizontal size={18} /> Ajustar rotina
                        </button>
                    </section>
                    {conversation}
                </div>
            ) : (
                <section className="module interview">
                    <div className="steps">
                        {prompts.map((v, i) => (
                            <i className={i <= step ? 'lit' : ''} key={v} />
                        ))}
                    </div>
                    {answers.slice(0, step).map((answer, i) => (
                        <button key={i} className="reply" onClick={() => edit(p, i)} disabled={busy}>
                            {answer}
                        </button>
                    ))}
                    <div className="prompt" aria-live="polite">
                        <Bot />
                        <h2>{prompts[step]}</h2>
                    </div>
                    {step === 0 && (
                        <>
                            <div className="choices">
                                {options.map((v) => (
                                    <button key={v} aria-pressed={p.goal === v} onClick={() => change({ goal: v })}>
                                        {v}
                                    </button>
                                ))}
                            </div>
                            <label>
                                Sua meta
                                <input
                                    maxLength={200}
                                    placeholder="Ex. Melhorar meu desempenho em exatas"
                                    value={p.goal}
                                    onChange={(e) => change({ goal: e.target.value })}
                                />
                            </label>
                        </>
                    )}
                    {step === 1 && (
                        <>
                            <p>Escolha em ordem de prioridade. A primeira matéria recebe a primeira sessão.</p>
                            <div className="choices">
                                {subjects.map((v) => (
                                    <button
                                        key={v}
                                        aria-pressed={p.focus.includes(v)}
                                        onClick={() => change({ focus: toggle(p.focus, v), topic: '' })}
                                    >
                                        {p.focus.includes(v) ? p.focus.indexOf(v) + 1 + ' · ' : ''}
                                        {v}
                                    </button>
                                ))}
                            </div>
                            <label>
                                Assunto prioritário
                                <select value={p.topic} onChange={(e) => change({ topic: e.target.value })}>
                                    <option value="">Variar assuntos</option>
                                    {subjectsUsed.map((n) => (
                                        <option key={n}>{n}</option>
                                    ))}
                                </select>
                            </label>
                        </>
                    )}
                    {step === 2 && (
                        <>
                            <div className="choices">
                                {weekdays.map((d, i) => (
                                    <button
                                        key={d}
                                        aria-pressed={p.days.includes(i)}
                                        onClick={() => change({ days: toggle(p.days, i).sort() })}
                                    >
                                        {d}
                                    </button>
                                ))}
                            </div>
                            <label>
                                Minutos por sessão de questões
                                <input
                                    type="number"
                                    min={10}
                                    max={240}
                                    value={p.minutes || ''}
                                    onChange={(e) => change({ minutes: +e.target.value })}
                                />
                            </label>
                            <small>De 10 a 240 minutos. Reservamos cerca de 5 minutos por questão.</small>
                        </>
                    )}
                    {step === 3 && (
                        <>
                            <label>
                                Dificuldade preferida
                                <select value={p.level} onChange={(e) => change({ level: e.target.value })}>
                                    {levels.map((v) => (
                                        <option key={v}>{v}</option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                Dias para rever erros
                                <input
                                    type="number"
                                    min={1}
                                    max={30}
                                    value={p.review || ''}
                                    onChange={(e) => change({ review: +e.target.value })}
                                />
                            </label>
                            <label>
                                Data prevista da prova
                                <input
                                    type="date"
                                    value={p.date}
                                    min={today()}
                                    max="2035-12-31"
                                    onChange={(e) => change({ date: e.target.value })}
                                />
                            </label>
                            <small>
                                7 de novembro de 2027 é uma previsão. Sessões extras ficam fora do tempo de questões.
                            </small>
                            <div className="choices">
                                <button aria-pressed={p.essay} onClick={() => change({ essay: !p.essay })}>
                                    Redação semanal
                                </button>
                                <button aria-pressed={p.exam} onClick={() => change({ exam: !p.exam })}>
                                    Simulado semanal
                                </button>
                            </div>
                        </>
                    )}
                    {step === 4 && (
                        <>
                            {reason && <p className="rationale">{reason}</p>}
                            <p>
                                Até {p.date.split('-').reverse().join('/')}
                                {p.topic ? ' · ' + p.topic : ''}. A semana se repete com novas questões e revisões
                                conforme seus resultados.
                            </p>
                            <Schedule tasks={tasks} />
                            {conversation}
                        </>
                    )}
                    {blocked && <p role="alert">Confira a seleção e os limites antes de continuar.</p>}
                    <div className="row">
                        <button
                            className="primary"
                            disabled={busy || !!blocked}
                            onClick={() => (step === 4 ? apply() : edit(p, step + 1))}
                        >
                            {step === 4 ? 'Aplicar plano' : 'Continuar'} <ArrowRight size={18} />
                        </button>
                        {step > 0 && (
                            <button disabled={busy} onClick={() => edit(p, step - 1)}>
                                Voltar
                            </button>
                        )}
                        {current && (
                            <button disabled={busy} onClick={back}>
                                Cancelar
                            </button>
                        )}
                    </div>
                    {step === 0 && enabled && conversation}
                </section>
            )}
        </div>
    );
}
