export function truncateAddress(address: string, lead = 6, tail = 6): string {
  if (address.length <= lead + tail + 1) return address;
  return `${address.slice(0, lead)}…${address.slice(-tail)}`;
}

export function formatUnixSeconds(seconds: number): string {
  if (!seconds) return '—';
  return new Date(seconds * 1000).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Stellar/Soroban assets use 7 decimal places (1 unit = 10,000,000 stroops). */
const STROOPS_PER_UNIT = 10_000_000n;

/** Formats a stroop amount as a token-denominated string, e.g. `500 PULS` or `12.5 PULS`. */
export function formatAmount(stroops: bigint, symbol = 'PULS'): string {
  const whole = stroops / STROOPS_PER_UNIT;
  const frac = stroops % STROOPS_PER_UNIT;
  if (frac === 0n) return `${whole} ${symbol}`;
  const fracStr = frac.toString().padStart(7, '0').replace(/0+$/, '');
  return `${whole}.${fracStr} ${symbol}`;
}

/** Renders a period length in seconds as a human-friendly cadence label. */
export function formatPeriod(seconds: number): string {
  if (seconds % 2_592_000 === 0 && seconds / 2_592_000 === 1) return 'monthly';
  if (seconds % 604_800 === 0 && seconds / 604_800 === 1) return 'weekly';
  if (seconds % 86_400 === 0) {
    const days = seconds / 86_400;
    return days === 1 ? 'daily' : `every ${days} days`;
  }
  if (seconds % 3_600 === 0) {
    const hours = seconds / 3_600;
    return hours === 1 ? 'hourly' : `every ${hours} hours`;
  }
  return `every ${seconds}s`;
}
