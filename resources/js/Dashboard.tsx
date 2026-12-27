import { questions, areas, day, today, fmt, type Q, type Store, type Save } from './study';
import { score } from './score';
import { cards, book, result, items } from './Exams';
import { essays } from './Essay';
const courses = [
    { name: 'Medicina', weights: [2, 1, 3, 2, 2], min: [600, 600, 600, 600, 600], cut: 809.13 },
    { name: 'Engenharia da Computação', weights: [1, 1, 2, 4, 2], min: [400, 400, 500, 550, 500], cut: 814.11 },
];
const keys = Object.keys(areas);
export default function Dashboard({
    data,
    save,
    start,
    due,
    page,
    navigate,
}: {
    data: Store;
    save: Save;
    start: (q: Q) => void;
    due: Q[];
    page: string;
    navigate: (s: string) => void;
}) {
    const done = questions.filter((q) => data[q.id]),
        course = courses[data.course || 0],
        date = data.date || '2027-11-07';
    const now = Date.parse(today()),
        monday = now - ((new Date(now).getUTCDay() + 6) % 7) * day;
    const weeks = Date.parse(date) < now ? 0 : 1 + Math.floor((Date.parse(date) - monday) / day / 7);
    const thisWeek = (t: number) => t >= monday + 10800000;
    const goals = keys.map((a, i) => {
        const count =
            a === 'RE'
                ? essays(data).filter((e) => thisWeek(e.at)).length
                : done.filter((q) => q.area === a && thisWeek(data[q.id].at)).length +
                  cards(data)
                      .filter((c) => thisWeek(c.start))
                      .reduce(
                          (n, c) =>
                              n +
                              items(c, book(c).find((e) => e.area === a)?.items || []).filter(
                                  (it) => c.answers[it.number],
                              ).length,
                          0,
                      );
        return { a, count, target: a === 'RE' ? 1 : course.weights[i] * 5, blocks: course.weights[i] };
    });
    const errors: Record<string, number> = {};
    for (const q of done) if (data[q.id].wrong) errors[q.name] = (errors[q.name] || 0) + data[q.id].wrong;
    const mistakes = Object.keys(errors).sort((a, b) => errors[b] - errors[a]);
    const goal = goals.filter((g) => g.count < g.target).sort((a, b) => b.blocks - a.blocks)[0];
    const subject = goal?.a;
    const next =
        due[0] ||
        questions.find((q) => q.area === subject && !data[q.id] && q.name === mistakes[0]) ||
        questions.find((q) => q.area === subject && !data[q.id]) ||
        done.filter((q) => q.area === subject).sort((a, b) => data[a.id].at - data[b.id].at)[0];
    const plan = (
        <>
            {goals.map((g) => (
                <div key={g.a} className="goal">
                    <div className="flex justify-between">
                        <b>{areas[g.a]}</b>
                        <span>
                            {g.count} de {g.target} {g.a === 'RE' ? 'texto' : 'questões'}
                        </span>
                    </div>
                    <progress value={g.count} max={g.target} />
                </div>
            ))}
        </>
    );
    if (page === 'Hoje')
        return (
            <section className="paper">
                <small>{due.length ? 'Revisão de hoje' : next ? next.subject : 'Hoje'}</small>
                <h1>
                    {next
                        ? next.name
                        : !goal
                          ? 'Semana concluída'
                          : subject === 'RE'
                            ? 'Escrever uma redação'
                            : 'Treinar ' + areas[subject]}
                </h1>
                {next ? (
                    <p>
                        Questão {next.n} · Enem {next.year} · {next.level}
                    </p>
                ) : (
                    goal && subject !== 'RE' && <p>Abra o caderno azul e responda à parte de {areas[subject]}.</p>
                )}
                <button
                    className="primary"
                    onClick={() =>
                        next ? start(next) : navigate(!goal ? 'Progresso' : subject === 'RE' ? 'Redação' : 'Provas')
                    }
                >
                    {next
                        ? due.length
                            ? 'Revisar questão'
                            : 'Resolver questão'
                        : !goal
                          ? 'Ver progresso'
                          : subject === 'RE'
                            ? 'Abrir redação'
                            : 'Escolher prova'}
                </button>
                <div className="row justify-between">
                    <h3>Esta semana</h3>
                    <button onClick={() => navigate('Plano')}>Ajustar plano</button>
                </div>
                {plan}
                <small>
                    {course.name} · {weeks} semanas até a previsão da prova
                </small>
                <h3>Revisões</h3>
                {done
                    .filter((q) => data[q.id].choice !== q.answer)
                    .map((q) => (
                        <button className="line" key={q.id} onClick={() => start(q)}>
                            {q.name} ·{' '}
                            {due.includes(q)
                                ? 'Hoje'
                                : today(data[q.id].at + 3 * day)
                                      .split('-')
                                      .reverse()
                                      .join('/')}
                        </button>
                    ))}
                {!done.some((q) => data[q.id].choice !== q.answer) && <p>Questões erradas voltam após três dias.</p>}
            </section>
        );
    if (page === 'Plano')
        return (
            <section className="paper">
                <h1>Plano semanal</h1>
                <label>
                    Curso na UFPE
                    <select value={data.course || 0} onChange={(e) => save('course', Number(e.target.value))}>
                        {courses.map((c, i) => (
                            <option key={i} value={i}>
                                {c.name}
                            </option>
                        ))}
                    </select>
                </label>
                <label>
                    Previsão do Enem
                    <input
                        type="date"
                        min={today()}
                        max="2030-12-31"
                        value={date}
                        onChange={(e) => {
                            if (e.target.validity.valid && e.target.value) save('date', e.target.value);
                        }}
                    />
                </label>
                <p>
                    O Inep ainda não confirmou a data. São 10 blocos por semana conforme os pesos do curso. Cada bloco
                    vale cinco questões. Dois blocos valem uma redação.
                </p>
                {plan}
                <h3>Calendário · {weeks} semanas</h3>
                {Array.from({ length: weeks }, (_, i) => (
                    <details key={i}>
                        <summary>
                            Semana {i + 1} ·{' '}
                            {new Date(monday + i * 7 * day).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                        </summary>
                        {goals.map((g) => (
                            <p key={g.a}>
                                {areas[g.a]} · {g.target} {g.a === 'RE' ? 'texto' : 'questões'}
                            </p>
                        ))}
                    </details>
                ))}
            </section>
        );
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
            <h3>UFPE · Recife</h3>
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
