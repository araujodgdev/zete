export function Wordmark() {
    return <img className="wordmark" alt="zete" src="/zete/logo.png" width="1080" height="399" />;
}
export function ThemeIcon({ dark }: { dark: boolean }) {
    return (
        <svg
            width="23"
            height="23"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.95"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            aria-hidden="true"
        >
            {dark ? (
                <>
                    <circle cx="12" cy="12" r="4.2" />
                    <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.45 1.45m11.1 11.1L19 19M5 19l1.45-1.45m11.1-11.1L19 5" />
                </>
            ) : (
                <path d="M20.9 14.2A9.1 9.1 0 0 1 9.8 3.1a9.1 9.1 0 1 0 11.1 11.1Z" />
            )}
        </svg>
    );
}

export const notebooks = [
    {
        color: 'Azul',
        subject: 'Matemática',
        id: '2025-159',
        icon: <path d="M4 7h16M5 7v2m5-2v6q0 4-3 5m9-11v9q0 3 4 1" />,
    },
    {
        color: 'Amarelo',
        subject: 'Física',
        id: '2025-118',
        icon: (
            <>
                <ellipse cx="12" cy="12" rx="11" ry="4.2" transform="rotate(44 12 12)" />
                <ellipse cx="12" cy="12" rx="11" ry="4.2" transform="rotate(-44 12 12)" />
                <circle cx="12" cy="12" r="1" fill="currentColor" />
            </>
        ),
    },
    {
        color: 'Rosa',
        subject: 'Química',
        id: '2022-117',
        icon: <path d="M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15q2-1 5 0t5 0" />,
    },
    {
        color: 'Verde',
        subject: 'Biologia',
        id: '2023-95',
        icon: <path d="M4 21 15 10M6 18C0 5 15 7 20 3c1 9-1 20-14 15Z" />,
    },
];
export function SubjectPicker({ color, choose }: { color: string; choose: (value: string) => void }) {
    return (
        <div className="subjects" role="group" aria-label="Escolher matéria">
            {notebooks.map((book) => (
                <button
                    key={book.id}
                    className={book.color}
                    aria-pressed={book.color === color}
                    onClick={() => choose(book.color)}
                >
                    <svg
                        viewBox="0 0 24 24"
                        width="23"
                        height="23"
                        aria-hidden
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        {book.icon}
                    </svg>
                    {book.subject}
                </button>
            ))}
        </div>
    );
}
