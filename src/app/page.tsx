"use client";

import { useEffect, useState } from "react";
import { StoreProvider } from "@/lib/store";
import { Shell, routes, type RouteKey } from "@/components/Shell";
import { Dashboard } from "@/modules/Dashboard";
import { Patients } from "@/modules/Patients";
import { Schedule } from "@/modules/Schedule";
import { WhatsApp } from "@/modules/WhatsApp";
import { Finance } from "@/modules/Finance";
import { Records } from "@/modules/Records";
import { Reports } from "@/modules/Reports";
import { Team } from "@/modules/Team";
import { Automation } from "@/modules/Automation";
import { About } from "@/modules/About";
import { Luna } from "@/components/Luna";
import { Welcome } from "@/components/Welcome";

const valid = new Set(routes.map((r) => r.key));
const readHash = (): RouteKey => {
  const h = (typeof window !== "undefined" ? window.location.hash.slice(1) : "") as RouteKey;
  return valid.has(h) ? h : "painel";
};

export default function Home() {
  const [route, setRoute] = useState<RouteKey>("painel");

  useEffect(() => {
    const on = () => { setRoute(readHash()); window.scrollTo({ top: 0 }); };
    on();
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);

  useEffect(() => {
    const r = routes.find((x) => x.key === route);
    document.title = `${r?.short ?? "Painel"} · Keep Clin (demonstração)`;
  }, [route]);

  return (
    <StoreProvider>
      <Shell route={route}>
        {route === "painel" && <Dashboard />}
        {route === "pacientes" && <Patients />}
        {route === "agenda" && <Schedule />}
        {route === "atendimento" && <WhatsApp kind="atendimento" />}
        {route === "vendas" && <WhatsApp kind="vendas" />}
        {route === "financeiro" && <Finance />}
        {route === "prontuarios" && <Records />}
        {route === "relatorios" && <Reports />}
        {route === "equipe" && <Team />}
        {route === "automacao" && <Automation />}
        {route === "sobre" && <About />}
      </Shell>
      <Luna />
      <Welcome />
    </StoreProvider>
  );
}
