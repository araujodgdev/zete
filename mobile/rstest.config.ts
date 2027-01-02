import { withLynxConfig } from '@lynx-js/react/testing-library/rstest-config';
import { defineConfig } from '@rstest/core';

export default defineConfig({
  extends: withLynxConfig(),
  // An answer sheet has 225 buttons, slow to draw in the simulated DOM.
  testTimeout: 20000,
});
