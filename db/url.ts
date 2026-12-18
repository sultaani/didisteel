/** pg already treats sslmode=require/prefer/verify-ca as verify-full; say so explicitly to silence the pg security warning. */
export function dbUrl(): string {
  const u = process.env.DATABASE_URL;
  if (!u) throw new Error('DATABASE_URL is not set');
  return u.replace(/sslmode=(require|prefer|verify-ca)/i, 'sslmode=verify-full');
}
