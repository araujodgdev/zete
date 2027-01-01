export function Wordmark() {
    return <img className="wordmark" alt="zete" src="/zete/logo.webp" width="420" height="153" />;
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

export const colorOf = (subject: string) => notebooks.find((n) => n.subject === subject)?.color || '';

export function SubjectIcon({ subject, size = 22 }: { subject: string; size?: number }) {
    return (
        <svg
            className="subjectIcon"
            viewBox="0 0 24 24"
            width={size}
            height={size}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {notebooks.find((n) => n.subject === subject)?.icon}
        </svg>
    );
}

export function SubjectPicker({ value, choose }: { value: string; choose: (subject: string) => void }) {
    return (
        <div className="subjects" role="group" aria-label="Matéria">
            {notebooks.map(({ subject, color }) => (
                <button
                    key={subject}
                    type="button"
                    className={color}
                    aria-pressed={value === subject}
                    onClick={() => choose(subject)}
                >
                    <SubjectIcon subject={subject} />
                    {subject}
                </button>
            ))}
        </div>
    );
}
