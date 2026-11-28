'use client';

import { useState } from 'react';
import { formatPhoneInput } from '@/lib/format';
import RaffleLinks from './RaffleLinks';

type Found = { slug: string; title: string; status: 'active' | 'closed'; created_at: string };
type Links = { slug: string; title: string; adminToken: string };

export default function RecoverForm() {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [raffles, setRaffles] = useState<Found[] | null>(null);
  const [links, setLinks] = useState<Links | null>(null);

  const call = async (slug?: string) => {
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/raffles/recover', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, pin, slug })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { setError(data.error || 'No se pudo completar. Intenta de nuevo.'); return; }
      if (slug) setLinks(data as Links); else setRaffles(data.raffles as Found[]);
    } catch {
      setError('No hay conexión. Revisa tu internet e intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  const errorLine = error && <p className="error" role="alert">✕ {error}</p>;

  if (links) {
    return (
      <div className="card">
        <p className="eyebrow">¡Listo!</p>
        <h3>{links.title}</h3>
        <RaffleLinks slug={links.slug} adminToken={links.adminToken} title={links.title} />
        <div className="warning"><strong>Guarda el nuevo enlace de administración.</strong> El enlace anterior ya no funciona.</div>
        <div className="form-actions">
          <button type="button" className="btn secondary" onClick={() => setLinks(null)}>← Volver a mis rifas</button>
        </div>
      </div>
    );
  }

  if (raffles) {
    return (
      <div className="card">
        <h3>Tus rifas</h3>
        <p>Elige la rifa de la que quieres los enlaces. Se creará un enlace de administración nuevo y el anterior dejará de funcionar.</p>
        {raffles.map(r => (
          <div className="link-box" key={r.slug}>
            <p className="label">{r.status === 'closed' ? 'Cerrada' : 'Activa'} · creada el {new Date(r.created_at).toLocaleDateString('es-CO')}</p>
            <strong>{r.title}</strong>
            <div className="row">
              <button type="button" className="btn small" disabled={busy} onClick={() => call(r.slug)}>Obtener enlaces</button>
            </div>
          </div>
        ))}
        <div className="form-actions">{errorLine}</div>
      </div>
    );
  }

  return (
    <form className="card" onSubmit={e => { e.preventDefault(); call(); }}>
      <h3>Recupera tus enlaces</h3>
      <p>Escribe el WhatsApp y el PIN que usaste al crear la rifa.</p>
      <div className="form-grid">
        <label className="field">Tu WhatsApp
          <input type="tel" value={phone} onChange={e => setPhone(formatPhoneInput(e.target.value))} placeholder="300 000 0000" autoComplete="tel" required minLength={7} maxLength={20} />
        </label>
        <label className="field">PIN de recuperación
          <input type="password" inputMode="numeric" value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="6 dígitos" autoComplete="current-password" required pattern="\d{6}" title="Escribe 6 dígitos" />
        </label>
      </div>
      <div className="form-actions">
        <button className="btn" disabled={busy}>{busy ? 'Buscando…' : 'Buscar mis rifas →'}</button>
        {errorLine}
      </div>
    </form>
  );
}
