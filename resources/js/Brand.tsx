export function Wordmark() {
    return (
        <svg className="wordmark" viewBox="0 0 214 44" role="img" aria-label="Gabarita">
            <g fill="none" stroke="currentColor" strokeWidth="6.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M28 7.1A16.1 16.1 0 1 0 37 23H26M14 20l7 7L37 8" />
                <circle cx="56" cy="27" r="10.7" />
                <path d="M67 16.5V38M78 6v21" />
                <circle cx="88.7" cy="27" r="10.7" />
                <circle cx="117.6" cy="27" r="10.7" />
                <path d="M128.4 16.5V38M139.5 16.6V38M139.5 27Q140 16 149 16M158 16.5V38M172 8v21Q172 38 179 38M167 17H178" />
                <circle cx="198" cy="27" r="10.7" />
                <path d="M209 16.5V38" />
            </g>
            <circle cx="158" cy="6" r="4.2" fill="currentColor" />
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
