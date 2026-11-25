"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as M from "@/data/mock";

type State = {
  patients: M.Patient[];
  appointments: M.Appointment[];
  chats: M.Chat[];
  txns: M.Txn[];
  records: M.MedicalRecord[];
  team: M.Member[];
  automations: M.Automation[];
  waConnected: { atendimento: boolean; vendas: boolean };
};

const initial = (): State => ({
  patients: M.patients,
  appointments: M.appointments,
  chats: M.chats,
  txns: M.txns,
  records: M.records,
  team: M.team,
  automations: M.automations,
  waConnected: { atendimento: false, vendas: false },
});

const KEY = "keepclin-demo-v2";

type Ctx = State & {
  set: <K extends keyof State>(key: K, value: State[K] | ((prev: State[K]) => State[K])) => void;
  reset: () => void;
  toast: (msg: string) => void;
  toastMsg: string | null;
};

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [toastMsg, setToast] = useState<string | null>(null);
  const loaded = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Carrega o que a pessoa alterou na demonstração (fica só neste navegador).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...initial(), ...JSON.parse(raw) });
    } catch {}
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  }, [state]);

  const set = useCallback<Ctx["set"]>((key, value) => {
    setState((s) => ({ ...s, [key]: typeof value === "function" ? (value as (p: unknown) => unknown)(s[key]) : value }));
  }, []);

  const toast = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const reset = useCallback(() => {
    try { localStorage.removeItem(KEY); } catch {}
    setState(initial());
  }, []);

  const value = useMemo(() => ({ ...state, set, reset, toast, toastMsg }), [state, set, reset, toast, toastMsg]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export const useStore = () => {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore fora do StoreProvider");
  return c;
};

export const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: n % 1 ? 2 : 0 });
export const fmtDate = (d: string, opts: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short" }) =>
  new Date(d + "T12:00:00").toLocaleDateString("pt-BR", opts).replace(".", "");
export const uid = () => Math.random().toString(36).slice(2, 9);
export const initials = (name: string) => name.replace(/^(Dra?\.)\s/, "").split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
