import { lazy, Suspense, useState } from 'react';
import { post } from './study';

const Markdown = lazy(() => import('./Markdown'));

type Props = {
    kind: 'question' | 'topic' | 'essay';
    id: string;
    choice?: string;
    image?: string;
    onGrades?: (grades: number[]) => void;
};

export default function Lesson({ kind, id, choice = '', image, onGrades }: Props) {
    const [history, setHistory] = useState<string[]>([]);
    const [question, setQuestion] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const started = history.length > 0;

    async function ask(prompt: string) {
        if (busy) return;
        setBusy(true);
        setError('');
        try {
            const res = await post('claude', {
                kind,
                id,
                choice,
                image,
                history: history.join('\n'),
                question: prompt,
            });
            const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
            let answer = '';
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                answer += value;
                setHistory([...history, prompt, answer]);
            }
            if (!answer || answer.includes('[Resposta interrompida'))
                throw Error('Resposta interrompida. Tente novamente.');
            const grades = answer
                .match(/Notas:\s*([\d ,]+)/i)?.[1]
                .split(',')
                .map(Number);
            if (grades?.length === 5 && grades.every((g) => g >= 0 && g <= 200 && g % 40 === 0)) onGrades?.(grades);
            setQuestion('');
        } catch (e) {
            setError(navigator.onLine ? (e as Error).message : 'Sem conexão. Reconecte e tente de novo.');
        } finally {
            setBusy(false);
        }
    }

    const begin = {
        question: 'Explicar minha resposta',
        topic: 'Explicar o assunto',
        essay: image ? 'Enviar foto para correção' : 'Corrigir com o Claude',
    }[kind];

    return (
        <form
            className="lesson"
            onSubmit={(event) => {
                event.preventDefault();
                void ask(question);
            }}
        >
            {history.map((text, i) =>
                i % 2 ? (
                    <div key={i} className="prose">
                        <Suspense fallback={<p className="raw">{text}</p>}>
                            <Markdown text={text} />
                        </Suspense>
                    </div>
                ) : (
                    text && (
                        <p key={i} className="mine">
                            {text}
                        </p>
                    )
                ),
            )}
            {started && !busy && kind !== 'essay' && (
                <div className="chips">
                    {['Explique de outro jeito', 'Mostre um exemplo'].map((text) => (
                        <button type="button" key={text} onClick={() => void ask(text)}>
                            {text}
                        </button>
                    ))}
                </div>
            )}
            {started && (
                <input
                    required
                    aria-label="Sua pergunta"
                    placeholder="Pergunte sobre a explicação"
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                />
            )}
            <button disabled={busy || !id} className="secondary">
                {busy ? 'Escrevendo…' : started ? 'Perguntar' : begin}
            </button>
            {error && <p role="alert">{error}</p>}
            {!started && <small>Até 20 pedidos por dia. O conteúdo é enviado à Anthropic.</small>}
        </form>
    );
}
