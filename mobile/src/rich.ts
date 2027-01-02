export type Run = { text: string; small?: boolean };

const raised: Record<string, string> = { '−': '⁻', '+': '⁺', n: 'ⁿ' };
const lowered: Record<string, string> = { '−': '₋', '+': '₊', n: 'ₙ', e: 'ₑ', r: 'ᵣ' };
for (let i = 0; i < 10; i++) {
  raised[i] = '⁰¹²³⁴⁵⁶⁷⁸⁹'[i];
  lowered[i] = '₀₁₂₃₄₅₆₇₈₉'[i];
}

const wrap = (text: string) => (/[ +−×·]/.test(text) ? `(${text})` : text);

/** Turn the bank's small math markup into text runs, since native text has no fractions or scripts. */
export function rich(source = ''): Run[] {
  const text = source.replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0');
  let at = 0;

  function group(): Run[] {
    const runs: Run[] = [];
    const push = (value: string, small?: boolean) => {
      const last = runs[runs.length - 1];
      if (last && !last.small === !small) last.text += value;
      else runs.push(small ? { text: value, small } : { text: value });
    };
    while (at < text.length) {
      const char = text[at++];
      if (char === '}') break;
      if (char === '\\' && text.startsWith('frac{', at)) {
        at += 5;
        const top = flat(group());
        at += 1;
        push(`${wrap(top)}/${wrap(flat(group()))}`);
      } else if ((char === '_' || char === '^') && text[at] === '{') {
        at += 1;
        const value = flat(group());
        const table = char === '_' ? lowered : raised;
        if ([...value].every((c) => table[c])) push([...value].map((c) => table[c]).join(''));
        else push(value, true);
      } else push(char);
    }
    return runs;
  }

  return group();
}

const flat = (runs: Run[]) => runs.map((run) => run.text).join('');

export const plain = (source?: string) => flat(rich(source));
