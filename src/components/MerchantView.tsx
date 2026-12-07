import { useEffect, useState, type FormEvent } from 'react';
import { useWallet } from '../wallet/WalletContext';
import {
  registerMerchant,
  getMerchant,
  createPlan,
  listPlans,
  type PlanWithId,
} from '../wallet/contracts';
import { formatAmount, formatPeriod } from '../format';
import { stellarConfig } from '../stellarConfig';

const STROOPS_PER_UNIT = 10_000_000n;

export function MerchantView() {
  const { address } = useWallet();
  const [merchantName, setMerchantName] = useState<string | null>(null);
  const [loadingMerchant, setLoadingMerchant] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [plans, setPlans] = useState<PlanWithId[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshMerchant = async () => {
    if (!address) return;
    setLoadingMerchant(true);
    try {
      const record = await getMerchant(address);
      setMerchantName(record?.name ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoadingMerchant(false);
    }
  };

  const refreshPlans = async () => {
    setLoadingPlans(true);
    try {
      setPlans(await listPlans());
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoadingPlans(false);
    }
  };

  useEffect(() => {
    void refreshMerchant();
    void refreshPlans();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address]);

  const onRegister = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!address) return;
    const form = new FormData(e.currentTarget);
    const name = String(form.get('name') ?? '').trim();
    if (!name) return;
    setRegistering(true);
    setError(null);
    try {
      await registerMerchant(address, name);
      await refreshMerchant();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setRegistering(false);
    }
  };

  const onCreatePlan = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!address) return;
    const form = new FormData(e.currentTarget);
    const priceUnits = Number(form.get('price'));
    const periodSeconds = BigInt(String(form.get('period_seconds')));
    if (!priceUnits || priceUnits <= 0 || !periodSeconds) return;
    setError(null);
    try {
      await createPlan(
        address,
        BigInt(Math.round(priceUnits * Number(STROOPS_PER_UNIT))),
        periodSeconds,
        stellarConfig.pulsTokenContractId,
      );
      (e.target as HTMLFormElement).reset();
      await refreshPlans();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  if (!address) {
    return <p className="hint">Connect a wallet to register as a merchant and create plans.</p>;
  }

  const myPlans = plans.filter((p) => p.merchant === address);

  return (
    <div className="panel-stack">
      {error && <p className="error-text">{error}</p>}

      <section className="glass card">
        <h2>Your merchant profile</h2>
        {loadingMerchant ? (
          <p className="hint">Loading…</p>
        ) : merchantName ? (
          <p>
            Registered as <strong>{merchantName}</strong>
          </p>
        ) : (
          <form onSubmit={onRegister} className="inline-form">
            <input name="name" placeholder="Business name" required />
            <button className="glass-button glass-button-primary" disabled={registering}>
              {registering ? 'Registering…' : 'Register as a merchant'}
            </button>
          </form>
        )}
      </section>

      {merchantName && (
        <section className="glass card">
          <h2>Create a plan</h2>
          <form onSubmit={onCreatePlan} className="inline-form">
            <input name="price" type="number" step="0.0000001" min="0" placeholder="Price (PULS)" required />
            <select name="period_seconds" defaultValue="2592000">
              <option value="60">every 60s (demo)</option>
              <option value="3600">hourly</option>
              <option value="86400">daily</option>
              <option value="604800">weekly</option>
              <option value="2592000">monthly</option>
            </select>
            <button className="glass-button glass-button-primary">Create plan</button>
          </form>
        </section>
      )}

      <section className="glass card">
        <div className="card-header">
          <h2>Your plans</h2>
          <button className="glass-button" onClick={() => void refreshPlans()} disabled={loadingPlans}>
            {loadingPlans ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
        {myPlans.length === 0 ? (
          <p className="hint">No plans yet.</p>
        ) : (
          <ul className="plan-list">
            {myPlans.map((plan) => (
              <li key={plan.id.toString()} className="plan-row">
                <span className="plan-id">#{plan.id.toString()}</span>
                <span>{formatAmount(plan.price)}</span>
                <span>{formatPeriod(Number(plan.period_seconds))}</span>
                <span className={plan.active ? 'pill pill-active' : 'pill pill-neutral'}>
                  {plan.active ? 'active' : 'inactive'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
