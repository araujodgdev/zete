import { useState } from '@lynx-js/react';

import { agenda, completion, defaults, weekday, weekdays } from '../../resources/js/planner.js';
import { cards, essays } from '../../resources/js/records.js';
import { today } from '../../resources/js/study.js';
import { bySubject, colorOf, count, notebooks, questions, source } from './bank.js';
import { useDesk } from './desk.js';
import { Icon } from './Icon.js';
import { answered, due } from './study.js';
import { Action, Bar, Chevron, Dock, Jaguar, Meter, Row, Screen, Tap } from './ui.js';
import { Strip, TaskRow, useTask } from './Week.js';

const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const months = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

export function Home() {
  const { data, open, tab, practice } = useDesk();
  const [picked, pick] = useState(weekday);
  const run = useTask();
  const plan = data.plan;
  const tasks = agenda(plan || defaults(data), data);
  const goal = tasks.find((t) => t.done < t.target && t.weekday <= weekday) ?? tasks.find((t) => t.done < t.target);
  const back = due(data);
  const next = back[0] ?? goal?.next;
  const stats = completion(tasks);
  const exam = cards(data).find((c) => !c.end);
  const studied = new Set(
    [
      ...answered(data, questions).map((q) => data[q.id].at),
      ...essays(data).map((e) => e.at),
      ...cards(data).map((c) => c.end || c.start),
    ].map((t) => today(t)),
  );
  const list = plan ? tasks.filter((t) => t.weekday === picked) : [];
  const now = new Date();

  const hero = next
    ? { kind: back.length ? 'Revisão' : next.subject, title: next.name, note: source(next), action: 'Resolver questão' }
    : goal?.name === 'Redação'
      ? { kind: 'Seu plano', title: 'Escreva a redação da semana', note: '', action: 'Abrir redação' }
      : goal
        ? { kind: 'Seu plano', title: 'Faça um dia de prova', note: '', action: 'Escolher prova' }
        : tasks.length
          ? { kind: 'Seu plano', title: 'Você fechou a semana', note: '', action: 'Ver progresso' }
          : { kind: 'Seu plano', title: 'A data da prova já passou', note: '', action: 'Mudar a data' };

  const review = () =>
    practice(
      'Revisão',
      back.map((q) => q.id),
      back[0].id,
    );
  function act() {
    if (back.length) review();
    else if (goal) run(goal);
    else if (tasks.length) tab('progresso');
    else open({ name: 'planForm' });
  }

  return (
    <Screen
      title="Hoje"
      lead={`${days[now.getDay()]}, ${now.getDate()} de ${months[now.getMonth()]}`}
      heading={
        <Tap label="Preferências e conta" className="gear" onTap={() => open({ name: 'look' })}>
          <Icon name="sliders" size={22} />
        </Tap>
      }
    >
      <Tap label={`${hero.action}: ${hero.title}, ${hero.kind}`} className="hero" onTap={act}>
        <text className="hero-kind">{hero.kind}</text>
        <text className="hero-title">{hero.title}</text>
        {hero.note ? <text className="hero-note">{hero.note}</text> : null}
        <view className="hero-foot">
          <view className="hero-button">
            <text className="hero-button-text">{hero.action}</text>
          </view>
          <Jaguar mood={next ? 'focus' : 'rest'} night className="hero-jaguar" />
        </view>
      </Tap>

      {(exam || back.length > 0) && (
        <view className="group spaced">
          {exam && (
            <Row
              first
              icon="clipboard"
              title={`Enem ${exam.year}, ${exam.day}º dia`}
              note={`Em andamento, ${Object.keys(exam.answers).length} de 90 marcadas`}
              onTap={() => open({ name: 'exam', start: exam.start })}
            />
          )}
          {back.length > 0 && (
            <Row
              first={!exam}
              title="Revisar erros"
              onTap={review}
              end={
                <>
                  <view className="badge">
                    <text className="badge-text">{`${back.length}`}</text>
                  </view>
                  <Chevron />
                </>
              }
            />
          )}
        </view>
      )}

      <view className="section-row">
        <text className="section">Esta semana</text>
        {plan ? <text className="section-side">{`${stats.done} de ${stats.total}`}</text> : null}
      </view>
      <view className="group">
        <Strip tasks={plan ? tasks : []} studied={studied} picked={picked} pick={pick} />
        {list.map((task) => (
          <TaskRow key={task.name} task={task} run={run} />
        ))}
        {plan && !list.length && <Row title={`${weekdays[picked]}: dia livre`} />}
        <Row
          icon="calendar"
          title={plan ? 'Ver plano' : 'Montar meu plano'}
          onTap={() => open({ name: plan ? 'plan' : 'planChat' })}
        />
      </view>

      <text className="section">Matérias</text>
      <view className="tiles">
        {notebooks.map(({ subject, color, icon }) => {
          const pool = bySubject(subject);
          const done = answered(data, pool).length;
          return (
            <Tap
              key={subject}
              label={`${subject}, ${done} de ${pool.length} feitas`}
              className="tile"
              onTap={() => open({ name: 'topics', subject })}
            >
              <view className="tile-top">
                <view className={`tile-icon ${color}`}>
                  <image className="tile-image" src={icon} accessibility-element={false} />
                </view>
                <text className="tile-count">{`${pool.length - done}`}</text>
              </view>
              <text className="tile-title">{subject}</text>
            </Tap>
          );
        })}
      </view>
      <text className="footnote">O número mostra quantas questões faltam em cada matéria.</text>
    </Screen>
  );
}

export function Topics({ subject }: { subject: string }) {
  const { data, practice, back } = useDesk();
  const list = bySubject(subject);
  const topics = [...new Set(list.map((q) => q.name))];
  const ids = (pool: typeof list) => pool.map((q) => q.id);

  return (
    <>
      <Screen bar title={subject}>
        <view className="group">
          {topics.map((topic, i) => {
            const pool = list.filter((q) => q.name === topic);
            const done = answered(data, pool).length;
            return (
              <Tap
                key={topic}
                label={`${topic}, ${done} de ${pool.length} feitas`}
                className={i ? 'row divided' : 'row'}
                onTap={() => practice(topic, ids(pool))}
              >
                <view className="row-body">
                  <text className="row-title">{topic}</text>
                  <Meter value={done / pool.length} color={colorOf(subject)} />
                </view>
                <text className="row-side">{`${done}/${pool.length}`}</text>
                <Chevron />
              </Tap>
            );
          })}
        </view>
        <text className="footnote">{`${count(list.length, 'questão', 'questões')}, de 2022 a 2025.`}</text>
      </Screen>
      <Bar label="Voltar" onTap={back} />
      <Dock>
        <Action label="Treinar tudo" onTap={() => practice(subject, ids(list))} />
      </Dock>
    </>
  );
}
