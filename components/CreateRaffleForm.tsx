'use client';

import { useState } from 'react';
import { formatPhoneInput, formatPrizeInput, groupThousands, prizeForSave } from '@/lib/format';
import RaffleLinks from './RaffleLinks';

type Created = { slug: string; adminToken: string };

const initialForm = { title: '', prize: '', ticket_price: '', organizer_name: '', organizer_phone: '', recovery_pin: '', draw_date: '', draw_description: '', description: '' };

export default function CreateRaffleForm() {
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState<Created | null>(null);

  const update = (field: keyof typeof initialForm, format: (v: string) => string = v => v) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm(prev => ({ ...prev, [field]: format(e.target.value) }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true); setError('');
    try {
      const response = await fetch('/api/raffles', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, prize: prizeForSave(form.prize), ticket_price: Number(form.ticket_price.replace(/\D/g, '')) })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { setError(data.error || 'No se pudo crear la rifa. Intenta de nuevo.'); return; }
      setCreated(data as Created);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setError('No hay conexión. Revisa tu internet e intenta de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  if (created) {
    return (
      <div className="card">
        <p className="eyebrow">¡Lista!</p>
        <h3>Tu rifa ya está creada</h3>
        <p>Comparte el enlace público con quienes quieras que participen. El enlace de administración es solo para ti.</p>

        <RaffleLinks slug={created.slug} adminToken={created.adminToken} title={form.title} />

        <div className="warning">
          <strong>Guarda el enlace de administración ahora.</strong> Es la única forma de confirmar pagos y liberar números. Envíatelo por WhatsApp o guárdalo en tus notas. Si lo pierdes, puedes recuperarlo en <a href="/recuperar">Recuperar mis rifas</a> con tu celular y tu PIN.
        </div>
      </div>
    );
  }

  return (
    <form className="card" onSubmit={submit}>
      <h3>Datos de la rifa</h3>
      <p>Solo lo esencial. Después podrás editar todo desde el panel de administración.</p>
      <div className="form-grid">
        <label className="field full">Nombre de la rifa
          <input value={form.title} onChange={update('title')} placeholder="Ej. Rifa pro viaje de la abuela" required minLength={3} maxLength={80} />
        </label>
        <label className="field">Premio
          <input value={form.prize} onChange={update('prize', formatPrizeInput)} placeholder="Ej. 1.000.000 o una moto" required minLength={2} maxLength={120} />
          <span className="hint">Si es dinero, escribe el monto en pesos.</span>
        </label>
        <label className="field">Precio por número
          <input inputMode="numeric" value={form.ticket_price} onChange={update('ticket_price', groupThousands)} placeholder="30.000" required pattern="[1-9][0-9.]*" title="Escribe el precio en pesos" />
          <span className="hint">En pesos.</span>
        </label>
        <label className="field">Tu nombre
          <input value={form.organizer_name} onChange={update('organizer_name')} placeholder="Quién organiza" autoComplete="name" required minLength={2} maxLength={80} />
        </label>
        <label className="field">Tu WhatsApp
          <input type="tel" value={form.organizer_phone} onChange={update('organizer_phone', formatPhoneInput)} placeholder="300 000 0000" autoComplete="tel" required minLength={7} maxLength={20} />
          <span className="hint">Los participantes podrán escribirte al separar su número.</span>
        </label>
        <label className="field">PIN de recuperación
          <input type="password" inputMode="numeric" value={form.recovery_pin} onChange={update('recovery_pin', v => v.replace(/\D/g, '').slice(0, 6))} placeholder="6 dígitos" autoComplete="new-password" required pattern="\d{6}" title="Escribe 6 dígitos" />
          <span className="hint">Con tu WhatsApp y este PIN podrás recuperar tus enlaces. No lo compartas.</span>
        </label>
        <label className="field">Fecha del sorteo
          <input type="date" value={form.draw_date} onChange={update('draw_date')} />
        </label>
        <label className="field">¿Con qué se juega?
          <input value={form.draw_description} onChange={update('draw_description')} placeholder="Ej. Con la lotería del viernes, últimas dos cifras" maxLength={120} />
        </label>
        <label className="field full">Descripción
          <textarea value={form.description} onChange={update('description')} placeholder="Cuéntales para qué es la rifa y por qué vale la pena participar." maxLength={500} />
        </label>
      </div>
      <div className="form-actions">
        <button className="btn" disabled={saving}>{saving ? 'Creando…' : 'Crear mi rifa →'}</button>
        {error && <p className="error" role="alert">✕ {error}</p>}
      </div>
    </form>
  );
}
