declare module '@lynx-js/types' {
  /* Set by Lynx Explorer and Lynx Go. Older versions send only some of these. */
  interface GlobalProps {
    theme?: string;
    isNotchScreen?: boolean;
    safeAreaTop?: number;
    safeAreaBottom?: number;
  }
}

export {};
