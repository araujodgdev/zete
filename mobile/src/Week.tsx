import { monday, weekday, weekdays, type Task } from '../../resources/js/planner.js';
import { colorOf, day, questions } from './bank.js';
import { useDesk } from './desk.js';
import { Icon } from './Icon.js';
import { Chevron, Tap } from './ui.js';

const poolFor = (subject: string, topic: string, level: string) =>
  questions
    .filter((q) => q.subject === subject && (!topic || q.name === topic) && (!level || q.level === level))
    .map((q) => q.id);

/** Opens whatever a task of the plan asks for. */
export function useTask() {
  const { data, tab, practice } = useDesk();
  return (task: Task) => {
    if (!task.next) return tab(task.name === 'Redação' ? 'redacao' : 'provas');
    const { id, subject, name, level } = task.next;
    const plan = data.plan;
    practice(subject, poolFor(subject, plan?.topic === name ? name : '', plan?.level === level ? level : ''), id);
  };
}

const titleOf = (task: Task) => (task.name === 'Provas' ? 'Simulado' : task.name);

function progressOf(task: Task) {
  if (task.next || task.target > 1) return `${task.done} de ${task.target}`;
  return task.done ? 'Feito' : 'Por fazer';
}

type TaskProps = { task: Task; first?: boolean; run?: (task: Task) => void; when?: string };

export function TaskRow({ task, first, run, when }: TaskProps) {
  const done = task.done >= task.target;
  const body = (
    <>
      <view className={`task-bar ${colorOf(task.name)}`} />
      <view className="row-body">
        <text className="row-title">{titleOf(task)}</text>
        {when ? <text className="secondary">{when}</text> : null}
      </view>
      <text className="row-side">{progressOf(task)}</text>
      {done ? (
        <view className="row-check">
          <Icon name="check" size={18} tone="accent" />
        </view>
      ) : run ? (
        <Chevron />
      ) : null}
    </>
  );
  const className = first ? 'row' : 'row divided';
  return run && !done ? (
    <Tap label={`${titleOf(task)}, ${when ?? ''} ${progressOf(task)}`} className={className} onTap={() => run(task)}>
      {body}
    </Tap>
  ) : (
    <view className={className}>{body}</view>
  );
}

type StripProps = { tasks: Task[]; studied?: Set<string>; picked: number; pick: (day: number) => void };

/** Seven days at a glance: a full circle is a finished day, a dot is work waiting. */
export function Strip({ tasks, studied, picked, pick }: StripProps) {
  return (
    <view className="strip">
      {weekdays.map((label, i) => {
        const date = new Date(monday + i * day);
        const list = tasks.filter((t) => t.weekday === i);
        const clear = list.length ? list.every((t) => t.done >= t.target) : studied?.has(date.toISOString().slice(0, 10));
        const state = `${clear ? ' clear' : ''}${i === weekday ? ' now' : ''}${i === picked ? ' picked' : ''}`;
        return (
          <Tap
            key={label}
            label={`${label} ${date.getUTCDate()}${clear ? ', dia completo' : list.length ? ', com tarefas' : ''}`}
            className="strip-day"
            selected={i === picked}
            onTap={() => pick(i)}
          >
            <text className={i === weekday ? 'strip-label now' : 'strip-label'}>{label}</text>
            <view className={`strip-date${state}`}>
              <text className={`strip-number${state}`}>{`${date.getUTCDate()}`}</text>
            </view>
            <view className={list.length && !clear ? 'strip-dot' : 'strip-dot none'} />
          </Tap>
        );
      })}
    </view>
  );
}

/** The whole week as a list, one row per task. */
export function Week({ tasks, offset = 0, run }: { tasks: Task[]; offset?: number; run?: (task: Task) => void }) {
  return (
    <view className="group">
      {tasks.map((task, i) => {
        const date = new Date(monday + (offset * 7 + task.weekday) * day).getUTCDate();
        const now = !offset && task.weekday === weekday;
        return (
          <TaskRow
            key={`${task.name}${task.weekday}`}
            task={task}
            first={!i}
            run={run}
            when={now ? 'Hoje' : `${weekdays[task.weekday]} ${date}`}
          />
        );
      })}
    </view>
  );
}
