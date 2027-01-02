import { useState } from '@lynx-js/react';

import { today } from '../../resources/js/study.js';
import { notebooks, site } from './bank.js';
import { useDesk, type Route } from './desk.js';
import { Icon } from './Icon.js';
import { longDate } from './Plan.js';
import { Row, Segmented, Solid, Stepper, Switch, Tap } from './ui.js';

const themes = ['system', 'light', 'dark'] as const;
const months = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export function titleOf(route: Route) {
  switch (route.name) {
    case 'start':
      return `Enem ${route.year}, ${route.day}º dia`;
    case 'deliver':
      return 'Entregar a prova?';
    case 'look':
      return 'Preferências';
    case 'account':
      return 'Minha conta';
    case 'pick':
      return route.title;
    default:
      return 'Data da prova';
  }
}

export function LookSettings() {
  const { look, restyle, online } = useDesk();
  return (
    <>
      <text className="label">Aparência</text>
      <Segmented
        label="Aparência"
        options={['Sistema', 'Claro', 'Escuro']}
        value={themes.indexOf(look.theme)}
        choose={(i) => restyle({ theme: themes[i] })}
      />
      <text className="label gap">Cor do caderno</text>
      <view className="swatches">
        {notebooks.map(({ color }) => (
          <Tap
            key={color}
            label={color}
            selected={look.color === color}
            className={look.color === color ? 'swatch on' : 'swatch'}
            onTap={() => restyle({ color })}
          >
            <view className={`swatch-dot ${color}`}>
              {look.color === color && <Icon name="check" size={20} tone="white" />}
            </view>
          </Tap>
        ))}
      </view>
      <view className="group inset spaced">
        <Tap
          label={`Reduzir animações, ${look.still ? 'ligado' : 'desligado'}`}
          className="row"
          onTap={() => restyle({ still: !look.still })}
        >
          <text className="row-title">Reduzir animações</text>
          <Switch on={look.still} />
        </Tap>
        <Row icon="person" title="Minha conta e Claude" note="Abre o site do zete" onTap={() => online('')} />
      </view>
      <text className="footnote">O treino deste aplicativo fica no aparelho, separado do histórico da sua conta.</text>
    </>
  );
}

/** Shown once: the host app belongs to someone else, and the reader should know before typing a password. */
export function AccountNote({ path }: { path: string }) {
  const { restyle, swap } = useDesk();
  return (
    <>
      <text className="body">
        A conta e o Claude ficam no site do zete, que abre aqui dentro. Este teste roda em um aplicativo de outra equipe, o
        Lynx Go. Entre com uma senha que você não usa em outros lugares.
      </text>
      <text className="footnote flush">
        O que você responde aqui não aparece na conta, e o que faz na conta não aparece aqui.
      </text>
      <view className="stack">
        <Solid
          label="Abrir o site"
          onTap={() => {
            restyle({ warned: true });
            swap({ name: 'web', title: 'Minha conta', url: site + path });
          }}
        />
      </view>
    </>
  );
}

type PickProps = { options: string[]; value: string; none?: string; choose: (value: string) => void };

export function Pick({ options, value, none, choose }: PickProps) {
  const { back } = useDesk();
  const rows = none ? ['', ...options] : options;
  return (
    <view className="group inset">
      {rows.map((option, i) => (
        <Row
          key={option}
          first={!i}
          title={option || none!}
          onTap={() => {
            choose(option);
            back();
          }}
          end={<view className="row-check">{option === value && <Icon name="check" size={18} tone="accent" />}</view>}
        />
      ))}
    </view>
  );
}

export function DatePick({ value, choose }: { value: string; choose: (value: string) => void }) {
  const { back } = useDesk();
  const [date, setDate] = useState(value);
  const [year, month, day] = date.split('-').map(Number);

  /** Adding a month to the 31st must not skip one. */
  function shift(years: number, monthsAhead: number, days: number) {
    const target = new Date(Date.UTC(year + years, month - 1 + monthsAhead, 1));
    const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
    return new Date(
      Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), Math.min(day, last) + days),
    )
      .toISOString()
      .slice(0, 10);
  }
  function step(years: number, monthsAhead: number, days: number) {
    const next = shift(years, monthsAhead, days);
    return next >= today() && next < '2036' ? () => setDate(next) : undefined;
  }

  return (
    <>
      <text className="date-value">{longDate(date)}</text>
      <view className="group inset">
        <Row first title="Dia" end={<Stepper label="dia" value={`${day}`} less={step(0, 0, -1)} more={step(0, 0, 1)} />} />
        <Row title="Mês" end={<Stepper label="mês" value={months[month - 1]} less={step(0, -1, 0)} more={step(0, 1, 0)} />} />
        <Row title="Ano" end={<Stepper label="ano" value={`${year}`} less={step(-1, 0, 0)} more={step(1, 0, 0)} />} />
      </view>
      <view className="stack">
        <Solid
          label="Usar esta data"
          onTap={() => {
            choose(date);
            back();
          }}
        />
      </view>
    </>
  );
}
