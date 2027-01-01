import raw from '../../data/questions.json';
import topics from '../../data/topics.json';
import exams from '../../data/exams.json';
import { level, type Item } from './score';
export { topics, exams };
export const letters = 'ABCDE'.split('');
export const areas: Record<string, string> = {
    LC: 'Linguagens',
    CH: 'Humanas',
    CN: 'Natureza',
    MT: 'Matemática',
    RE: 'Redação',
};
export const questions = raw.map((q) => {
    const topic = topics.find((t) => t.id === q.topic)!;
    const [year, n] = q.id.split('-').map(Number);
    const exam = exams.find((e) => e.year === year && e.area === topic.area)!;
    const item: Item = exam.items.find((i) => i.number === n)!;
    return { ...q, ...topic, id: q.id, item, year, n, url: exam.booklet_url, level: level(topic.area, item) };
});
export type Q = (typeof questions)[number];
export const day = 86400000;
export const fmt = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 });
export const today = (t = Date.now()) => new Date(t - 3 * 3600000).toISOString().slice(0, 10);
export const shortDate = (t: number) => today(t).split('-').reverse().join('/');
export const count = (n: number, one: string, many: string) => n + ' ' + (n === 1 ? one : many);
export const session = { account: '' };
export async function post(url: string, data: unknown) {
    const res = await fetch('/' + url, {
        method: 'POST',
        headers: {
            'X-Study-Account': session.account,
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'X-XSRF-TOKEN': decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] || ''),
        },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw Error(res.status === 422 ? await res.json() : 'Recarregue a página e entre novamente.');
    return res;
}
export type Entry = { name: string; content: string; revision: number };
export type Store = Record<string, any>;
export type Save = (key: string, value: any) => void;
export const courses = [
    { name: 'Medicina', weights: [2, 1, 3, 2, 2], min: [600, 600, 600, 600, 600], cut: 809.13 },
    { name: 'Engenharia da Computação', weights: [1, 1, 2, 4, 2], min: [400, 400, 500, 550, 500], cut: 814.11 },
];
