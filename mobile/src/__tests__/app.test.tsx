import '@testing-library/jest-dom';
import { render, waitFor } from '@lynx-js/react/testing-library';
import { expect, test } from '@rstest/core';

import { App } from '../App';
import { bySubject, day, letters, questions } from '../bank';
import { disk, stored, tap } from './host';

test('answers a question, shows the correction and keeps it for the next launch', async () => {
  const q = bySubject('Biologia')[0];
  const wrong = letters.find((letter) => letter !== q.answer)!;
  const first = render(<App />);
  tap(await first.findByText('Biologia'));
  tap(await first.findByText('Treinar tudo'));
  await first.findByText('E');
  expect(first.queryByText('Conferir resposta')).toBeNull();

  tap(await first.findByText(wrong));
  tap(await first.findByText('Conferir resposta'));
  await first.findByText(`A correta é ${q.answer}`);
  await first.findByText('Próxima');
  await waitFor(() => expect(stored()[q.id]).toMatchObject({ choice: wrong, wrong: 1 }));
  first.unmount();

  const second = render(<App />);
  tap(await second.findByText('Progresso'));
  await second.findByText('0 de 1 questão respondida com acerto de primeira.');
});

test('brings an old mistake back as review', async () => {
  const q = bySubject('Química')[0];
  const wrong = letters.find((letter) => letter !== q.answer)!;
  disk['zete:answers'] = JSON.stringify({
    [q.id]: { first: wrong, choice: wrong, at: Date.now() - 4 * day, count: 1, wrong: 1 },
  });
  const view = render(<App />);
  tap(await view.findByText('Revisar erros'));
  tap(await view.findByText('Ver minha última correção'));
  await view.findByText(`A correta é ${q.answer}`);
});

test('warns when the host app cannot save', async () => {
  delete (globalThis as any).NativeModules.ExplorerModule;
  const view = render(<App />);
  tap(await view.findByText('Progresso'));
  await view.findByText(/não guarda dados/);
});

test('filters the questions and opens one from the map', async () => {
  const view = render(<App />);
  tap(await view.findByText('Treino'));
  await view.findByText(`${questions.length} questões`);
  tap(view.container.querySelector('.subject'));
  await view.findByText(`${bySubject('Matemática').length} questões`);
  tap(view.container.querySelector('.map-bubble'));
  await view.findByText('E');
});
