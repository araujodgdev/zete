import { describe, expect, test } from '@rstest/core';

import { bySubject, day, letters, questions, type Store } from '../bank';
import { plain, rich } from '../rich';
import { begin, due, following, record } from '../study';

const wrongFor = (answer: string) => letters.find((letter) => letter !== answer)!;

describe('math markup', () => {
  test.each([
    ['\\frac{1}{2}', '1/2'],
    ['\\frac{7!}{3! × 4!}', '7!/(3! × 4!)'],
    ['10^{−12}', '10⁻¹²'],
    ['CO_{2}', 'CO₂'],
    ['20 000 cm', '20\u00a0000 cm'],
  ])('%s', (source, text) => expect(plain(source)).toBe(text));

  test('letters without a Unicode subscript become a smaller run', () => {
    expect(rich('v_{E} > 0')).toEqual([{ text: 'v' }, { text: 'E', small: true }, { text: ' > 0' }]);
  });

  test('no markup is left in the bank', () => {
    for (const q of questions)
      for (const block of [...q.body, ...q.options] as { text?: string; items?: string[]; rows?: string[][] }[])
        for (const text of [block.text, ...(block.items ?? []), ...(block.rows ?? []).flat()])
          expect(plain(text ?? '')).not.toMatch(/\\frac|[_^]\{|[{}]/);
  });
});

describe('bank', () => {
  test('every question has a subject, five options and a valid answer', () => {
    expect(questions).toHaveLength(247);
    for (const q of questions) {
      expect(q.subject && q.topic && q.name).toBeTruthy();
      expect(q.options).toHaveLength(5);
      expect(letters).toContain(q.answer);
    }
  });
});

describe('study', () => {
  const [one, two, three] = bySubject('Física');
  const pool = [one, two, three];
  const ids = pool.map((q) => q.id);

  test('a retry keeps the first choice and counts the mistakes', () => {
    const wrong = wrongFor(one.answer);
    const once: Store = { [one.id]: record({}, one, wrong, 1) };
    expect(record(once, one, one.answer, 2)).toEqual({ first: wrong, choice: one.answer, at: 2, count: 2, wrong: 1 });
  });

  test('a mistake comes back after the interval of the plan', () => {
    const data: Store = { [one.id]: record({}, one, wrongFor(one.answer), 0), [two.id]: record({}, two, two.answer, 0) };
    expect(due(data, 2 * day)).toEqual([]);
    expect(due(data, 3 * day)).toEqual([one]);
    expect(due({ ...data, plan: { review: 5 } }, 3 * day)).toEqual([]);
  });

  test('a drill goes through new questions, returns to mistakes, then ends', () => {
    const data: Store = {};
    let drill = begin('Física', ids, data);
    expect(drill.id).toBe(one.id);

    const step = (q: (typeof pool)[number], choice: string) => {
      data[q.id] = record(data, q, choice, 1);
      return following(drill, data, pool);
    };
    drill = { ...drill, id: step(one, wrongFor(one.answer))!.id };
    expect(drill.id).toBe(two.id);
    drill = { ...drill, id: step(two, two.answer)!.id };
    expect(drill.id).toBe(three.id);
    drill = { ...drill, id: step(three, three.answer)!.id };
    expect(drill.id).toBe(one.id);
    expect(step(one, one.answer)).toBeUndefined();
  });

  test('a drill can start from a chosen question', () => {
    expect(begin('Física', ids, {}, three.id).id).toBe(three.id);
  });
});
