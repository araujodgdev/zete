import { Zete } from './Zete';
import { ArrowUpRight } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { letters, type Q } from './study';
import Lesson from './Lesson';
type Block = {
    type?: string;
    src?: string;
    text?: string;
    alt?: string;
    width?: number;
    height?: number;
    items?: string[];
    rows?: string[][];
};
function rich(s = ''): React.ReactNode {
    const chars = s.replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0').split('');
    function group(): React.ReactNode[] {
        const out: React.ReactNode[] = [];
        while (chars.length) {
            const c = chars.shift();
            if (c === '}') break;
            if (c === '\\' && chars.slice(0, 5).join('') === 'frac{') {
                chars.splice(0, 5);
                const a = group();
                chars.shift();
                out.push(
                    <span className="fraction" key={out.length}>
                        <span>{a}</span>
                        <span>{group()}</span>
                    </span>,
                );
            } else if ((c === '_' || c === '^') && chars[0] === '{') {
                chars.shift();
                out.push(c === '_' ? <sub key={out.length}>{group()}</sub> : <sup key={out.length}>{group()}</sup>);
            } else out.push(c);
        }
        return out;
    }
    return group();
}
function Content({ b, label }: { b: Block; label: string }) {
    if (b.src) return <img src={'/figuras/' + b.src} alt={b.alt || label} width={b.width} height={b.height} />;
    if (b.rows)
        return (
            <table>
                <tbody>
                    {b.rows.map((row, i) => (
                        <tr key={i}>
                            {row.map((s, j) => (i ? <td key={j}>{rich(s)}</td> : <th key={j}>{rich(s)}</th>))}
                        </tr>
                    ))}
                </tbody>
            </table>
        );
    if (b.items)
        return (
            <ul>
                {b.items.map((s, i) => (
                    <li key={i}>{rich(s)}</li>
                ))}
            </ul>
        );
    return <p className={b.type}>{rich(b.text)}</p>;
}
export default function Question({
    review = 3,
    onPick,
    previous,
    memoText = '',
    q,
    submit,
    initial = '',
    next,
    note,
    enabled,
    join,
}: {
    review?: number;
    onPick?: (a: string) => void;
    previous?: string;
    memoText?: string;
    q: Q;
    submit: (a: string) => void;
    initial?: string;
    next?: () => void;
    note?: (s: string) => void;
    enabled: boolean;
    join?: () => void;
}) {
    const [picked, pick] = useState(initial),
        [done, finish] = useState(!!initial),
        [memo, setMemo] = useState(memoText),
        [topic, setTopic] = useState(false);
    const feedback = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (done && !join && !initial) feedback.current?.scrollIntoView({ block: 'start' });
    }, [done, initial, join]);
    const correct = picked === q.answer;
    return (
        <div className="paper">
            <div className="questionHead">
                <h2>Questão {q.n}</h2>
                <a href={q.url} target="_blank" rel="noreferrer">
                    Enem {q.year} <ArrowUpRight aria-hidden size={16} style={{ display: 'inline' }} />
                </a>
            </div>
            <div className="meta">
                {q.subject} · {q.name} · {q.level}
            </div>
            <div className="print">
                {q.body.map((b, i) => (
                    <Content key={i} b={b} label={'Figura ' + (i + 1)} />
                ))}
            </div>
            <div className="answerChoices">
                <fieldset disabled={done}>
                    <legend className="sr-only">Escolha uma alternativa</legend>
                    {q.options.map((b, i) => {
                        const l = letters[i];
                        return (
                            <label
                                key={l}
                                className={
                                    'option ' + (done ? (l === q.answer ? 'right' : l === picked ? 'wrong' : '') : '')
                                }
                            >
                                <input
                                    type="radio"
                                    name="choice"
                                    aria-label={l + ' · ' + ('text' in b ? b.text : 'Alternativa em imagem')}
                                    value={l}
                                    checked={picked === l}
                                    onChange={() => {
                                        pick(l);
                                        onPick?.(l);
                                    }}
                                />
                                <span>{l}</span>
                                <div>
                                    <Content b={b} label={'Alternativa ' + l} />
                                </div>
                                {done && q.answer === l && <em>Correta</em>}
                            </label>
                        );
                    })}
                </fieldset>
                {!done && (
                    <button
                        type="button"
                        className="primary"
                        disabled={!picked}
                        onClick={() => {
                            finish(true);
                            submit(picked);
                        }}
                    >
                        Conferir resposta
                    </button>
                )}
            </div>
            {!done && !join && enabled && (
                <small className="afterAnswer">Depois de responder, você pode pedir a resolução ao Claude.</small>
            )}
            {previous && !done && (
                <button
                    className="line"
                    onClick={() => {
                        pick(previous);
                        finish(true);
                    }}
                >
                    Ver última correção
                </button>
            )}
            {done && (
                <>
                    <div ref={feedback} role="status" className={correct ? 'correction success' : 'correction'}>
                        {!join && (
                            <span aria-hidden="true">
                                <Zete mood={correct ? 'proud' : 'curious'} />
                            </span>
                        )}
                        {correct ? 'Acertou!' : `Você marcou ${picked}. A correta é ${q.answer}.`}
                    </div>
                    {join ? (
                        <button className="primary" onClick={join}>
                            Criar conta e salvar resposta
                        </button>
                    ) : (
                        <>
                            <div className="tutorModes" aria-label="Ajuda com a questão">
                                <button aria-pressed={!topic} onClick={() => setTopic(false)}>
                                    Resolução
                                </button>
                                <button aria-pressed={topic} onClick={() => setTopic(true)}>
                                    Assunto
                                </button>
                            </div>
                            {[false, true].map((t) => (
                                <div key={String(t)} hidden={t !== topic}>
                                    <Lesson
                                        enabled={enabled}
                                        kind={t ? 'topic' : 'question'}
                                        id={t ? q.topic : q.id}
                                        choice={picked}
                                    />
                                </div>
                            ))}
                            {!correct && note && (
                                <label>
                                    Por que errei?
                                    <textarea
                                        value={memo}
                                        onChange={(e) => {
                                            setMemo(e.target.value);
                                            note(e.target.value);
                                        }}
                                    />
                                    <small>
                                        Revisão em {review} {review === 1 ? 'dia' : 'dias'}.
                                    </small>
                                </label>
                            )}
                            <div className="row">
                                {next && (
                                    <button className="primary" onClick={next}>
                                        Próxima questão
                                    </button>
                                )}
                            </div>
                        </>
                    )}
                </>
            )}
        </div>
    );
}
