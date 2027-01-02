import { subjects, weekdays, type Plan } from './planner';

export const hints = [
    ['Quero melhorar minha nota no Enem', 'Quero reforçar a base'],
    ['Matemática e física', 'Biologia e química', 'Todas'],
    ['Segunda, quarta e sexta', 'De segunda a sexta', 'Fim de semana'],
    ['20 minutos', 'Meia hora', '1 hora'],
    ['Só questões', 'Incluir redação', 'Incluir simulado', 'Incluir os dois'],
    ['Mudar os dias', 'Mudar as matérias', 'Mudar o tempo'],
];

const accented = 'áàâãéêíóôõúüç';

/** Lowercase without accents. The phone app's engine has no String.normalize. */
const normalize = (s: string) =>
    s
        .toLowerCase()
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[áàâãéêíóôõúüç]/g, (c) => 'aaaaeeiooouuc'[accented.indexOf(c)]);

export function guided(p: Plan, stage: number, input: string) {
    const text = normalize(input);
    const position = (subject: string) => text.indexOf(normalize(subject).slice(0, 5));
    const plan = { ...p };
    const focus = subjects.filter((s) => position(s) >= 0).sort((a, b) => position(a) - position(b));
    const adjusting = stage >= 7;
    if (adjusting) stage -= 6;
    const days = weekdays
        .map(normalize)
        .map((d, i) => (new RegExp('\\b' + d + '(?:unda|ca|rta|nta|ta|ado|ingo)?\\b').test(text) ? i : -1))
        .filter((i) => i >= 0);
    const time = text.match(/\b(\d{1,3})\s*(h|min)/);
    const minutes = text.includes('meia hora') ? 30 : time ? +time[1] * (time[2] === 'h' ? 60 : 1) : Number(text);
    if (stage === 0) {
        if (input.length > 200) throw Error('Resuma sua meta em até 200 caracteres.');
        plan.goal = input;
        return {
            plan,
            stage: 1,
            reply: 'Em quais matérias você quer focar? Pode combinar matemática, física, química e biologia.',
        };
    }
    if (stage === 5) {
        if (/mudar os dias/.test(text))
            return { plan, stage: 8, reply: 'Quais dias da semana funcionam melhor agora?' };
        if (/mudar as materias/.test(text))
            return { plan, stage: 7, reply: 'Quais matérias você quer manter no plano?' };
        if (/mudar o tempo/.test(text)) return { plan, stage: 9, reply: 'Quanto tempo você tem por sessão?' };
    }
    if (stage === 1 || (stage === 5 && (focus.length || text.includes('todas')))) {
        if (!focus.length && !text.includes('todas')) throw Error('Escreva o nome de uma matéria ou diga “todas”.');
        plan.focus = focus.length ? focus : subjects;
        plan.topic = '';
        if (!adjusting && stage === 1)
            return {
                plan,
                stage: 2,
                reply: 'Vamos começar por ' + plan.focus[0] + '. Em quais dias você consegue estudar?',
            };
    } else if (stage === 2 || (stage === 5 && (days.length || text.includes('fim de semana')))) {
        plan.days = /fim de semana|fins de semana/.test(text)
            ? [5, 6]
            : /todos os dias/.test(text)
              ? [0, 1, 2, 3, 4, 5, 6]
              : days.length === 2 && / (a|ate) /.test(text)
                ? Array.from({ length: days[1] - days[0] + 1 }, (_, i) => days[0] + i)
                : days;
        if (!plan.days.length) throw Error('Diga os dias da semana, como “terça e quinta”.');
        if (!adjusting && stage === 2)
            return {
                plan,
                stage: 3,
                reply: 'Quanto tempo cabe em cada um desses dias? Pode responder em minutos ou horas.',
            };
    } else if (stage === 3 || (stage === 5 && minutes)) {
        if (!Number.isInteger(minutes) || minutes < 10 || minutes > 240)
            throw Error('Escolha entre 10 e 240 minutos por sessão.');
        plan.minutes = minutes;
        if (!adjusting && stage === 3)
            return {
                plan,
                stage: 4,
                reply:
                    'Com esse tempo, cabem cerca de ' +
                    Math.floor(minutes / 5) +
                    ' questões por sessão. Quer reservar tempo extra para uma redação ou um simulado por semana?',
            };
    } else {
        if (!/redacao|simulado|dois|ambos|questoes|nao|nenhum/.test(text))
            throw Error('Escolha uma sugestão ou abra os ajustes manuais para definir os detalhes.');
        plan.essay = /redacao|dois|ambos/.test(text) && !/sem redacao|nao quero redacao/.test(text);
        plan.exam = /simulado|dois|ambos/.test(text) && !/sem simulado|nao quero simulado/.test(text);
    }
    return { plan, stage: 5, reply: 'Veja como fica a semana. O que você gostaria de mudar?' };
}
