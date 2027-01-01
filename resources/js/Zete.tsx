import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Volume2 } from 'lucide-react';
import { useSound } from './sound';
import { frames } from '../../public/zete/atlas.json';

type Mood = 'focus' | 'proud' | 'curious' | 'rest';

export function Zete({ mood = 'focus', still = false }: { mood?: Mood; still?: boolean }) {
    return (
        <picture className="zete">
            {!still && <source media="(prefers-reduced-motion: no-preference)" srcSet={`/zete/${mood}.webp`} />}
            <img src={`/zete/${mood}.png`} alt="" width="256" height="256" />
        </picture>
    );
}

export function Celebration({ submitted }: { submitted: boolean }) {
    const audio = useRef<HTMLAudioElement>(null);
    const enabled = useSound();
    const [playback, setPlayback] = useState({ audible: enabled && submitted });
    const [failed, setFailed] = useState(false);
    const [frame, setFrame] = useState(frames.length - 1);

    useEffect(() => {
        const sound = audio.current!;
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let start = performance.now();
        let audible = playback.audible;
        let cancelled = false;
        let id: number;
        function tick() {
            const elapsed = audible ? sound.currentTime * 1000 : performance.now() - start;
            const next = frames.findIndex(({ untilMs }) => elapsed < untilMs);
            if (motion.matches || next < 0 || (audible && (sound.ended || sound.error))) {
                setFrame(frames.length - 1);
                return;
            }
            setFrame(next);
            id = requestAnimationFrame(tick);
        }
        if (audible) {
            sound.currentTime = 0;
            sound.play().catch(() => {
                if (cancelled) return;
                audible = false;
                start = performance.now();
                setFailed(true);
            });
        }
        tick();
        return () => {
            cancelled = true;
            cancelAnimationFrame(id);
            sound.pause();
        };
    }, [playback]);

    useEffect(() => {
        if (!enabled && !audio.current!.paused) setPlayback({ audible: false });
    }, [enabled]);

    function replay() {
        setFailed(false);
        setPlayback({ audible: enabled });
    }

    const label = enabled ? 'Repetir comemoração com som' : 'Repetir comemoração sem som';
    return (
        <>
            <button type="button" className="zeteReplay" onClick={replay} aria-label={label} title={label}>
                <span
                    className="zete"
                    style={{
                        backgroundImage: 'url(/zete/sheet.png)',
                        backgroundPosition: `${((frame % 4) * 100) / 3}% ${(Math.floor(frame / 4) * 100) / 3}%`,
                    }}
                />
                {enabled ? <Volume2 size={16} aria-hidden /> : <RotateCcw size={16} aria-hidden />}
            </button>
            <audio ref={audio} src="/zete/chirp.wav" preload="none" muted={!enabled} onError={() => setFailed(true)} />
            {failed && <small>Som indisponível.</small>}
        </>
    );
}
