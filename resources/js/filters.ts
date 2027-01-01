import type { Q, Store } from './study';

export type Filters = { subject: string; topic: string; level: string; year: string; state: string };
export const noFilters: Filters = { subject: '', topic: '', level: '', year: '', state: '' };

export function matches(q: Q, f: Filters, data: Store) {
    return (
        (!f.subject || q.subject === f.subject) &&
        (!f.topic || q.name === f.topic) &&
        (!f.level || q.level === f.level) &&
        (!f.year || String(q.year) === f.year) &&
        (!f.state || (f.state === 'Não feitas' ? !data[q.id] : !!data[q.id]?.wrong))
    );
}
