import { expect, test } from '@rstest/core';

import { guided } from '../../../resources/js/guide';
import { defaults } from '../../../resources/js/planner';

test.each([
  ['Química e física', ['Química', 'Física']],
  ['quero FISICA', ['Física']],
  ['Matema\u0301tica', ['Matemática']],
])('understands the subjects in "%s"', (input, focus) => {
  expect(guided(defaults({}), 1, input).plan.focus).toEqual(focus);
});

test.each([
  ['terça e sábado', [1, 5]],
  ['segunda a sexta', [0, 1, 2, 3, 4]],
  ['Terca e quinta', [1, 3]],
])('understands the days in "%s"', (input, days) => {
  expect(guided(defaults({}), 2, input).plan.days).toEqual(days);
});
