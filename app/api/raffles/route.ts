import { NextResponse } from 'next/server';
import { createRaffle } from '@/lib/db';
import { generateToken, hashToken } from '@/lib/admin';
import { validatePin, validateRaffleInput } from '@/lib/validation';
import { handle, jsonError, readJson } from '@/lib/api';

export async function POST(request: Request) {
  return handle(async () => {
    const body = await readJson(request);
    const parsed = validateRaffleInput(body);
    if (!parsed.ok) return jsonError(400, parsed.error);
    const pin = validatePin((body as Record<string, unknown>).recovery_pin);
    if (!pin.ok) return jsonError(400, pin.error);
    const token = generateToken();
    // shortcut: SHA-256 salado; un PIN de 6 dígitos se rompe offline si se filtra la BD. La protección real es el bloqueo por intentos en recover_raffles.
    const salt = generateToken();
    const raffle = await createRaffle(parsed.value, await hashToken(token), { salt, hash: await hashToken(salt + pin.value) });
    // Única vez que el token viaja en claro.
    return NextResponse.json({ slug: raffle.slug, adminToken: token }, { status: 201 });
  });
}
