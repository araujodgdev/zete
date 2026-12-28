import { courses, questions, areas, today, fmt, type Q, type Store } from './study';
import { score } from './score';
import { cards, book, result, items } from './Exams';
import { essays } from './Essay';
const keys = Object.keys(areas);
export default function Dashboard({ data, start }: { data: Store; start: (q: Q) => void }) {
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
    return (
        <section className="paper">
            <h1>Progresso</h1>
            <p>
                {done.length} de {questions.length} questões de treino ·{' '}
                {done.filter((q) => data[q.id].first === q.answer).length} acertos de primeira
            </p>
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
            <h3>Nota estimada</h3>
            {keys.map((a, i) => {
                const v = values[i];
                return (
                    <div className="line" key={a}>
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
                                done.filter((q) => q.area === a && q.item.a).length + '/10 com parâmetro'
                            )}
                        </span>
                    </div>
                );
            })}
            <small>
                A margem equivale a um desvio-padrão. A última prova completa da área tem prioridade sobre os treinos. A
                estimativa não substitui a nota oficial do Inep.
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
            <h3>Erros por assunto</h3>
            {!mistakes.length && <p>Nenhum erro registrado no treino.</p>}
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
            <h3>Histórico de provas</h3>
            {cards(data)
                .filter((c) => c.end)
                .map((c) => (
                    <p key={c.start}>
                        {today(c.end)} ·{' '}
                        {book(c)
                            .map((e) => areas[e.area] + ' ' + fmt(result(c, e.area).value))
                            .join(' · ')}
                    </p>
                ))}
        </section>
    );
}
