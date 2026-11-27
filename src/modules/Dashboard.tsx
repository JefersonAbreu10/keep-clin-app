"use client";

import { useState } from "react";
import styled from "styled-components";
import { FiCalendar, FiDollarSign, FiUserPlus, FiPhoneCall, FiCheckCircle, FiAlertCircle, FiArrowRight } from "react-icons/fi";
import { useStore, brl, initials } from "@/lib/store";
import { serviceMetrics, salesMetrics, funnel, iso, type Metric, type Light } from "@/data/mock";
import { Page, PageHead, Card, CardHead, Badge, Spark, Donut, Segmented, LightDot, lightInfo, Avatar, Muted, Button, Fill, Scroll } from "@/components/ui";

const short = "@media (min-width: 1080px) and (max-height: 840px)";

const Kpis = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  ${({ theme }) => theme.bp.md} { grid-template-columns: repeat(4, 1fr); }
  ${({ theme }) => theme.bp.lg} { flex-shrink: 0; gap: 14px; }
`;

const Kpi = styled.a`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: #fff;
  border: 1px solid ${({ theme }) => theme.colors.line};
  box-shadow: ${({ theme }) => theme.shadow.sm};
  transition: border-color .2s;
  @media (hover: hover) { &:hover { border-color: ${({ theme }) => theme.colors.orange}; } }
  .ic { width: 36px; height: 36px; border-radius: 12px; flex-shrink: 0; display: grid; place-items: center; background: ${({ theme }) => theme.gradientSoft}; color: ${({ theme }) => theme.colors.purple}; svg { width: 18px; height: 18px; } }
  b { font-size: 21px; color: ${({ theme }) => theme.colors.ink}; line-height: 1.15; }
  span { font-size: 13px; color: ${({ theme }) => theme.colors.muted}; }
  em { font-style: normal; font-size: 12.5px; font-weight: 600; color: ${({ theme }) => theme.colors.green}; }
  @media (max-width: 399px) { padding: 12px; b { font-size: 19px; } span { font-size: 12.5px; line-height: 1.3; } em { font-size: 12px; line-height: 1.3; } .ic { width: 32px; height: 32px; } }
  ${({ theme }) => theme.bp.lg} {
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: 12px;
    row-gap: 0;
    align-items: center;
    padding: 12px 14px;
    .ic { grid-row: span 3; width: 42px; height: 42px; }
  }
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  ${({ theme }) => theme.bp.md} { grid-template-columns: repeat(3, 1fr); gap: 10px; }
  ${({ theme }) => theme.bp.lg} { grid-template-columns: repeat(6, 1fr); }
`;

const MetricCard = styled.article`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 11px 12px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.bg};
  border: 1px solid ${({ theme }) => theme.colors.line};
  .top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
  .k { font-size: 12.5px; font-weight: 700; color: ${({ theme }) => theme.colors.purple}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ok { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
  .v { font-size: 20px; font-weight: 700; color: ${({ theme }) => theme.colors.ink}; line-height: 1.2; }
  .l { font-size: 12px; line-height: 1.3; color: ${({ theme }) => theme.colors.text}; min-height: 2.6em; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .g { font-size: 12px; color: ${({ theme }) => theme.colors.muted}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sp { margin: 2px 0; }
  ${short} { .sp { display: none; } .l { min-height: 0; -webkit-line-clamp: 1; } }
`;

const Bottom = styled(Fill)`
  ${({ theme }) => theme.bp.md} { grid-template-columns: 1fr 1fr; }
  ${({ theme }) => theme.bp.lg} { grid-template-columns: 1.25fr 0.9fr 1fr 1fr; }
`;

const List = styled.ul`
  li { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid ${({ theme }) => theme.colors.line}; min-width: 0; }
  li:last-child { border-bottom: 0; }
  .time { width: 42px; flex-shrink: 0; font-weight: 700; font-size: 13.5px; color: ${({ theme }) => theme.colors.ink}; }
  .who { flex: 1; min-width: 0; }
  .who b { display: block; font-size: 14px; color: ${({ theme }) => theme.colors.ink}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .who span { display: block; font-size: 12px; color: ${({ theme }) => theme.colors.muted}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
`;

const FunnelRow = styled.div`
  display: grid;
  grid-template-columns: 92px 1fr;
  align-items: center;
  gap: 8px;
  margin-top: 7px;
  span { font-size: 12.5px; color: ${({ theme }) => theme.colors.text}; }
  .bar { height: 24px; border-radius: 8px; background: ${({ theme }) => theme.colors.soft}; overflow: hidden; }
  .fill { height: 100%; border-radius: 8px; background: ${({ theme }) => theme.gradient}; display: flex; align-items: center; justify-content: flex-end; padding-right: 8px; color: #fff; font-size: 12px; font-weight: 700; }
`;

const statusTone = { confirmado: "green", aguardando: "yellow", cancelado: "gray", concluido: "purple", faltou: "red" } as const;
const statusLabel = { confirmado: "Confirmado", aguardando: "Aguardando", cancelado: "Cancelado", concluido: "Concluído", faltou: "Faltou" };

function Metrics({ list }: { list: Metric[] }) {
  return (
    <MetricsGrid>
      {list.map((m) => (
        <MetricCard key={m.key} title={`${m.label}: ${m.hint}`}>
          <div className="top">
            <span className="k">{m.key}</span>
            <i className="ok" style={{ background: m.ok ? "#2BC48A" : "#F5C04A" }} aria-label={m.ok ? "Na meta" : "Atenção"} role="img" />
          </div>
          <span className="v">{m.value}</span>
          <span className="l">{m.hint}</span>
          <div className="sp"><Spark data={m.trend} color={m.ok ? "#6F3E90" : "#B07A00"} height={24} /></div>
          <span className="g">Meta: {m.goal}</span>
        </MetricCard>
      ))}
    </MetricsGrid>
  );
}

export function Dashboard() {
  const { appointments, patients, chats } = useStore();
  const [tab, setTab] = useState<"atendimento" | "vendas">("atendimento");
  const today = iso(new Date());
  const todays = appointments.filter((a) => a.date === today).sort((a, b) => a.time.localeCompare(b.time));
  const pName = (id: string) => patients.find((p) => p.id === id)?.name ?? "Paciente";
  const lights = (["verde", "amarelo", "vermelho", "critico"] as Light[]).map((l) => ({ l, n: patients.filter((p) => p.light === l).length }));
  const priority = patients.filter((p) => p.light === "critico" || p.light === "vermelho");
  const leads = chats.filter((c) => c.kind === "vendas").length;
  const okCount = serviceMetrics.filter((m) => m.ok).length;

  return (
    <Page>
      <PageHead title="Bom dia, Dra. Renata 👋" sub="Gestão, indicadores e operação da clínica em tempo real." />

      <Kpis>
        <Kpi href="#agenda"><span className="ic"><FiCalendar /></span><b>{todays.length}</b><span>Consultas hoje</span><em>{todays.filter((a) => a.status === "confirmado" || a.status === "concluido").length} confirmadas</em></Kpi>
        <Kpi href="#financeiro"><span className="ic"><FiDollarSign /></span><b>{brl(44600)}</b><span>Faturamento no mês</span><em>▲ 8% vs. outubro</em></Kpi>
        <Kpi href="#vendas"><span className="ic"><FiUserPlus /></span><b>186</b><span>Leads no mês</span><em>{leads} conversas abertas</em></Kpi>
        <Kpi href="#relatorios"><span className="ic"><FiCheckCircle /></span><b>{okCount}/12</b><span>Metas do contrato</span><em>na meta este mês</em></Kpi>
      </Kpis>

      <Card $pad={14} style={{ flexShrink: 0 }}>
        <CardHead style={{ flexWrap: "wrap", marginBottom: 10 }}>
          <div>
            <h2>Indicadores</h2>
            <small>{tab === "atendimento" ? "As 12 métricas definidas em contrato" : "Métricas de vendas e conversão"}</small>
          </div>
          <Segmented label="Tipo de indicador" value={tab} onChange={setTab} options={[{ value: "atendimento", label: "Atendimento (12)" }, { value: "vendas", label: "Vendas" }]} />
        </CardHead>
        <Metrics list={tab === "atendimento" ? serviceMetrics : salesMetrics} />
      </Card>

      <Bottom>
        <Card $pad={14} $fill>
          <CardHead style={{ marginBottom: 4 }}><h2>Agenda de hoje</h2><a href="#agenda" style={{ fontSize: 13, fontWeight: 600, color: "#6F3E90", display: "inline-flex", gap: 4, alignItems: "center", minHeight: 36 }}>Ver tudo <FiArrowRight /></a></CardHead>
          <Scroll>
            <List>
              {todays.map((a) => (
                <li key={a.id}>
                  <span className="time">{a.time}</span>
                  <Avatar $size={32}>{initials(pName(a.patientId))}</Avatar>
                  <div className="who"><b>{pName(a.patientId)}</b><span>{a.type} · {a.professional}</span></div>
                  <Badge $t={statusTone[a.status]}>{statusLabel[a.status]}</Badge>
                </li>
              ))}
            </List>
          </Scroll>
        </Card>

        <Card $pad={14} $fill>
          <CardHead style={{ marginBottom: 8 }}><h2>Farol do paciente</h2></CardHead>
          <Scroll>
          <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <Donut size={104} data={lights.map(({ l, n }) => ({ label: lightInfo[l].label, value: n, color: lightInfo[l].color }))}
              center={<div><b style={{ fontSize: 20, color: "#24152F" }}>{Math.round((lights[0].n / patients.length) * 100)}%</b><Muted style={{ display: "block", fontSize: 11.5 }}>no verde</Muted></div>} />
            <ul style={{ flex: 1, minWidth: 120, display: "grid", gap: 6 }}>
              {lights.map(({ l, n }) => (
                <li key={l} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5 }}>
                  <LightDot $l={l} /> <span style={{ flex: 1 }}>{lightInfo[l].label}</span> <b style={{ color: "#24152F" }}>{n}</b>
                </li>
              ))}
            </ul>
          </div>
          <Muted style={{ display: "block", marginTop: 8 }}>Meta: todos no verde</Muted>
          </Scroll>
        </Card>

        <Card $pad={14} $fill>
          <CardHead style={{ marginBottom: 4 }}><h2>Ações prioritárias</h2><Badge $t="red"><FiAlertCircle /> {priority.length}</Badge></CardHead>
          <Scroll>
            <List>
              {priority.map((p) => (
                <li key={p.id}>
                  <LightDot $l={p.light} $size={11} />
                  <div className="who"><b>{p.name}</b><span>{lightInfo[p.light].action}</span></div>
                  <Button $v="soft" $sm as="a" href={`tel:${p.phone.replace(/\D/g, "")}`} aria-label={`Ligar para ${p.name}`} style={{ minHeight: 36, padding: "0 12px" }}><FiPhoneCall /></Button>
                </li>
              ))}
            </List>
          </Scroll>
        </Card>

        <Card $pad={14} $fill>
          <CardHead style={{ marginBottom: 2 }}><h2>Funil de vendas</h2><small>Mês</small></CardHead>
          <Scroll>
            {funnel.map((f) => (
              <FunnelRow key={f.label}>
                <span>{f.label}</span>
                <div className="bar"><div className="fill" style={{ width: `${Math.max(22, (f.value / funnel[0].value) * 100)}%` }}>{f.value}</div></div>
              </FunnelRow>
            ))}
            <Muted style={{ display: "block", marginTop: 10 }}>
              Lead → agendamento: <b style={{ color: "#24152F" }}>{Math.round((funnel[3].value / funnel[0].value) * 100)}%</b>
              {" · "}
              Lead → comparecimento: <b style={{ color: "#24152F" }}>{Math.round((funnel[4].value / funnel[0].value) * 100)}%</b>
            </Muted>
          </Scroll>
        </Card>
      </Bottom>
    </Page>
  );
}
