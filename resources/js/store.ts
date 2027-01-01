import { useEffect, useRef, useState } from 'react';
import { post, type Entry, type Q, type Store } from './study';

export function useStore(account: number | undefined, entries: Entry[]) {
    const prefix = 'study:' + account + ':';
    const pending = () => Object.keys(localStorage).filter((k) => k.startsWith(prefix));
    const [status, report] = useState('');
    const flight = useRef<Promise<void> | undefined>(undefined);
    const timer = useRef(0);
    const [data, update] = useState<Store>(() => {
        const map = new Map((entries || []).map((e) => [e.name, e]));
        for (const key of pending()) {
            const row = JSON.parse(localStorage[key]);
            if ((map.get(row.name)?.revision || 0) < row.revision) map.set(row.name, row);
        }
        return Object.fromEntries([...map.values()].map((e) => [e.name, JSON.parse(e.content)]));
    });

    async function upload() {
        try {
            for (const key of pending()) {
                const value = localStorage[key];
                if (!value) continue;
                await post('salvar', JSON.parse(value));
                if (localStorage[key] === value) localStorage.removeItem(key);
            }
            report('');
        } catch {
            report(
                navigator.onLine
                    ? 'Não foi possível sincronizar. Confira sua conta e recarregue a página.'
                    : 'Sem conexão. Suas alterações estão neste aparelho.',
            );
        }
    }

    function sync() {
        if (!account) return Promise.resolve();
        flight.current ??= upload().finally(() => (flight.current = undefined));
        return flight.current;
    }

    async function flush() {
        await flight.current;
        await sync();
    }

    function save(name: string, value: any) {
        update((d) => ({ ...d, [name]: value }));
        localStorage[prefix + name] = JSON.stringify({
            name,
            content: JSON.stringify(value),
            revision: Math.floor((performance.timeOrigin + performance.now()) * 1000),
        });
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => void sync(), 400);
    }

    function answer(question: Q, choice: string) {
        const old = data[question.id];
        save(question.id, {
            first: old?.first || choice,
            choice,
            at: Date.now(),
            count: (old?.count || 0) + 1,
            wrong: (old?.wrong || 0) + Number(choice !== question.answer),
        });
    }

    useEffect(() => {
        const retry = setInterval(() => void sync(), 9000);
        const online = () => void sync();
        window.addEventListener('online', online);
        online();
        return () => {
            clearInterval(retry);
            window.removeEventListener('online', online);
        };
    }, []);

    return { data, save, answer, status, report, flush };
}
