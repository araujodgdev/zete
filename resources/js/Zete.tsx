// All geometry uses the same 200 × 172 portrait, including the small app mark.
type Mood = 'focus' | 'proud' | 'curious' | 'rest';
const ink = '#191d29',
    coat = '#ffb438',
    cream = '#fff1cf';
function Rosette({ x, y, r = 0, k = 1 }: { x: number; y: number; r?: number; k?: number }) {
    return (
        <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`} fill={ink}>
            <path d="M-3-11C6-14 15-3 10 3C7 6 4 3 3-1Q2-5-4-5C-8-5-9-10-3-11M-11-5C-5-8-8 3-2 5Q0 6 4 5C13 3 7 14-3 11C-11 10-16-2-11-5" />
            <circle r="2.3" />
        </g>
    );
}
export function Portrait({ mood = 'focus', mini = false }: { mood?: Mood; mini?: boolean }) {
    return (
        <g fill={ink} strokeLinejoin="round" strokeLinecap="round">
            {[-1, 1].map((s) => (
                <g key={s} transform={`translate(100 0) scale(${s} 1)`}>
                    <path d="M42 34C47 5 72-2 85 11C100 26 92 56 74 67Z" stroke={ink} strokeWidth="5" fill={coat} />
                    <path d="M53 37C57 16 74 10 81 22C87 34 79 47 72 52Z" />
                </g>
            ))}
            <path
                d="M100 17C145 17 170 35 180 68L193 104L184 102Q184 113 189 120L177 118C164 149 123 165 100 165S36 149 23 118L11 120Q16 113 16 102L7 104L20 68C30 35 55 17 100 17Z"
                fill={coat}
                stroke={ink}
                strokeWidth={mini ? 8 : 4.5}
            />
            <path d="M24 106Q43 127 73 124H127Q157 127 176 106C168 139 128 163 100 163S32 139 24 106" fill="#e38a24" />
            <path
                d="M100 161Q79 162 59 146L41 124Q49 105 68 101L85 90L100 99L115 90L132 101Q151 105 159 124L141 146Q121 162 100 161"
                fill={cream}
            />
            <path d="M100 28C88 28 93 46 100 49C107 46 112 28 100 28" />
            {[-1, 1].map((s) => (
                <g key={s} transform={`translate(100 0) scale(${s} 1)`}>
                    <path d="M15 43Q21 27 31 34C36 40 19 51 15 43" />
                    <path d="M37 52C40 43 54 39 56 46C58 53 42 57 37 52" />
                    {!mini && (
                        <>
                            <Rosette x={64} y={62} r={32} k={0.76} />
                            <ellipse cx="19" cy="54" rx="3.4" ry="3" />
                            <ellipse cx="76" cy="80" rx="4" ry="5" transform="rotate(-28 76 80)" />
                        </>
                    )}
                    <path d="M60 99Q75 87 87 95Q81 104 60 99M67 111Q75 109 82 104Q83 113 67 111" />
                    <path d="M23 79Q33 55 58 67Q38 63 23 79" />
                    <path d="M18 86Q22 102 42 104L52 98L39 92L31 82" fill={cream} />
                    {mood === 'rest' || (mood === 'proud' && s === 1) ? (
                        <path
                            d={mood === 'rest' ? 'M22 82Q38 98 55 77' : 'M22 85Q36 69 54 82'}
                            fill="none"
                            stroke={ink}
                            strokeWidth="6"
                        />
                    ) : (
                        <g>
                            <path d="M17 80Q33 67 60 73Q51 101 26 92Q22 88 17 80" />
                            {!mini && (
                                <>
                                    <path d="M24 82Q36 75 51 77Q41 97 26 87" fill="#d7e8a3" />
                                    <ellipse cx={mood === 'curious' ? 33 : 37} cy="82" rx="6.5" ry="8" />
                                    <circle cx={mood === 'curious' ? 35 : 39} cy="80" r="2.1" fill="white" />
                                </>
                            )}
                            <path d="M19 81Q32 69 59 73L61 69Q63 78 49 79L32 80Z" />
                        </g>
                    )}
                    <path d="M5 134Q16 150 39 131Q34 148 15 148Z" fill="#edc590" />
                    {!mini && (
                        <>
                            <circle cx="26" cy="117" r="2.1" />
                            <circle cx="35" cy="121" r="2" />
                            <circle cx="25" cy="126" r="1.6" />
                            <path d="M44 115l31-7M46 123l34 4" stroke={ink} strokeWidth="2.6" />
                        </>
                    )}
                </g>
            ))}
            <path d="M81 108C81 101 119 101 119 108C119 114 105 124 100 124S81 114 81 108" />
            <path
                d="M100 121V131M100 131Q86 144 69 133M100 131Q114 144 131 133"
                stroke={ink}
                strokeWidth={mini ? 6 : 4}
                fill="none"
            />
            {!mini && <path d="M89 148q11 6 22 0q-10 11-22 0" />}
        </g>
    );
}
export function Zete({ mood = 'focus' }: { mood?: Mood }) {
    return (
        <svg viewBox="0 0 200 176" className="zete" role="img" aria-label="Zete, a onça-pintada">
            <g transform={mood === 'curious' ? 'rotate(-7 100 88)' : undefined}>
                <Portrait mood={mood} />
            </g>
        </svg>
    );
}
export function StudyMate({ mood = 'focus' }: { mood?: Mood }) {
    return (
        <g strokeLinejoin="round" strokeLinecap="round">
            <path
                d="M159 252C247 293 272 209 237 197C203 186 191 228 231 228"
                stroke={ink}
                strokeWidth="31"
                fill="none"
            />
            <path
                d="M159 252C247 293 272 209 237 197C203 186 191 228 231 228"
                stroke={coat}
                strokeWidth="23"
                fill="none"
            />
            <path d="M242 217L260 202M227 207L222 186M211 253L219 271" stroke={ink} strokeWidth="9" />
            <path
                d="M116 136C168 105 225 171 218 234Q217 278 168 280H31L48 161Z"
                fill={coat}
                stroke={ink}
                strokeWidth="4"
            />
            <path d="M43 155Q83 232 128 143L149 258L46 259Z" fill={cream} />
            <Rosette x={182} y={167} r={-10} />
            <Rosette x={200} y={198} k={0.75} />
            <Rosette x={179} y={212} r={12} k={0.82} />
            <g
                transform={
                    mood === 'curious' ? 'rotate(-8 100 100)' : mood === 'proud' ? 'rotate(5 100 100)' : undefined
                }
            >
                <Portrait mood={mood} />
            </g>
        </g>
    );
}
export function Paw({ x, y, angle }: { x: number; y: number; angle: number }) {
    return (
        <g transform={`translate(${x} ${y}) rotate(${angle})`}>
            <path
                d="M-29-28C-47-13-42 14-27 16Q-16 24-3 19Q9 25 21 17C47 18 43-23 25-33Q-2-45-29-28Z"
                fill={coat}
                stroke={ink}
                strokeWidth="4"
                strokeLinecap="round"
            />
            <path
                d="M-26 14Q-31 4-24-6M-3 18Q-8 6-3-3M21 15Q25 6 20-5"
                stroke={ink}
                strokeWidth="3.3"
                fill="none"
                strokeLinecap="round"
            />
            <ellipse cx="8" cy="-23" rx="6" ry="4" fill={ink} />
            <circle cx="-7" cy="-19" r="3.8" fill={ink} />
        </g>
    );
}
