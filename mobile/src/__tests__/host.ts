import { fireEvent } from '@lynx-js/react/testing-library';
import { afterEach, beforeEach } from '@rstest/core';

/** What the app saved on the device. */
export const disk: Record<string, string> = {};
/** What the app scrolled to. The simulated engine cannot scroll. */
export const scrolled: string[] = [];
export const stored = () => JSON.parse(disk['zete:answers'] ?? '{}');

beforeEach(() => {
  scrolled.length = 0;
  lynxTestingEnv.switchToBackgroundThread();
  (lynx as any).createSelectorQuery = () => ({
    select: (selector: string) => ({ invoke: () => ({ exec: () => scrolled.push(selector) }) }),
  });
  for (const key of Object.keys(disk)) delete disk[key];
  (globalThis as any).NativeModules = {
    ExplorerModule: {
      saveToLocalStorage: (key: string, value: string) => void (disk[key] = value),
      readFromLocalStorage: (key: string) => disk[key] ?? null,
    },
  };
  (lynx as any).__globalProps = {};
});
afterEach(() => void delete (globalThis as any).NativeModules);

export const tap = (element: Element | null | undefined) => fireEvent.tap(element!);

/** Glass is a hyphenated element, which the library refuses, so the tap lands on what is inside it. */
export const press = (screen: Element, label: string) =>
  tap(screen.querySelector(`[accessibility-label="${label}"]`)!.firstElementChild);

/** The library does not take `input` elements, so the event goes to the node itself. */
export function type(field: Element | null, value: string) {
  lynxTestingEnv.switchToBackgroundThread();
  field!.dispatchEvent(new CustomEvent('bindEvent:input', { detail: { value } }));
}
