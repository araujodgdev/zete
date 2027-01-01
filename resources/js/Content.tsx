import type { Q } from './study';

type Block = {
    type?: string;
    src?: string;
    text?: string;
    alt?: string;
    width?: number;
    height?: number;
    items?: string[];
    rows?: string[][];
};

export function rich(s = ''): React.ReactNode {
    const chars = s.replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0').split('');
    function group(): React.ReactNode[] {
        const out: React.ReactNode[] = [];
        while (chars.length) {
            const c = chars.shift();
            if (c === '}') break;
            if (c === '\\' && chars.slice(0, 5).join('') === 'frac{') {
                chars.splice(0, 5);
                const a = group();
                chars.shift();
                out.push(
                    <span className="fraction" key={out.length}>
                        <span>{a}</span>
                        <span>{group()}</span>
                    </span>,
                );
            } else if ((c === '_' || c === '^') && chars[0] === '{') {
                chars.shift();
                out.push(c === '_' ? <sub key={out.length}>{group()}</sub> : <sup key={out.length}>{group()}</sup>);
            } else out.push(c);
        }
        return out;
    }
    return group();
}

export const excerpt = (q: Q) => rich((q.body as Block[]).find((b) => b.text && b.type === 'text')?.text);

export function Content({ b, label }: { b: Block; label: string }) {
    if (b.src) return <img src={'/figuras/' + b.src} alt={b.alt || label} width={b.width} height={b.height} />;
    if (b.rows)
        return (
            <div className="scroll">
                <table>
                    <tbody>
                        {b.rows.map((row, i) => (
                            <tr key={i}>
                                {row.map((s, j) => (i ? <td key={j}>{rich(s)}</td> : <th key={j}>{rich(s)}</th>))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    if (b.items)
        return (
            <ul>
                {b.items.map((s, i) => (
                    <li key={i}>{rich(s)}</li>
                ))}
            </ul>
        );
    return <p className={b.type}>{rich(b.text)}</p>;
}
