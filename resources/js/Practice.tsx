import { ArrowRight } from 'lucide-react';
import { colorOf, SubjectPicker } from './Brand';
import { matches, noFilters, type Filters } from './filters';
import Lesson from './Lesson';
import { count, questions, topics, type Q, type Store } from './study';

const levels = ['Fácil', 'Média', 'Difícil'];
const states = ['Não feitas', 'Já errei'];
const years = [...new Set(questions.map((q) => String(q.year)))].sort().reverse();

type Props = {
    data: Store;
    filters: Filters;
    setFilters: (f: Filters) => void;
    start: (q: Q) => void;
    enabled: boolean;
};

export default function Practice({ data, filters, setFilters, start, enabled }: Props) {
    const available = questions.filter((q) => matches(q, filters, data));
    const next = available.find((q) => !data[q.id]) || available[0];
    const fresh = available.filter((q) => !data[q.id]).length;
    const groups = topics
        .map((t) => ({ ...t, list: available.filter((q) => q.topic === t.id) }))
        .filter((t) => t.list.length);
    const plan = data.plan;
    const selected = filters.topic && topics.find((t) => t.name === filters.topic);

    function select(name: keyof Filters, label: string, options: string[], all: string) {
        return (
            <label className="field">
                {label}
                <select value={filters[name]} onChange={(e) => setFilters({ ...filters, [name]: e.target.value })}>
                    <option value="">{all}</option>
                    {options.map((v) => (
                        <option key={v}>{v}</option>
                    ))}
                </select>
            </label>
        );
    }

    return (
        <>
            <h1>Treino</h1>
            <div className="filters">
                <SubjectPicker
                    value={filters.subject}
                    choose={(subject) =>
                        setFilters({ ...filters, topic: '', subject: filters.subject === subject ? '' : subject })
                    }
                />
                {select(
                    'topic',
                    'Assunto',
                    topics.filter((t) => !filters.subject || t.subject === filters.subject).map((t) => t.name),
                    'Todos',
                )}
                {select('level', 'Dificuldade', levels, 'Todas')}
                {select('year', 'Ano', years, 'Todos')}
                {select('state', 'Situação', states, 'Todas')}
            </div>

            {next ? (
                <div className="launch">
                    <button type="button" className="primary" onClick={() => start(next)}>
                        {fresh ? 'Treinar' : 'Refazer'} <ArrowRight size={19} aria-hidden />
                    </button>
                    <p>
                        {count(available.length, 'questão', 'questões')}
                        {fresh < available.length && `, ${fresh} por fazer`}
                    </p>
                    {Object.values(filters).some(Boolean) && (
                        <button type="button" className="link" onClick={() => setFilters(noFilters)}>
                            Limpar filtros
                        </button>
                    )}
                    {plan && (
                        <button
                            type="button"
                            className="link"
                            onClick={() =>
                                setFilters({
                                    ...noFilters,
                                    subject:
                                        questions.find((q) => q.name === plan.topic && plan.focus.includes(q.subject))
                                            ?.subject || plan.focus[0],
                                    topic: plan.topic,
                                    level: plan.level === 'Mista' ? '' : plan.level,
                                })
                            }
                        >
                            Usar o foco do plano
                        </button>
                    )}
                </div>
            ) : (
                <div className="launch">
                    <p>Nenhuma questão combina com esses filtros.</p>
                    <button type="button" className="secondary" onClick={() => setFilters(noFilters)}>
                        Limpar filtros
                    </button>
                </div>
            )}

            {enabled && selected && <Lesson key={selected.id} kind="topic" id={selected.id} />}

            {groups.length > 0 && (
                <section>
                    <header className="heading">
                        <h2>Mapa de questões</h2>
                        <p className="legend">
                            <span>
                                <i className="bubble hit" /> Acertou
                            </span>
                            <span>
                                <i className="bubble miss" /> Errou
                            </span>
                            <span>
                                <i className="bubble" /> Por fazer
                            </span>
                        </p>
                    </header>
                    <ul className="map">
                        {groups.map((t) => (
                            <li key={t.id} className={colorOf(t.subject)}>
                                <h3>
                                    {t.name}
                                    <span>
                                        {t.list.filter((q) => data[q.id]).length} de {t.list.length}
                                    </span>
                                </h3>
                                <div>
                                    {t.list.map((q) => {
                                        const mark = data[q.id];
                                        const state = mark ? (mark.choice === q.answer ? 'hit' : 'miss') : '';
                                        return (
                                            <button
                                                type="button"
                                                key={q.id}
                                                className={'bubble ' + state}
                                                title={`Enem ${q.year}, questão ${q.n}`}
                                                aria-label={`Enem ${q.year}, questão ${q.n}, ${
                                                    { hit: 'acertou', miss: 'errou', '': 'por fazer' }[state]
                                                }`}
                                                onClick={() => start(q)}
                                            >
                                                {q.n}
                                            </button>
                                        );
                                    })}
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </>
    );
}
