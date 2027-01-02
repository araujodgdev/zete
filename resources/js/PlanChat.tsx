import { ArrowUp } from 'lucide-react';
import { Zete } from './Zete';
import { useState, useRef, useEffect } from 'react';
import { count, post, today, questions, type Store, type Save } from './study';
import { guided, hints } from './guide';
import { agenda, readPlan, valid, type Plan } from './planner';
import Week from './Week';

type Turn = { user: string; reply: string };
type Chat = { turns: Turn[]; plan: Plan; stage: number };
export default function PlanChat({
    data,
    save,
    enabled,
    initial,
    manual,
    apply,
    cancel,
}: {
    data: Store;
    save: Save;
    enabled: boolean;
    initial: Plan;
    manual: (p: Plan) => void;
    apply: (p: Plan) => void;
    cancel: () => void;
}) {
    const active = !!data.plan;
    const { plan, turns, stage }: Chat = data.planDraft?.chat || { plan: initial, turns: [], stage: active ? 5 : 0 };
    const [msg, write] = useState(''),
        [pending, wait] = useState(''),
        [error, fail] = useState('');
    const latest = useRef<HTMLDivElement>(null);
    const proposal = stage === 5 && turns.length > 0;
    const tasks = agenda(plan, data);
    const intro = active ? 'O que mudou na sua rotina?' : 'Qual é a sua meta de estudo?';
    const suggestions = enabled
        ? turns.length
            ? []
            : active
              ? hints[5]
              : hints[0]
        : hints[stage >= 7 ? stage - 6 : stage];
    useEffect(() => {
        if (turns.length || pending) latest.current?.scrollIntoView({ block: 'nearest' });
    }, [turns.length, pending]);
    async function send(input: string) {
        const user = input.trim();
        if (!user || pending) return;
        fail('');
        wait(user);
        write('');
        try {
            let result;
            if (enabled) {
                const context = {
                    hoje: today(),
                    plan,
                    planoAtivo: active,
                    proposta: proposal,
                    progresso: tasks.map(({ name, target, done }) => ({ name, target, done })),
                    erros: questions
                        .filter((q) => data[q.id]?.wrong)
                        .map((q) => q.name)
                        .slice(-20),
                    assuntos: [...new Set(questions.map((q) => q.name))],
                };
                const response = await post('claude', {
                    kind: 'plan',
                    id: JSON.stringify(context),
                    history: JSON.stringify({ intro, turns: turns.slice(-14) }),
                    question: user,
                });
                const text = await response.text();
                if (text.includes('[Resposta interrompida')) throw Error('Resposta interrompida. Tente novamente.');
                const obj = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
                if (typeof obj.ask === 'string' && obj.ask.trim() && !obj.plan)
                    result = { plan, stage: 6, reply: obj.ask.trim().slice(0, 600) };
                else {
                    const parsed = readPlan(text);
                    result = {
                        plan: parsed.plan,
                        stage: 5,
                        reply: parsed.reason || 'Como ficou esta semana para você?',
                    };
                }
            } else result = guided(plan, stage === 6 ? (active ? 5 : 0) : stage, user);
            save('planDraft', {
                plan: result.plan,
                step: 5,
                chat: {
                    plan: result.plan,
                    stage: result.stage,
                    turns: [...turns, { user, reply: result.reply }].slice(-32),
                },
            });
        } catch (e) {
            write(user);
            fail(e instanceof SyntaxError ? 'A resposta veio incompleta. Envie de novo.' : (e as Error).message);
        } finally {
            wait('');
        }
    }
    return (
        <section className="chat">
            <div role="log" aria-label="Conversa sobre o plano">
                <Zete />
                <p>{intro}</p>
                {turns.map(({ user, reply }, i) => (
                    <div key={i}>
                        <p className="mine">{user}</p>
                        <p>{reply}</p>
                    </div>
                ))}
                <div ref={latest}>
                    {pending && (
                        <>
                            <p className="mine">{pending}</p>
                            <p role="status">Pensando no seu plano…</p>
                        </>
                    )}
                </div>
            </div>
            {proposal && !pending && (
                <section className="proposal">
                    <h2>{plan.goal}</h2>
                    <p>
                        {plan.focus.join(', ')}. {plan.minutes} minutos por dia
                        {plan.level !== 'Mista' && ', nível ' + plan.level.toLowerCase()}
                        {plan.topic && ', com prioridade em ' + plan.topic}. Erros voltam em{' '}
                        {count(plan.review, 'dia', 'dias')}.
                    </p>
                    <Week tasks={tasks} />
                    <button
                        type="button"
                        className="primary"
                        disabled={!valid(plan) || !tasks.length}
                        onClick={() => apply(plan)}
                    >
                        Usar este plano
                    </button>
                </section>
            )}
            {error && <p role="alert">{error}</p>}
            {!pending && !!suggestions?.length && (
                <div className="chips">
                    {suggestions.map((s) => (
                        <button type="button" key={s} onClick={() => void send(s)}>
                            {s}
                        </button>
                    ))}
                </div>
            )}
            <form
                className="composer"
                onSubmit={(e) => {
                    e.preventDefault();
                    void send(msg);
                }}
            >
                <textarea
                    rows={1}
                    maxLength={1000}
                    aria-label="Mensagem"
                    placeholder={active || proposal ? 'Diga o que quer mudar' : 'Escreva sua resposta'}
                    value={msg}
                    disabled={!!pending}
                    onChange={(e) => write(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                            e.preventDefault();
                            void send(msg);
                        }
                    }}
                />
                <button className="primary" disabled={!!pending || !msg.trim()} aria-label="Enviar">
                    <ArrowUp size={21} aria-hidden />
                </button>
            </form>
            {enabled && (
                <small>O Claude recebe a conversa, seu plano e um resumo do treino. Até 20 respostas por dia.</small>
            )}
            <div className="actions">
                <button type="button" className="link" disabled={!!pending} onClick={() => manual(plan)}>
                    Preencher sem conversar
                </button>
                {(active || turns.length > 0) && (
                    <button type="button" className="link" disabled={!!pending} onClick={cancel}>
                        {active ? 'Voltar ao plano' : 'Recomeçar'}
                    </button>
                )}
            </div>
        </section>
    );
}
