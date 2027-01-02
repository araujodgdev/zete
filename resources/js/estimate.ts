import { book, cards, essays, result } from './records';
import { score } from './score';
import { areas, count, questions, topics, type Store } from './study';

export const keys = Object.keys(areas);
export type Estimate = { value: number; error: number; source: string };

export function estimates(data: Store): (Estimate | null)[] {
    return keys.map((area) => {
        if (area === 'RE') {
            const last = essays(data)[0];
            return last ? { value: last.total, error: 0, source: 'Última redação' } : null;
        }
        const exam = cards(data)
            .filter((c) => c.end && book(c).some((e) => e.area === area))
            .sort((a, b) => b.end! - a.end!)[0];
        if (exam) return { ...result(exam, area), source: 'Prova de ' + exam.year };
        const pool = questions.filter((q) => data[q.id] && q.area === area && q.item.a != null);
        if (pool.length < 10) return null;
        const first = new Map(pool.map((q) => [q.item, data[q.id].first]));
        return {
            ...score(
                area,
                pool.map((q) => q.item),
                (i) => first.get(i),
            ),
            source: count(pool.length, 'questão', 'questões') + ' do treino',
        };
    });
}

/** Topics with mistakes, the worst first. */
export function mistakes(data: Store) {
    return topics
        .map((t) => {
            const list = questions.filter((q) => data[q.id] && q.topic === t.id);
            return {
                ...t,
                done: list.length,
                right: list.filter((q) => data[q.id].first === q.answer).length,
                missed: list.filter((q) => data[q.id].wrong),
            };
        })
        .filter((t) => t.missed.length)
        .sort((a, b) => b.missed.length - a.missed.length || a.right / a.done - b.right / b.done);
}
