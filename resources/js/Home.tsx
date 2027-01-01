import { ArrowRight } from 'lucide-react';
import { notebooks, SubjectIcon } from './Brand';
import { excerpt } from './Content';
import { agenda, completion, defaults, weekday, type Task } from './planner';
import { cards, essays } from './records';
import { go } from './route';
import { count, questions, today, type Q, type Store } from './study';
import Week from './Week';
import { Zete } from './Zete';

type Props = { data: Store; due: Q[]; start: (q: Q) => void; revise: (q: Q) => void };

export default function Home({ data, due, start, revise }: Props) {
    const plan = data.plan;
    const tasks = agenda(plan || defaults(data), data);
    const goal = tasks.find((t) => t.done < t.target && t.weekday <= weekday) || tasks.find((t) => t.done < t.target);
    const next: Q | undefined = due[0] || goal?.next;
    const stats = completion(tasks);
    const open = cards(data).find((c) => !c.end);
    const studied = new Set(
        [
            ...questions.filter((q) => data[q.id]).map((q) => data[q.id].at),
            ...essays(data).map((e) => e.at),
            ...cards(data).map((c) => c.end || c.start),
        ].map((t) => today(t)),
    );

    function run(task: Task) {
        if (task.next) start(task.next);
        else go(task.name === 'Redação' ? 'redacao' : 'provas');
    }

    const headline = next
        ? { kind: due.length ? 'Revisão' : 'Próxima questão', title: next.name, action: 'Resolver questão' }
        : goal?.name === 'Redação'
          ? { kind: 'Seu plano', title: 'Escreva a redação da semana', action: 'Abrir redação' }
          : goal
            ? { kind: 'Seu plano', title: 'Faça um dia de prova', action: 'Escolher prova' }
            : tasks.length
              ? { kind: 'Seu plano', title: 'Você fechou a semana', action: 'Ver progresso' }
              : { kind: 'Seu plano', title: 'A data da prova já passou', action: 'Mudar a data' };

    function act() {
        if (due.length) revise(due[0]);
        else if (goal) run(goal);
        else go(tasks.length ? 'progresso' : 'plano');
    }

    return (
        <>
            <section className="upnext">
                <div>
                    <h1>
                        {new Date(today()).toLocaleDateString('pt-BR', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            timeZone: 'UTC',
                        })}
                    </h1>
                    <h2>{headline.title}</h2>
                    <p>
                        {headline.kind}
                        {next && ` · ${next.subject} · Enem ${next.year}, questão ${next.n}`}
                    </p>
                    <div className="actions">
                        <button type="button" className="primary" onClick={act}>
                            {headline.action} <ArrowRight size={19} aria-hidden />
                        </button>
                        {open && (
                            <a className="secondary" href={'#provas/' + open.start}>
                                Continuar Enem {open.year}, {open.day}º dia
                            </a>
                        )}
                    </div>
                </div>
                <div className="peek">
                    <Zete mood={next ? 'focus' : 'rest'} />
                    {next && (
                        <button type="button" tabIndex={-1} aria-hidden onClick={act}>
                            <p>{excerpt(next)}</p>
                        </button>
                    )}
                </div>
            </section>

            <section>
                <header className="heading">
                    <h2>Esta semana</h2>
                    {plan && (
                        <p>
                            {stats.done} de {stats.total} feitas
                        </p>
                    )}
                    <a href="#plano">{plan ? 'Ver plano' : 'Montar meu plano'}</a>
                </header>
                <Week tasks={plan ? tasks : []} studied={studied} run={run} />
            </section>

            <div className="columns">
                <section>
                    <header className="heading">
                        <h2>Matérias</h2>
                    </header>
                    <ul className="rows">
                        {notebooks.map(({ subject, color }) => {
                            const pool = questions.filter((q) => q.subject === subject);
                            const done = pool.filter((q) => data[q.id]).length;
                            return (
                                <li key={subject} className={color}>
                                    <button
                                        type="button"
                                        onClick={() => start(pool.find((q) => !data[q.id]) || pool[0])}
                                    >
                                        <SubjectIcon subject={subject} size={26} />
                                        <b>{subject}</b>
                                        <progress value={done} max={pool.length} aria-label={'Feitas em ' + subject} />
                                        <span>
                                            {done} de {pool.length}
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </section>
                <section>
                    <header className="heading">
                        <h2>Para revisar</h2>
                        {due.length > 0 && <p className="flag">{count(due.length, 'questão', 'questões')}</p>}
                    </header>
                    {due.length ? (
                        <ul className="rows">
                            {due.slice(0, 4).map((q) => (
                                <li key={q.id}>
                                    <button type="button" onClick={() => revise(q)}>
                                        <b>{q.name}</b>
                                        <span>
                                            {q.subject}, {q.year}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="empty">
                            Nada para hoje. Cada questão errada volta aqui depois de{' '}
                            {count(plan?.review || 3, 'dia', 'dias')}.
                        </p>
                    )}
                </section>
            </div>
        </>
    );
}
