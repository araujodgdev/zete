import { questions, today, day, type Store, type Q } from './study';
import { cards } from './Exams';
import { essays } from './Essay';
export const subjects = ['Matemática', 'Física', 'Química', 'Biologia'];
export const weekdays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
export const levels = ['Mista', 'Fácil', 'Média', 'Difícil'];
export type Plan = {
    startWeek?: number;
    goal: string;
    focus: string[];
    days: number[];
    minutes: number;
    level: string;
    date: string;
    essay: boolean;
    exam: boolean;
    review: number;
    topic: string;
};
export type Task = { name: string; target: number; done: number; weekday: number; next?: Q };
export function defaults(data: Store): Plan {
    return {
        goal: 'Preparação para o Enem',
        focus: subjects,
        days: [0, 1, 2, 3, 4],
        minutes: 30,
        level: 'Mista',
        date: data.date || '2027-11-07',
        essay: false,
        exam: false,
        review: 3,
        topic: '',
    };
}
export function valid(p: Plan) {
    return (
        p &&
        typeof p.goal === 'string' &&
        p.goal.trim().length > 0 &&
        p.goal.length <= 200 &&
        Array.isArray(p.days) &&
        p.days.length &&
        p.days.every((x) => Number.isInteger(x) && x >= 0 && x < 7) &&
        new Set(p.days).size === p.days.length &&
        Array.isArray(p.focus) &&
        p.focus.length &&
        p.focus.every((x) => subjects.includes(x)) &&
        new Set(p.focus).size === p.focus.length &&
        levels.includes(p.level) &&
        Number.isInteger(p.minutes) &&
        p.minutes >= 10 &&
        p.minutes <= 240 &&
        Number.isInteger(p.review) &&
        p.review >= 1 &&
        p.review <= 30 &&
        typeof p.date === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(p.date) &&
        Number.isFinite(Date.parse(p.date)) &&
        new Date(p.date).toISOString().slice(0, 10) === p.date &&
        p.date >= today() &&
        p.date < '2036' &&
        typeof p.exam === 'boolean' &&
        typeof p.essay === 'boolean' &&
        (p.topic === '' || questions.some((q) => q.name === p.topic && p.focus.includes(q.subject)))
    );
}
export function readPlan(raw: string): { plan: Plan; reason: string } {
    const payload = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
    if (!valid(payload.plan)) throw Error('O plano veio incompleto. Revise as opções ou tente novamente.');
    const { goal, days, minutes, focus, level, topic, date, exam, essay, review } = payload.plan;
    return {
        plan: {
            goal,
            days: days.sort((a: number, b: number) => a - b),
            minutes,
            focus,
            level,
            topic,
            date,
            exam,
            essay,
            review,
        },
        reason: typeof payload.reason === 'string' ? payload.reason.slice(0, 500) : '',
    };
}
export const weekday = (new Date(today()).getUTCDay() + 6) % 7;
export const monday = Date.parse(today()) - weekday * day;
export const displayDate = (t: number) =>
    new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'UTC' });
export function agenda(p: Plan, data: Store, offset = 0) {
    const start = monday + offset * 7 * day;
    const within = (ms: number) => ms >= start + 10800000 && ms < start + 7 * day + 10800000;
    const tasks: Task[] = [];
    const pool = questions.filter((q) => p.focus.includes(q.subject));
    const attempts = pool.filter((q) => data[q.id] && within(data[q.id].at));
    const ready = pool.filter((q) => !data[q.id] || !within(data[q.id].at));
    const rank = (q: Q) =>
        Number(q.name === p.topic) * 100 +
        Number(q.level === p.level) * 10 +
        Number(!data[q.id]) * 5 +
        Number(q.name === attempts.find((x) => data[x.id].choice !== x.answer)?.name);
    const sorted = ready.sort((a, b) => rank(b) - rank(a) || (data[a.id]?.at || 0) - (data[b.id]?.at || 0));
    const active = p.days.filter((d) => start + d * day <= Date.parse(p.date));
    const sequence = p.focus.slice();
    if (p.topic) {
        const first = pool.find((q) => q.name === p.topic)?.subject;
        if (first) sequence.sort((a, b) => Number(b === first) - Number(a === first));
    }
    const remaining: Record<string, number> = {};
    for (const subject of sequence) remaining[subject] = attempts.filter((q) => q.subject === subject).length;
    const allocated: Record<string, number> = {};
    const weekly = Math.floor(p.minutes / 5);
    active.forEach((d, i) => {
        const rotation =
            sequence.length > p.days.length
                ? Math.max(0, Math.floor((start - (p.startWeek || monday)) / (7 * day))) * p.days.length
                : 0;
        const name = sequence[(rotation + i) % sequence.length];
        const target = Math.min(
            weekly,
            Math.max(0, pool.filter((q) => q.subject === name).length - (allocated[name] || 0)),
        );
        if (target) {
            const done = Math.min(remaining[name], target);
            remaining[name] -= done;
            allocated[name] = (allocated[name] || 0) + target;
            tasks.push({ name, weekday: d, target, done, next: sorted.find((q) => q.subject === name) });
        }
    });
    if (active.length && p.essay)
        tasks.push({
            name: 'Redação',
            target: 1,
            done: Number(essays(data).some((v) => within(v.at))),
            weekday: active[active.length - 1],
        });
    if (active.length && p.exam)
        tasks.push({
            name: 'Provas',
            target: 1,
            done: Number(cards(data).some((c) => c.end && within(c.end))),
            weekday: active[active.length - 1],
        });
    return tasks;
}
export function completion(tasks: Task[]) {
    const total = tasks.reduce((sum, t) => sum + t.target, 0),
        done = tasks.reduce((sum, t) => sum + t.done, 0);
    return { total, done, percent: total ? Math.round((100 * done) / total) : 0 };
}
