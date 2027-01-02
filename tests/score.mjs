import exams from '../data/exams.json' with { type: 'json' };
import scores from '../data/scores.json' with { type: 'json' };
import questions from '../data/questions.json' with { type: 'json' };
import topics from '../data/topics.json' with { type: 'json' };
import { score } from '../mobile/src/core/score.ts';
import assert from 'node:assert/strict';
import fs from 'node:fs';
let max = 0,
    count = 0;
assert.equal(exams.length, 48);
for (const exam of exams)
    for (const [scenario, target] of Object.entries(scores[exam.id])) {
        const items = exam.items.filter(
            (i) => !i.language || i.language === (scenario === 'even_spanish' ? 'es' : 'en'),
        );
        assert.equal(items.length, 45);
        const actual = score(exam.area, items, (i) =>
            scenario === 'all_right' || (scenario.startsWith('even') && i.number % 2 === 0) ? i.answer : '-',
        );
        max = Math.max(max, Math.abs(actual.value - target));
        count++;
        assert.ok(Math.abs(actual.value - target) <= 0.02, exam.id + scenario);
    }
assert.equal(new Set(questions.map((q) => q.id)).size, 247);
for (const q of questions) {
    const [year, n] = q.id.split('-').map(Number);
    const topic = topics.find((t) => t.id === q.topic);
    assert.equal(
        q.answer,
        exams.find((e) => e.year === year && e.area === topic.area).items.find((i) => i.number === n).answer,
    );
    assert.equal(q.options.length, 5);
    for (const b of [...q.body, ...q.options]) if (b.src) assert.ok(fs.statSync('data/figuras/' + b.src).size);
}
console.log({ count, max });
