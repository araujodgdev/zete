import { useState } from 'react';
import { go } from './route';
import { post } from './study';
import { Zete } from './Zete';

export type Mode = 'login' | 'signup' | 'forgot' | 'reset';

const text = {
    signup: { title: 'Criar conta', action: 'Criar conta' },
    login: { title: 'Entrar', action: 'Entrar' },
    forgot: { title: 'Recuperar senha', action: 'Enviar link' },
    reset: { title: 'Criar nova senha', action: 'Salvar senha' },
};

export default function Access({ mode }: { mode: Mode }) {
    const [error, fail] = useState('');
    const [sent, setSent] = useState(false);
    const [busy, wait] = useState(false);

    async function submit(form: HTMLFormElement) {
        wait(true);
        fail('');
        try {
            await post('conta', {
                ...Object.fromEntries(new FormData(form)),
                action: mode,
                token: location.pathname.split('/').pop(),
            });
            if (mode === 'forgot') setSent(true);
            else location.replace(mode === 'reset' ? '/?entrar' : '/');
        } catch (e) {
            fail((e as Error).message);
        } finally {
            wait(false);
        }
    }

    return (
        <form
            className="access"
            onSubmit={(event) => {
                event.preventDefault();
                void submit(event.currentTarget);
            }}
        >
            <Zete mood={mode === 'forgot' ? 'curious' : 'focus'} />
            <h1>{text[mode].title}</h1>
            {sent ? (
                <p role="status">
                    Se o e-mail estiver cadastrado, você vai receber um link em instantes. Confira também o spam.
                </p>
            ) : (
                <>
                    <label className="field">
                        E-mail
                        <input
                            autoFocus
                            name="email"
                            type="email"
                            required
                            autoComplete="email"
                            defaultValue={new URLSearchParams(location.search).get('email') || ''}
                        />
                    </label>
                    {mode !== 'forgot' && (
                        <label className="field">
                            Senha
                            <input
                                required
                                name="password"
                                type="password"
                                minLength={8}
                                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                            />
                            {mode !== 'login' && <small>Use pelo menos 8 caracteres.</small>}
                        </label>
                    )}
                    {error && <p role="alert">{error}</p>}
                    <button disabled={busy} className="primary">
                        {busy ? 'Aguarde…' : text[mode].action}
                    </button>
                </>
            )}
            <p className="alternatives">
                {mode !== 'login' && <a href="#entrar">Já tenho conta</a>}
                {mode !== 'signup' && mode !== 'reset' && <a href="#criar-conta">Criar uma conta</a>}
                {mode === 'login' && <a href="#recuperar-senha">Esqueci a senha</a>}
            </p>
        </form>
    );
}

export const join = () => go('criar-conta');
