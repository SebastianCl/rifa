import type { Metadata } from 'next';
import Link from 'next/link';
import SupportCard from '@/components/SupportCard';

export const metadata: Metadata = {
  title: 'Apoya el proyecto · Rifa',
  description: 'Rifa es gratis. Si te sirvió, puedes apoyar a quien la mantiene con una donación por Bre-B.'
};

export default function SupportPage() {
  return (
    <main>
      {/* Misma distribución que la home: hero a la izquierda, tarjeta con el QR a la derecha */}
      <div className="split">
        <section className="hero compact">
          <nav>
            <Link href="/" className="brand"><span className="brand-mark" aria-hidden="true">🎟</span><span>Rifa</span></Link>
            <span className="status"><i /> Gratis y sin registro</span>
          </nav>
          <div className="hero-copy">
            <p className="eyebrow">Donación voluntaria</p>
            <h1>Apoya el <span>proyecto</span></h1>
            <p className="intro">Esta herramienta existe para ayudar a quien necesita reunir dinero con una rifa, por eso no cobra nada. Si te fue útil, una donación ayuda a mantenerla en línea.</p>
          </div>
        </section>

        <section className="content">
          <div className="card">
            <h3>Dona por Bre-B</h3>
            <p>Bre-B permite transferir al instante entre bancos en Colombia. Desde la app de tu banco, escanea el código QR o envía a la llave.</p>
            <SupportCard variant="full" />
          </div>
        </section>
      </div>

      <footer>
        <span aria-hidden="true">★</span> Gracias por tu apoyo <span aria-hidden="true">★</span>
        <small><Link href="/">Crear una rifa</Link></small>
      </footer>
    </main>
  );
}
