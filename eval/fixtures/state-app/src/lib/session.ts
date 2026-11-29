// The browser client calls getToken() before each API request. Many requests can start at once.
let token: { value: string; expiresAt: number } | null = null;
let refreshing: Promise<string> | null = null;

export async function getToken(refresh: () => Promise<{ value: string; expiresInMs: number }>, now = Date.now()) {
  if (token && token.expiresAt - 30_000 > now) return token.value;
  if (!refreshing) {
    refreshing = refresh()
      .then((fresh) => {
        token = { value: fresh.value, expiresAt: Date.now() + fresh.expiresInMs };
        return fresh.value;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}
