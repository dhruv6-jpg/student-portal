import { AuthUser } from './auth.models';

/** Decodes the (unverified) JWT payload. The server verifies the signature; the client only reads claims. */
export function decodeToken(token: string): AuthUser | null {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const json = atob(
      payload
        .replace(/-/g, '+')
        .replace(/_/g, '/')
        .padEnd(Math.ceil(payload.length / 4) * 4, '='),
    );
    const claims = JSON.parse(decodeURIComponent(escape(json))) as Record<string, unknown>;
    if (typeof claims['exp'] !== 'number') return null;
    return {
      id: String(claims['sub'] ?? ''),
      email: String(claims['email'] ?? ''),
      expiresAt: claims['exp'] * 1000,
    };
  } catch {
    return null;
  }
}
