/** Only allow in-app relative return URLs (prevents open redirects via ?returnUrl=https://evil). */
export function safeReturnUrl(url: string | undefined | null): string {
  return url && url.startsWith('/') && !url.startsWith('//') && !url.startsWith('/auth')
    ? url
    : '/dashboard';
}
