import { useSyncExternalStore } from 'react';

const key = 'zete.sound';

function subscribe(update: () => void) {
    window.addEventListener('storage', update);
    window.addEventListener(key, update);
    return () => {
        window.removeEventListener('storage', update);
        window.removeEventListener(key, update);
    };
}

export function useSound() {
    return useSyncExternalStore(
        subscribe,
        () => localStorage.getItem(key) === 'true',
        () => false,
    );
}

export function setSound(enabled: boolean) {
    localStorage.setItem(key, String(enabled));
    window.dispatchEvent(new Event(key));
}
