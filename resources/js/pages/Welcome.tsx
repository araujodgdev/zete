import { router } from '@inertiajs/react';
import { ChevronLeft } from 'lucide-react';
import { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react';
import type { Mode } from '../Access';
import { notebooks } from '../Brand';
import Home from '../Home';
import { matches, noFilters, type Filters } from '../filters';
import { go, restoreScroll, useRoute } from '../route';
import Shell from '../Shell';
import { useStore } from '../store';
import { day, post, questions, session, type Entry, type Q } from '../study';

const load = {
    access: () => import('../Access'),
    landing: () => import('../Landing'),
    question: () => import('../Question'),
    practice: () => import('../Practice'),
    exams: () => import('../Exams'),
    essay: () => import('../Essay'),
    dashboard: () => import('../Dashboard'),
    plan: () => import('../Plan'),
};
const Access = lazy(load.access);
const Landing = lazy(load.landing);
const Question = lazy(load.question);
const Practice = lazy(load.practice);
const Exams = lazy(load.exams);
const Essay = lazy(load.essay);
const Dashboard = lazy(load.dashboard);
const Planner = lazy(load.plan);

const doors: Record<string, Mode> = { entrar: 'login', 'criar-conta': 'signup', 'recuperar-senha': 'forgot' };
const byId = new Map(questions.map((q) => [q.id, q]));

type Props = { user?: { id: number; email: string }; entries: Entry[]; enabled: boolean };

export default function Welcome({ user, entries, enabled }: Props) {
    session.account = String(user?.id || '');
    const { hash, page: path, id } = useRoute();
    const { data, save, answer, status, report, flush } = useStore(user?.id, entries);
    const [filters, setFilters] = useState<Filters>(() => JSON.parse(sessionStorage.filters || 'null') || noFilters);
    const [reviewing, review] = useState(false);
    const [answered, setAnswered] = useState({ id: '', choice: '' });
    const page = path || 'hoje';
    const question = page === 'treino' ? byId.get(id) : undefined;

    useLayoutEffect(restoreScroll, [hash]);
    useEffect(() => {
        sessionStorage.filters = JSON.stringify(filters);
    }, [filters]);
    useEffect(() => {
        if (!user) return;
        // Answers given on the landing page join the account right after signing in.
        const demo = notebooks.map((n) => byId.get(n.id)!).filter((q) => sessionStorage['demo:' + q.id]);
        const last = demo.find((q) => q.id === sessionStorage.lastDemo) || demo.at(-1);
        if (last) {
            setAnswered({ id: last.id, choice: sessionStorage['demo:' + last.id] });
            // Inertia rewrites the URL as it starts, which would erase a hash set before that.
            const stop = router.on('navigate', () => {
                stop();
                go('treino/' + last.id, { replace: true });
            });
        }
        for (const q of demo) {
            if (!data[q.id]) answer(q, sessionStorage['demo:' + q.id]);
            sessionStorage.removeItem('demo:' + q.id);
        }
        sessionStorage.removeItem('lastDemo');
        const idle = setTimeout(() => {
            for (const screen of [load.question, load.practice, load.exams, load.dashboard]) void screen();
        }, 1500);
        return () => clearTimeout(idle);
    }, []);

    const interval = (data.plan?.review || 3) * day;
    const due = questions.filter(
        (q) => data[q.id] && data[q.id].choice !== q.answer && Date.now() - data[q.id].at >= interval,
    );

    function start(q: Q, replace = false) {
        setAnswered({ id: '', choice: '' });
        go('treino/' + q.id, { replace });
    }
    function practice(q: Q) {
        review(false);
        start(q);
    }
    function guided(q: Q) {
        const plan = data.plan;
        setFilters({
            ...noFilters,
            subject: q.subject,
            topic: plan?.topic === q.name ? q.name : '',
            level: plan?.level === q.level ? q.level : '',
        });
        practice(q);
    }
    function revise(q: Q) {
        review(true);
        start(q);
    }
    function advance(q: Q) {
        const available = questions.filter((i) => i.id !== q.id && matches(i, filters, data));
        const upcoming =
            (reviewing && due.find((i) => i.id !== q.id)) ||
            available.find((i) => !data[i.id] && i.area === q.area) ||
            available.find((i) => !data[i.id]) ||
            available[0];
        if (upcoming) start(upcoming, true);
        else go('treino');
    }
    async function logout() {
        await flush();
        try {
            await post('conta', { action: 'logout' });
            location.replace('/');
        } catch {
            report('Conecte-se para sair da conta.');
        }
    }

    function screen() {
        if (!user) {
            const mode = location.pathname.startsWith('/nova-senha/')
                ? 'reset'
                : doors[path] || (location.search === '?entrar' && !path ? 'login' : undefined);
            return mode ? <Access key={mode} mode={mode} /> : <Landing />;
        }
        if (question)
            return (
                <>
                    <a className="back" href={reviewing ? '#hoje' : '#treino'}>
                        <ChevronLeft size={20} aria-hidden /> {reviewing ? 'Hoje' : 'Treino'}
                    </a>
                    <Question
                        key={question.id}
                        q={question}
                        enabled={enabled}
                        initial={answered.id === question.id ? answered.choice : ''}
                        previous={data[question.id]?.choice}
                        memo={data['note' + question.id]}
                        note={(text) => save('note' + question.id, text)}
                        review={data.plan?.review || 3}
                        submit={(choice) => answer(question, choice)}
                        next={() => advance(question)}
                    />
                </>
            );
        switch (page) {
            case 'treino':
                return <Practice {...{ data, filters, setFilters, enabled }} start={practice} />;
            case 'provas':
                return <Exams {...{ id, data, save }} />;
            case 'redacao':
                return <Essay {...{ data, save, enabled }} />;
            case 'progresso':
                return <Dashboard data={data} start={practice} />;
            case 'plano':
                return <Planner {...{ data, save, enabled }} start={guided} />;
            default:
                return <Home {...{ data, due, revise }} start={guided} />;
        }
    }

    return (
        <Shell
            email={user?.email}
            page={page === 'plano' ? 'hoje' : page}
            focused={!!question || (page === 'provas' && !!data['exam:' + id])}
            status={status}
            logout={() => void logout()}
        >
            <Suspense fallback={null}>{screen()}</Suspense>
        </Shell>
    );
}
