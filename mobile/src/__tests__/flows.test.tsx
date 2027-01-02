import '@testing-library/jest-dom';
import { render, waitFor } from '@lynx-js/react/testing-library';
import { expect, test } from '@rstest/core';

import { App } from '../App';
import { disk, press, scrolled, stored, tap, type } from './host';

test('takes an exam, grades it and lists the scores', async () => {
  const view = render(<App />);
  tap(await view.findByText('Provas'));
  tap((await view.findAllByText('2º dia'))[0]);
  tap(await view.findByText('Iniciar cronômetro'));
  const blank = Number((await view.findByText(/em branco$/)).textContent!.split(' ')[0]);
  tap(view.container.querySelector('.mark'));
  await view.findByText(`${blank - 1} em branco`);
  tap(view.container.querySelector('.mark.picked'));
  await view.findByText(`${blank} em branco`);
  tap(view.container.querySelector('.mark'));

  press(view.container, `${blank - 1} em branco, ir para a próxima`);
  const second = view.container.querySelectorAll('.sheet-number')[1].textContent;
  await waitFor(() => expect(scrolled).toEqual([`#q${second}`]));

  tap(await view.findByText('Entregar prova'));
  await view.findByText(new RegExp(`^${blank - 1} questões em branco`));
  tap(await view.findByText('Entregar'));
  expect(await view.findAllByText(/acertos? em/)).toHaveLength(2);
  press(view.container, 'Voltar');
  tap(await view.findByText('Progresso'));
  await view.findByText('Provas feitas');
  await waitFor(() => expect(Object.keys(stored())).toContainEqual(expect.stringMatching(/^exam:/)));
});

test('builds a plan by talking', async () => {
  const view = render(<App />);
  tap(await view.findByText('Montar meu plano'));
  await view.findByText('Qual é a sua meta de estudo?');
  for (let turn = 1; !view.queryByText('Usar este plano'); turn++) {
    tap(view.container.querySelector('.suggestion'));
    await waitFor(() => expect(view.container.querySelectorAll('.turn')).toHaveLength(turn));
  }
  tap(await view.findByText('Usar este plano'));
  await view.findByText('Editar plano');
  await waitFor(() => expect(stored().plan.goal).toBeTruthy());
  await view.findByText('Ver plano');
});

test('registers an essay only with a theme and five grades', async () => {
  const view = render(<App />);
  tap(await view.findByText('Redação'));
  tap(await view.findByText('Registrar nota'));
  await view.findByText('Informe o tema antes de registrar.');
  type(view.container.querySelector('input'), 'Acesso à água');
  tap(await view.findByText('Registrar nota'));
  await view.findByText('Dê uma nota para cada competência.');
  for (const grade of view.getAllByText('200')) tap(grade);
  await view.findByText('1000 de 1000');
  tap(await view.findByText('Registrar nota'));
  tap(await view.findByText('Acesso à água'));
  await view.findAllByText('1000 pontos');
});

test('keeps the chosen theme and notebook color', async () => {
  const view = render(<App />);
  tap(view.container.querySelector('.gear'));
  tap(await view.findByText('Escuro'));
  tap(view.container.querySelector('[accessibility-label="rosa"]'));
  await waitFor(() => expect(view.container.querySelector('.app')).toHaveClass('dark', 'accent-rosa'));
  expect(JSON.parse(disk['zete:look'])).toMatchObject({ theme: 'dark', color: 'rosa' });
});
