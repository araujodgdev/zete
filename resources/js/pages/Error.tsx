import { Zete } from '../Zete';

export default function Error({ error }: { error: { status: number } }) {
    return (
        <main className="access">
            <Zete mood="curious" />
            <h1>{error.status === 404 ? 'Página não encontrada' : 'Não foi possível abrir a página'}</h1>
            <p>{error.status === 404 ? 'Confira o endereço.' : 'Tente de novo em alguns instantes.'}</p>
            <p>
                <a className="primary" href="/">
                    Ir para o início
                </a>
            </p>
        </main>
    );
}
