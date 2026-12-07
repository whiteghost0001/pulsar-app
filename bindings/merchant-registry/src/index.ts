import { Buffer } from "buffer";
import { Address } from "@stellar/stellar-sdk";
import {
  AssembledTransaction,
  Client as ContractClient,
  ClientOptions as ContractClientOptions,
  MethodOptions,
  Result,
  Spec as ContractSpec,
} from "@stellar/stellar-sdk/contract";
import type {
  u32,
  i32,
  u64,
  i64,
  u128,
  i128,
  u256,
  i256,
  Option,
  Timepoint,
  Duration,
} from "@stellar/stellar-sdk/contract";
export * from "@stellar/stellar-sdk";
export * as contract from "@stellar/stellar-sdk/contract";
export * as rpc from "@stellar/stellar-sdk/rpc";

if (typeof window !== "undefined") {
  //@ts-ignore Buffer exists
  window.Buffer = window.Buffer || Buffer;
}





export interface Plan {
  active: boolean;
  merchant: string;
  period_seconds: u64;
  price: i128;
  token: string;
}

export const Errors = {
  1: {message:"NotInitialized"},
  2: {message:"AlreadyInitialized"},
  3: {message:"MerchantAlreadyRegistered"},
  4: {message:"MerchantNotFound"},
  5: {message:"PlanNotFound"},
  6: {message:"NotPlanOwner"},
  /**
   * create_plan or set_plan_active was called with price <= 0 or
   * period_seconds == 0 — either would make the plan uncharge-able
   * or free, breaking subscription-engine's charge cadence math.
   */
  7: {message:"InvalidPlan"}
}


export interface Merchant {
  name: string;
  payout_address: string;
  registered_at: u64;
}




export interface Client {
  /**
   * Construct and simulate a get_plan transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_plan: ({plan_id}: {plan_id: u64}, options?: MethodOptions) => Promise<AssembledTransaction<Option<Plan>>>

  /**
   * Construct and simulate a initialize transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  initialize: ({admin}: {admin: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a create_plan transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Creates a new billing plan. Only a registered merchant can create
   * a plan for itself. Returns the new plan's id.
   */
  create_plan: ({merchant, price, period_seconds, token}: {merchant: string, price: i128, period_seconds: u64, token: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<u64>>>

  /**
   * Construct and simulate a get_merchant transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_merchant: ({merchant}: {merchant: string}, options?: MethodOptions) => Promise<AssembledTransaction<Option<Merchant>>>

  /**
   * Construct and simulate a get_plan_count transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Total number of plans ever created (not just active ones). Plan
   * ids are assigned sequentially from 0, so a caller without an
   * indexer can enumerate every plan via `get_plan(0..get_plan_count())`.
   */
  get_plan_count: (options?: MethodOptions) => Promise<AssembledTransaction<u64>>

  /**
   * Construct and simulate a set_plan_active transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Activates or deactivates a plan. Only the plan's own merchant can
   * do this. Deactivating only blocks NEW subscriptions — it does not
   * touch existing subscribers.
   */
  set_plan_active: ({merchant, plan_id, active}: {merchant: string, plan_id: u64, active: boolean}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a register_merchant transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * A merchant registers itself — must sign with its own keypair,
   * proving it controls the payout address plans will pay into.
   */
  register_merchant: ({merchant, name}: {merchant: string, name: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
      }
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(null, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "AAAAAQAAAAAAAAAAAAAABFBsYW4AAAAFAAAAAAAAAAZhY3RpdmUAAAAAAAEAAAAAAAAACG1lcmNoYW50AAAAEwAAAAAAAAAOcGVyaW9kX3NlY29uZHMAAAAAAAYAAAAAAAAABXByaWNlAAAAAAAACwAAAAAAAAAFdG9rZW4AAAAAAAAT",
        "AAAABAAAAAAAAAAAAAAABUVycm9yAAAAAAAABwAAAAAAAAAOTm90SW5pdGlhbGl6ZWQAAAAAAAEAAAAAAAAAEkFscmVhZHlJbml0aWFsaXplZAAAAAAAAgAAAAAAAAAZTWVyY2hhbnRBbHJlYWR5UmVnaXN0ZXJlZAAAAAAAAAMAAAAAAAAAEE1lcmNoYW50Tm90Rm91bmQAAAAEAAAAAAAAAAxQbGFuTm90Rm91bmQAAAAFAAAAAAAAAAxOb3RQbGFuT3duZXIAAAAGAAAAumNyZWF0ZV9wbGFuIG9yIHNldF9wbGFuX2FjdGl2ZSB3YXMgY2FsbGVkIHdpdGggcHJpY2UgPD0gMCBvcgpwZXJpb2Rfc2Vjb25kcyA9PSAwIOKAlCBlaXRoZXIgd291bGQgbWFrZSB0aGUgcGxhbiB1bmNoYXJnZS1hYmxlCm9yIGZyZWUsIGJyZWFraW5nIHN1YnNjcmlwdGlvbi1lbmdpbmUncyBjaGFyZ2UgY2FkZW5jZSBtYXRoLgAAAAAAC0ludmFsaWRQbGFuAAAAAAc=",
        "AAAAAQAAAAAAAAAAAAAACE1lcmNoYW50AAAAAwAAAAAAAAAEbmFtZQAAABAAAAAAAAAADnBheW91dF9hZGRyZXNzAAAAAAATAAAAAAAAAA1yZWdpc3RlcmVkX2F0AAAAAAAABg==",
        "AAAABQAAAHhFbWl0dGVkIHdoZW4gYSBwbGFuIGlzIGNyZWF0ZWQuClRvcGljczogWyJwbGFuX2NyZWF0ZWQiLCBtZXJjaGFudF9hZGRyZXNzXQpEYXRhOiAocGxhbl9pZCwgcHJpY2UsIHBlcmlvZF9zZWNvbmRzLCB0b2tlbikAAAAAAAAAC1BsYW5DcmVhdGVkAAAAAAEAAAAMcGxhbl9jcmVhdGVkAAAABQAAAAAAAAAIbWVyY2hhbnQAAAATAAAAAQAAAAAAAAAHcGxhbl9pZAAAAAAGAAAAAAAAAAAAAAAFcHJpY2UAAAAAAAALAAAAAAAAAAAAAAAOcGVyaW9kX3NlY29uZHMAAAAAAAYAAAAAAAAAAAAAAAV0b2tlbgAAAAAAABMAAAAAAAAAAg==",
        "AAAABQAAAOdFbWl0dGVkIHdoZW4gYSBtZXJjaGFudCBhY3RpdmF0ZXMgb3IgZGVhY3RpdmF0ZXMgYSBwbGFuIChkZWFjdGl2YXRpbmcKc3RvcHMgTkVXIHN1YnNjcmlwdGlvbnM7IGV4aXN0aW5nIHN1YnNjcmliZXJzIGFyZSB1bmFmZmVjdGVkIOKAlCB0aGF0J3MKc3Vic2NyaXB0aW9uLWVuZ2luZSdzIGNvbmNlcm4sIG5vdCB0aGlzIGNvbnRyYWN0J3MpLgpUb3BpY3M6IFsicGxhbl9hY3RpdmVfc2V0IiwgcGxhbl9pZF0AAAAAAAAAAA1QbGFuQWN0aXZlU2V0AAAAAAAAAQAAAA9wbGFuX2FjdGl2ZV9zZXQAAAAAAgAAAAAAAAAHcGxhbl9pZAAAAAAGAAAAAQAAAAAAAAAGYWN0aXZlAAAAAAABAAAAAAAAAAI=",
        "AAAABQAAAFRFbWl0dGVkIHdoZW4gYSBtZXJjaGFudCByZWdpc3RlcnMuClRvcGljczogWyJtZXJjaGFudF9yZWdpc3RlcmVkIiwgbWVyY2hhbnRfYWRkcmVzc10AAAAAAAAAEk1lcmNoYW50UmVnaXN0ZXJlZAAAAAAAAQAAABNtZXJjaGFudF9yZWdpc3RlcmVkAAAAAAIAAAAAAAAACG1lcmNoYW50AAAAEwAAAAEAAAAAAAAABG5hbWUAAAAQAAAAAAAAAAI=",
        "AAAAAAAAAAAAAAAIZ2V0X3BsYW4AAAABAAAAAAAAAAdwbGFuX2lkAAAAAAYAAAABAAAD6AAAB9AAAAAEUGxhbg==",
        "AAAAAAAAAAAAAAAKaW5pdGlhbGl6ZQAAAAAAAQAAAAAAAAAFYWRtaW4AAAAAAAATAAAAAQAAA+kAAAACAAAAAw==",
        "AAAAAAAAAG9DcmVhdGVzIGEgbmV3IGJpbGxpbmcgcGxhbi4gT25seSBhIHJlZ2lzdGVyZWQgbWVyY2hhbnQgY2FuIGNyZWF0ZQphIHBsYW4gZm9yIGl0c2VsZi4gUmV0dXJucyB0aGUgbmV3IHBsYW4ncyBpZC4AAAAAC2NyZWF0ZV9wbGFuAAAAAAQAAAAAAAAACG1lcmNoYW50AAAAEwAAAAAAAAAFcHJpY2UAAAAAAAALAAAAAAAAAA5wZXJpb2Rfc2Vjb25kcwAAAAAABgAAAAAAAAAFdG9rZW4AAAAAAAATAAAAAQAAA+kAAAAGAAAAAw==",
        "AAAAAAAAAAAAAAAMZ2V0X21lcmNoYW50AAAAAQAAAAAAAAAIbWVyY2hhbnQAAAATAAAAAQAAA+gAAAfQAAAACE1lcmNoYW50",
        "AAAAAAAAAMJUb3RhbCBudW1iZXIgb2YgcGxhbnMgZXZlciBjcmVhdGVkIChub3QganVzdCBhY3RpdmUgb25lcykuIFBsYW4KaWRzIGFyZSBhc3NpZ25lZCBzZXF1ZW50aWFsbHkgZnJvbSAwLCBzbyBhIGNhbGxlciB3aXRob3V0IGFuCmluZGV4ZXIgY2FuIGVudW1lcmF0ZSBldmVyeSBwbGFuIHZpYSBgZ2V0X3BsYW4oMC4uZ2V0X3BsYW5fY291bnQoKSlgLgAAAAAADmdldF9wbGFuX2NvdW50AAAAAAAAAAAAAQAAAAY=",
        "AAAAAAAAAKFBY3RpdmF0ZXMgb3IgZGVhY3RpdmF0ZXMgYSBwbGFuLiBPbmx5IHRoZSBwbGFuJ3Mgb3duIG1lcmNoYW50IGNhbgpkbyB0aGlzLiBEZWFjdGl2YXRpbmcgb25seSBibG9ja3MgTkVXIHN1YnNjcmlwdGlvbnMg4oCUIGl0IGRvZXMgbm90CnRvdWNoIGV4aXN0aW5nIHN1YnNjcmliZXJzLgAAAAAAAA9zZXRfcGxhbl9hY3RpdmUAAAAAAwAAAAAAAAAIbWVyY2hhbnQAAAATAAAAAAAAAAdwbGFuX2lkAAAAAAYAAAAAAAAABmFjdGl2ZQAAAAAAAQAAAAEAAAPpAAAAAgAAAAM=",
        "AAAAAAAAAHtBIG1lcmNoYW50IHJlZ2lzdGVycyBpdHNlbGYg4oCUIG11c3Qgc2lnbiB3aXRoIGl0cyBvd24ga2V5cGFpciwKcHJvdmluZyBpdCBjb250cm9scyB0aGUgcGF5b3V0IGFkZHJlc3MgcGxhbnMgd2lsbCBwYXkgaW50by4AAAAAEXJlZ2lzdGVyX21lcmNoYW50AAAAAAAAAgAAAAAAAAAIbWVyY2hhbnQAAAATAAAAAAAAAARuYW1lAAAAEAAAAAEAAAPpAAAAAgAAAAM=" ]),
      options
    )
  }
  public readonly fromJSON = {
    get_plan: this.txFromJSON<Option<Plan>>,
        initialize: this.txFromJSON<Result<void>>,
        create_plan: this.txFromJSON<Result<u64>>,
        get_merchant: this.txFromJSON<Option<Merchant>>,
        get_plan_count: this.txFromJSON<u64>,
        set_plan_active: this.txFromJSON<Result<void>>,
        register_merchant: this.txFromJSON<Result<void>>
  }
}