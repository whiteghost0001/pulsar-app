import { useState } from 'react';
import { WalletProvider } from './wallet/WalletContext';
import { WalletButton } from './components/WalletButton';
import { MerchantView } from './components/MerchantView';
import { CustomerView } from './components/CustomerView';
import './App.css';

type Tab = 'merchant' | 'customer';

function App() {
  const [tab, setTab] = useState<Tab>('customer');

  return (
    <WalletProvider>
      <div className="app-shell">
        <header className="glass topbar">
          <div className="brand">Pulsar</div>
          <div className="topbar-right">
            <nav className="tabs">
              <button
                className={tab === 'customer' ? 'tab tab-active' : 'tab'}
                onClick={() => setTab('customer')}
              >
                Customer
              </button>
              <button
                className={tab === 'merchant' ? 'tab tab-active' : 'tab'}
                onClick={() => setTab('merchant')}
              >
                Merchant
              </button>
            </nav>
            <WalletButton />
          </div>
        </header>

        <main className="app-main">
          <p className="tagline">
            Recurring stablecoin billing on Stellar — one signature subscribes a customer,
            then a keeper (or anyone) pulls each cycle's payment automatically. No session
            keys, no custodial processor.
          </p>
          {tab === 'customer' ? <CustomerView /> : <MerchantView />}
        </main>
      </div>
    </WalletProvider>
  );
}

export default App;
