import { useState } from 'react';
import { colorOf } from './Brand';
import { book, cards, essays, result } from './records';
import { Axis, Scale } from './Scale';
import { score } from './score';
import { areas, count, courses, fmt, questions, shortDate, topics, type Q, type Store } from './study';

const keys = Object.keys(areas);
type Estimate = { value: number; error: number; source: string };

const points = (v: Estimate) => (v.error ? fmt(v.value) : String(v.value));

function estimates(data: Store): (Estimate | null)[] {
    return keys.map((area) => {
        if (area === 'RE') {
            const last = essays(data)[0];
            return last ? { value: last.total, error: 0, source: 'Última redação' } : null;
        }
        const exam = cards(data)
            .filter((c) => c.end && book(c).some((e) => e.area === area))
            .sort((a, b) => b.end! - a.end!)[0];
        if (exam) return { ...result(exam, area), source: 'Prova de ' + exam.year };
        const pool = questions.filter((q) => data[q.id] && q.area === area && q.item.a != null);
        if (pool.length < 10) return null;
        const first = new Map(pool.map((q) => [q.item, data[q.id].first]));
        return {
            ...score(
                area,
                pool.map((q) => q.item),
                (i) => first.get(i),
            ),
            source: count(pool.length, 'questão', 'questões') + ' do treino',
        };
    });
}

export default function Dashboard({ data, start }: { data: Store; start: (q: Q) => void }) {
    const [course, setCourse] = useState(0);
    const [all, showAll] = useState(false);
    const done = questions.filter((q) => data[q.id]);
    const right = done.filter((q) => data[q.id].first === q.answer).length;
    const values = estimates(data);
    const finished = cards(data).filter((c) => c.end);
    const c = courses[course];
    const average = values.reduce((sum, v, i) => sum + (v?.value || 0) * c.weights[i], 0) / 10;
    const below = keys.filter((_, i) => values[i] && values[i]!.value < c.min[i]);
    const ranking = topics
        .map((t) => {
            const list = done.filter((q) => q.topic === t.id);
            return {
                ...t,
                done: list.length,
                right: list.filter((q) => data[q.id].first === q.answer).length,
                missed: list.filter((q) => data[q.id].wrong),
            };
        })
        .filter((t) => t.missed.length)
        .sort((a, b) => b.missed.length - a.missed.length || a.right / a.done - b.right / b.done);

    function missing(area: string, i: number) {
        if (area === 'RE') return <a href="#redacao">Registrar uma redação</a>;
        const valid = done.filter((q) => q.area === area && q.item.a != null).length;
        return i < 2 ? (
            <a href="#provas">Fazer uma prova</a>
        ) : (
            <a href="#treino">Faltam {count(10 - valid, 'questão', 'questões')}</a>
        );
    }

    return (
        <>
            <h1>Progresso</h1>
            <section className="scores">
                <header className="heading">
                    <h2>Nota estimada</h2>
                </header>
                <ul>
                    {keys.map((area, i) => {
                        const v = values[i];
                        return (
                            <li key={area}>
                                <b>{areas[area]}</b>
                                <Scale marks={v ? [v] : []} label={v ? points(v) + ' pontos' : 'Sem nota'} />
                                {v ? (
                                    <>
                                        <span>
                                            <strong>{points(v)}</strong>
                                            {v.error > 0 && ' ± ' + fmt(v.error)}
                                        </span>
                                        <small>{v.source}</small>
                                    </>
                                ) : (
                                    <span>{missing(area, i)}</span>
                                )}
                            </li>
                        );
                    })}
                </ul>
                <Axis />
                <small>
                    A faixa mostra um desvio-padrão para cada lado. Vale a última prova completa da área; sem prova,
                    valem suas primeiras respostas no treino. A estimativa não substitui a nota do Inep.
                </small>
            </section>

            <section>
                <header className="heading">
                    <h2>UFPE, Recife</h2>
                    <p>Sisu 2026, ampla concorrência</p>
                </header>
                <div className="segmented" role="group" aria-label="Curso">
                    {courses.map(({ name }, i) => (
                        <button type="button" key={name} aria-pressed={i === course} onClick={() => setCourse(i)}>
                            {name}
                        </button>
                    ))}
                </div>
                <p className="lead">
                    {values.every(Boolean)
                        ? average < c.cut
                            ? `Sua média é ${fmt(average)}. Faltam ${fmt(c.cut - average)} pontos para o corte de ${fmt(c.cut)}.`
                            : `Sua média é ${fmt(average)}, acima do corte de ${fmt(c.cut)}.`
                        : `O corte foi ${fmt(c.cut)}. Complete as cinco notas para comparar.`}
                </p>
                {below.length > 0 && (
                    <p className="flag">Abaixo do mínimo em {below.map((a) => areas[a]).join(', ')}.</p>
                )}
                <table className="weights">
                    <thead>
                        <tr>
                            <th scope="col">Área</th>
                            <th scope="col">Peso</th>
                            <th scope="col">Mínimo</th>
                            <th scope="col">Sua nota</th>
                        </tr>
                    </thead>
                    <tbody>
                        {keys.map((a, i) => (
                            <tr key={a}>
                                <th scope="row">{areas[a]}</th>
                                <td>{c.weights[i]}</td>
                                <td>{c.min[i]}</td>
                                <td className={below.includes(a) ? 'flag' : undefined}>
                                    {values[i] ? points(values[i]) : 'Sem nota'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>

            <section>
                <header className="heading">
                    <h2>Onde você mais erra</h2>
                    {done.length > 0 && (
                        <p>
                            {right} de {done.length} acertos de primeira
                        </p>
                    )}
                </header>
                {ranking.length ? (
                    <ul className="topics">
                        {ranking.slice(0, all ? undefined : 8).map((t) => (
                            <li key={t.id} className={colorOf(t.subject)}>
                                <details>
                                    <summary>
                                        <b>{t.name}</b>
                                        <progress value={t.right} max={t.done} aria-label="Acertos de primeira" />
                                        <span>
                                            {t.right} de {t.done} certas
                                        </span>
                                    </summary>
                                    <ul className="rows">
                                        {t.missed.map((q) => (
                                            <li key={q.id}>
                                                <button type="button" onClick={() => start(q)}>
                                                    <b>
                                                        Enem {q.year}, questão {q.n}
                                                    </b>
                                                    <span>{data['note' + q.id] || 'Refazer'}</span>
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </details>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="empty">Os assuntos das questões que você errar aparecem aqui.</p>
                )}
                {ranking.length > 8 && (
                    <button type="button" className="link" onClick={() => showAll(!all)}>
                        {all ? 'Mostrar menos' : `Mostrar os ${ranking.length} assuntos`}
                    </button>
                )}
            </section>

            <section>
                <header className="heading">
                    <h2>Provas feitas</h2>
                </header>
                {finished.length ? (
                    <ul className="rows">
                        {finished.map((card) => (
                            <li key={card.start}>
                                <a href={'#provas/' + card.start}>
                                    <b>
                                        Enem {card.year}, {card.day}º dia
                                    </b>
                                    <span>
                                        {book(card)
                                            .map((e) => areas[e.area] + ' ' + fmt(result(card, e.area).value))
                                            .join(', ')}
                                    </span>
                                    <small>{shortDate(card.end!)}</small>
                                </a>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="empty">
                        Nenhuma ainda. <a href="#provas">Escolher uma prova</a>
                    </p>
                )}
            </section>
        </>
    );
}
