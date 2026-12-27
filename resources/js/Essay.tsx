import { useState } from 'react';
import { today, type Store, type Save } from './study';
import Lesson from './Lesson';
const skills = [
    'Domínio da escrita formal',
    'Tema e repertório',
    'Organização dos argumentos',
    'Coesão',
    'Proposta de intervenção',
];
export const essays = (d: Store) =>
    Object.keys(d)
        .filter((k) => k.startsWith('essay:'))
        .sort()
        .reverse()
        .map((k) => d[k]);
export default function Essay({ data, save, enabled }: { data: Store; save: Save; enabled: boolean }) {
    const [theme, title] = useState(data.draft?.theme || ''),
        [body, write] = useState(data.draft?.body || ''),
        [grades, mark] = useState<string[]>(Array(5).fill('')),
        [message, status] = useState('');
    const total = grades.reduce((n, v) => n + Number(v), 0);
    return (
        <section className="paper">
            <h1>Redação</h1>
            <label>
                Tema
                <input
                    value={theme}
                    onChange={(e) => {
                        title(e.target.value);
                        save('draft', { body, theme: e.target.value });
                    }}
                />
            </label>
            <label>
                Texto para correção
                <textarea
                    rows={9}
                    value={body}
                    onChange={(e) => {
                        write(e.target.value);
                        save('draft', { theme, body: e.target.value });
                    }}
                />
            </label>
            <Lesson
                key={theme + body}
                enabled={enabled}
                kind="essay"
                id={body.trim() && theme.trim() ? theme + '\n' + body : ''}
                onGrades={(v) => mark(v.map(String))}
            />
            <h3>Notas por competência</h3>
            <p>Preencha ou confira as cinco notas antes de salvar.</p>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    if (!theme.trim()) {
                        status('Informe o tema no início da página.');
                        return;
                    }
                    save('essay:' + Date.now(), { theme, body, grades, total, at: Date.now() });
                    save('draft', {});
                    mark(Array(5).fill(''));
                    title('');
                    write('');
                    status('Nota registrada.');
                }}
            >
                {skills.map((s, i) => (
                    <label key={s} className="grade">
                        {i + 1}. {s}
                        <input
                            type="number"
                            required
                            min={0}
                            max={200}
                            placeholder="0–200"
                            value={grades[i]}
                            onChange={(e) => mark(grades.map((v, j) => (j === i ? e.target.value : v)))}
                        />
                    </label>
                ))}
                <button className="primary">Registrar {total} pontos</button>
                <p role="status">{message}</p>
            </form>
            <h3>Histórico</h3>
            {!essays(data).length && <p>Suas redações corrigidas aparecerão aqui.</p>}
            {essays(data).map((v) => (
                <details key={v.at}>
                    <summary>
                        {today(v.at).split('-').reverse().join('/')} · {v.theme} · {v.total} pontos
                    </summary>
                    <b>{v.grades.join(' + ')}</b>
                    <p className="whitespace-pre-wrap">{v.body}</p>
                </details>
            ))}
        </section>
    );
}
