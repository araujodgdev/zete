import { Workbook } from './Workbook';
import { ArrowUpRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { score, type Item } from './score';
import { session, exams, areas, letters, fmt, type Store, type Save } from './study';
export type Card = {
    year: number;
    day: number;
    lang: string;
    start: number;
    end?: number;
    answers: Record<number, string>;
};
export const book = (c: Card) => exams.filter((e) => e.year === c.year && e.day === c.day);
export const items = (c: Card, list: Item[]) => list.filter((i) => !i.language || i.language === c.lang);
export function result(c: Card, area: string) {
    const list = items(c, book(c).find((e) => e.area === area)!.items);
    return {
        ...score(area, list, (i) => c.answers[i.number]),
        right: list.filter((i) => i.answer && i.answer === c.answers[i.number]).length,
        total: list.filter((i) => i.answer).length,
    };
}
export const cards = (data: Store): Card[] =>
    Object.keys(data)
        .filter((k) => k.startsWith('exam:'))
        .map((k) => data[k])
        .sort((a, b) => b.start - a.start);
export default function Exams({ data, save }: { data: Store; save: Save }) {
    const [year, setYear] = useState(2025),
        [day, setDay] = useState(1),
        [lang, language] = useState('en'),
        [ask, confirm] = useState(false),
        [now, tick] = useState(Date.now());
    const active = 'activeExam:' + session.account;
    const [key, select] = useState(sessionStorage[active] || '');
    useEffect(() => {
        if (!key) return;
        const position = active + key;
        const track = () => (sessionStorage[position] = scrollY);
        scrollTo(0, Number(sessionStorage[position] || 0));
        window.addEventListener('scroll', track);
        return () => window.removeEventListener('scroll', track);
    }, [key]);
    useEffect(() => {
        const timer = setInterval(() => tick(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);
    function show(id: string) {
        sessionStorage[active] = id;
        select(id);
        confirm(false);
        window.scrollTo(0, 0);
    }
    const c: Card = data[key];
    if (!c) {
        const papers = book({ year, day } as Card);
        return (
            <section className="examHub">
                <div className="pageTitle">
                    <h1>Provas</h1>
                    <span>Caderno azul do Inep</span>
                </div>
                <div className="deskGrid">
                    <div className="flow">
                        <div className="feature Azul">
                            <div className="featureText">
                                <b>{day}º dia</b>
                                <h2>Enem {year}</h2>
                                <p>{papers.map((e) => areas[e.area]).join(' e ')} · 90 questões</p>
                                <a className="primary" href={papers[0].booklet_url} rel="noreferrer" target="_blank">
                                    Abrir PDF <ArrowUpRight size={18} />
                                </a>
                            </div>
                            <Workbook />
                        </div>
                        <section className="module">
                            <h2>Cartão-resposta</h2>
                            <div className="grid grid-cols-2 gap-4">
                                <label>
                                    Ano
                                    <select value={year} onChange={(e) => setYear(+e.target.value)}>
                                        {[...new Set(exams.map((e) => e.year))].map((y) => (
                                            <option key={y}>{y}</option>
                                        ))}
                                    </select>
                                </label>
                                <label>
                                    Dia
                                    <select value={day} onChange={(e) => setDay(+e.target.value)}>
                                        <option value={1}>1º dia</option>
                                        <option value={2}>2º dia</option>
                                    </select>
                                </label>
                            </div>
                            {papers.some((e) => e.items.some((i) => 'language' in i)) && (
                                <label>
                                    Língua estrangeira
                                    <select value={lang} onChange={(e) => language(e.target.value)}>
                                        <option value="en">Inglês</option>
                                        <option value="es">Espanhol</option>
                                    </select>
                                </label>
                            )}

                            <p>Abra o caderno antes de começar. O tempo continua correndo se você sair.</p>
                            <button
                                className="primary"
                                onClick={() => {
                                    const start = Date.now();
                                    save('exam:' + start, { year, day, lang, start, answers: {} });
                                    show('exam:' + start);
                                }}
                            >
                                Iniciar cronômetro
                            </button>
                        </section>
                    </div>
                    <aside className="module">
                        <h2>Minhas provas</h2>
                        {!cards(data).length && (
                            <p>
                                Ao iniciar o cronômetro, você poderá retomar a prova aqui e consultar a nota ao
                                terminar.
                            </p>
                        )}
                        {cards(data).map((card) => (
                            <button className="line" key={card.start} onClick={() => show('exam:' + card.start)}>
                                Enem {card.year} · {card.day}º dia · {card.end ? 'Ver resultado' : 'Continuar'} (
                                {Object.keys(card.answers).length}/90)
                            </button>
                        ))}
                    </aside>
                </div>
            </section>
        );
    }
    const seconds = Math.max(0, Math.floor(((c.end || now) - c.start) / 1000));
    const list = items(
        c,
        book(c).flatMap((e) => e.items as Item[]),
    ).sort((a, b) => a.number - b.number);
    const blank = list.filter((i) => i.answer && !c.answers[i.number]).length;
    return (
        <section className="paper">
            <button onClick={() => show('')}>← Todas as provas</button>
            <h2>
                Enem {c.year} · {c.day}º dia
            </h2>
            {list.some((i) => i.language) && <small>{c.lang === 'en' ? 'Inglês' : 'Espanhol'}</small>}
            <div className="bar row justify-between">
                <a target="_blank" rel="noreferrer" href={book(c)[0].booklet_url}>
                    Ver PDF <ArrowUpRight aria-hidden size={16} style={{ display: 'inline' }} />
                </a>
                <b>
                    {String(Math.floor(seconds / 3600)).padStart(2, '0') +
                        new Date(seconds * 1000).toISOString().slice(13, 19)}
                </b>
                <span>{blank} em branco</span>
                <progress
                    max={list.filter((i) => i.answer).length}
                    value={list.filter((i) => i.answer).length - blank}
                    aria-label="Respostas marcadas"
                />
            </div>
            {c.end ? (
                book(c).map((e) => {
                    const r = result(c, e.area);
                    return (
                        <div key={e.id}>
                            <h3>{areas[e.area]}</h3>
                            <p>
                                {fmt(r.value)} ± {fmt(r.error)} pontos · {r.right}/{r.total} acertos
                            </p>
                        </div>
                    );
                })
            ) : (
                <p>Toque outra vez para apagar. O tempo continua ao sair.</p>
            )}
            <small>* Questões sem parâmetro e anuladas ficam fora da nota.</small>
            {list.map((i) => (
                <div key={i.number} className="answerRow">
                    <b>{i.number}</b>
                    {!i.answer ? (
                        'Anulada'
                    ) : (
                        <>
                            {letters.map((l) => (
                                <button
                                    key={l}
                                    disabled={!!c.end}
                                    aria-label={
                                        'Questão ' + i.number + ', ' + l + (c.end && l === i.answer ? ' · Correta' : '')
                                    }
                                    aria-pressed={c.answers[i.number] === l}
                                    className={
                                        c.end
                                            ? l === i.answer
                                                ? 'marked'
                                                : c.answers[i.number] === l
                                                  ? 'missed'
                                                  : ''
                                            : ''
                                    }
                                    onClick={() => {
                                        const answers = { ...c.answers };
                                        if (answers[i.number] === l) delete answers[i.number];
                                        else answers[i.number] = l;
                                        save(key, { ...c, answers });
                                    }}
                                >
                                    {l}
                                </button>
                            ))}
                            {i.a == null && <small>*</small>}
                        </>
                    )}
                </div>
            ))}
            {!c.end &&
                (ask ? (
                    <>
                        <p>{blank} em branco contarão como erradas. Encerrar?</p>
                        <div className="row">
                            <button
                                className="primary"
                                onClick={() => {
                                    save(key, { ...c, end: Date.now() });
                                    window.scrollTo(0, 0);
                                }}
                            >
                                Confirmar entrega
                            </button>
                            <button onClick={() => confirm(false)}>Revisar</button>
                        </div>
                    </>
                ) : (
                    <button className="primary" onClick={() => confirm(true)}>
                        Entregar prova
                    </button>
                ))}
        </section>
    );
}
