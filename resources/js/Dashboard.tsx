import { courses, questions, areas, today, fmt, type Q, type Store } from './study';
import { score } from './score';
import { cards, book, result, items } from './Exams';
import { essays } from './Essay';
const keys = Object.keys(areas);
export default function Dashboard({
    data,
    start,
    navigate,
}: {
    navigate: (page: string) => void;
    data: Store;
    start: (q: Q) => void;
}) {
    const done = questions.filter((q) => data[q.id]);
    const errors: Record<string, number> = {};
    for (const q of done) if (data[q.id].wrong) errors[q.name] = (errors[q.name] || 0) + data[q.id].wrong;
    const mistakes = Object.keys(errors).sort((a, b) => errors[b] - errors[a]);
    const values = keys.map((a) => {
        if (a === 'RE')
            return essays(data)[0] ? { value: essays(data)[0].total, error: 0, source: 'Última redação' } : null;
        const exam = cards(data)
            .filter((c) => c.end && book(c).some((e) => e.area === a))
            .sort((a, b) => b.end! - a.end!)[0];
        if (exam) return { ...result(exam, a), source: 'Prova de ' + exam.year };
        const qs = done.filter((q) => q.area === a && q.item.a != null);
        return qs.length >= 10
            ? {
                  ...score(
                      a,
                      qs.map((q) => q.item),
                      (i) => data[qs.find((q) => q.item === i)!.id].first,
                  ),
                  source: 'Primeiras respostas',
              }
            : null;
    });
    const right = done.filter((q) => data[q.id].first === q.answer).length;
    const finished = cards(data).filter((c) => c.end);
    const next = questions.find((q) => !data[q.id]);
    return (
        <section className="statsHub">
            <div className="pageTitle">
                <h1>Progresso</h1>
                <span>
                    {done.length} de {questions.length} questões
                </span>
            </div>
            <div className="deskGrid">
                <div className="flow">
                    <section className="feature">
                        <div className="featureText">
                            <b>Acertos de primeira</b>
                            <h2>{done.length ? right + ' de ' + done.length : 'Comece seu treino'}</h2>
                            <p>
                                {done.length
                                    ? questions.length === done.length
                                        ? 'Você concluiu o banco de questões.'
                                        : questions.length - done.length === 1
                                          ? 'Falta 1 questão.'
                                          : 'Faltam ' +
                                            (questions.length - done.length) +
                                            ' questões para completar o mapa.'
                                    : 'A cada questão, um ponto no mapa.'}
                            </p>
                            <button className="primary" onClick={() => (next ? start(next) : navigate('Treino'))}>
                                {done.length ? 'Continuar treino' : 'Resolver questão'}
                            </button>
                        </div>
                        {!done.length ? (
                            <svg className="accuracy" viewBox="0 0 185 180" aria-hidden="true">
                                <g stroke="#18223a" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
                                    {[74, 57, 40, 23].map((r, i) => (
                                        <circle
                                            key={r}
                                            cx="79"
                                            cy="99"
                                            r={r}
                                            fill={['#5974fa', '#fffdf4', '#ff8876', '#ffdb54'][i]}
                                        />
                                    ))}
                                    <path d="M79 99L162 16M79 79v20h20" fill="none" strokeWidth="5" />
                                    <path d="M135 43V23L156 3v19l21 1-21 20z" fill="#51c7a5" />
                                    <path d="M135 43l21-21" />
                                </g>
                            </svg>
                        ) : (
                            <svg className="accuracy" viewBox="0 0 180 180" aria-label="Percentual de acertos">
                                <circle
                                    cx="90"
                                    cy="90"
                                    r="73"
                                    stroke="currentColor"
                                    opacity=".1"
                                    fill="none"
                                    strokeWidth="16"
                                />
                                <circle
                                    cx="90"
                                    cy="90"
                                    r="73"
                                    stroke="var(--accent)"
                                    strokeWidth="16"
                                    fill="none"
                                    pathLength="100"
                                    strokeDasharray={(100 * right) / (done.length || 1) + ' 100'}
                                    transform="rotate(-90 90 90)"
                                />
                                <text
                                    x="90"
                                    y="103"
                                    textAnchor="middle"
                                    fill="currentColor"
                                    fontSize="39"
                                    fontWeight="760"
                                >
                                    {done.length ? Math.round((right / done.length) * 100) + '%' : '—'}
                                </text>
                            </svg>
                        )}
                    </section>
                    <section className="module">
                        <h2>Nota estimada</h2>
                        {keys.map((a, i) => {
                            const v = values[i];
                            return (
                                <button
                                    className="line scoreLine"
                                    key={a}
                                    onClick={() =>
                                        navigate(
                                            a === 'RE'
                                                ? 'Redação'
                                                : i < 2 || v?.source.startsWith('Prova')
                                                  ? 'Provas'
                                                  : 'Treino',
                                        )
                                    }
                                >
                                    <b>{areas[a]}</b>
                                    <span>
                                        {v ? (
                                            <>
                                                {fmt(v.value)}
                                                {v.error ? ' ± ' + fmt(v.error) : ''}
                                                <small>{v.source}</small>
                                            </>
                                        ) : a === 'RE' ? (
                                            'Registre uma nota'
                                        ) : i < 2 ? (
                                            'Conclua uma prova'
                                        ) : (
                                            done.filter((q) => q.area === a && q.item.a != null).length +
                                            ' de 10 questões válidas'
                                        )}
                                    </span>
                                </button>
                            );
                        })}
                        <small>
                            A margem equivale a um desvio-padrão. A última prova completa da área tem prioridade sobre
                            os treinos. A estimativa não substitui a nota oficial do Inep.
                        </small>
                        <details>
                            <summary>Comparar com os cortes da UFPE · Recife</summary>
                            <p>Sisu 2026 · Ampla concorrência</p>
                            {courses.map((c) => {
                                const avg = values.reduce((s, v, i) => s + (v?.value || 0) * c.weights[i], 0) / 10;
                                return (
                                    <div key={c.name}>
                                        <b>
                                            {c.name} · Corte {fmt(c.cut)}
                                        </b>
                                        <p>
                                            {values.every(Boolean)
                                                ? 'Média ' +
                                                  fmt(avg) +
                                                  ' · ' +
                                                  fmt(Math.abs(avg - c.cut)) +
                                                  (avg < c.cut ? ' abaixo' : ' acima')
                                                : 'Complete as cinco notas para comparar.'}
                                        </p>
                                        {values.some((v, i) => v && v.value < c.min[i]) && (
                                            <p className="warning">
                                                Abaixo do mínimo em{' '}
                                                {keys
                                                    .filter((a, i) => values[i] && values[i]!.value < c.min[i])
                                                    .map((a) => areas[a])
                                                    .join(', ')}
                                                .
                                            </p>
                                        )}
                                        <details>
                                            <summary>Pesos e mínimos</summary>
                                            {keys.map((a, i) => (
                                                <p key={a}>
                                                    {areas[a]} · peso {c.weights[i]} · mínimo {c.min[i]}
                                                    {values[i] && values[i]!.value < c.min[i] ? ' (abaixo)' : ''}
                                                </p>
                                            ))}
                                        </details>
                                    </div>
                                );
                            })}
                        </details>
                    </section>
                </div>
                <aside className="flow">
                    <section className="module">
                        <h2>Erros por assunto</h2>
                        {!mistakes.length && (
                            <p>Quando você errar uma questão, toque no assunto aqui para refazê-la.</p>
                        )}
                        {mistakes.map((name) => (
                            <details key={name}>
                                <summary>
                                    {name} · {errors[name]}
                                </summary>
                                {done
                                    .filter((q) => q.name === name && data[q.id].wrong)
                                    .map((q) => (
                                        <button className="line" key={q.id} onClick={() => start(q)}>
                                            {q.id} · {data['note' + q.id] || 'Refazer'}
                                        </button>
                                    ))}
                            </details>
                        ))}
                    </section>
                    <section className="module">
                        <h2>Histórico de provas</h2>
                        {!finished.length && (
                            <>
                                <p>Faça uma prova completa para comparar suas notas por área.</p>
                                <button className="secondary" onClick={() => navigate('Provas')}>
                                    Escolher prova
                                </button>
                            </>
                        )}
                        {cards(data)
                            .filter((c) => c.end)
                            .map((c) => (
                                <p key={c.start}>
                                    {today(c.end).split('-').reverse().join('/')} ·{' '}
                                    {book(c)
                                        .map((e) => areas[e.area] + ' ' + fmt(result(c, e.area).value))
                                        .join(' · ')}
                                </p>
                            ))}
                    </section>
                    <section className="module">
                        <details>
                            <summary>Ver mapa de questões</summary>
                            <div className="gridDots">
                                {questions.map((q) => (
                                    <button
                                        className={data[q.id] ? 'ink' : ''}
                                        key={q.id}
                                        aria-label={q.id + ' ' + q.name}
                                        title={q.name}
                                        onClick={() => start(q)}
                                    />
                                ))}
                            </div>
                        </details>
                    </section>
                </aside>
            </div>
        </section>
    );
}
