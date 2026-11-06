/** Indicativo que se antepone a teléfonos sin código de país al armar enlaces de WhatsApp. */
const DEFAULT_COUNTRY_CODE = '57';

export const formatNumber = (n: number) => n.toString().padStart(2, '0');

/** "01", "01 y 05" o "01, 05 y 12", en orden ascendente. */
export function formatNumberList(numbers: number[]): string {
  const items = [...numbers].sort((a, b) => a - b).map(formatNumber);
  return items.length > 1 ? `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}` : items[0] ?? '';
}

export const money = (amount: number, currency = 'COP') =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);

/** Deja solo los dígitos y los agrupa de a mil con punto: "10000" → "10.000". */
export function groupThousands(value: string): string {
  const digits = value.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** El premio puede ser un monto o un texto ("Una moto"): solo se agrupa si es un monto. */
const PRIZE_AMOUNT = /^\s*\$?[\s\d.]*\d[\s\d.]*$/;

export const formatPrizeInput = (value: string) => (PRIZE_AMOUNT.test(value) ? groupThousands(value) : value);

/** Lo que se guarda del premio: un monto queda como "$ 1.000.000"; un texto, tal cual. */
export const prizeForSave = (value: string) =>
  PRIZE_AMOUNT.test(value) ? money(Number(value.replace(/\D/g, ''))) : value.trim();

/**
 * Agrupa un celular colombiano al escribir: "3001234567" → "300 123 4567".
 * Los números con + o con más de 10 dígitos (indicativo incluido) se dejan sin agrupar para no recortarlos.
 */
export function formatPhoneInput(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (value.trimStart().startsWith('+') || digits.length > 10) return value.replace(/[^\d+\s]/g, '');
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6)].filter(Boolean).join(' ');
}

/** Formatea una fecha 'YYYY-MM-DD' sin pasar por la zona horaria local. */
export function formatDate(isoDate: string | null): string | null {
  if (!isoDate) return null;
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** Fecha corta de un timestamp ISO, en hora de Bogotá, sin depender de nombres de mes del motor. */
export function formatShortDate(iso: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find(p => p.type === type)?.value ?? '';
  return `${get('day')}/${get('month')}/${get('year')}`;
}

export function whatsappLink(phone: string | null | undefined, text: string): string {
  const raw = (phone ?? '').trim();
  let digits = raw.replace(/\D/g, '');
  if (digits && !raw.startsWith('+') && digits.length <= 10) digits = DEFAULT_COUNTRY_CODE + digits;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
