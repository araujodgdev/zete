import { pluginQRCode } from '@lynx-js/qrcode-rsbuild-plugin';
import { pluginReactLynx } from '@lynx-js/react-rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginTypeCheck } from '@rsbuild/plugin-type-check';

export default defineConfig({
  source: {
    entry: {
      main: './src/index.tsx',
    },
  },
  // One self-contained file, so a tester only needs a single link.
  output: { dataUriLimit: 200000 },
  plugins: [
    pluginQRCode({
      schema(url) {
        return `${url}?fullscreen=true`;
      },
    }),
    // Lynx Go on the App Store runs engine 4.0. A newer value here would stop it from opening the app.
    pluginReactLynx({ engineVersion: '4.0' }),
    pluginTypeCheck(),
  ],
});
