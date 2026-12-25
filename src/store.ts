/* ============================================================
   store.ts — estado global de la app (user, config, pagos)
   Reactivo mediante useState + subscribe.
   ============================================================ */

import { useState, useEffect } from 'react';

export interface User {
  id: string;
  cuit: string;
  name: string;
  surname: string;
  dni: string;
  birth: string;
  sex: string;
  address: string;
  photoKey?: string;
  signKey?: string;
  photoUrl?: string;
  signUrl?: string;
  idarg?: string;
  dniIssueDate?: string;
  dniExpirationDate?: string;
  nroTramite?: string;
  banned?: boolean;
  seenGuide?: boolean;
  requiresPasswordUpdate?: boolean;
  passwordUpdateToken?: string | null;
  createdAt?: string;
  fromCity?: string;
  validThrough?: string;
  rejectedCompKey?: string;
  rejectedCompUrl?: string;
  oldDniBg?: boolean;
  dataPosition?: string;
}

export interface PricePlan {
  title: string;
  text: { text: string };
  amount: number;
  type: 'months' | 'days' | 'hours';
}

export interface ClientConfig {
  botNumber: string;
  prices: PricePlan[];
  free: boolean;
  opened: boolean;
}

export interface PaymentDetail {
  cvu: string;
  alias: string;
}

interface StoreState {
  user: User | null;
  clientConfig: ClientConfig | null;
  paymentDetails: PaymentDetail | null;
  loading: boolean;
}

import { clientConfigApi, paymentApi } from './api.js';

const listeners = new Set<() => void>();
let state: StoreState = {
  user: null,
  clientConfig: null,
  paymentDetails: null,
  loading: false,
};

function set(partial: Partial<StoreState>) {
  state = { ...state, ...partial };
  listeners.forEach((fn) => fn());
}

function getState(): StoreState {
  return state;
}

/* Hook reactivo: componentes se re-renderizan cuando cambia el estado */
export function useStore(): StoreState {
  const [, forceUpdate] = useState(0);
  useEffect(() => {
    const unsub = subscribe(() => forceUpdate((n) => n + 1));
    return () => { unsub(); };
  }, []);
  return getState();
}

export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export const actions = {
  setUser: (u: User | null) => set({ user: u }),
  setClientConfig: (c: ClientConfig) => set({ clientConfig: c }),
  setPaymentDetails: (p: PaymentDetail) => set({ paymentDetails: p }),
  setLoading: (l: boolean) => set({ loading: l }),

  async fetchConfig() {
    set({ loading: true });
    try {
      const c = await clientConfigApi();
      set({ clientConfig: c, loading: false });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  async fetchPaymentDetails() {
    if (getState().paymentDetails?.cvu && getState().paymentDetails?.alias) return;
    set({ loading: true });
    try {
      const p = await paymentApi.info();
      set({ paymentDetails: p, loading: false });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },
};
