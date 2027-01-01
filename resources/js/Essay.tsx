import { Camera, ImagePlus, RotateCw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Lesson from './Lesson';
import { essays } from './records';
import { count, shortDate, type Save, type Store } from './study';

const skills = [
    'Domínio da escrita formal',
    'Tema e repertório',
    'Organização dos argumentos',
    'Coesão',
    'Proposta de intervenção',
];
const steps = ['0', '40', '80', '120', '160', '200'];
const blank = () => skills.map(() => '');

export default function Essay({ data, save, enabled }: { data: Store; save: Save; enabled: boolean }) {
    const [theme, title] = useState(data.draft?.theme || '');
    const [body, write] = useState(data.draft?.body || '');
    const [grades, mark] = useState<string[]>(blank);
    const [message, status] = useState('');
    const [photo, preview] = useState('');
    const [processing, setProcessing] = useState(false);
    const [photoError, setPhotoError] = useState('');

    async function prepare(file: File | string) {
        setProcessing(true);
        setPhotoError('');
        try {
            if (typeof file !== 'string' && file.size > 20 * 1024 * 1024) throw Error('Escolha uma foto de até 20 MB.');
            const bitmap = await createImageBitmap(
                typeof file === 'string'
                    ? new Blob([Uint8Array.from(atob(file.split(',')[1]), (c) => c.charCodeAt(0))], {
                          type: 'image/jpeg',
                      })
                    : file,
            );
            const rotate = typeof file === 'string';
            const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.round((rotate ? bitmap.height : bitmap.width) * scale);
            canvas.height = Math.round((rotate ? bitmap.width : bitmap.height) * scale);
            const ctx = canvas.getContext('2d')!;
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            if (rotate) {
                ctx.translate(canvas.width, 0);
                ctx.rotate(Math.PI / 2);
            }
            ctx.drawImage(bitmap, 0, 0, bitmap.width * scale, bitmap.height * scale);
            bitmap.close();
            for (const quality of [0.9, 0.8, 0.7, 0.55, 0.42]) {
                const url = canvas.toDataURL('image/jpeg', quality);
                if (url.length <= 860000) {
                    preview(url);
                    mark(blank());
                    return;
                }
            }
            throw Error('A imagem ficou muito grande. Fotografe apenas a folha.');
        } catch (e) {
            setPhotoError(
                e instanceof DOMException
                    ? 'Não consegui ler o arquivo. Escolha uma foto em JPG, PNG ou WebP.'
                    : (e as Error).message,
            );
        } finally {
            setProcessing(false);
        }
    }
    const total = grades.reduce((n, v) => n + Number(v), 0);
    const words = body.trim() ? body.trim().split(/\s+/).length : 0;
    const past = essays(data);

    return (
        <>
            <h1>Redação</h1>
            <div className="writing">
                <section>
                    <label className="field">
                        Tema
                        <input
                            placeholder="Cole aqui a frase do tema"
                            value={theme}
                            onChange={(event) => {
                                title(event.target.value);
                                save('draft', { body, theme: event.target.value });
                            }}
                        />
                    </label>
                    {photo ? (
                        <figure>
                            <img src={photo} alt="Sua folha de redação" />
                            <figcaption>
                                <button
                                    type="button"
                                    className="link"
                                    disabled={processing}
                                    onClick={() => void prepare(photo)}
                                >
                                    <RotateCw size={18} aria-hidden /> Girar
                                </button>
                                <button
                                    type="button"
                                    className="link"
                                    disabled={processing}
                                    onClick={() => {
                                        preview('');
                                        setPhotoError('');
                                    }}
                                >
                                    <Trash2 size={18} aria-hidden /> Remover
                                </button>
                                <small>A foto não fica salva. Corte dados pessoais antes de enviar.</small>
                            </figcaption>
                        </figure>
                    ) : (
                        <label className="field manuscript">
                            <span>
                                Texto <small>{count(words, 'palavra', 'palavras')}</small>
                            </span>
                            <textarea
                                placeholder="Escreva ou cole sua redação"
                                value={body}
                                onChange={(event) => {
                                    write(event.target.value);
                                    save('draft', { theme, body: event.target.value });
                                }}
                            />
                        </label>
                    )}
                    <div className="actions">
                        {[false, true].map((camera) => (
                            <label className={camera ? 'secondary camera' : 'secondary'} key={String(camera)}>
                                {camera ? <Camera size={19} aria-hidden /> : <ImagePlus size={19} aria-hidden />}
                                {camera ? 'Fotografar folha' : photo ? 'Trocar foto' : 'Enviar foto da folha'}
                                <input
                                    className="sr-only"
                                    disabled={processing}
                                    type="file"
                                    accept={camera ? 'image/*' : 'image/jpeg,image/png,image/webp,image/heic'}
                                    capture={camera ? 'environment' : undefined}
                                    onChange={(event) => {
                                        const file = event.target.files?.[0];
                                        if (file) void prepare(file);
                                        event.target.value = '';
                                    }}
                                />
                            </label>
                        ))}
                    </div>
                    {processing && <p role="status">Preparando a imagem…</p>}
                    {photoError && <p role="alert">{photoError}</p>}
                    {enabled && (
                        <Lesson
                            key={theme + body + photo.slice(-85)}
                            kind="essay"
                            image={photo ? photo.split(',')[1] : undefined}
                            id={
                                !processing && (photo || body.trim()) && theme.trim()
                                    ? theme + '\n' + (photo ? 'Redação na imagem anexa' : body)
                                    : ''
                            }
                            onGrades={(values) => mark(values.map(String))}
                        />
                    )}
                </section>

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (!theme.trim()) {
                            status('Informe o tema antes de registrar.');
                            return;
                        }
                        save('essay:' + Date.now(), {
                            theme,
                            body: photo ? 'Correção a partir de foto' : body,
                            grades,
                            total,
                            at: Date.now(),
                        });
                        save('draft', {});
                        mark(blank());
                        title('');
                        write('');
                        preview('');
                        status('Nota registrada.');
                    }}
                >
                    <header className="heading">
                        <h2>Notas</h2>
                        <p>
                            <strong>{total}</strong> de 1000
                        </p>
                    </header>
                    {skills.map((skill, i) => (
                        <fieldset key={skill} className="segmented grade">
                            <legend>{skill}</legend>
                            {steps.map((value) => (
                                <label key={value}>
                                    <input
                                        type="radio"
                                        name={'grade-' + i}
                                        className="sr-only"
                                        required
                                        checked={grades[i] === value}
                                        onChange={() => mark(grades.map((v, j) => (j === i ? value : v)))}
                                    />
                                    {value}
                                </label>
                            ))}
                        </fieldset>
                    ))}
                    <button className="primary">Registrar nota</button>
                    <p role="status">{message}</p>
                </form>
            </div>

            {past.length > 0 && (
                <section>
                    <header className="heading">
                        <h2>Redações anteriores</h2>
                    </header>
                    <ul className="topics essays">
                        {past.map((v) => (
                            <li key={v.at}>
                                <details>
                                    <summary>
                                        <b>{v.theme}</b>
                                        <span>{shortDate(v.at)}</span>
                                        <strong>{v.total}</strong>
                                    </summary>
                                    <p>{v.grades.map((g, i) => `${skills[i]}: ${g}`).join(' · ')}</p>
                                    <p className="raw">{v.body}</p>
                                </details>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </>
    );
}
