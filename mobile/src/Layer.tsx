import { runOnBackground, useMainThreadRef, type ReactNode } from '@lynx-js/react';
import type { MainThread } from '@lynx-js/types';

import { insets, Tap } from './ui.js';

const width = SystemInfo.pixelWidth / SystemInfo.pixelRatio;
const glide = 'transform 0.38s cubic-bezier(0.32, 0.72, 0, 1)';

type Props = { kind: string; leaving?: boolean; under?: boolean; back: () => void; children: ReactNode };

/** One screen of the stack. The finger moves it on the main thread, so it never waits for React. */
export function Layer({ kind, leaving, under, back, children }: Props) {
  const self = useMainThreadRef<MainThread.Element>(null);
  const from = useMainThreadRef(0);
  const offset = useMainThreadRef(0);
  const speed = useMainThreadRef(0);

  function start(event: MainThread.TouchEvent) {
    'main thread';
    from.current = event.touches[0].pageX;
    offset.current = 0;
    speed.current = 0;
  }
  function move(event: MainThread.TouchEvent) {
    'main thread';
    const next = Math.max(0, event.touches[0].pageX - from.current);
    speed.current = next - offset.current;
    offset.current = next;
    self.current?.setStyleProperties({ transition: 'transform 0s', transform: `translateX(${next}px)` });
  }
  function end() {
    'main thread';
    const leave = speed.current > 6 || (offset.current > width * 0.4 && speed.current > -3);
    self.current?.setStyleProperties({ transition: glide, transform: `translateX(${leave ? width : 0}px)` });
    if (leave) runOnBackground(back)();
  }

  return (
    <view
      className={`layer ${kind}${under ? ' under' : ''}`}
      main-thread:ref={self}
      style={leaving ? { transition: glide, transform: kind === 'push' ? `translateX(${width}px)` : 'translateY(100%)' } : {}}
      user-interaction-enabled={!leaving}
      accessibility-elements-hidden={under}
    >
      {children}
      {kind === 'push' && (
        <view
          className="swipe"
          style={{ top: `${insets().top + 50}px` }}
          consume-slide-event={[[-60, 60]]}
          main-thread:bindtouchstart={start}
          main-thread:bindtouchmove={move}
          main-thread:bindtouchend={end}
          main-thread:bindtouchcancel={end}
        />
      )}
    </view>
  );
}

/** A panel from the bottom edge. Dragging its handle down, or tapping outside, closes it. */
export function Sheet({ title, leaving, back, children }: { title: string } & Omit<Props, 'kind' | 'under'>) {
  const self = useMainThreadRef<MainThread.Element>(null);
  const from = useMainThreadRef(0);
  const offset = useMainThreadRef(0);
  const speed = useMainThreadRef(0);

  function start(event: MainThread.TouchEvent) {
    'main thread';
    from.current = event.touches[0].pageY;
    offset.current = 0;
    speed.current = 0;
  }
  function move(event: MainThread.TouchEvent) {
    'main thread';
    const pull = event.touches[0].pageY - from.current;
    const next = pull < 0 ? pull / 8 : pull;
    speed.current = next - offset.current;
    offset.current = next;
    self.current?.setStyleProperties({ transition: 'transform 0s', transform: `translateY(${next}px)` });
  }
  function end() {
    'main thread';
    const leave = speed.current > 6 || (offset.current > 110 && speed.current > -3);
    self.current?.setStyleProperties({ transition: glide, transform: leave ? 'translateY(100%)' : 'translateY(0px)' });
    if (leave) runOnBackground(back)();
  }

  return (
    <view className="sheet-area" user-interaction-enabled={!leaving}>
      <view className="backdrop" style={leaving ? { opacity: 0 } : {}} bindtap={back} />
      <view
        className="sheet"
        main-thread:ref={self}
        style={{
          paddingBottom: `${insets().bottom + 12}px`,
          ...(leaving ? { transition: glide, transform: 'translateY(100%)' } : {}),
        }}
      >
        <view
          className="sheet-head"
          consume-slide-event={[[30, 150]]}
          main-thread:bindtouchstart={start}
          main-thread:bindtouchmove={move}
          main-thread:bindtouchend={end}
          main-thread:bindtouchcancel={end}
        >
          <view className="grabber" />
          <text className="sheet-title">{title}</text>
        </view>
        <Tap label="Fechar" className="sheet-close" onTap={back}>
          <view className="cross one" />
          <view className="cross two" />
        </Tap>
        <scroll-view className="sheet-body" scroll-orientation="vertical" scroll-bar-enable={false}>
          <view className="sheet-content">{children}</view>
        </scroll-view>
      </view>
    </view>
  );
}
