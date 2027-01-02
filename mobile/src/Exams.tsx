import { memo, useCallback, useEffect, useState } from '@lynx-js/react';

import { book, cards, items, result, type Card } from '../../resources/js/records.js';
import type { Item } from '../../resources/js/score.js';
import { exams } from '../../resources/js/study.js';
import { areas, count, letters, points, shortDate } from './bank.js';
import { useDesk } from './desk.js';
import { Axis, Scale } from './Scale.js';
import { Action, Bar, Chip, Dock, reveal, Row, Screen, Segmented, Solid, Tap, useGrowing } from './ui.js';

const years = [...new Set(exams.map((e) => e.year))].sort((a, b) => b - a);
const names = (year: number, day: number) =>
  book({ year, day })
    .map((e) => areas[e.area])
    .join(' e ');
const titleOf = ({ year, day }: { year: number; day: number }) => `Enem ${year}, ${day}º dia`;
const marked = (c: Card) => Object.keys(c.answers).length;

export function Exams() {
  const { data, open } = useDesk();
  const all = cards(data);
  const running = all.filter((c) => !c.end);

  return (
    <Screen title="Provas">
      {running.length > 0 && (
        <view className="group running">
          {running.map((c, i) => (
            <Row
              key={c.start}
              first={!i}
              icon="clipboard"
              title={titleOf(c)}
              note={`Em andamento, ${marked(c)} de 90 marcadas`}
              onTap={() => open({ name: 'exam', start: c.start })}
            />
          ))}
        </view>
      )}
      {years.map((year) => (
        <view key={year} className="exam-year">
          <text className="exam-number">{`${year}`}</text>
          {[1, 2].map((day) => {
            const last = all.find((c) => c.year === year && c.day === day && c.end);
            return (
              <Tap
                key={day}
                label={`${titleOf({ year, day })}, ${names(year, day)}`}
                className="exam-day"
                onTap={() => open({ name: 'start', year, day })}
              >
                <text className="exam-title">{`${day}º dia`}</text>
                <text className={last ? 'exam-note scored' : 'exam-note'}>
                  {last
                    ? book(last)
                        .map((e) => Math.round(result(last, e.area).value))
                        .join(' e ')
                    : names(year, day)}
                </text>
              </Tap>
            );
          })}
        </view>
      ))}
      <text className="footnote">Cadernos azuis do Inep, com 90 questões por dia.</text>
    </Screen>
  );
}

export function Start({ year, day }: { year: number; day: number }) {
  const { data, save, open, swap } = useDesk();
  const [lang, setLang] = useState(0);
  const papers = book({ year, day });
  // Read once, so the sheet does not grow while it gives way to the exam just started.
  const [attempts] = useState(() => cards(data).filter((c) => c.year === year && c.day === day));

  function begin() {
    const start = Date.now();
    save(`exam:${start}`, { year, day, lang: ['en', 'es'][lang], start, answers: {} });
    swap({ name: 'exam', start });
  }

  return (
    <>
      <text className="secondary centered">{`${names(year, day)}, 90 questões do caderno azul.`}</text>
      {papers.some((e) => e.items.some((i) => 'language' in i)) && (
        <view className="spaced">
          <Segmented label="Língua estrangeira" options={['Inglês', 'Espanhol']} value={lang} choose={setLang} />
        </view>
      )}
      <view className="stack">
        <Solid label="Iniciar cronômetro" onTap={begin} />
        <Solid
          quiet
          label="Abrir caderno em PDF"
          onTap={() => open({ name: 'web', title: titleOf({ year, day }), url: papers[0].booklet_url })}
        />
      </view>
      <text className="footnote centered">O tempo continua correndo se você sair do aplicativo.</text>
      {attempts.length > 0 && (
        <view className="group inset spaced">
          {attempts.map((c, i) => (
            <Row
              key={c.start}
              first={!i}
              title={shortDate(c.start)}
              value={c.end ? 'Ver correção' : 'Continuar'}
              onTap={() => swap({ name: 'exam', start: c.start })}
            />
          ))}
        </view>
      )}
    </>
  );
}

const two = (n: number) => String(n).padStart(2, '0');

function Clock({ card }: { card: Card }) {
  const [now, tick] = useState(card.end ?? card.start);
  useEffect(() => {
    tick(card.end ?? Date.now());
    if (card.end) return;
    const timer = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [card.end]);
  const seconds = Math.max(0, Math.floor((now - card.start) / 1000));
  return <Chip>{`${Math.floor(seconds / 3600)}:${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}`}</Chip>;
}

function stateOf(letter: string, answer: string, picked: string | undefined, closed: boolean) {
  if (!closed) return picked === letter ? 'picked' : '';
  if (letter === answer) return picked === letter ? 'right' : 'answer';
  return picked === letter ? 'wrong' : '';
}

type LineProps = {
  item: Item;
  picked?: string;
  closed: boolean;
  first: boolean;
  mark: (n: number, letter: string) => void;
};

/** Memoized: an answer sheet has 45 of these and each tap should redraw only one. */
const Line = memo(function Line({ item, picked, closed, first, mark }: LineProps) {
  return (
    <view id={`q${item.number}`} className={first ? 'sheet-line' : 'sheet-line divided'}>
      <text className="sheet-number">{`${item.number}`}</text>
      {item.answer ? (
        letters.map((l) => {
          const state = stateOf(l, item.answer!, picked, closed);
          return (
            <Tap
              key={l}
              label={`Questão ${item.number}, ${l}${closed && l === item.answer ? ', correta' : ''}`}
              className={`mark ${state}`}
              selected={picked === l}
              onTap={() => !closed && mark(item.number, l)}
            >
              <text className={`mark-text ${state}`}>{l}</text>
            </Tap>
          );
        })
      ) : (
        <text className="secondary void">Anulada</text>
      )}
    </view>
  );
});

type LinesProps = { card: Card; list: Item[]; mark: LineProps['mark']; target: number; found: () => void };

/** One area of the sheet. It scrolls to the target question as soon as that one is drawn. */
function Lines({ card, list, mark, target, found }: LinesProps) {
  const shown = useGrowing(list.length, 12);
  const at = list.findIndex((item) => item.number === target);

  useEffect(() => {
    if (at < 0 || at >= shown) return;
    const timer = setTimeout(() => {
      reveal(`q${target}`);
      found();
    }, 60);
    return () => clearTimeout(timer);
  }, [at, at < shown]);

  return (
    <view className="group spaced">
      {list.slice(0, shown).map((item, i) => (
        <Line
          key={item.number}
          first={!i}
          item={item}
          picked={card.answers[item.number]}
          closed={!!card.end}
          mark={mark}
        />
      ))}
    </view>
  );
}

export function AnswerSheet({ start }: { start: number }) {
  const { data, save, open, back } = useDesk();
  const [area, setArea] = useState(0);
  const [target, seek] = useState(0);
  const key = `exam:${start}`;
  const card: Card = data[key];
  const papers = book(card);
  const empty = papers
    .flatMap((e, paper) => items(card, e.items as Item[]).map((item) => ({ ...item, paper })))
    .filter((i) => i.answer && !card.answers[i.number]);

  const mark = useCallback(
    (n: number, letter: string) =>
      save(key, (old: Card) => {
        const answers = { ...old.answers };
        if (answers[n] === letter) delete answers[n];
        else answers[n] = letter;
        return { ...old, answers };
      }),
    [],
  );

  function nextBlank() {
    const blank = empty.find((i) => i.paper === area) ?? empty[0];
    setArea(blank.paper);
    seek(blank.number);
  }

  return (
    <>
      <Screen key={card.end ? 'graded' : 'open'} bar title={titleOf(card)} dock={card.end ? 24 : 92} plainBar>
        {card.end ? (
          <view className="group padded">
            {papers.map((e) => {
              const r = result(card, e.area);
              return (
                <view key={e.id} className="score">
                  <view className="score-head">
                    <text className="score-title">{areas[e.area]}</text>
                    <text className="score-value">{points(r.value)}</text>
                  </view>
                  <Scale value={r.value} error={r.error} />
                  <text className="score-note">{`${count(r.right, 'acerto', 'acertos')} em ${r.total}, margem de ${points(r.error)}`}</text>
                </view>
              );
            })}
            <Axis />
          </view>
        ) : null}
        <view className={card.end ? 'group spaced' : 'group'}>
          <Row
            first
            icon="document"
            title="Abrir caderno em PDF"
            onTap={() => open({ name: 'web', title: titleOf(card), url: papers[0].booklet_url })}
          />
        </view>
        <view className="spaced">
          <Segmented label="Área" options={papers.map((e) => areas[e.area])} value={area} choose={setArea} />
        </view>
        <Lines
          key={area}
          card={card}
          list={items(card, papers[area].items as Item[])}
          mark={mark}
          target={target}
          found={() => seek(0)}
        />
        <text className="footnote">
          {(card.end
            ? 'A nota é uma estimativa pela TRI. Questões anuladas ou sem parâmetro do Inep ficam de fora.'
            : 'Toque de novo na alternativa para apagar.') +
            (papers.some((e) => e.area === 'LC') ? ` Língua: ${card.lang === 'en' ? 'inglês' : 'espanhol'}.` : '')}
        </text>
      </Screen>
      <Bar
        label="Voltar"
        onTap={back}
        side={
          <view className="bar-side">
            {!card.end && empty.length > 0 && (
              <Chip label={`${empty.length} em branco, ir para a próxima`} onTap={nextBlank}>
                {`${empty.length} em branco`}
              </Chip>
            )}
            <Clock card={card} />
          </view>
        }
      />
      {!card.end && (
        <Dock>
          <Action label="Entregar prova" onTap={() => open({ name: 'deliver', start })} />
        </Dock>
      )}
    </>
  );
}

export function Deliver({ start }: { start: number }) {
  const { data, save, back } = useDesk();
  const card: Card = data[`exam:${start}`];
  const blank = book(card)
    .flatMap((e) => items(card, e.items as Item[]))
    .filter((i) => i.answer && !card.answers[i.number]).length;

  function deliver() {
    save(`exam:${start}`, { ...card, end: Date.now() });
    back();
  }

  return (
    <>
      <text className="secondary centered">
        {(blank
          ? `${count(blank, 'questão em branco conta', 'questões em branco contam')} como erro.`
          : 'Todas as questões estão marcadas.') + ' Depois de entregar, não dá para mudar as respostas.'}
      </text>
      <view className="stack">
        <Solid label="Entregar" onTap={deliver} />
        <Solid quiet label="Continuar a prova" onTap={back} />
      </view>
    </>
  );
}
