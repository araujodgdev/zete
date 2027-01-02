import { useState } from '@lynx-js/react';

import { estimates, keys, mistakes, type Estimate } from '../../resources/js/estimate.js';
import { book, cards, result } from '../../resources/js/records.js';
import { areas, colorOf, count, courses, points, questions, shortDate, source } from './bank.js';
import { useDesk } from './desk.js';
import { Axis, Scale } from './Scale.js';
import { answered } from './study.js';
import { Action, Bar, Chevron, Dock, Jaguar, Meter, Row, Screen, Segmented, Solid, Tap } from './ui.js';

const show = (v: Estimate) => (v.error ? points(v.value) : String(v.value));

export function Progress() {
  const { data, saved, open, tab } = useDesk();
  const [course, setCourse] = useState(0);
  const [all, showAll] = useState(false);
  const done = answered(data, questions);
  const right = done.filter((q) => data[q.id].first === q.answer).length;
  const values = estimates(data);
  const finished = cards(data).filter((c) => c.end);
  const c = courses[course];
  const average = values.reduce((sum, v, i) => sum + (v?.value || 0) * c.weights[i], 0) / 10;
  const below = keys.filter((_, i) => values[i] && values[i]!.value < c.min[i]);
  const ranking = mistakes(data);

  function missing(area: string, i: number) {
    if (area === 'RE') return { text: 'Registrar redação', go: () => tab('redacao') };
    if (i < 2) return { text: 'Fazer uma prova', go: () => tab('provas') };
    const valid = done.filter((q) => q.area === area && q.item.a != null).length;
    return { text: `Faltam ${count(10 - valid, 'questão', 'questões')}`, go: () => tab('treino') };
  }

  return (
    <Screen title="Progresso">
      {!saved && (
        <text className="footnote warning top">
          Este aplicativo não guarda dados: suas respostas somem quando ele fecha.
        </text>
      )}
      {!done.length && !values.some(Boolean) && (
        <view className="empty">
          <Jaguar mood="rest" className="big" />
          <text className="title centered">Sua nota começa aqui</text>
          <text className="secondary centered">Com dez questões de uma área já dá para estimar a nota dela.</text>
        </view>
      )}

      <text className="section first">Nota estimada</text>
      <view className="group padded">
        {keys.map((area, i) => {
          const v = values[i];
          const gap = missing(area, i);
          return (
            <view key={area} className="score">
              <view className="score-head">
                <text className="score-title">{areas[area]}</text>
                {v ? (
                  <text className="score-value">{show(v)}</text>
                ) : (
                  <Tap label={`${areas[area]}: ${gap.text}`} className="score-link" onTap={gap.go}>
                    <text className="score-link-text">{gap.text}</text>
                  </Tap>
                )}
              </view>
              <Scale value={v?.value} error={v?.error} />
              {v ? (
                <text className="score-note">{v.source + (v.error > 0 ? `, margem de ${points(v.error)}` : '')}</text>
              ) : null}
            </view>
          );
        })}
        <Axis />
      </view>
      <text className="footnote">
        Vale a última prova completa da área. Sem prova, valem suas primeiras respostas no treino. A estimativa não
        substitui a nota do Inep.
      </text>

      <text className="section">UFPE, Recife</text>
      <Segmented label="Curso" options={['Medicina', 'Eng. da Computação']} value={course} choose={setCourse} />
      <view className="group padded spaced">
        <text className="lead tight">
          {values.every(Boolean)
            ? average < c.cut
              ? `Sua média é ${points(average)}. Faltam ${points(c.cut - average)} pontos para o corte de ${points(c.cut)}.`
              : `Sua média é ${points(average)}, acima do corte de ${points(c.cut)}.`
            : `O corte foi ${points(c.cut)}. Complete as cinco notas para comparar.`}
        </text>
        {below.length > 0 && (
          <text className="secondary warning">{`Abaixo do mínimo em ${below.map((a) => areas[a]).join(', ')}.`}</text>
        )}
        <view className="weights head">
          <text className="weight wide">Área</text>
          <text className="weight">Peso</text>
          <text className="weight">Mínimo</text>
          <text className="weight">Sua nota</text>
        </view>
        {keys.map((a, i) => (
          <view key={a} className="weights">
            <text className="weight-text wide">{areas[a]}</text>
            <text className="weight-text">{`${c.weights[i]}`}</text>
            <text className="weight-text">{`${c.min[i]}`}</text>
            <text className={below.includes(a) ? 'weight-text warning' : 'weight-text'}>
              {values[i] ? show(values[i]!) : '–'}
            </text>
          </view>
        ))}
      </view>
      <text className="footnote">Sisu 2026, ampla concorrência.</text>

      <text className="section">Onde você mais erra</text>
      {ranking.length ? (
        <view className="group">
          {ranking.slice(0, all ? undefined : 6).map((t, i) => (
            <Tap
              key={t.id}
              label={`${t.name}, ${t.right} de ${t.done} certas de primeira`}
              className={i ? 'row divided' : 'row'}
              onTap={() => open({ name: 'misses', topic: t.id })}
            >
              <view className="row-body">
                <text className="row-title">{t.name}</text>
                <Meter value={t.right / t.done} color={colorOf(t.subject)} />
              </view>
              <text className="row-side">{`${t.right}/${t.done}`}</text>
              <Chevron />
            </Tap>
          ))}
        </view>
      ) : (
        <text className="secondary pad">Os assuntos das questões que você errar aparecem aqui.</text>
      )}
      {ranking.length > 6 && (
        <view className="stack">
          <Solid
            quiet
            label={all ? 'Mostrar menos' : `Mostrar os ${ranking.length} assuntos`}
            onTap={() => showAll(!all)}
          />
        </view>
      )}
      {done.length > 0 && (
        <text className="footnote">
          {`${right} de ${count(done.length, 'questão respondida', 'questões respondidas')} com acerto de primeira.`}
        </text>
      )}

      {finished.length > 0 && (
        <>
          <text className="section">Provas feitas</text>
          <view className="group">
            {finished.map((card, i) => (
              <Row
                key={card.start}
                first={!i}
                title={`Enem ${card.year}, ${card.day}º dia`}
                note={`${book(card)
                  .map((e) => `${areas[e.area]} ${points(result(card, e.area).value)}`)
                  .join(', ')}. ${shortDate(card.end!)}`}
                onTap={() => open({ name: 'exam', start: card.start })}
              />
            ))}
          </view>
        </>
      )}
    </Screen>
  );
}

export function Misses({ topic }: { topic: string }) {
  const { data, practice, back } = useDesk();
  const list = questions.filter((q) => q.topic === topic && data[q.id]?.wrong);
  const ids = list.map((q) => q.id);
  const name = questions.find((q) => q.topic === topic)!.name;
  return (
    <>
      <Screen bar title={name}>
        <view className="group">
          {list.map((q, i) => (
            <Row
              key={q.id}
              first={!i}
              title={source(q)}
              note={
                data[`note${q.id}`] || (data[q.id].choice === q.answer ? 'Você já acertou depois' : 'Ainda errada')
              }
              onTap={() => practice(name, ids, q.id)}
            />
          ))}
        </view>
      </Screen>
      <Bar label="Voltar" onTap={back} />
      <Dock>
        <Action label="Refazer" onTap={() => practice(name, ids, ids[0])} />
      </Dock>
    </>
  );
}
