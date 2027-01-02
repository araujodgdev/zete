import { questions, type Q } from '../../resources/js/study.js';
import biologia from './assets/biologia.png';
import fisica from './assets/fisica.png';
import matematica from './assets/matematica.png';
import quimica from './assets/quimica.png';

export { areas, count, courses, day, letters, questions, shortDate, topics } from '../../resources/js/study.js';
export type { Store } from '../../resources/js/study.js';
export type Question = Q;

export type Block = {
  type?: string;
  text?: string;
  src?: string;
  alt?: string;
  width?: number;
  height?: number;
  items?: string[];
  rows?: string[][];
};

/* The four notebook colors are the ones Inep prints, and each subject keeps its own. */
export const notebooks = [
  { subject: 'Matemática', color: 'azul', icon: matematica },
  { subject: 'Física', color: 'amarelo', icon: fisica },
  { subject: 'Química', color: 'rosa', icon: quimica },
  { subject: 'Biologia', color: 'verde', icon: biologia },
];

export const site = 'https://gabarita-enem-2027.duskycinch128.chatgpt.site/';
export const byId = new Map(questions.map((q) => [q.id, q]));
export const bySubject = (subject: string) => questions.filter((q) => q.subject === subject);
export const colorOf = (subject: string) => notebooks.find((n) => n.subject === subject)?.color ?? 'cinza';
export const source = (q: Question) => `Enem ${q.year}, questão ${q.n}`;

/** Lynx engines ship without the Portuguese number format. */
export const points = (value: number) => (Math.round(value * 10) / 10).toFixed(1).replace('.', ',');
/** Day and month of a date kept in UTC. */
export const dayMonth = (time: number) => new Date(time).toISOString().slice(5, 10).split('-').reverse().join('/');
