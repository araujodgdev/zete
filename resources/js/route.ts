import { useSyncExternalStore } from 'react';

const positions = new Map<string, number>();
let current = location.hash;
let forward = false;
let target = 0;

// Inertia remounts the page with its original props on popstate, which would drop answers saved since the
// page loaded. Every screen lives at the same URL path, so hash changes never need Inertia.
window.addEventListener('popstate', (event) => event.stopImmediatePropagation(), { capture: true });

document.addEventListener('click', (event) => {
    if ((event.target as Element).closest?.('a[href^="#"]')) forward = true;
});

window.addEventListener('hashchange', () => {
    positions.set(current, scrollY);
    current = location.hash;
    target = forward ? 0 : positions.get(current) || 0;
    forward = false;
});

function subscribe(update: () => void) {
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
}

export function useRoute() {
    const hash = useSyncExternalStore(subscribe, () => location.hash);
    const [page, id = ''] = decodeURIComponent(hash.slice(1)).split('/');
    return { hash, page, id };
}

export function go(path: string, { replace = false } = {}) {
    forward = true;
    if (replace) location.replace('#' + path);
    else location.hash = path;
}

// The braces matter: Chrome returns a promise from scrollTo, and React would take it for an effect cleanup.
export function restoreScroll() {
    window.scrollTo(0, target);
}
