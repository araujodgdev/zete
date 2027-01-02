import { useState } from '@lynx-js/react';

import { matches, noFilters, type Filters } from '../../resources/js/filters.js';
import { count, notebooks, questions, source, topics } from './bank.js';
import { useDesk } from './desk.js';
import { isRight } from './study.js';
import { Row, Screen, Solid, Tap, useGrowing } from './ui.js';

const levels = ['Fácil', 'Média', 'Difícil'];
const states = ['Não feitas', 'Já errei'];
const years = [...new Set(questions.map((q) => String(q.year)))].sort().reverse();
const legend = [
  ['hit', 'Acertou'],
  ['miss', 'Errou'],
  ['', 'Por fazer'],
];

export function Practice() {
  const { data, open, practice } = useDesk();
  const [filters, setFilters] = useState<Filters>(noFilters);
  const available = questions.filter((q) => matches(q, filters, data));
  const fresh = available.filter((q) => !data[q.id]).length;
  const groups = topics
    .map((t) => ({ ...t, list: available.filter((q) => q.topic === t.id) }))
    .filter((t) => t.list.length);
  const shown = useGrowing(groups.length, 3);
  const plan = data.plan;
  const choices = topics.filter((t) => !filters.subject || t.subject === filters.subject).map((t) => t.name);

  function filter(name: keyof Filters, label: string, options: string[], none: string, first?: boolean) {
    return (
      <Row
        first={first}
        title={label}
        value={filters[name] || none}
        onTap={() =>
          open({
            name: 'pick',
            title: label,
            options,
            none,
            value: filters[name],
            choose: (value) => setFilters({ ...filters, [name]: value }),
          })
        }
      />
    );
  }

  function usePlan() {
    setFilters({
      ...noFilters,
      subject: questions.find((q) => q.name === plan.topic && plan.focus.includes(q.subject))?.subject || plan.focus[0],
      topic: plan.topic,
      level: plan.level === 'Mista' ? '' : plan.level,
    });
  }

  return (
    <Screen title="Treino">
      <view className="subjects">
        {notebooks.map(({ subject, color, icon }) => {
          const on = filters.subject === subject;
          return (
            <Tap
              key={subject}
              label={subject}
              selected={on}
              className={on ? 'subject on' : 'subject'}
              onTap={() => setFilters({ ...filters, topic: '', subject: on ? '' : subject })}
            >
              <view className={`subject-icon ${color}`}>
                <image className="tile-image" src={icon} accessibility-element={false} />
              </view>
              <text className="subject-text">{subject}</text>
            </Tap>
          );
        })}
      </view>

      <view className="group spaced">
        {filter('topic', 'Assunto', choices, 'Todos', true)}
        {filter('level', 'Dificuldade', levels, 'Todas')}
        {filter('year', 'Ano', years, 'Todos')}
        {filter('state', 'Situação', states, 'Todas')}
      </view>

      <view className="launch">
        {available.length > 0 && (
          <Solid
            label={fresh ? 'Treinar' : 'Refazer'}
            onTap={() =>
              practice(
                filters.topic || filters.subject || 'Treino',
                available.map((q) => q.id),
              )
            }
          />
        )}
        <text className="secondary centered">
          {available.length
            ? count(available.length, 'questão', 'questões') + (fresh < available.length ? `, ${fresh} por fazer` : '')
            : 'Nenhuma questão combina com esses filtros.'}
        </text>
        <view className="links">
          {Object.values(filters).some(Boolean) && (
            <Tap label="Limpar filtros" className="link" onTap={() => setFilters(noFilters)}>
              <text className="link-text">Limpar filtros</text>
            </Tap>
          )}
          {plan && (
            <Tap label="Usar o foco do plano" className="link" onTap={usePlan}>
              <text className="link-text">Usar o foco do plano</text>
            </Tap>
          )}
        </view>
      </view>

      {groups.length > 0 && (
        <>
          <text className="section">Mapa de questões</text>
          <view className="legend">
            {legend.map(([state, label]) => (
              <view key={label} className="legend-item">
                <view className={`legend-dot ${state}`} />
                <text className="legend-text">{label}</text>
              </view>
            ))}
          </view>
        </>
      )}
      {groups.slice(0, shown).map((t) => (
        <view key={t.id} className="group map">
          <view className="map-head">
            <text className="map-title">{t.name}</text>
            <text className="map-side">{`${t.list.filter((q) => data[q.id]).length}/${t.list.length}`}</text>
          </view>
          <view className="map-grid">
            {t.list.map((q) => {
              const state = data[q.id] ? (isRight(data, q) ? 'hit' : 'miss') : '';
              return (
                <Tap
                  key={q.id}
                  label={`${source(q)}, ${state === 'hit' ? 'acertou' : state === 'miss' ? 'errou' : 'por fazer'}`}
                  className={`map-bubble ${state}`}
                  onTap={() =>
                    practice(
                      t.name,
                      t.list.map((i) => i.id),
                      q.id,
                    )
                  }
                >
                  <text className={`map-number ${state}`}>{`${q.n}`}</text>
                </Tap>
              );
            })}
          </view>
        </view>
      ))}
    </Screen>
  );
}
