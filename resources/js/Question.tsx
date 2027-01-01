import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Content } from './Content';
import Lesson from './Lesson';
import { count, letters, type Q } from './study';
import { Celebration, Zete } from './Zete';

type Props = {
    q: Q;
    submit: (choice: string) => void;
    initial?: string;
    onPick?: (choice: string) => void;
    previous?: string;
    memo?: string;
    note?: (text: string) => void;
    review?: number;
    enabled?: boolean;
    next?: () => void;
    join?: () => void;
};

export default function Question({
    q,
    submit,
    initial = '',
    onPick,
    previous,
    memo = '',
    note,
    review = 3,
    enabled = false,
    next,
    join,
}: Props) {
    const [picked, setPicked] = useState(initial);
    const [done, setDone] = useState(!!initial);
    const [submitted, setSubmitted] = useState(false);
    const [topic, setTopic] = useState(false);
    const Title = join ? 'h2' : 'h1';
    const correct = picked === q.answer;

    function pick(choice: string) {
        setPicked(choice);
        onPick?.(choice);
    }
    function check() {
        if (!picked || done) return;
        setSubmitted(true);
        setDone(true);
        submit(picked);
    }

    const shortcut = useRef<(event: KeyboardEvent) => void>(undefined);
    shortcut.current = (event) => {
        if (join || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
        if ((event.target as Element).closest('textarea, select, button, a, summary, input:not([type=radio])')) return;
        const choice = event.key.toUpperCase();
        if (event.key === 'Enter') {
            if (done) next?.();
            else check();
        } else if (!done && choice.length === 1 && letters.includes(choice)) pick(choice);
    };
    useEffect(() => {
        const listen = (event: KeyboardEvent) => shortcut.current?.(event);
        window.addEventListener('keydown', listen);
        return () => window.removeEventListener('keydown', listen);
    }, []);

    return (
        <article className={'question' + (join ? ' sample' : '')}>
            <div className="statement">
                <header>
                    <Title>Questão {q.n}</Title>
                    <p>
                        {q.subject}, {q.name.toLowerCase()} · {q.level}
                        <a href={q.url} target="_blank" rel="noreferrer">
                            Enem {q.year} <ArrowUpRight size={16} aria-hidden />
                        </a>
                    </p>
                </header>
                {q.body.map((b, i) => (
                    <Content key={i} b={b} label={'Figura ' + (i + 1)} />
                ))}
            </div>
            <div className="answer">
                <fieldset disabled={done}>
                    <legend className="sr-only">Alternativas</legend>
                    {q.options.map((b, i) => {
                        const letter = letters[i];
                        const mark = done ? (letter === q.answer ? 'right' : letter === picked ? 'wrong' : 'off') : '';
                        return (
                            <label key={letter} className={'option ' + mark}>
                                <input
                                    type="radio"
                                    name={'choice-' + q.id}
                                    className="sr-only"
                                    aria-label={letter + ', ' + ('text' in b ? b.text : 'alternativa em imagem')}
                                    checked={picked === letter}
                                    onChange={() => pick(letter)}
                                />
                                <span className="bubble" aria-hidden>
                                    {letter}
                                </span>
                                <div>
                                    <Content b={b} label={'Alternativa ' + letter} />
                                </div>
                            </label>
                        );
                    })}
                </fieldset>
                <div className="dock">
                    {done ? (
                        <>
                            <div role="status" className={'verdict ' + (correct ? 'hit' : 'miss')}>
                                {!join && (correct ? <Celebration submitted={submitted} /> : <Zete mood="curious" />)}
                                <p>
                                    <strong>{correct ? 'Você acertou' : 'A correta é ' + q.answer}</strong>
                                    {!correct && <span>Você marcou {picked}</span>}
                                </p>
                            </div>
                            {join ? (
                                <button type="button" className="primary" onClick={join}>
                                    Salvar na minha conta
                                </button>
                            ) : (
                                next && (
                                    <button key="next" type="button" className="primary" onClick={next}>
                                        Próxima <ArrowRight size={19} aria-hidden />
                                    </button>
                                )
                            )}
                        </>
                    ) : (
                        <button key="check" type="button" className="primary" disabled={!picked} onClick={check}>
                            Conferir resposta
                        </button>
                    )}
                </div>
                {!done && !join && (
                    <p className="hint">
                        <span className="keys">
                            Use as teclas <kbd>A</kbd> a <kbd>E</kbd> e <kbd>Enter</kbd>.
                        </span>
                        {previous && (
                            <button
                                type="button"
                                className="link"
                                onClick={() => {
                                    setPicked(previous);
                                    setDone(true);
                                }}
                            >
                                Ver minha última correção
                            </button>
                        )}
                    </p>
                )}
                {done && !join && !correct && note && (
                    <label className="field memo">
                        Por que errei?
                        <textarea
                            defaultValue={memo}
                            placeholder="Anote para lembrar na revisão"
                            onChange={(event) => note(event.target.value)}
                        />
                        <small>A questão volta em {count(review, 'dia', 'dias')}.</small>
                    </label>
                )}
                {done && !join && enabled && (
                    <section className="tutor">
                        <div className="segmented" role="group" aria-label="Explicação">
                            <button type="button" aria-pressed={!topic} onClick={() => setTopic(false)}>
                                Esta questão
                            </button>
                            <button type="button" aria-pressed={topic} onClick={() => setTopic(true)}>
                                O assunto
                            </button>
                        </div>
                        <div hidden={topic}>
                            <Lesson kind="question" id={q.id} choice={picked} />
                        </div>
                        <div hidden={!topic}>
                            <Lesson kind="topic" id={q.topic} />
                        </div>
                    </section>
                )}
            </div>
        </article>
    );
}
