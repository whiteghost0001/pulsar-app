export const stellarConfig = {
  rpcUrl: import.meta.env.VITE_STELLAR_RPC_URL ?? 'https://soroban-testnet.stellar.org',
  networkPassphrase:
    import.meta.env.VITE_NETWORK_PASSPHRASE ?? 'Test SDF Network ; September 2015',
  merchantRegistryContractId: import.meta.env.VITE_MERCHANT_REGISTRY_CONTRACT_ID ?? '',
  subscriptionEngineContractId: import.meta.env.VITE_SUBSCRIPTION_ENGINE_CONTRACT_ID ?? '',
  pulsTokenContractId: import.meta.env.VITE_PULS_TOKEN_CONTRACT_ID ?? '',
};
