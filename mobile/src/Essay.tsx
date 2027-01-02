import { useState } from '@lynx-js/react';

import { essays } from '../../resources/js/records.js';
import { count, shortDate } from './bank.js';
import { useDesk } from './desk.js';
import { Bar, Field, Row, Screen, Segmented, Solid } from './ui.js';

const skills = [
  'Domínio da escrita formal',
  'Tema e repertório',
  'Organização dos argumentos',
  'Coesão',
  'Proposta de intervenção',
];
const steps = ['0', '40', '80', '120', '160', '200'];
const blank = () => skills.map(() => '');

export function Essay() {
  const { data, save, open, online } = useDesk();
  const [grades, mark] = useState(blank);
  const [message, tell] = useState('');
  const [sheet, renew] = useState(0);
  const theme: string = data.draft?.theme ?? '';
  const body: string = data.draft?.body ?? '';
  const total = grades.reduce((sum, v) => sum + Number(v), 0);
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;
  const past = essays(data);

  const write = (field: string, value: string) => save('draft', (old?: object) => ({ ...old, [field]: value }));

  function register() {
    if (!theme.trim()) return tell('Informe o tema antes de registrar.');
    if (grades.includes('')) return tell('Dê uma nota para cada competência.');
    const at = Date.now();
    save(`essay:${at}`, { theme, body, grades, total, at });
    save('draft', {});
    mark(blank());
    renew(sheet + 1);
    tell('Nota registrada.');
  }

  return (
    <Screen title="Redação">
      <view className="group padded" key={sheet}>
        <text className="label">Tema</text>
        <Field id="theme" placeholder="Cole aqui a frase do tema" value={theme} change={(text) => write('theme', text)} />
        <view className="rule" />
        <view className="label-row">
          <text className="label">Texto</text>
          <text className="label">{count(words, 'palavra', 'palavras')}</text>
        </view>
        <Field id="essay" lines="long" placeholder="Escreva ou cole sua redação" value={body} change={(text) => write('body', text)} />
      </view>
      <view className="group spaced">
        <Row
          first
          icon="sparkle"
          title="Corrigir com o Claude"
          note="No site, com texto ou foto da folha"
          onTap={() => online('#redacao')}
        />
      </view>

      <view className="section-row">
        <text className="section">Notas</text>
        <text className="section-side">{`${total} de 1000`}</text>
      </view>
      <view className="group padded">
        {skills.map((skill, i) => (
          <view key={skill} className="grade">
            <text className="grade-title">{skill}</text>
            <Segmented
              label={skill}
              options={steps}
              value={steps.indexOf(grades[i])}
              choose={(step) => {
                mark(grades.map((v, j) => (j === i ? steps[step] : v)));
                tell('');
              }}
            />
          </view>
        ))}
        <Solid label="Registrar nota" onTap={register} />
        {message ? <text className="secondary centered notice">{message}</text> : null}
      </view>

      {past.length > 0 && (
        <>
          <text className="section">Redações anteriores</text>
          <view className="group">
            {past.map((v, i) => (
              <Row
                key={v.at}
                first={!i}
                title={v.theme}
                note={shortDate(v.at)}
                value={`${v.total}`}
                onTap={() => open({ name: 'essay', at: v.at })}
              />
            ))}
          </view>
        </>
      )}
    </Screen>
  );
}

export function PastEssay({ at }: { at: number }) {
  const { data, back } = useDesk();
  const essay = data[`essay:${at}`];
  return (
    <>
      <Screen bar title={`${essay.total} pontos`} dock={24}>
        <text className="lead">{essay.theme}</text>
        <view className="group spaced">
          {skills.map((skill, i) => (
            <Row key={skill} first={!i} title={skill} value={essay.grades[i]} />
          ))}
        </view>
        {essay.body ? (
          <view className="group padded spaced">
            <text className="body">{essay.body}</text>
          </view>
        ) : null}
        <text className="footnote">{`Registrada em ${shortDate(at)}.`}</text>
      </Screen>
      <Bar label="Voltar" onTap={back} />
    </>
  );
}
