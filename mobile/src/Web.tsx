import { useEffect, useState } from '@lynx-js/react';

import { useDesk } from './desk.js';
import { insets, Tap } from './ui.js';

/** A page from the web inside the app: the account on the site, or an exam booklet. */
export function Web({ title, url }: { title: string; url: string }) {
  const { back } = useDesk();
  const { top, bottom } = insets();
  const [state, setState] = useState('loading');

  // Hosts built without the webview element draw nothing and report no error, so a silent wait also counts.
  useEffect(() => {
    if (state !== 'loading') return;
    const timer = setTimeout(() => setState('slow'), 12000);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <view className="web" style={{ paddingTop: `${top}px` }}>
      <view className="web-bar">
        <Tap label="Fechar" className="web-close" onTap={back}>
          <view className="cross one" />
          <view className="cross two" />
        </Tap>
        <text className="web-title">{title}</text>
        <view className="web-close empty-side" />
      </view>
      <webview
        className="web-page"
        src={url}
        bindload={() => setState('ready')}
        binderror={() => setState('failed')}
      />
      {state !== 'ready' && (
        <view className="web-note" style={{ paddingBottom: `${bottom + 12}px` }}>
          <text className="secondary centered">
            {state === 'loading'
              ? 'Carregando…'
              : 'Se a página não aparecer, abra este endereço no navegador. Toque e segure para copiar.'}
          </text>
          {state !== 'loading' && (
            <text className="web-address" text-selection flatten={false}>
              {url}
            </text>
          )}
        </view>
      )}
    </view>
  );
}
