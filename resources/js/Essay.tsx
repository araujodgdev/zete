import { Workbook } from './Workbook';
import { useState } from 'react';
import { today, type Store, type Save } from './study';
import { Camera, ImagePlus, RotateCw, Trash2 } from 'lucide-react';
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
    const [photo, preview] = useState(''),
        [processing, setProcessing] = useState(false),
        [photoError, setPhotoError] = useState('');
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
                    mark(Array(5).fill(''));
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
    return (
        <section className="writing">
            <div className="pageTitle">
                <h1>Redação</h1>
                <span>
                    {essays(data).length} {essays(data).length === 1 ? 'texto registrado' : 'textos registrados'}
                </span>
            </div>
            <div className="deskGrid">
                <div className="flow">
                    <section className="feature Verde manuscript">
                        <div className="featureText">
                            <b>{photo ? 'Foto selecionada' : 'Rascunho'}</b>
                            <h2>{photo ? 'Confira a folha' : 'Escreva ou envie uma foto'}</h2>
                            <label>
                                Tema
                                <input
                                    placeholder="Qual é o tema da redação?"
                                    value={theme}
                                    onChange={(e) => {
                                        title(e.target.value);
                                        save('draft', { body, theme: e.target.value });
                                    }}
                                />
                            </label>
                        </div>
                        <Workbook writing />
                    </section>
                    <section className="module writingSheet">
                        <h2>Seu texto</h2>
                        {!enabled && (
                            <p>
                                A correção automática está desativada. Você pode conferir a foto e registrar suas notas
                                manualmente.
                            </p>
                        )}
                        <div className="capture">
                            {[false, true].map((camera) => (
                                <label className="upload" key={String(camera)}>
                                    {camera ? <Camera /> : <ImagePlus />}
                                    {camera ? 'Tirar foto' : 'Escolher imagem'}
                                    <input
                                        className="sr-only"
                                        disabled={processing}
                                        type="file"
                                        accept={camera ? 'image/*' : 'image/jpeg,image/png,image/webp,image/heic'}
                                        capture={camera ? 'environment' : undefined}
                                        onChange={(e) => {
                                            const f = e.target.files?.[0];
                                            if (f) prepare(f);
                                            e.target.value = '';
                                        }}
                                    />
                                </label>
                            ))}
                        </div>
                        {processing && <p role="status">Preparando imagem…</p>}
                        {photoError && <p role="alert">{photoError}</p>}
                        {photo ? (
                            <>
                                <img src={photo} alt="Prévia da folha de redação" className="essayPreview" />
                                <div className="row">
                                    <button disabled={processing} onClick={() => prepare(photo)}>
                                        <RotateCw /> Girar foto
                                    </button>
                                    <button
                                        disabled={processing}
                                        onClick={() => {
                                            preview('');
                                            setPhotoError('');
                                        }}
                                    >
                                        <Trash2 /> Remover
                                    </button>
                                </div>
                                <small>
                                    Confira a orientação e recorte dados pessoais antes do envio. A foto não fica no
                                    histórico. Informe o tema para pedir a correção.
                                </small>
                            </>
                        ) : (
                            <small>Fotografe a folha inteira, sem sombras. A câmera depende do dispositivo.</small>
                        )}
                        {!photo && (
                            <label>
                                <span className="split">
                                    Texto <small>{body.trim() ? body.trim().split(/\s+/).length : 0} palavras</small>
                                </span>
                                <textarea
                                    placeholder="Comece a escrever ou cole sua redação…"
                                    rows={9}
                                    value={body}
                                    onChange={(e) => {
                                        write(e.target.value);
                                        save('draft', { theme, body: e.target.value });
                                    }}
                                />
                            </label>
                        )}
                        <Lesson
                            key={theme + body + photo.slice(-85)}
                            image={photo ? photo.split(',')[1] : undefined}
                            enabled={enabled}
                            kind="essay"
                            id={
                                !processing && (photo || body.trim()) && theme.trim()
                                    ? theme + '\n' + (photo ? 'Redação na imagem anexa' : body)
                                    : ''
                            }
                            onGrades={(v) => mark(v.map(String))}
                        />
                    </section>
                </div>
                <aside className="flow">
                    <section className="module">
                        <h2>Notas por competência</h2>
                        <p>Preencha ou confira as cinco notas antes de salvar.</p>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                if (!theme.trim()) {
                                    status('Informe o tema no início da página.');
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
                                mark(Array(5).fill(''));
                                title('');
                                write('');
                                preview('');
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
                    </section>
                    <section className="module">
                        <h2>Histórico</h2>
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
                </aside>
            </div>
        </section>
    );
}
