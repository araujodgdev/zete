import { Zete } from '../Zete';
export default function Error({ error }: { error: { status: number } }) {
    return (
        <main className="shell Azul p-6">
            <section className="paper">
                <Zete mood="curious" />
                <h1>{error.status === 404 ? 'Página não encontrada' : 'Não foi possível abrir a página'}</h1>
                <p>Confira o endereço ou tente novamente.</p>
                <a href="/">Voltar ao zete</a>
            </section>
        </main>
    );
}
