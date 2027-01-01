import { ArrowUpRight, Check, X } from 'lucide-react';
import { useState } from 'react';
import { join } from './Access';
import { notebooks, SubjectPicker } from './Brand';
import Question from './Question';
import { book } from './records';
import { Axis, Scale } from './Scale';
import { score, type Item } from './score';
import { areas, exams, letters, questions, topics } from './study';
import { Zete } from './Zete';

const samples = notebooks.map((b) => questions.find((q) => q.id === b.id)!);
const years = [...new Set(exams.map((e) => e.year))].sort((a, b) => b - a);

export default function Landing() {
    const [answers, setAnswers] = useState<string[]>(() => samples.map((q) => sessionStorage['demo:' + q.id] || ''));
    const [index, setIndex] = useState(0);
    const [pending, setPending] = useState('');
    const q = samples[index];

    function open(i: number) {
        setPending('');
        setIndex(i);
    }

    return (
        <div className="landing">
            <section className="hero">
                <div>
                    <h1>Estude para o Enem resolvendo o Enem</h1>
                    <p>
                        {questions.length} questões de Matemática e Ciências da Natureza, {years.length * 2} dias de
                        prova com cartão-resposta e sua nota estimada pela TRI.
                    </p>
                    <DemoSheet index={index} answers={answers} pending={pending} open={open} />
                </div>
                <div className="demo">
                    <SubjectPicker
                        value={q.subject}
                        choose={(subject) => open(samples.findIndex((s) => s.subject === subject))}
                    />
                    <Question
                        key={q.id}
                        q={q}
                        initial={answers[index]}
                        onPick={setPending}
                        submit={(choice) => {
                            sessionStorage['demo:' + q.id] = choice;
                            sessionStorage.lastDemo = q.id;
                            setAnswers(answers.map((old, i) => (i === index ? choice : old)));
                        }}
                        join={() => {
                            sessionStorage.lastDemo = q.id;
                            join();
                        }}
                    />
                </div>
            </section>

            <Theory />

            <section>
                <h2>Os assuntos que caem</h2>
                <p className="lead">As questões de 2022 a 2025, separadas pelo que cada uma cobra.</p>
                <div className="index">
                    {notebooks.map(({ subject, color }) => (
                        <div key={subject} className={color}>
                            <h3>{subject}</h3>
                            <ul>
                                {topics
                                    .filter((t) => t.subject === subject)
                                    .map((t) => ({ ...t, total: questions.filter((i) => i.topic === t.id).length }))
                                    .filter((t) => t.total)
                                    .sort((a, b) => b.total - a.total)
                                    .map((t) => (
                                        <li key={t.id}>
                                            {t.name} <span>{t.total}</span>
                                        </li>
                                    ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </section>

            <section>
                <h2>Cadernos azuis do Inep</h2>
                <p className="lead">
                    Abra o PDF agora. Com uma conta, você marca as 90 respostas com o cronômetro ligado e recebe a nota.
                </p>
                <ul className="booklets">
                    {years.map((year) => (
                        <li key={year}>
                            <b>{year}</b>
                            {[1, 2].map((day) => (
                                <a
                                    key={day}
                                    href={book({ year, day })[0].booklet_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={`Enem ${year}, ${day}º dia, PDF`}
                                >
                                    {day}º dia <ArrowUpRight size={15} aria-hidden />
                                </a>
                            ))}
                        </li>
                    ))}
                </ul>
            </section>

            <section className="closing">
                <h2>{answers.some(Boolean) ? 'Guarde o que você já respondeu' : 'Continue treinando'}</h2>
                <p className="lead">A conta guarda suas respostas e traz de volta as questões que você errou.</p>
                <a className="primary" href="#criar-conta">
                    Criar conta
                </a>
            </section>
        </div>
    );
}

function DemoSheet({
    index,
    answers,
    pending,
    open,
}: {
    index: number;
    answers: string[];
    pending: string;
    open: (i: number) => void;
}) {
    const answered = answers[index];
    return (
        <div className="demoSheet">
            <Zete mood={answered ? (answered === samples[index].answer ? 'proud' : 'curious') : 'focus'} />
            <div>
                {samples.map((q, i) => {
                    const picked = i === index ? answers[i] || pending : answers[i];
                    return (
                        <button
                            type="button"
                            key={q.id}
                            aria-current={i === index}
                            aria-label={`${q.subject}, questão ${q.n}${picked ? ', marcada ' + picked : ''}`}
                            onClick={() => open(i)}
                        >
                            <b>{q.n}</b>
                            {letters.map((l) => (
                                <span key={l} className="bubble" data-filled={picked === l || undefined}>
                                    {l}
                                </span>
                            ))}
                            <i>
                                {answers[i] &&
                                    (answers[i] === q.answer ? (
                                        <Check size={19} strokeWidth={3} className="hit" />
                                    ) : (
                                        <X size={19} strokeWidth={3} className="miss" />
                                    ))}
                            </i>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function Theory() {
    const [hits, setHits] = useState(20);
    const [area, setArea] = useState('MT');
    const exam = book({ year: 2024, day: area === 'MT' || area === 'CN' ? 2 : 1 }).find((e) => e.area === area)!;
    const pool = (exam.items as Item[]).filter((i) => i.a != null && i.answer && i.language !== 'es');
    const ranked = pool.sort((a, b) => a.b! - b.b!);
    const total = ranked.length;
    const n = Math.min(hits, total);
    const estimate = (right: Item[]) => score(area, ranked, (i) => (right.includes(i) ? i.answer : ''));
    const easy = estimate(ranked.slice(0, n));
    const hard = estimate(ranked.slice(total - n));
    const gap = Math.round(easy.value - hard.value);

    return (
        <section className="theory">
            <h2>Mesmos acertos, notas diferentes</h2>
            <p className="lead">
                Na TRI do Enem, acertar as difíceis e errar as fáceis parece chute. Mova o controle e compare.
            </p>
            <div className="controls">
                <label className="field">
                    Área
                    <select value={area} onChange={(e) => setArea(e.target.value)}>
                        {['MT', 'CN', 'CH', 'LC'].map((a) => (
                            <option key={a} value={a}>
                                {areas[a]}
                            </option>
                        ))}
                    </select>
                </label>
                <label className="field">
                    <span>
                        <strong>{n}</strong> acertos em {total}
                    </span>
                    <input type="range" min={0} max={total} value={n} onChange={(e) => setHits(+e.target.value)} />
                </label>
            </div>
            <div className="scores">
                <ul>
                    {[['Só as mais fáceis', easy] as const, ['Só as mais difíceis', hard] as const].map(
                        ([label, r]) => (
                            <li key={label}>
                                <b>{label}</b>
                                <Scale marks={[r]} label={Math.round(r.value) + ' pontos'} />
                                <span>
                                    <strong>{Math.round(r.value)}</strong> pontos
                                </span>
                            </li>
                        ),
                    )}
                </ul>
                <Axis />
            </div>
            <p aria-live="polite">
                {gap > 0
                    ? `São ${gap} pontos de diferença com o mesmo número de acertos no Enem 2024.`
                    : 'Aqui os dois casos dão a mesma nota. Mova o controle para comparar.'}
            </p>
        </section>
    );
}
