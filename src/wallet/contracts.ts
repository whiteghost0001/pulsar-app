import { Client as MerchantRegistryClient } from 'merchant-registry';
import { Client as SubscriptionEngineClient } from 'subscription-engine';
import * as StellarSdk from '@stellar/stellar-sdk';
import { stellarConfig } from '../stellarConfig';
import { signTransaction, signAuthEntry } from './kit';

function baseOptions(address: string) {
  return {
    publicKey: address,
    signTransaction,
    signAuthEntry,
    networkPassphrase: stellarConfig.networkPassphrase,
    rpcUrl: stellarConfig.rpcUrl,
  };
}

function registryClient(address?: string) {
  return new MerchantRegistryClient({
    contractId: stellarConfig.merchantRegistryContractId,
    networkPassphrase: stellarConfig.networkPassphrase,
    rpcUrl: stellarConfig.rpcUrl,
    ...(address ? baseOptions(address) : {}),
  });
}

function engineClient(address?: string) {
  return new SubscriptionEngineClient({
    contractId: stellarConfig.subscriptionEngineContractId,
    networkPassphrase: stellarConfig.networkPassphrase,
    rpcUrl: stellarConfig.rpcUrl,
    ...(address ? baseOptions(address) : {}),
  });
}

export interface PlanWithId {
  id: bigint;
  merchant: string;
  price: bigint;
  period_seconds: bigint;
  token: string;
  active: boolean;
}

/** Registers `address` as a merchant under `name`. */
export async function registerMerchant(address: string, name: string): Promise<void> {
  const client = registryClient(address);
  const tx = await client.register_merchant({ merchant: address, name });
  const sent = await tx.signAndSend();
  sent.result.unwrap();
}

/** Reads a merchant's record, or null if `address` hasn't registered. */
export async function getMerchant(
  address: string,
): Promise<{ name: string; payout_address: string; registered_at: bigint } | null> {
  const client = registryClient();
  const tx = await client.get_merchant({ merchant: address });
  return tx.result ?? null;
}

/** Creates a new plan for `address` (must already be a registered merchant). Returns the new plan id. */
export async function createPlan(
  address: string,
  price: bigint,
  periodSeconds: bigint,
  token: string,
): Promise<bigint> {
  const client = registryClient(address);
  const tx = await client.create_plan({
    merchant: address,
    price,
    period_seconds: periodSeconds,
    token,
  });
  const sent = await tx.signAndSend();
  return sent.result.unwrap();
}

/**
 * Reads every plan ever created (no indexer yet — plan ids are
 * sequential from 0, so this just walks get_plan_count()'s range).
 * Fine at the scale this project is at; the obvious thing to replace
 * with an indexer once there are enough plans for this to be slow.
 */
export async function listPlans(): Promise<PlanWithId[]> {
  const client = registryClient();
  const countTx = await client.get_plan_count();
  const count = Number(countTx.result);
  const plans: PlanWithId[] = [];
  for (let id = 0; id < count; id++) {
    const tx = await client.get_plan({ plan_id: BigInt(id) });
    if (tx.result) plans.push({ id: BigInt(id), ...tx.result });
  }
  return plans;
}

/**
 * Subscribes `address` to `planId`, bundling the one-time token approval
 * into this same signed transaction. `periodsToPreauthorize` sets how
 * many billing cycles' worth of allowance to grant up front.
 */
export async function subscribeToPlan(
  address: string,
  planId: bigint,
  periodsToPreauthorize: number,
): Promise<bigint> {
  const rpc = new StellarSdk.rpc.Server(stellarConfig.rpcUrl);
  const { sequence } = await rpc.getLatestLedger();
  // ~5s/ledger on Stellar; preauthorize generously so the allowance
  // outlives the periods it's meant to cover, with headroom.
  const liveUntilLedger = sequence + periodsToPreauthorize * 20_000 + 100_000;

  const client = engineClient(address);
  const tx = await client.subscribe({
    customer: address,
    plan_id: planId,
    periods_to_preauthorize: periodsToPreauthorize,
    live_until_ledger: liveUntilLedger,
  });
  const sent = await tx.signAndSend();
  return sent.result.unwrap();
}

/** Triggers a charge for `customer`'s subscription to `planId`. Callable by anyone — no customer signature needed. */
export async function triggerCharge(
  callerAddress: string,
  customer: string,
  planId: bigint,
): Promise<boolean> {
  const client = engineClient(callerAddress);
  const tx = await client.charge({ customer, plan_id: planId });
  const sent = await tx.signAndSend();
  return sent.result.unwrap();
}

export async function cancelSubscription(address: string, planId: bigint): Promise<void> {
  const client = engineClient(address);
  const tx = await client.cancel({ customer: address, plan_id: planId });
  const sent = await tx.signAndSend();
  sent.result.unwrap();
}

export interface SubscriptionInfo {
  plan_id: bigint;
  next_charge_at: bigint;
  active: boolean;
  consecutive_failures: number;
}

export async function getSubscription(
  customer: string,
  planId: bigint,
): Promise<SubscriptionInfo | null> {
  const client = engineClient();
  const tx = await client.get_subscription({ customer, plan_id: planId });
  return tx.result ?? null;
}
