import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import {
    agenda,
    completion,
    defaults,
    displayDate,
    levels,
    monday,
    subjects,
    valid,
    weekdays,
    type Plan,
    type Task,
} from './planner';
import PlanChat from './PlanChat';
import { go } from './route';
import { count, day, questions, today, type Q, type Save, type Store } from './study';
import Week from './Week';

type Props = { data: Store; save: Save; enabled: boolean; start: (q: Q) => void };
type View = 'plan' | 'chat' | 'form';

const goals = ['Reforçar a base', 'Subir a nota no Enem', 'Preparar um vestibular'];
const longDate = (date: string) => date.split('-').reverse().join('/');

function toggle<T>(list: T[], x: T) {
    return list.includes(x) ? list.filter((v) => v !== x) : [...list, x];
}

export default function Planner({ data, save, enabled, start }: Props) {
    const current: Plan | undefined = data.plan;
    const draft = data.planDraft;
    const [plan, setPlan] = useState<Plan>(draft?.plan || current || defaults(data));
    const [view, show] = useState<View>(draft ? (draft.step === 5 ? 'chat' : 'form') : current ? 'plan' : 'chat');

    function edit(next: Plan, screen: View) {
        if (screen !== view) window.scrollTo(0, 0);
        setPlan(next);
        show(screen);
        save('planDraft', { plan: next, step: screen === 'chat' ? 5 : 0 });
    }
    function leave() {
        save('planDraft', null);
        setPlan(current || defaults(data));
        show(current ? 'plan' : 'chat');
        window.scrollTo(0, 0);
    }
    function apply(next: Plan) {
        if (!valid(next) || !agenda(next, data).length) return;
        setPlan(next);
        save('plan', { ...next, startWeek: monday });
        save('planDraft', null);
        show('plan');
        window.scrollTo(0, 0);
    }

    if (view === 'chat')
        return (
            <>
                <h1>{current ? 'Ajustar plano' : 'Monte seu plano'}</h1>
                <PlanChat
                    data={data}
                    enabled={enabled}
                    save={save}
                    initial={plan}
                    manual={(next) => edit(next, 'form')}
                    apply={apply}
                    cancel={leave}
                />
            </>
        );
    if (view === 'form')
        return (
            <Form
                plan={plan}
                data={data}
                change={(next) => edit(next, 'form')}
                apply={() => apply(plan)}
                cancel={leave}
                editing={!!current}
            />
        );
    return <Overview plan={plan} data={data} start={start} edit={(screen) => edit(plan, screen)} />;
}

function Overview({
    plan,
    data,
    start,
    edit,
}: {
    plan: Plan;
    data: Store;
    start: (q: Q) => void;
    edit: (screen: View) => void;
}) {
    const [offset, setOffset] = useState(0);
    const tasks = agenda(plan, data, offset);
    const progress = completion(tasks);
    const weeks = Math.max(1, 1 + Math.floor((Date.parse(plan.date) - monday) / (7 * day)) || 1);

    function run(task: Task) {
        if (task.next) start(task.next);
        else go(task.name === 'Redação' ? 'redacao' : 'provas');
    }

    return (
        <>
            <h1>{plan.goal}</h1>
            <p className="lead">
                {plan.minutes} minutos por dia de estudo, até {longDate(plan.date)}.
                {plan.level !== 'Mista' && ` Questões de nível ${plan.level.toLowerCase()}.`}
                {plan.topic && ` Prioridade em ${plan.topic}.`} Erros voltam em {count(plan.review, 'dia', 'dias')}.
            </p>
            <div className="actions">
                <button type="button" className="secondary" onClick={() => edit('form')}>
                    Editar plano
                </button>
                <button type="button" className="link" onClick={() => edit('chat')}>
                    Conversar sobre o plano
                </button>
            </div>
            <section>
                <header className="heading">
                    <h2>
                        {offset === 0
                            ? 'Esta semana'
                            : `${displayDate(monday + offset * 7 * day)} a ${displayDate(
                                  Math.min(Date.parse(plan.date), monday + (offset * 7 + 6) * day),
                              )}`}
                    </h2>
                    {offset === 0 && (
                        <p>
                            {progress.done} de {progress.total} feitas
                        </p>
                    )}
                    <div className="pager">
                        <button
                            type="button"
                            aria-label="Semana anterior"
                            disabled={offset === 0}
                            onClick={() => setOffset(offset - 1)}
                        >
                            <ChevronLeft aria-hidden />
                        </button>
                        <button
                            type="button"
                            aria-label="Próxima semana"
                            disabled={offset >= weeks - 1}
                            onClick={() => setOffset(offset + 1)}
                        >
                            <ChevronRight aria-hidden />
                        </button>
                    </div>
                </header>
                {tasks.length ? (
                    <Week tasks={tasks} offset={offset} run={offset ? undefined : run} />
                ) : (
                    <p className="empty">Nenhuma sessão até a data da prova. Ajuste a data ou os dias no plano.</p>
                )}
            </section>
        </>
    );
}

function Form({
    plan: p,
    data,
    change,
    apply,
    cancel,
    editing,
}: {
    plan: Plan;
    data: Store;
    change: (p: Plan) => void;
    apply: () => void;
    cancel: () => void;
    editing: boolean;
}) {
    const tasks = valid(p) ? agenda({ ...p, startWeek: monday }, data) : [];
    const names = [...new Set(questions.filter((q) => p.focus.includes(q.subject)).map((q) => q.name))].sort();
    const problem = !p.goal.trim()
        ? 'Escreva uma meta.'
        : !p.focus.length
          ? 'Escolha pelo menos uma matéria.'
          : !p.days.length
            ? 'Escolha pelo menos um dia.'
            : !Number.isInteger(p.minutes) || p.minutes < 10 || p.minutes > 240
              ? 'Use de 10 a 240 minutos por dia.'
              : !Number.isInteger(p.review) || p.review < 1 || p.review > 30
                ? 'A revisão pode levar de 1 a 30 dias.'
                : !valid(p)
                  ? 'Escolha uma data a partir de hoje.'
                  : !tasks.length
                    ? 'Não sobra dia de estudo nesta semana até a prova. Mude a data ou os dias.'
                    : '';
    const set = (update: Partial<Plan>) => change({ ...p, ...update });

    return (
        <>
            <h1>{editing ? 'Editar plano' : 'Monte seu plano'}</h1>
            <form
                className="planForm"
                onSubmit={(event) => {
                    event.preventDefault();
                    apply();
                }}
            >
                <div>
                    <label className="field">
                        Meta
                        <input
                            maxLength={200}
                            list="goals"
                            value={p.goal}
                            onChange={(e) => set({ goal: e.target.value })}
                        />
                        <datalist id="goals">
                            {goals.map((g) => (
                                <option key={g} value={g} />
                            ))}
                        </datalist>
                    </label>
                    <fieldset>
                        <legend>Matérias, na ordem de prioridade</legend>
                        <div className="chips">
                            {subjects.map((v) => (
                                <button
                                    type="button"
                                    key={v}
                                    aria-pressed={p.focus.includes(v)}
                                    onClick={() => set({ focus: toggle(p.focus, v), topic: '' })}
                                >
                                    {p.focus.includes(v) && p.focus.indexOf(v) + 1 + '. '}
                                    {v}
                                </button>
                            ))}
                        </div>
                    </fieldset>
                    <fieldset>
                        <legend>Dias de estudo</legend>
                        <div className="segmented days">
                            {weekdays.map((d, i) => (
                                <button
                                    type="button"
                                    key={d}
                                    aria-pressed={p.days.includes(i)}
                                    onClick={() => set({ days: toggle(p.days, i).sort((a, b) => a - b) })}
                                >
                                    {d}
                                </button>
                            ))}
                        </div>
                    </fieldset>
                    <div className="pair">
                        <label className="field">
                            Minutos por dia
                            <input
                                type="number"
                                min={10}
                                max={240}
                                value={p.minutes || ''}
                                onChange={(e) => set({ minutes: +e.target.value })}
                            />
                        </label>
                        <label className="field">
                            Dias para rever erros
                            <input
                                type="number"
                                min={1}
                                max={30}
                                value={p.review || ''}
                                onChange={(e) => set({ review: +e.target.value })}
                            />
                        </label>
                        <label className="field">
                            Dificuldade
                            <select value={p.level} onChange={(e) => set({ level: e.target.value })}>
                                {levels.map((v) => (
                                    <option key={v}>{v}</option>
                                ))}
                            </select>
                        </label>
                        <label className="field">
                            Assunto prioritário
                            <select value={p.topic} onChange={(e) => set({ topic: e.target.value })}>
                                <option value="">Variar</option>
                                {names.map((n) => (
                                    <option key={n}>{n}</option>
                                ))}
                            </select>
                        </label>
                    </div>
                    <label className="field">
                        Data da prova
                        <input
                            type="date"
                            value={p.date}
                            min={today()}
                            max="2035-12-31"
                            onChange={(e) => set({ date: e.target.value })}
                        />
                        <small>7 de novembro de 2027 é uma previsão. O Inep ainda não confirmou.</small>
                    </label>
                    <label className="switch">
                        Uma redação por semana
                        <input type="checkbox" checked={p.essay} onChange={(e) => set({ essay: e.target.checked })} />
                    </label>
                    <label className="switch">
                        Um dia de prova por semana
                        <input type="checkbox" checked={p.exam} onChange={(e) => set({ exam: e.target.checked })} />
                    </label>
                </div>
                <aside>
                    <h2>Como fica a semana</h2>
                    {problem ? <p role="alert">{problem}</p> : <Week tasks={tasks} />}
                    <div className="actions">
                        <button className="primary" disabled={!!problem}>
                            {editing ? 'Salvar plano' : 'Usar este plano'}
                        </button>
                        <button type="button" className="link" onClick={cancel}>
                            Cancelar
                        </button>
                    </div>
                </aside>
            </form>
        </>
    );
}
