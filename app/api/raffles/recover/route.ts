import { NextResponse } from 'next/server';
import { recoverRaffles, rotateAdminToken } from '@/lib/db';
import { generateToken, hashToken } from '@/lib/admin';
import { validatePhone, validatePin } from '@/lib/validation';
import { handle, jsonError, readJson } from '@/lib/api';

const WRONG = 'Celular o PIN incorrectos';

/** POST {phone, pin} → rifas del dueño. POST {phone, pin, slug} → nuevo enlace admin para esa rifa (el anterior deja de servir). */
export async function POST(request: Request) {
  return handle(async () => {
    const body = (await readJson(request) ?? {}) as Record<string, unknown>;
    const phone = validatePhone(body.phone);
    const pin = validatePin(body.pin);
    if (!phone.ok || !pin.ok) return jsonError(401, WRONG);

    const raffles = await recoverRaffles(phone.value as string, pin.value);
    if (raffles === 'locked') return jsonError(429, 'Demasiados intentos. Espera 15 minutos e intenta de nuevo.');
    if (raffles.length === 0) return jsonError(401, WRONG);

    if (body.slug === undefined) return NextResponse.json({ raffles });

    const raffle = raffles.find(r => r.slug === body.slug);
    if (!raffle) return jsonError(404, 'Esa rifa no está entre las tuyas');
    // El token solo existe como hash: hay que emitir uno nuevo.
    const token = generateToken();
    await rotateAdminToken(raffle.slug, await hashToken(token));
    return NextResponse.json({ slug: raffle.slug, title: raffle.title, adminToken: token });
  });
}
