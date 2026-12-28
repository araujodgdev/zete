import { Zete, StudyMate, Paw } from './Zete';
import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { notebooks, SubjectPicker } from './Brand';
import Question from './Question';
import { questions, letters, areas, exams, topics, fmt } from './study';
import { score } from './score';
const samples = notebooks.map((b) => questions.find((q) => q.id === b.id)!);
const years = [...new Set(exams.map((e) => e.year))];
const areaKeys = Object.keys(areas);
function AnswerSheet({ index, answers, picked }: { index: number; answers: string[]; picked: string }) {
    const mood = answers[index] ? (answers[index] === samples[index].answer ? 'proud' : 'curious') : 'focus';
    return (
        <>
            <div className="pocketMate">
                <Zete mood={mood} />
            </div>
            <svg
                className="sheetArt"
                viewBox="0 0 490 398"
                role="img"
                aria-label={
                    'Zete com o cartão de treino. ' +
                    answers.filter(Boolean).length +
                    ' de quatro questões respondidas.'
                }
            >
                <g transform="translate(116 6) scale(1.12)">
                    <StudyMate mood={mood} />
                </g>
                <g transform="translate(62 182) scale(.83) rotate(-6 165 120)">
                    <rect x="18" y="21" width="325" height="233" rx="12" fill="#101329" opacity=".32" />
                    <rect
                        x="10"
                        y="14"
                        width="325"
                        height="233"
                        rx="12"
                        fill="#bbc3dc"
                        stroke="#15172a"
                        strokeWidth="2.5"
                    />
                    <rect
                        x="6"
                        y="7"
                        width="325"
                        height="234"
                        rx="12"
                        fill="#e8ecf9"
                        stroke="#15172a"
                        strokeWidth="2.5"
                    />
                    <rect width="325" height="234" rx="12" fill="#fffef7" stroke="#15172a" strokeWidth="2.5" />
                    <g fill="#171b31">
                        {Array.from({ length: 16 }, (_, i) => (
                            <rect key={i} x="12" y={15 + i * 13} width="10" height="5" />
                        ))}
                    </g>
                    <text x="39" y="34" fontSize="19" fontWeight="800" fill="#171b31">
                        Cartão-resposta
                    </text>
                    {Array.from({ length: 24 }, (_, i) => (
                        <rect key={i} x={226 + i * 3} y="17" width={i % 3 === 0 ? 2.3 : 1} height="18" fill="#171b31" />
                    ))}
                    <path d="M38 45H300" stroke="#171b31" strokeWidth="2" />
                    {letters.map((l, j) => (
                        <text
                            key={l}
                            x={106 + j * 44}
                            y="67"
                            textAnchor="middle"
                            fill="#171b31"
                            fontSize="15"
                            fontWeight="800"
                        >
                            {l}
                        </text>
                    ))}
                    {samples.map((q, i) => (
                        <g key={q.id} transform={'translate(0 ' + (90 + i * 36) + ')'}>
                            {i === index && (
                                <rect x="32" y="-17" width="272" height="34" rx="8" fill="var(--color)" opacity=".19" />
                            )}
                            <text x="59" y="6" textAnchor="middle" fill="#171b31" fontSize="16" fontWeight="750">
                                {q.n}
                            </text>
                            {letters.map((l, j) => (
                                <g key={l} transform={'translate(' + (106 + j * 44) + ' 0)'}>
                                    <circle
                                        r="10.5"
                                        stroke="#343950"
                                        strokeWidth="1.6"
                                        fill={l === (i === index ? picked : answers[i]) ? '#171b31' : 'none'}
                                    />
                                    {answers[i] && l === q.answer && (
                                        <path
                                            d="M-8 -2l6 7 15-17"
                                            fill="none"
                                            stroke="#00b777"
                                            strokeWidth="4.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    )}
                                    {answers[i] === l && l !== q.answer && (
                                        <path
                                            d="M-8 -8L8 8M8 -8L-8 8"
                                            stroke="#ff5249"
                                            strokeWidth="4.5"
                                            strokeLinecap="round"
                                        />
                                    )}
                                </g>
                            ))}
                        </g>
                    ))}
                </g>
                <Paw x={125} y={177} angle={-10} />
                <Paw x={319} y={158} angle={-3} />
                <g transform="translate(427 124) rotate(12) scale(.92)">
                    <path d="M-9 9h28v218L5 275-9 227Z" fill="#111426" opacity=".25" transform="translate(6 3)" />
                    <path d="M-11 53H13V224L1 265-11 224Z" fill="#eef1f6" stroke="#10142b" strokeWidth="2.5" />
                    <path d="M-7 56H8V222L1 245-7 222Z" fill="#b7bed0" />
                    <path d="M-2 56H5V233H-2Z" fill="#141727" />
                    <path d="M-10 215H12L9 239H-7Z" fill="#242639" />
                    <path d="M-2 257h6l-3 14Z" fill="#0f1020" />
                    <rect x="-14" y="4" width="29" height="85" rx="6" fill="#13152a" />
                    <path d="M-8 11V80" stroke="#575c71" strokeWidth="4" strokeLinecap="round" />
                    <path
                        d="M9 13Q25 10 23 28L20 104"
                        fill="none"
                        stroke="#141627"
                        strokeWidth="6"
                        strokeLinecap="round"
                    />
                    <path d="M-12 79H14" stroke="#f6f5eb" strokeWidth="3" />
                </g>
            </svg>
        </>
    );
}
export default function Landing({
    color,
    choose,
    join,
}: {
    color: string;
    choose: (c: string) => void;
    join: () => void;
}) {
    const [answers, setAnswers] = useState(() => samples.map((q) => sessionStorage['demo:' + q.id] || ''));
    const [pending, select] = useState('');
    const [year, selectYear] = useState(2025);
    const [area, setArea] = useState('MT');
    const [scenario, setScenario] = useState('even');
    const [sessions, setSessions] = useState(4);
    const index = Math.max(
        0,
        notebooks.findIndex((b) => b.color === color),
    );
    const q = samples[index],
        total = answers.filter(Boolean).length;

    const exam = exams.find((e) => e.year === year && e.area === area)!;
    const items = exam.items.filter((i) => !('language' in i) || i.language === 'en');
    const result = score(area, items, (i) =>
        scenario === 'all' || (scenario === 'even' && i.number % 2 === 0) ? i.answer : '',
    );
    const yearPapers = [1, 2].map((d) => exams.find((e) => e.year === year && e.day === d)!);
    const bank = questions.filter((item) => item.subject === q.subject);
    const groups = topics
        .filter((t) => t.subject === q.subject)
        .map((t) => ({ ...t, count: bank.filter((i) => i.topic === t.id).length }))
        .filter((t) => t.count);
    function change(c: string) {
        if (c !== color) {
            select('');
            choose(c);
        }
    }
    function openBook(i: number) {
        change(notebooks[i].color);
        document.querySelector<HTMLElement>('#treino')?.focus();
    }
    return (
        <div className="front">
            <section className="showcase" id="treino" tabIndex={-1}>
                <div className="intro">
                    <h1 className="ts-title">
                        Treine para o <br />
                        Enem 2027.
                    </h1>
                    <p>Escolha uma matéria e responda a uma questão do Enem. A correção sai na hora.</p>
                    <AnswerSheet index={index} answers={answers} picked={answers[index] || pending} />
                    <div className="sampleProgress">
                        <span>{total} de 4 respondidas</span>
                        <div aria-hidden>
                            {samples.map((s, i) => (
                                <i key={s.id} className={answers[i] ? 'filled' : ''} />
                            ))}
                        </div>
                    </div>
                </div>
                <div className="try">
                    <SubjectPicker color={color} choose={change} />
                    <Question
                        enabled={false}
                        key={q.id}
                        q={q}
                        initial={answers[index]}
                        onPick={select}
                        submit={(a) => {
                            sessionStorage['demo:' + q.id] = a;
                            sessionStorage.lastDemo = q.id;
                            setAnswers(answers.map((old, i) => (i === index ? a : old)));
                        }}
                        join={() => {
                            sessionStorage.lastDemo = q.id;
                            join();
                        }}
                    />
                    {answers[index] && total < 4 && (
                        <button className="another" onClick={() => openBook(answers.findIndex((v) => !v))}>
                            Tentar outra matéria
                        </button>
                    )}
                </div>
            </section>
            <section className="studySection" id="assuntos">
                <div>
                    <h2>
                        {bank.length} questões de {q.subject}
                    </h2>
                    <p>Na sua conta, filtre por assunto, dificuldade, ano ou questões que errou.</p>
                </div>
                <div>
                    <SubjectPicker color={color} choose={change} />
                    <details key={q.id}>
                        <summary>Ver {groups.length} assuntos</summary>
                        {groups.map((g) => (
                            <div className="line" key={g.id}>
                                <span>{g.name}</span>
                                <b>{g.count}</b>
                            </div>
                        ))}
                    </details>
                </div>
            </section>
            <section className="studySection review">
                <div>
                    <h2>O que revisar?</h2>
                    <p>Na conta, você anota por que errou. A questão volta para revisão três dias depois.</p>
                </div>
                <div>
                    {samples.map((s, i) => (
                        <button key={s.id} className="line" onClick={() => openBook(i)}>
                            <b>
                                {s.subject} · {s.n}
                            </b>
                            <span className={answers[i] ? (answers[i] === s.answer ? 'hit' : 'miss') : ''}>
                                {answers[i] ? (answers[i] === s.answer ? 'Acertou' : 'Rever erro') : 'Resolver'}
                            </span>
                        </button>
                    ))}
                </div>
            </section>
            <section className="studySection" id="provas">
                <div>
                    <h2>Provas do Inep</h2>
                    <p>
                        Abra o caderno azul em PDF. Na sua conta, marque as 90 respostas do dia com o cronômetro ligado.
                    </p>
                </div>
                <div>
                    <label>
                        Ano da prova
                        <select value={year} onChange={(e) => selectYear(+e.target.value)}>
                            {years.map((y) => (
                                <option key={y}>{y}</option>
                            ))}
                        </select>
                    </label>
                    {yearPapers.map((e) => (
                        <a className="line" href={e.booklet_url} key={e.id} target="_blank" rel="noreferrer">
                            <span>
                                Enem {year} · {e.day}º dia
                            </span>
                            <span>
                                Abrir PDF <ArrowUpRight aria-hidden size={16} style={{ display: 'inline' }} />
                            </span>
                        </a>
                    ))}
                </div>
            </section>
            <section className="studySection estimate">
                <div>
                    <h2>Como a TRI estima sua nota?</h2>
                    <p>
                        Compare padrões de resposta na prova de {year}. A estimativa leva em conta quais questões você
                        acertou.
                    </p>
                </div>
                <div>
                    <div className="selectors">
                        <label>
                            Área
                            <select value={area} onChange={(e) => setArea(e.target.value)}>
                                {areaKeys.slice(0, 4).map((a) => (
                                    <option key={a} value={a}>
                                        {areas[a]}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Acertos
                            <select value={scenario} onChange={(e) => setScenario(e.target.value)}>
                                <option value="even">Só as pares</option>
                                <option value="all">Todas</option>
                                <option value="none">Nenhuma</option>
                            </select>
                        </label>
                    </div>
                    <output>
                        {fmt(result.value)} <span>± {fmt(result.error)} pontos</span>
                    </output>
                    <small>
                        Simulação com {items.filter((i) => i.a != null).length} itens com parâmetros
                        {area === 'LC' && year !== 2009 ? ' e inglês' : ''}. A margem equivale a um desvio-padrão.
                    </small>
                </div>
            </section>
            <section className="studySection" id="plano">
                <div>
                    <h2>Seu plano de estudos</h2>
                    <p>
                        Escolha o foco entre matemática, física, química e biologia. A entrevista combina as matérias
                        com seu tempo disponível.
                    </p>
                </div>
                <div>
                    <label>
                        Quantos dias por semana?
                        <select value={sessions} onChange={(e) => setSessions(Number(e.target.value))}>
                            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                                <option key={n} value={n}>
                                    {n} {n === 1 ? 'dia' : 'dias'}
                                </option>
                            ))}
                        </select>
                    </label>
                    <p>Em sessões de 30 minutos, você pode treinar cerca de {sessions * 6} questões por semana.</p>
                </div>
            </section>
            <section className="studySection goals">
                <div>
                    <h2>Uma semana de exatas e ciências</h2>
                    <p>
                        Exemplo com prioridade em {q.subject}. No seu plano, você também pode incluir simulados e
                        redações.
                    </p>
                </div>
                <div>
                    {notebooks.map((_, i) => {
                        const b = notebooks[(index + i) % 4];
                        const n = Math.floor((sessions + 3 - i) / 4);
                        return (
                            <div key={b.id} className="weekRow">
                                <b>{b.subject}</b>
                                <span>
                                    {Array.from({ length: n }, (_, j) => (
                                        <i key={j} />
                                    ))}
                                </span>
                                <span>{n * 6} questões</span>
                            </div>
                        );
                    })}
                </div>
            </section>
            <section className="signupStrip">
                <h2>{total ? 'Guarde seu treino' : 'Comece seu plano'}</h2>
                <p>Crie sua conta para acompanhar os acertos e as próximas revisões.</p>
                <button className="primary" onClick={join}>
                    Criar conta
                </button>
            </section>
        </div>
    );
}
