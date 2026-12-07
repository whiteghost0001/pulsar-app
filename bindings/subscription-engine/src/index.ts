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




export const Errors = {
  1: {message:"NotInitialized"},
  2: {message:"AlreadyInitialized"},
  3: {message:"PlanNotFound"},
  4: {message:"PlanInactive"},
  5: {message:"AlreadySubscribed"},
  6: {message:"NotSubscribed"},
  7: {message:"SubscriptionInactive"},
  /**
   * charge() was called before next_charge_at — the current period
   * hasn't elapsed yet. Prevents a misbehaving or overeager keeper
   * from billing a customer early.
   */
  8: {message:"NotYetDue"}
}




export interface Subscription {
  active: boolean;
  consecutive_failures: u32;
  next_charge_at: u64;
  plan_id: u64;
}



export interface Client {
  /**
   * Construct and simulate a cancel transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * The customer cancels their own subscription. A merchant cannot
   * force-cancel in v1 — only the dunning path or the customer
   * themselves can deactivate a subscription.
   */
  cancel: ({customer, plan_id}: {customer: string, plan_id: u64}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a charge transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Pulls one period's payment for an active, due subscription.
   * Callable by anyone — no customer signature required (see the
   * module doc comment for why that's sound). Returns `true` if the
   * charge succeeded, `false` if it failed but the subscription is
   * still active (not yet past the dunning threshold).
   */
  charge: ({customer, plan_id}: {customer: string, plan_id: u64}, options?: MethodOptions) => Promise<AssembledTransaction<Result<boolean>>>

  /**
   * Construct and simulate a is_active transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  is_active: ({customer, plan_id}: {customer: string, plan_id: u64}, options?: MethodOptions) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a subscribe transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Subscribes `customer` to `plan_id`. Bundles the one-time token
   * approval into this same call (under the customer's single
   * signature) rather than requiring a separate approve() transaction
   * first — `periods_to_preauthorize` sets how many billing cycles'
   * worth of allowance to grant up front (e.g. 12 for a year of
   * monthly billing), and `live_until_ledger` bounds how long that
   * allowance stays valid, matching SEP-41's own approve() parameter.
   */
  subscribe: ({customer, plan_id, periods_to_preauthorize, live_until_ledger}: {customer: string, plan_id: u64, periods_to_preauthorize: u32, live_until_ledger: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<u64>>>

  /**
   * Construct and simulate a initialize transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  initialize: ({admin, registry, max_consecutive_failures}: {admin: string, registry: string, max_consecutive_failures: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a get_subscription transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_subscription: ({customer, plan_id}: {customer: string, plan_id: u64}, options?: MethodOptions) => Promise<AssembledTransaction<Option<Subscription>>>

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
      new ContractSpec([ "AAAABAAAAAAAAAAAAAAABUVycm9yAAAAAAAACAAAAAAAAAAOTm90SW5pdGlhbGl6ZWQAAAAAAAEAAAAAAAAAEkFscmVhZHlJbml0aWFsaXplZAAAAAAAAgAAAAAAAAAMUGxhbk5vdEZvdW5kAAAAAwAAAAAAAAAMUGxhbkluYWN0aXZlAAAABAAAAAAAAAARQWxyZWFkeVN1YnNjcmliZWQAAAAAAAAFAAAAAAAAAA1Ob3RTdWJzY3JpYmVkAAAAAAAABgAAAAAAAAAUU3Vic2NyaXB0aW9uSW5hY3RpdmUAAAAHAAAAnmNoYXJnZSgpIHdhcyBjYWxsZWQgYmVmb3JlIG5leHRfY2hhcmdlX2F0IOKAlCB0aGUgY3VycmVudCBwZXJpb2QKaGFzbid0IGVsYXBzZWQgeWV0LiBQcmV2ZW50cyBhIG1pc2JlaGF2aW5nIG9yIG92ZXJlYWdlciBrZWVwZXIKZnJvbSBiaWxsaW5nIGEgY3VzdG9tZXIgZWFybHkuAAAAAAAJTm90WWV0RHVlAAAAAAAACA==",
        "AAAABQAAAG1FbWl0dGVkIG9uIGEgc3VjY2Vzc2Z1bCBjaGFyZ2UuClRvcGljczogWyJjaGFyZ2VkIiwgY3VzdG9tZXJfYWRkcmVzc10KRGF0YTogKHBsYW5faWQsIGFtb3VudCwgbmV4dF9jaGFyZ2VfYXQpAAAAAAAAAAAAAAdDaGFyZ2VkAAAAAAEAAAAHY2hhcmdlZAAAAAAEAAAAAAAAAAhjdXN0b21lcgAAABMAAAABAAAAAAAAAAdwbGFuX2lkAAAAAAYAAAAAAAAAAAAAAAZhbW91bnQAAAAAAAsAAAAAAAAAAAAAAA5uZXh0X2NoYXJnZV9hdAAAAAAABgAAAAAAAAAC",
        "AAAABQAAAHZFbWl0dGVkIHdoZW4gYSBjdXN0b21lciBzdWJzY3JpYmVzIHRvIGEgcGxhbi4KVG9waWNzOiBbInN1YnNjcmliZWQiLCBjdXN0b21lcl9hZGRyZXNzXQpEYXRhOiAocGxhbl9pZCwgbmV4dF9jaGFyZ2VfYXQpAAAAAAAAAAAAClN1YnNjcmliZWQAAAAAAAEAAAAKc3Vic2NyaWJlZAAAAAAAAwAAAAAAAAAIY3VzdG9tZXIAAAATAAAAAQAAAAAAAAAHcGxhbl9pZAAAAAAGAAAAAAAAAAAAAAAObmV4dF9jaGFyZ2VfYXQAAAAAAAYAAAAAAAAAAg==",
        "AAAAAQAAAAAAAAAAAAAADFN1YnNjcmlwdGlvbgAAAAQAAAAAAAAABmFjdGl2ZQAAAAAAAQAAAAAAAAAUY29uc2VjdXRpdmVfZmFpbHVyZXMAAAAEAAAAAAAAAA5uZXh0X2NoYXJnZV9hdAAAAAAABgAAAAAAAAAHcGxhbl9pZAAAAAAG",
        "AAAABQAAANpFbWl0dGVkIHdoZW4gYSBjaGFyZ2UgYXR0ZW1wdCBmYWlscyAoYnV0IHRoZSBzdWJzY3JpcHRpb24gc3Vydml2ZXMg4oCUCmNvbnNlY3V0aXZlX2ZhaWx1cmVzIGhhc24ndCBoaXQgdGhlIGNhbmNlbGxhdGlvbiB0aHJlc2hvbGQgeWV0KS4KVG9waWNzOiBbInBheW1lbnRfZmFpbGVkIiwgY3VzdG9tZXJfYWRkcmVzc10KRGF0YTogKHBsYW5faWQsIGNvbnNlY3V0aXZlX2ZhaWx1cmVzKQAAAAAAAAAAAA1QYXltZW50RmFpbGVkAAAAAAAAAQAAAA5wYXltZW50X2ZhaWxlZAAAAAAAAwAAAAAAAAAIY3VzdG9tZXIAAAATAAAAAQAAAAAAAAAHcGxhbl9pZAAAAAAGAAAAAAAAAAAAAAAUY29uc2VjdXRpdmVfZmFpbHVyZXMAAAAEAAAAAAAAAAI=",
        "AAAABQAAANRFbWl0dGVkIHdoZW4gYSBzdWJzY3JpcHRpb24gaXMgY2FuY2VsZWQg4oCUIGVpdGhlciBieSB0aGUgY3VzdG9tZXIKZGlyZWN0bHksIG9yIGF1dG9tYXRpY2FsbHkgYWZ0ZXIgdG9vIG1hbnkgY29uc2VjdXRpdmUgZmFpbGVkIGNoYXJnZXMuClRvcGljczogWyJzdWJzY3JpcHRpb25fY2FuY2VsZWQiLCBjdXN0b21lcl9hZGRyZXNzXQpEYXRhOiAocGxhbl9pZCwgcmVhc29uKQAAAAAAAAAUU3Vic2NyaXB0aW9uQ2FuY2VsZWQAAAABAAAAFXN1YnNjcmlwdGlvbl9jYW5jZWxlZAAAAAAAAAMAAAAAAAAACGN1c3RvbWVyAAAAEwAAAAEAAAAAAAAAB3BsYW5faWQAAAAABgAAAAAAAAAXImN1c3RvbWVyIiBvciAiZHVubmluZyIAAAAABnJlYXNvbgAAAAAAEQAAAAAAAAAC",
        "AAAAAAAAAKVUaGUgY3VzdG9tZXIgY2FuY2VscyB0aGVpciBvd24gc3Vic2NyaXB0aW9uLiBBIG1lcmNoYW50IGNhbm5vdApmb3JjZS1jYW5jZWwgaW4gdjEg4oCUIG9ubHkgdGhlIGR1bm5pbmcgcGF0aCBvciB0aGUgY3VzdG9tZXIKdGhlbXNlbHZlcyBjYW4gZGVhY3RpdmF0ZSBhIHN1YnNjcmlwdGlvbi4AAAAAAAAGY2FuY2VsAAAAAAACAAAAAAAAAAhjdXN0b21lcgAAABMAAAAAAAAAB3BsYW5faWQAAAAABgAAAAEAAAPpAAAAAgAAAAM=",
        "AAAAAAAAASxQdWxscyBvbmUgcGVyaW9kJ3MgcGF5bWVudCBmb3IgYW4gYWN0aXZlLCBkdWUgc3Vic2NyaXB0aW9uLgpDYWxsYWJsZSBieSBhbnlvbmUg4oCUIG5vIGN1c3RvbWVyIHNpZ25hdHVyZSByZXF1aXJlZCAoc2VlIHRoZQptb2R1bGUgZG9jIGNvbW1lbnQgZm9yIHdoeSB0aGF0J3Mgc291bmQpLiBSZXR1cm5zIGB0cnVlYCBpZiB0aGUKY2hhcmdlIHN1Y2NlZWRlZCwgYGZhbHNlYCBpZiBpdCBmYWlsZWQgYnV0IHRoZSBzdWJzY3JpcHRpb24gaXMKc3RpbGwgYWN0aXZlIChub3QgeWV0IHBhc3QgdGhlIGR1bm5pbmcgdGhyZXNob2xkKS4AAAAGY2hhcmdlAAAAAAACAAAAAAAAAAhjdXN0b21lcgAAABMAAAAAAAAAB3BsYW5faWQAAAAABgAAAAEAAAPpAAAAAQAAAAM=",
        "AAAAAAAAAAAAAAAJaXNfYWN0aXZlAAAAAAAAAgAAAAAAAAAIY3VzdG9tZXIAAAATAAAAAAAAAAdwbGFuX2lkAAAAAAYAAAABAAAAAQ==",
        "AAAAAAAAAblTdWJzY3JpYmVzIGBjdXN0b21lcmAgdG8gYHBsYW5faWRgLiBCdW5kbGVzIHRoZSBvbmUtdGltZSB0b2tlbgphcHByb3ZhbCBpbnRvIHRoaXMgc2FtZSBjYWxsICh1bmRlciB0aGUgY3VzdG9tZXIncyBzaW5nbGUKc2lnbmF0dXJlKSByYXRoZXIgdGhhbiByZXF1aXJpbmcgYSBzZXBhcmF0ZSBhcHByb3ZlKCkgdHJhbnNhY3Rpb24KZmlyc3Qg4oCUIGBwZXJpb2RzX3RvX3ByZWF1dGhvcml6ZWAgc2V0cyBob3cgbWFueSBiaWxsaW5nIGN5Y2xlcycKd29ydGggb2YgYWxsb3dhbmNlIHRvIGdyYW50IHVwIGZyb250IChlLmcuIDEyIGZvciBhIHllYXIgb2YKbW9udGhseSBiaWxsaW5nKSwgYW5kIGBsaXZlX3VudGlsX2xlZGdlcmAgYm91bmRzIGhvdyBsb25nIHRoYXQKYWxsb3dhbmNlIHN0YXlzIHZhbGlkLCBtYXRjaGluZyBTRVAtNDEncyBvd24gYXBwcm92ZSgpIHBhcmFtZXRlci4AAAAAAAAJc3Vic2NyaWJlAAAAAAAABAAAAAAAAAAIY3VzdG9tZXIAAAATAAAAAAAAAAdwbGFuX2lkAAAAAAYAAAAAAAAAF3BlcmlvZHNfdG9fcHJlYXV0aG9yaXplAAAAAAQAAAAAAAAAEWxpdmVfdW50aWxfbGVkZ2VyAAAAAAAABAAAAAEAAAPpAAAABgAAAAM=",
        "AAAAAAAAAAAAAAAKaW5pdGlhbGl6ZQAAAAAAAwAAAAAAAAAFYWRtaW4AAAAAAAATAAAAAAAAAAhyZWdpc3RyeQAAABMAAAAAAAAAGG1heF9jb25zZWN1dGl2ZV9mYWlsdXJlcwAAAAQAAAABAAAD6QAAAAIAAAAD",
        "AAAAAAAAAAAAAAAQZ2V0X3N1YnNjcmlwdGlvbgAAAAIAAAAAAAAACGN1c3RvbWVyAAAAEwAAAAAAAAAHcGxhbl9pZAAAAAAGAAAAAQAAA+gAAAfQAAAADFN1YnNjcmlwdGlvbg==" ]),
      options
    )
  }
  public readonly fromJSON = {
    cancel: this.txFromJSON<Result<void>>,
        charge: this.txFromJSON<Result<boolean>>,
        is_active: this.txFromJSON<boolean>,
        subscribe: this.txFromJSON<Result<u64>>,
        initialize: this.txFromJSON<Result<void>>,
        get_subscription: this.txFromJSON<Option<Subscription>>
  }
}