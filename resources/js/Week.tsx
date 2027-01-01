import { Check } from 'lucide-react';
import { monday, weekday, weekdays, type Task } from './planner';
import { colorOf } from './Brand';
import { day } from './study';

type Props = { tasks: Task[]; offset?: number; studied?: Set<string>; run?: (task: Task) => void };

function progress(task: Task) {
    if (task.next || task.target > 1) return task.done + ' de ' + task.target;
    return task.done ? 'Feito' : 'Por fazer';
}

export default function Week({ tasks, offset = 0, studied, run }: Props) {
    return (
        <ol className="week">
            {weekdays.map((label, i) => {
                const date = new Date(monday + (offset * 7 + i) * day);
                const current = !offset && i === weekday;
                const list = tasks.filter((t) => t.weekday === i);
                const cleared = list.length
                    ? list.every((t) => t.done >= t.target)
                    : studied?.has(date.toISOString().slice(0, 10));
                return (
                    <li key={label} className={list.length ? '' : 'free'} aria-current={current ? 'date' : undefined}>
                        <h3>
                            {label} <span>{date.getUTCDate()}</span>
                            {cleared && (
                                <Check
                                    size={16}
                                    strokeWidth={3}
                                    aria-label={list.length ? 'Dia completo' : 'Você estudou'}
                                />
                            )}
                        </h3>
                        {list.map((task) => {
                            const done = task.done >= task.target;
                            const body = (
                                <>
                                    <b>{task.name === 'Provas' ? 'Simulado' : task.name}</b>
                                    <span>{progress(task)}</span>
                                    <i style={{ width: (100 * task.done) / task.target + '%' }} />
                                </>
                            );
                            const style = 'task ' + colorOf(task.name) + (done ? ' done' : '');
                            return run && !done ? (
                                <button type="button" key={task.name} className={style} onClick={() => run(task)}>
                                    {body}
                                </button>
                            ) : (
                                <div key={task.name} className={style}>
                                    {body}
                                </div>
                            );
                        })}
                    </li>
                );
            })}
        </ol>
    );
}
