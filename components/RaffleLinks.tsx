'use client';

import { useEffect, useState } from 'react';
import { whatsappLink } from '@/lib/format';

/** Enlace público y de administración con botones para copiar y compartir. */
export default function RaffleLinks({ slug, adminToken, title }: { slug: string; adminToken: string; title: string }) {
  const [origin, setOrigin] = useState('');
  const [copied, setCopied] = useState<'public' | 'admin' | null>(null);

  useEffect(() => { setOrigin(window.location.origin); }, []);

  const copy = async (text: string, which: 'public' | 'admin') => {
    try { await navigator.clipboard.writeText(text); setCopied(which); setTimeout(() => setCopied(null), 2000); } catch { /* el usuario puede copiar a mano */ }
  };

  const publicUrl = `${origin}/r/${slug}`;
  const adminUrl = `${publicUrl}/admin/${adminToken}`;
  const shareText = `¡Participa en la rifa "${title}"! Escoge tu número aquí: ${publicUrl}`;

  return (
    <>
      <div className="link-box">
        <p className="label">Enlace público · para compartir</p>
        <code>{publicUrl}</code>
        <div className="row">
          <button type="button" className="btn small" onClick={() => copy(publicUrl, 'public')}>{copied === 'public' ? '✓ Copiado' : 'Copiar enlace'}</button>
          <a className="btn whatsapp small" href={whatsappLink(null, shareText)} target="_blank" rel="noopener noreferrer">Compartir por WhatsApp</a>
          <a className="btn secondary small" href={publicUrl} target="_blank" rel="noopener noreferrer">Ver la rifa</a>
        </div>
      </div>

      <div className="link-box admin">
        <p className="label">Enlace de administración · solo para ti</p>
        <code>{adminUrl}</code>
        <div className="row">
          <button type="button" className="btn small" onClick={() => copy(adminUrl, 'admin')}>{copied === 'admin' ? '✓ Copiado' : 'Copiar enlace'}</button>
          <a className="btn secondary small" href={adminUrl}>Abrir panel</a>
        </div>
      </div>
    </>
  );
}
