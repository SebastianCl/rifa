'use client';

import Link from 'next/link';
import { useState } from 'react';
import { DONATION } from '@/lib/donation';

export default function SupportCard({ variant = 'inline' }: { variant?: 'inline' | 'full' }) {
  const [copied, setCopied] = useState(false);

  const copyKey = async () => {
    try { await navigator.clipboard.writeText(DONATION.breBKey); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* el usuario puede copiar a mano */ }
  };

  return (
    <div className="link-box support">
      <p className="label">Apoya este proyecto · opcional</p>
      <p>Crear rifas aquí es y seguirá siendo gratis. Si te sirvió y quieres apoyar a quien la mantiene, puedes donar lo que quieras por Bre-B.</p>
      {variant === 'full' && (
        <img className="support-qr" src={DONATION.qrSrc} alt={`Código QR de Bre-B para donar a la llave ${DONATION.breBKey}`} width={220} height={220} />
      )}
      <code>{DONATION.breBKey}</code>
      <div className="row">
        <button type="button" className="btn small" onClick={copyKey}>{copied ? '✓ Copiado' : 'Copiar llave'}</button>
        {variant === 'inline' && <Link className="btn secondary small" href="/apoyar">Ver código QR</Link>}
      </div>
    </div>
  );
}
