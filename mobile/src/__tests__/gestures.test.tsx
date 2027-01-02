import '@testing-library/jest-dom';
import { fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import { expect, test } from '@rstest/core';

import { App } from '../App';
import { tap } from './host';

const touch = (x: number, y: number) => ({ touches: [{ pageX: x, pageY: y }] });

/** Drags a finger through the points, as the phone would report them. */
function drag(element: Element, points: [number, number][]) {
  const [first, ...rest] = points.map(([x, y]) => touch(x, y));
  fireEvent.touchstart(element, first);
  for (const point of rest) fireEvent.touchmove(element, point);
  fireEvent.touchend(element);
}

test('a screen follows the finger, returns after a short pull and leaves after a long one', async () => {
  const view = render(<App />);
  tap(await view.findByText('Montar meu plano'));
  await view.findByText('Qual é a sua meta de estudo?');
  const strip = view.container.querySelector('.swipe')!;
  const screen = strip.parentElement!;

  drag(strip, [[5, 300], [20, 300], [40, 300], [40, 300]]);
  expect(screen.getAttribute('style')).toContain('translateX(0px)');
  expect(view.queryByText('Qual é a sua meta de estudo?')).not.toBeNull();

  drag(strip, [[5, 300], [60, 300], [200, 300]]);
  await waitFor(() => expect(view.queryByText('Qual é a sua meta de estudo?')).toBeNull());
});

test('a sheet closes when its handle is pulled down', async () => {
  const view = render(<App />);
  tap(view.container.querySelector('.gear'));
  await view.findByText('Preferências');
  const handle = view.container.querySelector('.sheet-head')!;

  drag(handle, [[190, 400], [190, 405], [190, 410], [190, 410]]);
  expect(view.queryByText('Preferências')).not.toBeNull();
  drag(handle, [[190, 400], [190, 480], [190, 560]]);
  await waitFor(() => expect(view.queryByText('Preferências')).toBeNull());
});
