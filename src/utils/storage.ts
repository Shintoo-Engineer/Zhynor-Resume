// Everything lives in localStorage. No server, no database bill, no per-user
// cost — the user owns their data and it never leaves the device.
export const storage = {
  keys: {
    user: 'zhynor_user_profile',
    resumes: 'zhynor_resumes',
    transactions: 'zhynor_transactions',
  },
  read<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  write<T>(key: string, value: T) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  remove(key: string) {
    localStorage.removeItem(key);
  },
};
