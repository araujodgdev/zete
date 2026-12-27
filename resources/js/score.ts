export type Item = { number: number; language?: string; answer?: string; a?: number; b?: number; c?: number };
export const scales: Record<string, number[]> = {
    LC: [108.08599, 499.97798, 555, 610],
    CH: [112.31003, 501.48902, 580, 650],
    CN: [113.1023, 501.14342, 625, 695],
    MT: [129.64617, 500.01939, 700, 800],
};
export function level(area: string, i: Item) {
    if (i.b == null) return 'Sem parâmetro';
    const [m, b, l, h] = scales[area],
        v = i.b * m + b;
    return v < l ? 'Fácil' : v < h ? 'Média' : 'Difícil';
}
export function score(area: string, items: Item[], answer: (i: Item) => string | undefined) {
    const [m, b] = scales[area];
    let mass = 0,
        sum = 0,
        squares = 0;
    for (let k = 0; k < 40; k++) {
        const t = -4 + (8 * k) / 39;
        let log = (-t * t) / 2;
        for (const i of items) {
            if (i.a == null || !i.answer) continue;
            const p = i.c! + (1 - i.c!) / (1 + Math.exp(-i.a * (t - i.b!)));
            log += Math.log(answer(i) === i.answer ? p : 1 - p);
        }
        const w = Math.exp(log);
        mass += w;
        sum += w * t;
        squares += w * t * t;
    }
    return { value: (m * sum) / mass + b, error: m * Math.sqrt(squares / mass - (sum / mass) ** 2) };
}
