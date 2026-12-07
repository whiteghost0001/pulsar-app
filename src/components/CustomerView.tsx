import { useEffect, useState } from 'react';
import { useWallet } from '../wallet/WalletContext';
import {
  listPlans,
  subscribeToPlan,
  getSubscription,
  cancelSubscription,
  triggerCharge,
  type PlanWithId,
  type SubscriptionInfo,
} from '../wallet/contracts';
import { formatAmount, formatPeriod, formatUnixSeconds, truncateAddress } from '../format';

export function CustomerView() {
  const { address } = useWallet();
  const [plans, setPlans] = useState<PlanWithId[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyPlanId, setBusyPlanId] = useState<string | null>(null);
  const [subscriptions, setSubscriptions] = useState<Record<string, SubscriptionInfo | null>>({});

  const refreshPlans = async () => {
    setLoading(true);
    try {
      setPlans(await listPlans());
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refreshPlans();
  }, []);

  const refreshSubscription = async (planId: bigint) => {
    if (!address) return;
    const info = await getSubscription(address, planId);
    setSubscriptions((prev) => ({ ...prev, [planId.toString()]: info }));
  };

  useEffect(() => {
    if (!address || plans.length === 0) return;
    plans.forEach((p) => void refreshSubscription(p.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address, plans]);

  const onSubscribe = async (planId: bigint) => {
    if (!address) return;
    setBusyPlanId(planId.toString());
    setError(null);
    try {
      await subscribeToPlan(address, planId, 6);
      await refreshSubscription(planId);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyPlanId(null);
    }
  };

  const onCancel = async (planId: bigint) => {
    if (!address) return;
    setBusyPlanId(planId.toString());
    setError(null);
    try {
      await cancelSubscription(address, planId);
      await refreshSubscription(planId);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyPlanId(null);
    }
  };

  const onTriggerCharge = async (planId: bigint) => {
    if (!address) return;
    setBusyPlanId(planId.toString());
    setError(null);
    try {
      await triggerCharge(address, address, planId);
      await refreshSubscription(planId);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyPlanId(null);
    }
  };

  if (!address) {
    return <p className="hint">Connect a wallet to browse plans and subscribe.</p>;
  }

  return (
    <div className="panel-stack">
      {error && <p className="error-text">{error}</p>}

      <section className="glass card">
        <div className="card-header">
          <h2>Available plans</h2>
          <button className="glass-button" onClick={() => void refreshPlans()} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
        {plans.length === 0 ? (
          <p className="hint">No plans have been created yet.</p>
        ) : (
          <ul className="plan-list">
            {plans.map((plan) => {
              const sub = subscriptions[plan.id.toString()];
              const busy = busyPlanId === plan.id.toString();
              return (
                <li key={plan.id.toString()} className="plan-row plan-row-detailed">
                  <div className="plan-row-main">
                    <span className="plan-id">#{plan.id.toString()}</span>
                    <span>{formatAmount(plan.price)}</span>
                    <span>{formatPeriod(Number(plan.period_seconds))}</span>
                    <span className="hint">by {truncateAddress(plan.merchant, 4, 4)}</span>
                  </div>
                  <div className="plan-row-actions">
                    {sub?.active ? (
                      <>
                        <span className="pill pill-active">
                          subscribed — next charge {formatUnixSeconds(Number(sub.next_charge_at))}
                        </span>
                        {sub.consecutive_failures > 0 && (
                          <span className="pill pill-warning">
                            {sub.consecutive_failures} failed charge(s)
                          </span>
                        )}
                        <button
                          className="glass-button"
                          disabled={busy}
                          onClick={() => void onTriggerCharge(plan.id)}
                          title="Demo: trigger the next charge immediately instead of waiting for a keeper bot"
                        >
                          {busy ? '…' : 'Trigger charge (demo)'}
                        </button>
                        <button className="glass-button" disabled={busy} onClick={() => void onCancel(plan.id)}>
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        className="glass-button glass-button-primary"
                        disabled={busy || !plan.active}
                        onClick={() => void onSubscribe(plan.id)}
                      >
                        {busy ? 'Subscribing…' : plan.active ? 'Subscribe' : 'Plan inactive'}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
