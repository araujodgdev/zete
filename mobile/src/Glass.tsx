import type { ReactNode } from '@lynx-js/react';

import { useDesk } from './desk.js';

type Props = {
  children?: ReactNode;
  className?: string;
  /** Colors the material, for the one main action on a screen. */
  tint?: string;
  label?: string;
  onTap?: () => void;
};

const platform = String(SystemInfo.platform).toLowerCase();
const liquid = platform === 'ios' && parseInt(SystemInfo.osVersion, 10) >= 26;
export const phone = platform === 'ios' || platform === 'android';

/**
 * Apple's own Liquid Glass on iOS 26, a blurred panel on older iOS and Android, and a flat panel elsewhere.
 * Never animate opacity on this element or its parents: UIKit drops the effect.
 */
export function Glass({ children, className = '', tint, label, onTap }: Props) {
  const { night } = useDesk();
  const button = onTap
    ? ({ 'accessibility-element': true, 'accessibility-trait': 'button', 'accessibility-label': label } as const)
    : {};
  const shade = <view className={phone ? 'shade' : 'shade full'} style={{ backgroundColor: tint ?? (night ? '#26262c' : '#ffffff') }} />;

  if (liquid)
    return (
      <blur-view
        className={`glass ${className}`}
        // The app can be dark while the phone is light, and glass follows the phone unless told otherwise.
        ios-user-interface-style={night ? 'dark' : 'light'}
        blur-effect="glass"
        glass-interactive={!!onTap}
        glass-tint-color={tint}
        bindtap={onTap}
        {...button}
      >
        {children}
      </blur-view>
    );
  if (phone)
    return (
      <blur-view
        className={`glass ${className}`}
        blur-effect={night ? 'dark' : 'extra-light'}
        blur-radius="24px"
        bindtap={onTap}
        {...button}
      >
        {shade}
        {children}
      </blur-view>
    );
  return (
    <view className={`glass flat ${className}`} bindtap={onTap} {...button}>
      {shade}
      {children}
    </view>
  );
}
