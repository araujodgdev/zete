import { useEffect, useMainThreadRef, useState, type ReactNode } from '@lynx-js/react';
import type { MainThread, ScrollEvent } from '@lynx-js/types';

import atlas from '../../public/zete/atlas.json';
import cheerNight from './assets/cheer-night.png';
import cheer from './assets/cheer.png';
import curiousNight from './assets/curious-night.png';
import curious from './assets/curious.png';
import focusNight from './assets/focus-night.png';
import focus from './assets/focus.png';
import proudNight from './assets/proud-night.png';
import proud from './assets/proud.png';
import restNight from './assets/rest-night.png';
import rest from './assets/rest.png';
import { useDesk } from './desk.js';
import { Glass, phone } from './Glass.js';
import { Icon, type IconName } from './Icon.js';

const moods = {
  focus: [focus, focusNight],
  proud: [proud, proudNight],
  curious: [curious, curiousNight],
  rest: [rest, restNight],
};
const frames = atlas.frames;

/* Fill and text of the main action, light then dark. */
const tints: Record<string, [string, string]> = {
  azul: ['#0f22a8', '#4257f0'],
  amarelo: ['#ffcf2b', '#ffd75a'],
  rosa: ['#c2186a', '#c2186a'],
  verde: ['#006e49', '#00764f'],
};
export const tintOf = (color: string, night: boolean) => tints[color][Number(night)];

/** Distances to the notch and the home indicator. Older Explorer versions only say whether there is a notch. */
export function insets() {
  const { safeAreaTop, safeAreaBottom, isNotchScreen } = lynx.__globalProps;
  return { top: safeAreaTop ?? (isNotchScreen ? 59 : 24), bottom: safeAreaBottom ?? (isNotchScreen ? 34 : 12) };
}

/** Text fields do not move out of the keyboard's way by themselves. Only phones report it, and elsewhere listening fails. */
export function useKeyboard() {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (!phone) return;
    const emitter = lynx.getJSModule('GlobalEventEmitter');
    const listen = (status: unknown, size: unknown) => setHeight(status === 'on' ? Number(size) : 0);
    emitter.addListener('keyboardstatuschanged', listen);
    return () => emitter.removeListener('keyboardstatuschanged', listen);
  }, []);
  return height;
}

/** Draws a long list in pieces, the rest only after the screen has slid in: all at once it would freeze the slide. */
export function useGrowing(total: number, piece: number) {
  const [shown, show] = useState(piece);
  useEffect(() => {
    if (shown >= total) return;
    const timer = setTimeout(() => show(shown + piece), shown === piece ? 420 : 50);
    return () => clearTimeout(timer);
  }, [shown, total]);
  return shown;
}

export function reveal(id: string, block = 'center') {
  'background only';
  lynx
    .createSelectorQuery()
    .select(`#${id}`)
    .invoke({ method: 'scrollIntoView', params: { scrollIntoViewOptions: { behavior: 'smooth', block, inline: 'nearest' } } })
    .exec();
}

type JaguarProps = { mood: keyof typeof moods; night?: boolean; className?: string };

export function Jaguar({ mood, night, className = '' }: JaguarProps) {
  const desk = useDesk();
  return (
    <image
      className={`jaguar breathe ${className}`}
      src={moods[mood][Number(night ?? desk.night)]}
      accessibility-element={false}
    />
  );
}

/** The site's celebration, frame by frame. */
export function Cheer({ size }: { size: number }) {
  const { night, look } = useDesk();
  const [frame, setFrame] = useState(look.still ? frames.length - 1 : 0);

  useEffect(() => {
    if (frame === frames.length - 1) return;
    const timer = setTimeout(() => setFrame(frame + 1), frames[frame].untilMs - (frames[frame - 1]?.untilMs ?? 0));
    return () => clearTimeout(timer);
  }, [frame]);

  return (
    <view className="cheer" style={{ width: `${size}px`, height: `${size}px` }} accessibility-element={false}>
      <image
        className="icon-sheet"
        src={night ? cheerNight : cheer}
        style={{
          width: `${size * 4}px`,
          height: `${size * 4}px`,
          left: `${-size * (frame % 4)}px`,
          top: `${-size * Math.floor(frame / 4)}px`,
        }}
      />
    </view>
  );
}

type TapProps = { label: string; className: string; onTap: () => void; children?: ReactNode; selected?: boolean; id?: string };

/** A native view is not a button to VoiceOver or TalkBack until it says so. */
export function Tap({ label, className, onTap, children, selected, id }: TapProps) {
  return (
    <view
      id={id}
      className={`tap ${className}`}
      bindtap={onTap}
      accessibility-element
      accessibility-trait="button"
      accessibility-label={selected ? `${label}, selecionado` : label}
    >
      {children}
    </view>
  );
}

type ScreenProps = { children: ReactNode; title?: string; bar?: boolean; plainBar?: boolean; dock?: number; lead?: string; heading?: ReactNode };

/**
 * The screen scrolls under the floating bars, so its content starts below them and ends above them.
 * As on iOS, the large title moves into the bar once it scrolls away.
 */
export function Screen({ children, title, bar, plainBar, dock = 96, lead, heading }: ScreenProps) {
  const { top, bottom } = insets();
  const keyboard = useKeyboard();
  const small = useMainThreadRef<MainThread.Element>(null);

  function scrolled(event: ScrollEvent) {
    'main thread';
    const shown = Math.min(1, Math.max(0, (event.detail.scrollTop - 26) / 20));
    small.current?.setStyleProperties({ opacity: String(shown) });
  }

  return (
    <>
      <scroll-view
        className="scroll"
        scroll-orientation="vertical"
        scroll-bar-enable={false}
        main-thread:bindscroll={scrolled}
      >
        <view
          className="page"
          style={{
            paddingTop: `${top + (bar ? 58 : 12)}px`,
            paddingBottom: `${keyboard ? keyboard + dock : bottom + dock}px`,
          }}
        >
          {lead ? <text className="date">{lead}</text> : null}
          {title ? (
            <view className="heading">
              <text className="large-title">{title}</text>
              {heading}
            </view>
          ) : null}
          {children}
        </view>
      </scroll-view>
      <view className="edge" style={{ height: `${top + (bar ? 40 : 10)}px` }} user-interaction-enabled={false} />
      {title && !plainBar ? (
        <view className="small-title" style={{ height: `${top + 58}px` }} user-interaction-enabled={false} main-thread:ref={small}>
          <text className="small-title-text">{title}</text>
        </view>
      ) : null}
    </>
  );
}

type BarProps = { icon?: 'back' | 'close'; label: string; onTap: () => void; side?: ReactNode };

export function Bar({ icon = 'back', label, onTap, side }: BarProps) {
  return (
    <view className="bar" style={{ top: `${insets().top + 2}px` }}>
      <Glass className="round" label={label} onTap={onTap}>
        {icon === 'back' ? (
          <view className="back" />
        ) : (
          <>
            <view className="cross one" />
            <view className="cross two" />
          </>
        )}
      </Glass>
      {side}
    </view>
  );
}

export function Chip({ children, label, onTap }: { children: ReactNode; label?: string; onTap?: () => void }) {
  return (
    <Glass className="chip" label={label} onTap={onTap}>
      <text className="chip-text">{children}</text>
    </Glass>
  );
}

/** Floats over the content, above the home indicator. With `lift` it also rises above the keyboard. */
export function Dock({ children, lift }: { children: ReactNode; lift?: boolean }) {
  const keyboard = useKeyboard();
  const bottom = lift && keyboard ? keyboard + 8 : insets().bottom + 4;
  return (
    <view className="dock" style={{ bottom: `${bottom}px` }}>
      {children}
    </view>
  );
}

export function Action({ label, onTap }: { label: string; onTap: () => void }) {
  const { night, look } = useDesk();
  return (
    <Glass className="action" tint={tintOf(look.color, night)} label={label} onTap={onTap}>
      <text className="action-text">{label}</text>
    </Glass>
  );
}

/** The same action inside a card or a sheet, where glass would sit on glass. */
export function Solid({ label, onTap, disabled, quiet }: { label: string; onTap: () => void; disabled?: boolean; quiet?: boolean }) {
  return (
    <Tap label={label} className={`solid${quiet ? ' quiet' : ''}${disabled ? ' disabled' : ''}`} onTap={() => !disabled && onTap()}>
      <text className={quiet ? 'action-text accent' : 'action-text'}>{label}</text>
    </Tap>
  );
}

export const Chevron = () => <view className="chevron" />;

type RowProps = {
  title: string;
  note?: string;
  value?: string;
  icon?: IconName;
  lead?: ReactNode;
  end?: ReactNode;
  first?: boolean;
  onTap?: () => void;
};

export function Row({ title, note, value, icon, lead, end, first, onTap }: RowProps) {
  const body = (
    <>
      {icon ? (
        <view className="row-icon">
          <Icon name={icon} size={22} tone="accent" />
        </view>
      ) : null}
      {lead}
      <view className="row-body">
        <text className="row-title">{title}</text>
        {note ? <text className="secondary">{note}</text> : null}
      </view>
      {value ? <text className="row-side">{value}</text> : null}
      {end}
      {onTap && !end ? <Chevron /> : null}
    </>
  );
  const className = first ? 'row' : 'row divided';
  if (!onTap) return <view className={className}>{body}</view>;
  return (
    <Tap label={[title, note, value].filter(Boolean).join(', ')} className={className} onTap={onTap}>
      {body}
    </Tap>
  );
}

export function Meter({ value, color }: { value: number; color: string }) {
  return (
    <view className="meter">
      <view className={`meter-fill ${color}`} style={{ width: `${value * 100}%` }} />
    </view>
  );
}

type SegmentedProps = { options: string[]; value: number; choose: (index: number) => void; label: string };

export function Segmented({ options, value, choose, label }: SegmentedProps) {
  const share = 100 / options.length;
  return (
    <view className="segmented">
      {value >= 0 && (
        <view className="segment-pill" style={{ width: `${share}%`, transform: `translateX(${value * 100}%)` }}>
          <view className="segment-thumb" />
        </view>
      )}
      {options.map((option, i) => (
        <Tap
          key={option}
          label={`${label}: ${option}`}
          className="segment"
          selected={i === value}
          onTap={() => choose(i)}
        >
          <text className={i === value ? 'segment-text on' : 'segment-text'}>{option}</text>
        </Tap>
      ))}
    </view>
  );
}

export function Switch({ on }: { on: boolean }) {
  return (
    <view className={on ? 'switch on' : 'switch'}>
      <view className={on ? 'knob on' : 'knob'} />
    </view>
  );
}

type StepperProps = { value: string; less?: () => void; more?: () => void; label: string };

export function Stepper({ value, less, more, label }: StepperProps) {
  return (
    <view className="stepper">
      <text className="stepper-value">{value}</text>
      <view className="stepper-pair">
        <Tap label={`Diminuir ${label}`} className={less ? 'step' : 'step disabled'} onTap={() => less?.()}>
          <Icon name="minus" size={18} />
        </Tap>
        <view className="step-rule" />
        <Tap label={`Aumentar ${label}`} className={more ? 'step' : 'step disabled'} onTap={() => more?.()}>
          <Icon name="plus" size={18} />
        </Tap>
      </view>
    </view>
  );
}

type FieldProps = { id: string; value: string; change: (value: string) => void; placeholder: string; lines?: 'short' | 'long'; maxlength?: number };

/** Native fields keep their own text and only take a first value, so a new `key` is what replaces it. */
export function Field({ id, value, change, placeholder, lines, maxlength }: FieldProps) {
  const [first] = useState(value);
  // The keyboard takes a moment to open and would cover a field in the lower half of the screen.
  const focus = () => void setTimeout(() => reveal(id), 320);
  if (!lines)
    return (
      <input
        id={id}
        className="input"
        bindfocus={focus}
        placeholder={placeholder}
        maxlength={maxlength}
        default-value={first}
        bindinput={(e) => change(e.detail.value)}
      />
    );
  return (
    <textarea
      id={id}
      bindfocus={focus}
      className={lines === 'short' ? 'textarea short' : 'textarea'}
      placeholder={placeholder}
      default-value={first}
      bindinput={(e) => change(e.detail.value)}
    />
  );
}

export function Bubble({ letter, state }: { letter: string; state: string }) {
  return (
    <view className={`bubble ${state}`}>
      <text className={`bubble-text ${state}`}>{letter}</text>
    </view>
  );
}
