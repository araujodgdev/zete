import { score, type Item } from './score';
import { exams, type Store } from './study';

export type Card = {
    year: number;
    day: number;
    lang: string;
    start: number;
    end?: number;
    answers: Record<number, string>;
};

export const book = (c: Pick<Card, 'year' | 'day'>) => exams.filter((e) => e.year === c.year && e.day === c.day);

export const items = (c: Pick<Card, 'lang'>, list: Item[]) =>
    list.filter((i) => !i.language || i.language === c.lang).sort((a, b) => a.number - b.number);

export function result(c: Card, area: string) {
    const list = items(c, book(c).find((e) => e.area === area)!.items);
    return {
        ...score(area, list, (i) => c.answers[i.number]),
        right: list.filter((i) => i.answer && i.answer === c.answers[i.number]).length,
        total: list.filter((i) => i.answer).length,
    };
}

export const cards = (data: Store): Card[] =>
    Object.keys(data)
        .filter((k) => k.startsWith('exam:'))
        .map((k) => data[k])
        .sort((a, b) => b.start - a.start);

export type EssayRecord = { theme: string; body: string; grades: string[]; total: number; at: number };

export const essays = (data: Store): EssayRecord[] =>
    Object.keys(data)
        .filter((k) => k.startsWith('essay:'))
        .sort()
        .reverse()
        .map((k) => data[k]);
