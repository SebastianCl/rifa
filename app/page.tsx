import Link from 'next/link';
import CreateRaffleForm from '@/components/CreateRaffleForm';
import SupportCard from '@/components/SupportCard';

export default function Home() {
  return (
    <main>
      {/* Orden del DOM: hero, formulario, apoyo (así el foco sigue el orden visual en móvil).
          En escritorio la grilla pone hero y apoyo a la izquierda y el formulario a la derecha. */}
      <div className="split home-grid">
        <section className="hero compact">
          <nav>
            <span className="brand"><span className="brand-mark" aria-hidden="true">🎟</span><span>Rifa</span></span>
            <span className="status"><i /> Gratis y sin registro</span>
          </nav>
          <div className="hero-copy">
            <p className="eyebrow">Organiza tu rifa en minutos</p>
            <h1>Crea tu <span>rifa</span></h1>
            <p className="intro">Llena los datos, comparte el enlace por WhatsApp y deja que cada persona escoja su número. Tú confirmas los pagos desde tu panel.</p>
          </div>
        </section>

        <section className="content home-main">
          <CreateRaffleForm />
        </section>

        <SupportCard variant="full" />
      </div>

      <footer>
        <small>¿Te sirvió? <Link href="/apoyar">Apoya el proyecto</Link></small>
      </footer>
    </main>
  );
}
