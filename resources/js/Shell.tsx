import { BookOpen, ChartNoAxesColumn, ClipboardList, House, LogOut, NotebookPen, Settings2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { notebooks, Wordmark } from './Brand';
import { setSound, useSound } from './sound';
import { useTheme, type Theme } from './theme';

const menu = [
    { path: 'hoje', label: 'Hoje', Icon: House },
    { path: 'treino', label: 'Treino', Icon: BookOpen },
    { path: 'provas', label: 'Provas', Icon: ClipboardList },
    { path: 'redacao', label: 'Redação', Icon: NotebookPen },
    { path: 'progresso', label: 'Progresso', Icon: ChartNoAxesColumn },
];
const themes: [Theme, string][] = [
    ['system', 'Sistema'],
    ['light', 'Claro'],
    ['dark', 'Escuro'],
];

type Props = {
    email?: string;
    page: string;
    focused: boolean;
    status: string;
    logout: () => void;
    children: ReactNode;
};

export default function Shell({ email, page, focused, status, logout, children }: Props) {
    const { theme, setTheme, color, setColor } = useTheme();
    const sound = useSound();

    return (
        <div className={'shell' + (focused ? ' focused' : '')}>
            <header className="top">
                <a className="brand" href={email ? '#hoje' : '#'}>
                    <Wordmark />
                </a>
                {email ? (
                    <>
                        <nav aria-label="Principal">
                            {menu.map(({ path, label, Icon }) => (
                                <a key={path} href={'#' + path} aria-current={path === page ? 'page' : undefined}>
                                    <Icon size={22} aria-hidden />
                                    {label}
                                </a>
                            ))}
                        </nav>
                        <button type="button" className="gear" popoverTarget="preferences" aria-label="Preferências">
                            <Settings2 size={22} aria-hidden />
                        </button>
                        <div id="preferences" popover="auto">
                            <p>{email}</p>
                            <fieldset className="segmented">
                                <legend>Aparência</legend>
                                {themes.map(([value, label]) => (
                                    <label key={value}>
                                        <input
                                            type="radio"
                                            name="theme"
                                            className="sr-only"
                                            checked={theme === value}
                                            onChange={() => setTheme(value)}
                                        />
                                        {label}
                                    </label>
                                ))}
                            </fieldset>
                            <fieldset className="swatches">
                                <legend>Cor do caderno</legend>
                                {notebooks.map(({ color: c }) => (
                                    <label key={c} className={c}>
                                        <input
                                            type="radio"
                                            name="color"
                                            className="sr-only"
                                            checked={color === c}
                                            onChange={() => setColor(c)}
                                        />
                                        <i />
                                        {c}
                                    </label>
                                ))}
                            </fieldset>
                            <label className="switch">
                                Efeitos sonoros
                                <input
                                    type="checkbox"
                                    checked={sound}
                                    onChange={(event) => setSound(event.currentTarget.checked)}
                                />
                            </label>
                            <button type="button" className="link" onClick={logout}>
                                <LogOut size={18} aria-hidden /> Sair
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="entry">
                        <a href="#entrar">Entrar</a>
                        <a className="primary" href="#criar-conta">
                            Criar conta
                        </a>
                    </div>
                )}
            </header>
            {status && (
                <p className="notice" role="status">
                    {status}
                </p>
            )}
            <main>{children}</main>
        </div>
    );
}
