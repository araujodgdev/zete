import { ArrowUpRight, ChevronLeft } from 'lucide-react';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { book, cards, items, result, type Card } from './records';
import { go } from './route';
import { Axis, Scale } from './Scale';
import { type Item } from './score';
import { areas, count, exams, fmt, letters, shortDate, type Save, type Store } from './study';

const years = [...new Set(exams.map((e) => e.year))].sort((a, b) => b - a);
const names = (year: number, day: number) =>
    book({ year, day })
        .map((e) => areas[e.area])
        .join(' e ');
const marked = (c: Card) => Object.keys(c.answers).length;

export default function Exams({ id, data, save }: { id: string; data: Store; save: Save }) {
    const card: Card | undefined = data['exam:' + id];
    return card ? <AnswerSheet key={id} card={card} save={save} /> : <Catalog data={data} save={save} />;
}

function Catalog({ data, save }: { data: Store; save: Save }) {
    const [chosen, choose] = useState<{ year: number; day: number }>();
    const all = cards(data);
    const open = all.filter((c) => !c.end);

    return (
        <>
            <h1>Provas</h1>
            {open.map((c) => (
                <div className="running" key={c.start}>
                    <p>
                        <b>
                            Enem {c.year}, {c.day}º dia
                        </b>{' '}
                        em andamento, {marked(c)} de 90 marcadas
                    </p>
                    <a className="primary" href={'#provas/' + c.start}>
                        Continuar
                    </a>
                </div>
            ))}
            <table className="catalog">
                <thead>
                    <tr>
                        <th scope="col">Enem</th>
                        <th scope="col">1º dia</th>
                        <th scope="col">2º dia</th>
                    </tr>
                </thead>
                <tbody>
                    {years.map((year) => (
                        <tr key={year}>
                            <th scope="row">{year}</th>
                            {[1, 2].map((day) => {
                                const last = all.find((c) => c.year === year && c.day === day && c.end);
                                return (
                                    <td key={day}>
                                        <button type="button" onClick={() => choose({ year, day })}>
                                            <span>{names(year, day)}</span>
                                            {last && (
                                                <b>
                                                    {book(last)
                                                        .map((e) => Math.round(result(last, e.area).value))
                                                        .join(' e ')}
                                                </b>
                                            )}
                                        </button>
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
            {chosen && <Start {...chosen} past={all} save={save} close={() => choose(undefined)} />}
        </>
    );
}

function Start({
    year,
    day,
    past,
    save,
    close,
}: {
    year: number;
    day: number;
    past: Card[];
    save: Save;
    close: () => void;
}) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [lang, setLang] = useState('en');
    const papers = book({ year, day });
    const attempts = past.filter((c) => c.year === year && c.day === day);
    useEffect(() => dialog.current?.showModal(), []);

    return (
        <dialog ref={dialog} aria-labelledby="start-title" onClose={close} {...{ closedby: 'any' }}>
            <h2 id="start-title">
                Enem {year}, {day}º dia
            </h2>
            <p>{names(year, day)}, 90 questões do caderno azul.</p>
            {papers.some((e) => e.items.some((i) => 'language' in i)) && (
                <fieldset className="segmented">
                    <legend>Língua estrangeira</legend>
                    {[
                        ['en', 'Inglês'],
                        ['es', 'Espanhol'],
                    ].map(([value, label]) => (
                        <label key={value}>
                            <input
                                type="radio"
                                name="lang"
                                className="sr-only"
                                checked={lang === value}
                                onChange={() => setLang(value)}
                            />
                            {label}
                        </label>
                    ))}
                </fieldset>
            )}
            <a className="secondary" href={papers[0].booklet_url} target="_blank" rel="noreferrer">
                Abrir caderno em PDF <ArrowUpRight size={18} aria-hidden />
            </a>
            <button
                type="button"
                className="primary"
                onClick={() => {
                    const start = Date.now();
                    save('exam:' + start, { year, day, lang, start, answers: {} });
                    go('provas/' + start);
                }}
            >
                Iniciar cronômetro
            </button>
            <small>O tempo continua correndo se você sair da página.</small>
            {attempts.length > 0 && (
                <ul className="rows">
                    {attempts.map((c) => (
                        <li key={c.start}>
                            <a href={'#provas/' + c.start}>
                                <b>{shortDate(c.start)}</b>
                                <span>{c.end ? 'Ver correção' : 'Continuar'}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            )}
            <form method="dialog">
                <button className="link">Fechar</button>
            </form>
        </dialog>
    );
}

function Clock({ card }: { card: Card }) {
    const [now, tick] = useState(Date.now);
    useEffect(() => {
        if (card.end) return;
        const timer = setInterval(() => tick(Date.now()), 1000);
        return () => clearInterval(timer);
    }, [card.end]);
    const seconds = Math.max(0, Math.floor(((card.end || now) - card.start) / 1000));
    return (
        <time>
            {Math.floor(seconds / 3600)}
            {new Date(seconds * 1000).toISOString().slice(13, 19)}
        </time>
    );
}

const Row = memo(function Row({
    item,
    picked,
    closed,
    mark,
}: {
    item: Item;
    picked?: string;
    closed: boolean;
    mark: (n: number, letter: string) => void;
}) {
    return (
        <li id={'q' + item.number} className={!item.answer ? 'void' : picked ? 'filled' : 'blank'}>
            <b>{item.number}</b>
            {item.answer
                ? letters.map((l) => {
                      const state = closed
                          ? l === item.answer
                              ? picked === l
                                  ? 'right'
                                  : 'answer'
                              : picked === l
                                ? 'wrong'
                                : ''
                          : '';
                      return (
                          <button
                              type="button"
                              key={l}
                              className={'bubble ' + state}
                              disabled={closed}
                              aria-pressed={picked === l}
                              aria-label={
                                  'Questão ' + item.number + ', ' + l + (closed && l === item.answer ? ', correta' : '')
                              }
                              onClick={() => mark(item.number, l)}
                          >
                              {l}
                          </button>
                      );
                  })
                : 'Anulada'}
        </li>
    );
});

function AnswerSheet({ card: c, save }: { card: Card; save: Save }) {
    const confirm = useRef<HTMLDialogElement>(null);
    const latest = useRef(c);
    latest.current = c;
    const key = 'exam:' + c.start;
    const papers = book(c);
    const blank = papers
        .flatMap((e) => items(c, e.items as Item[]))
        .filter((i) => i.answer && !c.answers[i.number]).length;

    const mark = useCallback((n: number, letter: string) => {
        const answers = { ...latest.current.answers };
        if (answers[n] === letter) delete answers[n];
        else answers[n] = letter;
        save(key, { ...latest.current, answers });
    }, []);

    // Phones often discard this page while the PDF is open.
    useEffect(() => {
        const place = 'scroll:' + key;
        if (sessionStorage[place]) window.scrollTo(0, Number(sessionStorage[place]));
        const keep = () => (sessionStorage[place] = scrollY);
        document.addEventListener('visibilitychange', keep);
        return () => document.removeEventListener('visibilitychange', keep);
    }, [key]);

    function nextBlank() {
        const rows = [...document.querySelectorAll<HTMLElement>('.sheet .blank')];
        const row = rows.find((r) => r.getBoundingClientRect().top > innerHeight * 0.6) || rows[0];
        row?.scrollIntoView({ block: 'center' });
        row?.querySelector('button')?.focus({ preventScroll: true });
    }

    return (
        <>
            <a className="back" href="#provas">
                <ChevronLeft size={20} aria-hidden /> Provas
            </a>
            <div className="examBar">
                <h1>
                    Enem {c.year}, {c.day}º dia
                </h1>
                <Clock card={c} />
                {!c.end &&
                    (blank ? (
                        <button type="button" className="link" onClick={nextBlank}>
                            {blank} em branco
                        </button>
                    ) : (
                        <span>Tudo marcado</span>
                    ))}
                <a href={papers[0].booklet_url} target="_blank" rel="noreferrer">
                    PDF <ArrowUpRight size={16} aria-hidden />
                </a>
                {!c.end && (
                    <button type="button" className="primary" onClick={() => confirm.current?.showModal()}>
                        Entregar
                    </button>
                )}
            </div>

            {c.end && (
                <section className="scores">
                    <ul>
                        {papers.map((e) => {
                            const r = result(c, e.area);
                            return (
                                <li key={e.id}>
                                    <b>{areas[e.area]}</b>
                                    <Scale marks={[r]} label={`${fmt(r.value)} pontos, margem de ${fmt(r.error)}`} />
                                    <span>
                                        <strong>{fmt(r.value)}</strong> ± {fmt(r.error)}
                                    </span>
                                    <small>
                                        {r.right} acertos em {r.total}
                                    </small>
                                </li>
                            );
                        })}
                    </ul>
                    <Axis />
                </section>
            )}

            {papers.map((e) => {
                const list = items(c, e.items as Item[]);
                return (
                    <section key={e.id} className="sheet">
                        <h2>{areas[e.area]}</h2>
                        <div>
                            {[0, 15, 30].map((from) => (
                                <ol key={from}>
                                    {list.slice(from, from + 15).map((item) => (
                                        <Row
                                            key={item.number}
                                            item={item}
                                            picked={c.answers[item.number]}
                                            closed={!!c.end}
                                            mark={mark}
                                        />
                                    ))}
                                </ol>
                            ))}
                        </div>
                    </section>
                );
            })}
            <small>
                {c.end
                    ? 'A nota é uma estimativa pela TRI. Questões anuladas ou sem parâmetro do Inep ficam de fora.'
                    : 'Toque de novo na alternativa para apagar.'}
                {papers.some((e) => e.area === 'LC') && ` Língua: ${c.lang === 'en' ? 'inglês' : 'espanhol'}.`}
            </small>

            <dialog ref={confirm} aria-labelledby="finish-title">
                <h2 id="finish-title">Entregar a prova?</h2>
                <p>
                    {blank
                        ? `${count(blank, 'questão em branco conta', 'questões em branco contam')} como erro.`
                        : 'Todas as questões estão marcadas.'}{' '}
                    Depois de entregar, não dá para mudar as respostas.
                </p>
                <form method="dialog" className="actions">
                    <button className="secondary">Continuar a prova</button>
                    <button
                        className="primary"
                        onClick={() => {
                            save(key, { ...c, end: Date.now() });
                            window.scrollTo(0, 0);
                        }}
                    >
                        Entregar
                    </button>
                </form>
            </dialog>
        </>
    );
}
