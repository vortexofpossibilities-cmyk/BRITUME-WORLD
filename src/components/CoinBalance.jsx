
import React, { useCallback, useEffect, useState } from 'react';
import { Coins, RefreshCw } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function CoinBalance() {
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBalance = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      if (!authData?.user) {
        setBalance(null);
        return;
      }

      const { data, error: balanceError } =
        await supabase.rpc('get_my_coin_balance');

      if (balanceError) throw balanceError;

      setBalance(Number(data));
    } catch (err) {
      setError(err.message || 'Could not load B Coins.');
      setBalance(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBalance();

    const handleCoinUpdate = () => loadBalance();

    window.addEventListener(
      'britume-coins-updated',
      handleCoinUpdate
    );

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(() => {
      loadBalance();
    });

    return () => {
      window.removeEventListener(
        'britume-coins-updated',
        handleCoinUpdate
      );
      subscription.unsubscribe();
    };
  }, [loadBalance]);

  if (balance === null && !loading && !error) {
    return null;
  }

  return (
    <div
      className="britume-coin-balance"
      title={error || 'Your BRITUME B Coin balance'}
      aria-live="polite"
    >
      <span className="britume-coin-icon">
        <Coins size={17} />
      </span>

      <strong>
        {loading ? '...' : error ? '—' : balance}
      </strong>

      <span>B Coins</span>

      <button
        type="button"
        onClick={loadBalance}
        disabled={loading}
        aria-label="Refresh B Coin balance"
        title="Refresh balance"
      >
        <RefreshCw size={13} />
      </button>
    </div>
  );
}
