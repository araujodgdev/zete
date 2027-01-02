import { useState } from '@lynx-js/react';

import { byId, count, letters, questions, source } from './bank.js';
import { Content } from './Content.js';
import { useDesk } from './desk.js';
import { Glass } from './Glass.js';
import { plain } from './rich.js';
import { begin, following, type Drill } from './study.js';
import { Action, Bar, Bubble, Cheer, Chip, Dock, Field, Jaguar, Row, Screen, Solid, Tap } from './ui.js';

type Props = { title: string; pool: string[]; first?: string };

/** A run of questions from one pool. It ends when every question in it is right. */
export function Training({ title, pool, first }: Props) {
  const { data, back } = useDesk();
  const [drill, setDrill] = useState<Drill>(() => begin(title, pool, data, first));
  const [finished, finish] = useState(false);
  const q = byId.get(drill.id)!;

  function next() {
    const upcoming = following(drill, data, questions);
    if (upcoming) setDrill({ ...drill, id: upcoming.id });
    else finish(true);
  }

  if (finished)
    return (
      <>
        <Screen>
          <view className="empty tall">
            <Jaguar mood="proud" className="big hop" />
            <text className="title centered">Treino concluído</text>
            <text className="secondary centered">
              {`${count(drill.right, 'acerto', 'acertos')} em ${count(drill.total, 'questão', 'questões')}.`}
            </text>
          </view>
        </Screen>
        <Dock>
          <Action label="Concluir" onTap={back} />
        </Dock>
      </>
    );

  return (
    <>
      <Question
        key={drill.id}
        id={drill.id}
        turn={drill.total > 0}
        count={(choice) => setDrill({ ...drill, total: drill.total + 1, right: drill.right + Number(choice === q.answer) })}
        next={next}
      />
      <Bar
        icon="close"
        label="Sair do treino"
        onTap={back}
        side={drill.total ? <Chip>{`${drill.right} de ${drill.total}`}</Chip> : null}
      />
    </>
  );
}

type QuestionProps = { id: string; turn: boolean; count: (choice: string) => void; next: () => void };

/** Mounted once per question, so the chosen letter and scroll position start fresh. */
function Question({ id, turn, count: tally, next }: QuestionProps) {
  const { data, save, answer, open, online } = useDesk();
  const q = byId.get(id)!;
  const [previous] = useState<string | undefined>(data[id]?.choice);
  // Kept from the first render: changing it after the answer would replay the entrance.
  const [entrance] = useState(turn ? 'enter' : 'question');
  const [picked, setPicked] = useState('');
  const [done, setDone] = useState(false);
  const [fresh, setFresh] = useState(false);
  const right = picked === q.answer;

  function check() {
    if (!picked || done) return;
    setDone(true);
    setFresh(true);
    answer(q, picked);
    tally(picked);
  }

  const stateOf = (letter: string) => {
    if (!done) return letter === picked ? 'picked' : '';
    if (letter === q.answer) return 'right';
    return letter === picked ? 'wrong' : 'off';
  };

  return (
    <>
      <Screen bar dock={done ? 184 : 76}>
        <view className={entrance}>
          <text className="date">{`${source(q)} · ${q.level}`}</text>
          <text className="title">{q.name}</text>
          <view className="statement">
            {q.body.map((block, i) => (
              <Content key={i} block={block} label={`Figura ${i + 1}`} />
            ))}
          </view>
          {q.options.map((option, i) => {
            const letter = letters[i];
            const state = stateOf(letter);
            const result = state === 'right' ? ', correta' : state === 'wrong' ? ', incorreta' : '';
            return (
              <Tap
                key={letter}
                label={`${letter}, ${'text' in option ? plain(option.text) : 'alternativa em imagem'}${result}`}
                className={`option ${state}`}
                selected={letter === picked}
                onTap={() => !done && setPicked(letter)}
              >
                <Bubble letter={letter} state={state} />
                <view className="option-content">
                  <Content block={option} label={`Alternativa ${letter}`} />
                </view>
              </Tap>
            );
          })}
          {!done && previous ? (
            <Tap
              label="Ver minha última correção"
              className="link"
              onTap={() => {
                setPicked(previous);
                setDone(true);
              }}
            >
              <text className="link-text">Ver minha última correção</text>
            </Tap>
          ) : null}
          {done && !right && (
            <view className="group padded spaced">
              <text className="label">Por que errei?</text>
              <Field
                id="note"
                lines="short"
                placeholder="Anote para lembrar na revisão"
                value={data[`note${id}`] ?? ''}
                change={(note) => save(`note${id}`, note)}
              />
            </view>
          )}
          {done && (
            <view className="group spaced">
              <Row first icon="sparkle" title="Explicar com o Claude" note="No site" onTap={() => online(`#treino/${id}`)} />
              <Row
                icon="document"
                title="Abrir o caderno em PDF"
                onTap={() => open({ name: 'web', title: `Enem ${q.year}`, url: q.url })}
              />
            </view>
          )}
        </view>
      </Screen>

      {(done || picked) && (
        <Dock>
          {done ? (
            <Glass className="result rise">
              <view className="verdict">
                {right && fresh ? <Cheer size={60} /> : <Jaguar mood={right ? 'proud' : 'curious'} />}
                <view className="verdict-text">
                  <text className={`verdict-title ${right ? 'hit' : 'miss'}`}>
                    {right ? 'Você acertou' : `A correta é ${q.answer}`}
                  </text>
                  {!right && (
                    <text className="secondary">
                      {`Você marcou ${picked}. Volta em ${count(data.plan?.review ?? 3, 'dia', 'dias')}.`}
                    </text>
                  )}
                </view>
              </view>
              <Solid label="Próxima" onTap={next} />
            </Glass>
          ) : (
            <view className="rise">
              <Action label="Conferir resposta" onTap={check} />
            </view>
          )}
        </Dock>
      )}
    </>
  );
}
