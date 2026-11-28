import type { Metadata } from 'next';
import Link from 'next/link';
import RecoverForm from '@/components/RecoverForm';

export const metadata: Metadata = {
  title: 'Recuperar mis rifas · Rifa',
  description: 'Recupera el enlace público y el de administración de tus rifas con tu WhatsApp y tu PIN.'
};

export default function RecoverPage() {
  return (
    <main>
      <div className="split">
        <section className="hero compact">
          <nav>
            <span className="status"><i /> Gratis y sin registro</span>
          </nav>
          <div className="hero-copy">
            <h1>Recupera tu <span>rifa</span></h1>
            <p className="eyebrow">¿Perdiste tus enlaces?</p>
            <p className="intro">Con el WhatsApp y el PIN que pusiste al crear la rifa puedes volver a tener el enlace para compartir y el de tu panel.</p>
          </div>
        </section>

        <section className="content">
          <RecoverForm />
        </section>
      </div>

      <footer>
        <small><Link href="/">Crear una rifa</Link></small>
      </footer>
    </main>
  );
}
