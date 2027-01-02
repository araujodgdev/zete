import { day, questions, type Question, type Store } from './bank.js';

export type Drill = { title: string; pool: string[]; id: string; right: number; total: number };

/** The first choice feeds the score estimate, and the last one decides what comes back as review. */
export function record(data: Store, q: Question, choice: string, at: number) {
  const old = data[q.id];
  return {
    first: old?.first ?? choice,
    choice,
    at,
    count: (old?.count ?? 0) + 1,
    wrong: (old?.wrong ?? 0) + Number(choice !== q.answer),
  };
}

export const answered = (data: Store, list: Question[]) => list.filter((q) => data[q.id]);
export const isRight = (data: Store, q: Question) => data[q.id]?.choice === q.answer;

/** Mistakes come back once the review interval of the plan has passed. */
export function due(data: Store, now = Date.now()) {
  const wait = (data.plan?.review ?? 3) * day;
  return answered(data, questions).filter((q) => !isRight(data, q) && now - data[q.id].at >= wait);
}

export function begin(title: string, pool: string[], data: Store, first?: string): Drill {
  return { title, pool, id: first ?? pool.find((id) => !data[id]) ?? pool[0], right: 0, total: 0 };
}

/** The next question in the pool: new ones first, then the ones still wrong. Undefined once all are right. */
export function following(drill: Drill, data: Store, list: Question[]): Question | undefined {
  const at = drill.pool.indexOf(drill.id);
  const order = [...drill.pool.slice(at + 1), ...drill.pool.slice(0, at)]
    .map((id) => list.find((q) => q.id === id)!)
    .filter(Boolean);
  return order.find((q) => !data[q.id]) ?? order.find((q) => !isRight(data, q));
}
