import { useState } from 'react';
import Markdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { post } from './study';
export default function Lesson({
    image,
    kind,
    id,
    choice = '',
    enabled,
    onGrades,
}: {
    image?: string;
    kind: string;
    id: string;
    choice?: string;
    enabled: boolean;
    onGrades?: (v: number[]) => void;
}) {
    const [history, setHistory] = useState<string[]>([]),
        [question, setQuestion] = useState(''),
        [busy, setBusy] = useState(false),
        [error, setError] = useState('');
    async function ask(prompt = question) {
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
    return (
        <section className="lesson">
            <h3>
                {kind === 'question'
                    ? 'Resolva com o Claude'
                    : kind === 'topic'
                      ? 'Entenda o assunto'
                      : 'Correção com o Claude'}
            </h3>
            {enabled && kind === 'question' && !history.length && (
                <p>Acompanhe a resolução passo a passo a partir da sua escolha, a alternativa {choice}.</p>
            )}
            {history.map((msg, i) =>
                i % 2 ? (
                    <article key={i}>
                        <Markdown
                            remarkPlugins={[remarkMath]}
                            rehypePlugins={[rehypeKatex]}
                            skipHtml
                            disallowedElements={['img']}
                        >
                            {msg}
                        </Markdown>
                    </article>
                ) : (
                    <strong key={i}>{msg}</strong>
                ),
            )}
            {!enabled ? (
                <p>
                    A {kind === 'essay' ? 'correção por IA' : 'explicação por IA'} precisa da chave da Anthropic no
                    servidor. {kind === 'essay' ? 'Você pode registrar as notas abaixo.' : ''}
                </p>
            ) : (
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        ask();
                    }}
                >
                    {history.length > 0 && !busy && kind !== 'essay' && (
                        <div className="choices">
                            {['Explique de outro jeito', 'Mostre um exemplo'].map((q) => (
                                <button type="button" key={q} onClick={() => ask(q)}>
                                    {q}
                                </button>
                            ))}
                        </div>
                    )}
                    {history.length > 0 && (
                        <input
                            required
                            aria-label="Sua pergunta"
                            placeholder="Continue perguntando"
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                        />
                    )}
                    <button disabled={busy || !id} className="primary">
                        {busy
                            ? 'Escrevendo…'
                            : history.length
                              ? 'Perguntar'
                              : kind === 'essay'
                                ? image
                                    ? 'Enviar foto e corrigir'
                                    : 'Corrigir pela matriz do Enem'
                                : kind === 'topic'
                                  ? 'Estudar o assunto'
                                  : 'Explicar minha resposta'}
                    </button>
                    <small>Até 20 pedidos por dia. O conteúdo é enviado à Anthropic.</small>
                </form>
            )}
            {error && <p role="alert">{error}</p>}
        </section>
    );
}
