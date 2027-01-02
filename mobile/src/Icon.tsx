import icons from './assets/icons.png';
import { useDesk } from './desk.js';

const names = [
  'house', 'book', 'clipboard', 'pencil', 'bars', 'sliders', 'person',
  'document', 'sparkle', 'calendar', 'check', 'up', 'minus', 'plus',
] as const;
const accents = ['azul', 'amarelo', 'rosa', 'verde'];

export type IconName = (typeof names)[number];
type Props = { name: IconName; size?: number; tone?: 'label' | 'accent' | 'white' | 'black' };

/** A window over one sheet of icons: tinting an image is not available on every platform. */
export function Icon({ name, size = 25, tone = 'label' }: Props) {
  const { night, look } = useDesk();
  const row =
    tone === 'white' ? 1 : tone === 'black' ? 0 : tone === 'accent' ? 2 + 2 * accents.indexOf(look.color) + Number(night) : Number(night);
  return (
    <view className="icon" style={{ width: `${size}px`, height: `${size}px` }} accessibility-element={false}>
      <image
        className="icon-sheet"
        src={icons}
        style={{
          width: `${size * names.length}px`,
          height: `${size * 10}px`,
          left: `${-size * names.indexOf(name)}px`,
          top: `${-size * row}px`,
        }}
      />
    </view>
  );
}
