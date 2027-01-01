import { ArrowUp } from 'lucide-react';
import { Zete } from './Zete';
import { useState, useRef, useEffect } from 'react';
import { count, post, today, questions, type Store, type Save } from './study';
import { agenda, subjects, weekdays, readPlan, valid, type Plan } from './planner';
import Week from './Week';

type Turn = { user: string; reply: string };
type Chat = { turns: Turn[]; plan: Plan; stage: number };
const hints = [
    ['Quero melhorar minha nota no Enem', 'Quero reforçar a base'],
    ['Matemática e física', 'Biologia e química', 'Todas'],
    ['Segunda, quarta e sexta', 'De segunda a sexta', 'Fim de semana'],
    ['20 minutos', 'Meia hora', '1 hora'],
    ['Só questões', 'Incluir redação', 'Incluir simulado', 'Incluir os dois'],
    ['Mudar os dias', 'Mudar as matérias', 'Mudar o tempo'],
];
function guided(p: Plan, stage: number, input: string) {
    const normalize = (s: string) =>
        s
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase();
    const text = normalize(input);
    const position = (subject: string) => text.indexOf(normalize(subject).slice(0, 5));
    const plan = { ...p };
    const focus = subjects.filter((s) => position(s) >= 0).sort((a, b) => position(a) - position(b));
    const adjusting = stage >= 7;
    if (adjusting) stage -= 6;
    const days = weekdays
        .map((d) =>
            d
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, ''),
        )
        .map((d, i) => (new RegExp('\\b' + d + '(?:unda|ca|rta|nta|ta|ado|ingo)?\\b').test(text) ? i : -1))
        .filter((i) => i >= 0);
    const time = text.match(/\b(\d{1,3})\s*(h|min)/);
    const minutes = text.includes('meia hora') ? 30 : time ? +time[1] * (time[2] === 'h' ? 60 : 1) : Number(text);
    if (stage === 0) {
        if (input.length > 200) throw Error('Resuma sua meta em até 200 caracteres.');
        plan.goal = input;
        return {
            plan,
            stage: 1,
            reply: 'Em quais matérias você quer focar? Pode combinar matemática, física, química e biologia.',
        };
    }
    if (stage === 5) {
        if (/mudar os dias/.test(text))
            return { plan, stage: 8, reply: 'Quais dias da semana funcionam melhor agora?' };
        if (/mudar as materias/.test(text))
            return { plan, stage: 7, reply: 'Quais matérias você quer manter no plano?' };
        if (/mudar o tempo/.test(text)) return { plan, stage: 9, reply: 'Quanto tempo você tem por sessão?' };
    }
    if (stage === 1 || (stage === 5 && (focus.length || text.includes('todas')))) {
        if (!focus.length && !text.includes('todas')) throw Error('Escreva o nome de uma matéria ou diga “todas”.');
        plan.focus = focus.length ? focus : subjects;
        plan.topic = '';
        if (!adjusting && stage === 1)
            return {
                plan,
                stage: 2,
                reply: 'Vamos começar por ' + plan.focus[0] + '. Em quais dias você consegue estudar?',
            };
    } else if (stage === 2 || (stage === 5 && (days.length || text.includes('fim de semana')))) {
        plan.days = /fim de semana|fins de semana/.test(text)
            ? [5, 6]
            : /todos os dias/.test(text)
              ? [0, 1, 2, 3, 4, 5, 6]
              : days.length === 2 && / (a|ate) /.test(text)
                ? Array.from({ length: days[1] - days[0] + 1 }, (_, i) => days[0] + i)
                : days;
        if (!plan.days.length) throw Error('Diga os dias da semana, como “terça e quinta”.');
        if (!adjusting && stage === 2)
            return {
                plan,
                stage: 3,
                reply: 'Quanto tempo cabe em cada um desses dias? Pode responder em minutos ou horas.',
            };
    } else if (stage === 3 || (stage === 5 && minutes)) {
        if (!Number.isInteger(minutes) || minutes < 10 || minutes > 240)
            throw Error('Escolha entre 10 e 240 minutos por sessão.');
        plan.minutes = minutes;
        if (!adjusting && stage === 3)
            return {
                plan,
                stage: 4,
                reply:
                    'Com esse tempo, cabem cerca de ' +
                    Math.floor(minutes / 5) +
                    ' questões por sessão. Quer reservar tempo extra para uma redação ou um simulado por semana?',
            };
    } else {
        if (!/redacao|simulado|dois|ambos|questoes|nao|nenhum/.test(text))
            throw Error('Escolha uma sugestão ou abra os ajustes manuais para definir os detalhes.');
        plan.essay = /redacao|dois|ambos/.test(text) && !/sem redacao|nao quero redacao/.test(text);
        plan.exam = /simulado|dois|ambos/.test(text) && !/sem simulado|nao quero simulado/.test(text);
    }
    return { plan, stage: 5, reply: 'Veja como fica a semana. O que você gostaria de mudar?' };
}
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
