import { useEffect, useState } from '@lynx-js/react';

import { guided, hints } from '../../resources/js/guide.js';
import { agenda, completion, defaults, levels, monday, subjects, valid, weekdays, type Plan } from '../../resources/js/planner.js';
import { count, day, dayMonth, questions, type Store } from './bank.js';
import { useDesk } from './desk.js';
import { Icon } from './Icon.js';
import { Action, Bar, Dock, Field, Jaguar, reveal, Row, Screen, Solid, Stepper, Switch, Tap, useKeyboard } from './ui.js';
import { useTask, Week } from './Week.js';

type Turn = { user: string; reply: string };
type Chat = { turns: Turn[]; plan: Plan; stage: number };

const goals = ['Reforçar a base', 'Subir a nota no Enem', 'Preparar um vestibular'];
export const longDate = (date: string) => date.split('-').reverse().join('/');
const toggle = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((v) => v !== x) : [...list, x]);
const planOf = (data: Store): Plan => data.planDraft?.plan || data.plan || defaults(data);

/** Drops the draft once its screen is gone, or the screen would empty itself while it slides away. */
function useClear() {
  const { save } = useDesk();
  return () => setTimeout(() => save('planDraft', null), 450);
}

/** Saves the plan and lands on its overview, whether or not that screen is already below. */
function useApply() {
  const { data, save, swap, back } = useDesk();
  const clear = useClear();
  return (plan: Plan) => {
    const overview = !!data.plan;
    save('plan', { ...plan, startWeek: monday });
    clear();
    if (overview) back();
    else swap({ name: 'plan' });
  };
}

export function Overview() {
  const { data, open, back } = useDesk();
  const [offset, setOffset] = useState(0);
  const run = useTask();
  const plan: Plan = data.plan;
  const tasks = agenda(plan, data, offset);
  const progress = completion(tasks);
  const weeks = Math.max(1, 1 + Math.floor((Date.parse(plan.date) - monday) / (7 * day)) || 1);
  const first = monday + offset * 7 * day;
  const last = Math.min(Date.parse(plan.date), first + 6 * day);

  return (
    <>
      <Screen bar title="Seu plano" dock={24}>
        <view className="group">
          <view className="plan-card">
            <text className="lead tight">{plan.goal}</text>
            <text className="secondary">
              {`${plan.minutes} minutos por dia de estudo, até ${longDate(plan.date)}.` +
                (plan.level !== 'Mista' ? ` Questões de nível ${plan.level.toLowerCase()}.` : '') +
                (plan.topic ? ` Prioridade em ${plan.topic}.` : '') +
                ` Erros voltam em ${count(plan.review, 'dia', 'dias')}.`}
            </text>
          </view>
          <Row icon="sliders" title="Editar plano" onTap={() => open({ name: 'planForm' })} />
          <Row icon="sparkle" title="Conversar sobre o plano" onTap={() => open({ name: 'planChat' })} />
        </view>

        <view className="section-row">
          <text className="section">{offset ? `${dayMonth(first)} a ${dayMonth(last)}` : 'Esta semana'}</text>
          <view className="pager">
            {!offset && <text className="section-side">{`${progress.done} de ${progress.total}`}</text>}
            <Tap
              label="Semana anterior"
              className={offset ? 'page-button' : 'page-button disabled'}
              onTap={() => offset && setOffset(offset - 1)}
            >
              <view className="chevron left" />
            </Tap>
            <Tap
              label="Próxima semana"
              className={offset < weeks - 1 ? 'page-button' : 'page-button disabled'}
              onTap={() => offset < weeks - 1 && setOffset(offset + 1)}
            >
              <view className="chevron" />
            </Tap>
          </view>
        </view>
        {tasks.length ? (
          <view className="fade" key={offset}>
            <Week tasks={tasks} offset={offset} run={offset ? undefined : run} />
          </view>
        ) : (
          <text className="secondary pad">Nenhuma sessão até a data da prova. Ajuste a data ou os dias no plano.</text>
        )}
      </Screen>
      <Bar label="Voltar" onTap={back} />
    </>
  );
}

export function PlanForm() {
  const { data, save, open, back } = useDesk();
  const apply = useApply();
  const clear = useClear();
  const [field, renew] = useState(0);
  const [active] = useState(() => !!data.plan);
  const p = planOf(data);
  const tasks = valid(p) ? agenda({ ...p, startWeek: monday }, data) : [];
  const names = [...new Set(questions.filter((q) => p.focus.includes(q.subject)).map((q) => q.name))].sort();
  const problem = !p.goal.trim()
    ? 'Escreva uma meta.'
    : !p.focus.length
      ? 'Escolha pelo menos uma matéria.'
      : !p.days.length
        ? 'Escolha pelo menos um dia.'
        : !valid(p)
          ? 'Escolha uma data a partir de hoje.'
          : !tasks.length
            ? 'Não sobra dia de estudo nesta semana até a prova. Mude a data ou os dias.'
            : '';
  const set = (update: Partial<Plan>) => save('planDraft', { plan: { ...p, ...update }, step: 0 });

  function leave() {
    clear();
    back();
  }

  return (
    <>
      <Screen bar title={active ? 'Editar plano' : 'Monte seu plano'}>
        <view className="group padded">
          <text className="label">Meta</text>
          <Field
            key={field}
            id="goal"
            maxlength={200}
            placeholder="Escreva sua meta"
            value={p.goal}
            change={(goal) => set({ goal })}
          />
        </view>
        {!p.goal.trim() && (
          <view className="chips">
            {goals.map((goal) => (
              <Tap
                key={goal}
                label={goal}
                className="suggestion"
                onTap={() => {
                  set({ goal });
                  renew(field + 1);
                }}
              >
                <text className="suggestion-text">{goal}</text>
              </Tap>
            ))}
          </view>
        )}

        <text className="section">Matérias</text>
        <view className="chips">
          {subjects.map((v) => {
            const at = p.focus.indexOf(v);
            return (
              <Tap
                key={v}
                label={v}
                selected={at >= 0}
                className={at >= 0 ? 'toggle on' : 'toggle'}
                onTap={() => set({ focus: toggle(p.focus, v), topic: '' })}
              >
                <text className={at >= 0 ? 'toggle-text on' : 'toggle-text'}>{at >= 0 ? `${at + 1}. ${v}` : v}</text>
              </Tap>
            );
          })}
        </view>
        <text className="footnote">A ordem em que você toca define a prioridade.</text>

        <text className="section">Dias de estudo</text>
        <view className="days">
          {weekdays.map((d, i) => {
            const on = p.days.includes(i);
            return (
              <Tap
                key={d}
                label={d}
                selected={on}
                className={on ? 'day on' : 'day'}
                onTap={() => set({ days: toggle(p.days, i).sort((a, b) => a - b) })}
              >
                <text className={on ? 'day-text on' : 'day-text'}>{d}</text>
              </Tap>
            );
          })}
        </view>

        <view className="group spaced-wide">
          <Row
            first
            title="Minutos por dia"
            end={
              <Stepper
                label="minutos por dia"
                value={`${p.minutes}`}
                less={p.minutes > 10 ? () => set({ minutes: Math.max(10, p.minutes - 5) }) : undefined}
                more={p.minutes < 240 ? () => set({ minutes: Math.min(240, p.minutes + 5) }) : undefined}
              />
            }
          />
          <Row
            title="Rever erros após"
            end={
              <Stepper
                label="dias para rever erros"
                value={count(p.review, 'dia', 'dias')}
                less={p.review > 1 ? () => set({ review: p.review - 1 }) : undefined}
                more={p.review < 30 ? () => set({ review: p.review + 1 }) : undefined}
              />
            }
          />
          <Row
            title="Dificuldade"
            value={p.level}
            onTap={() =>
              open({ name: 'pick', title: 'Dificuldade', options: levels, value: p.level, choose: (level) => set({ level }) })
            }
          />
          <Row
            title="Assunto prioritário"
            value={p.topic || 'Variar'}
            onTap={() =>
              open({
                name: 'pick',
                title: 'Assunto prioritário',
                options: names,
                none: 'Variar',
                value: p.topic,
                choose: (topic) => set({ topic }),
              })
            }
          />
          <Row
            title="Data da prova"
            value={longDate(p.date)}
            onTap={() => open({ name: 'date', value: p.date, choose: (date) => set({ date }) })}
          />
          <Tap label={`Uma redação por semana, ${p.essay ? 'ligado' : 'desligado'}`} className="row divided" onTap={() => set({ essay: !p.essay })}>
            <text className="row-title">Uma redação por semana</text>
            <Switch on={p.essay} />
          </Tap>
          <Tap label={`Um dia de prova por semana, ${p.exam ? 'ligado' : 'desligado'}`} className="row divided" onTap={() => set({ exam: !p.exam })}>
            <text className="row-title">Um dia de prova por semana</text>
            <Switch on={p.exam} />
          </Tap>
        </view>
        <text className="footnote">7 de novembro de 2027 é uma previsão. O Inep ainda não confirmou.</text>

        <text className="section">Como fica a semana</text>
        {problem ? <text className="secondary warning pad">{problem}</text> : <Week tasks={tasks} />}
      </Screen>
      <Bar label="Cancelar" icon="close" onTap={leave} />
      {!problem && (
        <Dock>
          <Action label={active ? 'Salvar plano' : 'Usar este plano'} onTap={() => apply(p)} />
        </Dock>
      )}
    </>
  );
}

/** The same guided interview as the site's. Free conversation with Claude needs the account, so it opens there. */
export function PlanChat() {
  const { data, save, swap, back, online } = useDesk();
  const apply = useApply();
  const keyboard = useKeyboard();
  const clear = useClear();
  const [active] = useState(() => !!data.plan);
  const { plan, turns, stage }: Chat = data.planDraft?.chat || { plan: planOf(data), turns: [], stage: active ? 5 : 0 };
  const [message, write] = useState('');
  const [field, renew] = useState(0);
  const [error, fail] = useState('');
  const proposal = stage === 5 && turns.length > 0;
  const tasks = agenda(plan, data);

  useEffect(() => {
    if (!turns.length) return;
    const timer = setTimeout(() => reveal('latest', 'end'), 80);
    return () => clearTimeout(timer);
  }, [turns.length, keyboard]);

  function send(input: string) {
    const user = input.trim();
    if (!user) return;
    try {
      const result = guided(plan, stage === 6 ? (active ? 5 : 0) : stage, user);
      const chat = { plan: result.plan, stage: result.stage, turns: [...turns, { user, reply: result.reply }].slice(-32) };
      save('planDraft', { plan: result.plan, step: 5, chat });
      fail('');
      write('');
      renew(field + 1);
    } catch (e) {
      fail((e as Error).message);
    }
  }

  function leave() {
    clear();
    back();
  }

  return (
    <>
      <Screen bar title={active ? 'Ajustar plano' : 'Monte seu plano'} dock={92}>
        <view className="chat">
          <Jaguar mood="focus" />
          <text className="theirs">{active ? 'O que mudou na sua rotina?' : 'Qual é a sua meta de estudo?'}</text>
          {turns.map(({ user, reply }, i) => (
            <view key={i} className="turn">
              <view className="mine pop">
                <text className="mine-text">{user}</text>
              </view>
              <text className="theirs fade">{reply}</text>
            </view>
          ))}
        </view>
        {proposal && (
          <view className="rise">
            <view className="group">
              <view className="plan-card">
                <text className="lead tight">{plan.goal}</text>
                <text className="secondary">
                  {`${plan.focus.join(', ')}. ${plan.minutes} minutos por dia. Erros voltam em ${count(plan.review, 'dia', 'dias')}.`}
                </text>
              </view>
            </view>
            <view className="spaced">
              <Week tasks={tasks} />
            </view>
            <view className="stack">
              <Solid label="Usar este plano" disabled={!valid(plan) || !tasks.length} onTap={() => apply(plan)} />
            </view>
          </view>
        )}
        {error ? <text className="secondary warning pad">{error}</text> : null}
        <view className="chips end">
          {hints[stage >= 7 ? stage - 6 : stage]?.map((hint) => (
            <Tap key={hint} label={hint} className="suggestion" onTap={() => send(hint)}>
              <text className="suggestion-text">{hint}</text>
            </Tap>
          ))}
        </view>
        <view className="links">
          <Tap label="Preencher sem conversar" className="link" onTap={() => swap({ name: 'planForm' })}>
            <text className="link-text">Preencher sem conversar</text>
          </Tap>
          <Tap label="Usar o Claude no site" className="link" onTap={() => online('#plano')}>
            <text className="link-text">Usar o Claude no site</text>
          </Tap>
        </view>
        <view id="latest" className="anchor" />
      </Screen>
      <Bar label="Cancelar" icon="close" onTap={leave} />
      <Dock lift>
        <view className="composer">
          <input
            key={field}
            className="composer-input"
            placeholder={active || proposal ? 'Diga o que quer mudar' : 'Escreva sua resposta'}
            confirm-type="send"
            maxlength={1000}
            bindinput={(e) => write(e.detail.value)}
            bindconfirm={(e) => send(e.detail.value)}
          />
          <Tap label="Enviar" className={message.trim() ? 'send' : 'send disabled'} onTap={() => send(message)}>
            <Icon name="up" size={20} tone="white" />
          </Tap>
        </view>
      </Dock>
    </>
  );
}
