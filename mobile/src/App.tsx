import { useEffect, useRef, useState } from '@lynx-js/react';

import './App.css';
import { site, type Question, type Store } from './bank.js';
import { DeskContext, kindOf, plainLook, type Desk, type Look, type Route } from './desk.js';
import { Essay, PastEssay } from './Essay.js';
import { AnswerSheet, Deliver, Exams, Start } from './Exams.js';
import { Glass } from './Glass.js';
import { Home, Topics } from './Home.js';
import { Icon, type IconName } from './Icon.js';
import { Layer, Sheet } from './Layer.js';
import { Overview, PlanChat, PlanForm } from './Plan.js';
import { Practice } from './Practice.js';
import { Misses, Progress } from './Progress.js';
import { Training } from './Question.js';
import { AccountNote, DatePick, LookSettings, Pick, titleOf } from './sheets.js';
import { canSave, read, write } from './storage.js';
import { record } from './study.js';
import { insets, Tap } from './ui.js';
import { Web } from './Web.js';

const tabs: { name: string; label: string; icon: IconName; screen: () => ReturnType<typeof Home> }[] = [
  { name: 'hoje', label: 'Hoje', icon: 'house', screen: () => <Home /> },
  { name: 'treino', label: 'Treino', icon: 'book', screen: () => <Practice /> },
  { name: 'provas', label: 'Provas', icon: 'clipboard', screen: () => <Exams /> },
  { name: 'redacao', label: 'Redação', icon: 'pencil', screen: () => <Essay /> },
  { name: 'progresso', label: 'Progresso', icon: 'bars', screen: () => <Progress /> },
];

type Entry = { id: number; route: Route; leaving?: boolean };

/** How long a screen takes to leave. It must outlast the transition in Layer.tsx. */
const exit = 420;

function content(route: Route) {
  switch (route.name) {
    case 'topics':
      return <Topics subject={route.subject} />;
    case 'exam':
      return <AnswerSheet start={route.start} />;
    case 'plan':
      return <Overview />;
    case 'planForm':
      return <PlanForm />;
    case 'planChat':
      return <PlanChat />;
    case 'essay':
      return <PastEssay at={route.at} />;
    case 'misses':
      return <Misses topic={route.topic} />;
    case 'drill':
      return <Training title={route.title} pool={route.pool} first={route.first} />;
    case 'web':
      return <Web title={route.title} url={route.url} />;
    case 'start':
      return <Start year={route.year} day={route.day} />;
    case 'deliver':
      return <Deliver start={route.start} />;
    case 'look':
      return <LookSettings />;
    case 'account':
      return <AccountNote path={route.path} />;
    case 'pick':
      return <Pick {...route} />;
    case 'date':
      return <DatePick {...route} />;
  }
}

export function App() {
  const [data, setData] = useState<Store>({});
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(true);
  const [look, setLook] = useState<Look>(plainLook);
  const [tab, setTab] = useState('hoje');
  const [visited, visit] = useState(['hoje']);
  const [stack, setStack] = useState<Entry[]>([]);
  const serial = useRef(0);

  useEffect(() => {
    setData(read<Store>('zete:answers', {}));
    setLook({ ...plainLook, ...read<Partial<Look>>('zete:look', {}) });
    setSaved(canSave());
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(() => write('zete:answers', data), 150);
    return () => clearTimeout(timer);
  }, [data]);

  const night =
    look.theme === 'system' ? lynx.__globalProps.theme?.toLowerCase() === 'dark' : look.theme === 'dark';
  const wait = look.still ? 0 : exit;
  const live = stack.filter((entry) => !entry.leaving);

  const drop = (gone: number[]) => setTimeout(() => setStack((s) => s.filter((e) => !gone.includes(e.id))), wait);
  const open = (route: Route) => setStack((s) => [...s, { id: ++serial.current, route }]);
  function back() {
    const top = live[live.length - 1];
    if (!top) return;
    setStack((s) => s.map((e) => (e.id === top.id ? { ...e, leaving: true } : e)));
    drop([top.id]);
  }
  function swap(route: Route) {
    const top = live[live.length - 1];
    const sheet = top && kindOf(top.route) === 'sheet';
    setStack((s) => [
      ...s.map((e) => (sheet && e.id === top.id ? { ...e, leaving: true } : e)),
      { id: ++serial.current, route },
    ]);
    if (top) drop([top.id]);
  }
  function show(name: string) {
    visit((v) => (v.includes(name) ? v : [...v, name]));
    setTab(name);
    if (!live.length) return;
    setStack((s) => s.map((e) => ({ ...e, leaving: true })));
    drop(stack.map((e) => e.id));
  }
  function restyle(change: Partial<Look>) {
    const next = { ...look, ...change };
    setLook(next);
    write('zete:look', next);
  }
  const save = (name: string, value: any) =>
    setData((d) => ({ ...d, [name]: typeof value === 'function' ? value(d[name]) : value }));

  const desk: Desk = {
    data,
    save,
    saved,
    look,
    restyle,
    night,
    open,
    swap,
    back,
    tab: show,
    answer: (q: Question, choice: string) => setData((d) => ({ ...d, [q.id]: record(d, q, choice, Date.now()) })),
    practice: (title, pool, first) => open({ name: 'drill', title, pool, first }),
    online: (path) =>
      look.warned ? open({ name: 'web', title: 'Minha conta', url: site + path }) : open({ name: 'account', path }),
  };

  /** A screen shifts left while another one pushes in over it. */
  const covered = (id: number) => {
    const above = live.find((e) => e.id > id && kindOf(e.route) !== 'sheet');
    return !!above && kindOf(above.route) === 'push';
  };
  const current = tabs.findIndex(({ name }) => name === tab);

  return (
    <DeskContext.Provider value={desk}>
      <view className={`app ${night ? 'dark' : 'light'} accent-${look.color}${look.still ? ' still' : ''}`}>
        <view className={covered(0) ? 'layer root under' : 'layer root'} accessibility-elements-hidden={live.length > 0}>
          {tabs
            .filter(({ name }) => visited.includes(name))
            .map(({ name, screen }) => (
              <view key={name} className={name === tab ? 'tab-page' : 'tab-page away'}>
                {screen()}
              </view>
            ))}
          <view className="dock tab-dock" style={{ bottom: `${insets().bottom + 4}px` }}>
            <Glass className="tabs">
              <view className="tab-pill" style={{ transform: `translateX(${current * 100}%)` }} />
              {tabs.map(({ name, label, icon }) => (
                <Tap key={name} label={label} className="tab" selected={name === tab} onTap={() => show(name)}>
                  <Icon name={icon} tone={name === tab ? 'accent' : 'label'} />
                  <text className={name === tab ? 'tab-text current' : 'tab-text'}>{label}</text>
                </Tap>
              ))}
            </Glass>
          </view>
        </view>

        {stack.map(({ id, route, leaving }) =>
          kindOf(route) === 'sheet' ? (
            <Sheet key={id} title={titleOf(route)} leaving={leaving} back={back}>
              {content(route)}
            </Sheet>
          ) : (
            <Layer key={id} kind={kindOf(route)} leaving={leaving} under={covered(id)} back={back}>
              {content(route)}
            </Layer>
          ),
        )}
      </view>
    </DeskContext.Provider>
  );
}
