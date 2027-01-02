import { createContext, useContext } from '@lynx-js/react';

import type { Question, Store } from './bank.js';

export type Look = { theme: 'system' | 'light' | 'dark'; color: string; still: boolean; warned: boolean };
export const plainLook: Look = { theme: 'system', color: 'azul', still: false, warned: false };

/** Screens that slide in from the right, can be swiped away, or rise over everything else. */
export type Route =
  | { name: 'topics'; subject: string }
  | { name: 'exam'; start: number }
  | { name: 'plan' }
  | { name: 'planForm' }
  | { name: 'planChat' }
  | { name: 'essay'; at: number }
  | { name: 'misses'; topic: string }
  | { name: 'drill'; title: string; pool: string[]; first?: string }
  | { name: 'web'; title: string; url: string }
  | { name: 'start'; year: number; day: number }
  | { name: 'deliver'; start: number }
  | { name: 'look' }
  | { name: 'account'; path: string }
  | { name: 'pick'; title: string; options: string[]; value: string; none?: string; choose: (value: string) => void }
  | { name: 'date'; value: string; choose: (value: string) => void };

const covers = ['drill', 'web'];
const sheets = ['start', 'deliver', 'look', 'account', 'pick', 'date'];
export const kindOf = (route: Route) =>
  covers.includes(route.name) ? 'cover' : sheets.includes(route.name) ? 'sheet' : 'push';

export type Desk = {
  data: Store;
  /** Takes the new value, or a function of the current one. */
  save: (name: string, value: any) => void;
  answer: (q: Question, choice: string) => void;
  saved: boolean;
  look: Look;
  restyle: (look: Partial<Look>) => void;
  night: boolean;
  open: (route: Route) => void;
  /** Opens a screen in place of the current one. */
  swap: (route: Route) => void;
  back: () => void;
  tab: (name: string) => void;
  practice: (title: string, pool: string[], first?: string) => void;
  /** Opens the site, where the account and Claude live. */
  online: (path: string) => void;
};

export const DeskContext = createContext<Desk>(null!);
export const useDesk = () => useContext(DeskContext);
