const low = 200;
const high = 1000;
const at = (value: number) => (100 * (Math.min(high, Math.max(low, value)) - low)) / (high - low) + '%';

export type Mark = { value: number; error?: number };

export function Scale({ marks, label }: { marks: Mark[]; label: string }) {
    return (
        <span className="scale" role="img" aria-label={label}>
            {marks.map(({ value, error = 0 }, i) => (
                <span key={i} className="reading">
                    {error > 0 && <i style={{ left: at(value - error), right: `calc(100% - ${at(value + error)})` }} />}
                    <b style={{ left: at(value) }} />
                </span>
            ))}
        </span>
    );
}

export function Axis() {
    return (
        <span className="axis" aria-hidden="true">
            {[200, 400, 600, 800, 1000].map((v) => (
                <span key={v} style={{ left: at(v) }}>
                    {v}
                </span>
            ))}
        </span>
    );
}
