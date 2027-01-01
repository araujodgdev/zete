import { useEffect, useState } from 'react';

export type Theme = 'system' | 'light' | 'dark';
const night = window.matchMedia('(prefers-color-scheme: dark)');
const root = document.documentElement;

function stored(): Theme {
    return localStorage.dark === 'true' ? 'dark' : localStorage.dark === 'false' ? 'light' : 'system';
}

export function useTheme() {
    const [theme, setTheme] = useState(stored);
    const [color, setColor] = useState<string>(localStorage.color || 'Azul');

    useEffect(() => {
        function paint() {
            root.dataset.theme = theme === 'system' ? (night.matches ? 'dark' : 'light') : theme;
        }
        if (theme === 'system') localStorage.removeItem('dark');
        else localStorage.dark = theme === 'dark';
        paint();
        night.addEventListener('change', paint);
        return () => night.removeEventListener('change', paint);
    }, [theme]);

    useEffect(() => {
        root.dataset.color = color;
        localStorage.color = color;
    }, [color]);

    return { theme, setTheme, color, setColor };
}
