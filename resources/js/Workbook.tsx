export function Workbook({ writing = false }: { writing?: boolean }) {
    return (
        <svg className="scienceArt" viewBox="0 0 250 190" aria-hidden="true">
            <g stroke="currentColor" opacity=".16">
                {Array.from({ length: 9 }, (_, i) => (
                    <path key={i} d={'M' + (24 + i * 25) + ' 6v177M15 ' + (12 + i * 21) + 'h220'} />
                ))}
            </g>
            <g stroke="#172338" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
                <circle cx="57" cy="54" r="37" fill={writing ? '#ff91ac' : '#ffd451'} />
                <g transform="rotate(-10 120 100)">
                    <rect x="62" y="27" width="117" height="144" rx="7" fill={writing ? '#42b495' : '#4967ed'} />
                    <rect x="75" y="18" width="115" height="143" rx="5" fill="#fffef6" />
                    <path d="M92 38h48M92 45h26" strokeWidth="5" />
                    {writing ? (
                        <>
                            {[62, 78, 94, 110, 126, 142].map((y) => (
                                <path key={y} d={'M89 ' + y + ' h86'} stroke="#9aacd4" strokeWidth="2" />
                            ))}
                            <path
                                d="M91 74q14-29 9-3t13-6q3 16 15 3l12 1m-45 20q8-13 11-3t21-3m-32 22q6-10 14-3l27 0"
                                fill="none"
                            />
                        </>
                    ) : (
                        Array.from({ length: 5 }, (_, i) => (
                            <g key={i}>
                                {Array.from({ length: 5 }, (_, j) => (
                                    <circle
                                        key={j}
                                        cx={95 + j * 18}
                                        cy={65 + i * 18}
                                        r="5.4"
                                        fill={j === [2, 1, 4, 3, 0][i] ? '#172338' : 'white'}
                                        strokeWidth="2"
                                    />
                                ))}
                            </g>
                        ))
                    )}
                </g>
                <g transform="rotate(32 185 92)">
                    <path fill={writing ? '#ffd451' : '#ff8876'} d="M175 32h20v111l-10 25-10-25z" />
                    <path d="M175 143h20l-10 25z" fill="#ffe5c0" />
                    <path d="M185 160v8m0-115v87M175 45h20" />
                    <rect x="175" y="24" width="20" height="15" rx="4" fill="#172338" />
                </g>
            </g>
        </svg>
    );
}
