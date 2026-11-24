"use client";

import { useState } from "react";
import styled from "styled-components";
import { FiCalendar, FiDollarSign, FiUserPlus, FiPhoneCall, FiCheckCircle, FiAlertCircle, FiArrowRight } from "react-icons/fi";
import { useStore, brl, initials } from "@/lib/store";
import { serviceMetrics, salesMetrics, funnel, iso, type Metric, type Light } from "@/data/mock";
import { Page, PageHead, Card, CardHead, Grid, Badge, Spark, Donut, Segmented, LightDot, lightInfo, Avatar, Muted, Button } from "@/components/ui";

const Kpis = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  ${({ theme }) => theme.bp.lg} { grid-template-columns: repeat(4, 1fr); gap: 14px; }
`;

const Kpi = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: 6px;
  .ic { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; background: ${({ theme }) => theme.gradientSoft}; color: ${({ theme }) => theme.colors.purple}; svg { width: 19px; height: 19px; } }
  b { font-size: 22px; color: ${({ theme }) => theme.colors.ink}; line-height: 1.1; ${({ theme }) => theme.bp.md} { font-size: 26px; } }
  span { font-size: 13px; color: ${({ theme }) => theme.colors.muted}; }
  em { font-style: normal; font-size: 12.5px; font-weight: 600; color: ${({ theme }) => theme.colors.green}; }
`;

const MetricCard = styled.article<{ $ok: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px;
  border-radius: 16px;
  background: #fff;
  border: 1px solid ${({ theme }) => theme.colors.line};
  box-shadow: ${({ theme }) => theme.shadow.sm};
  .top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .k { font-size: 13px; font-weight: 700; color: ${({ theme }) => theme.colors.purple}; letter-spacing: .02em; }
  .v { font-size: 24px; font-weight: 700; color: ${({ theme }) => theme.colors.ink}; line-height: 1.15; }
  .l { font-size: 13px; color: ${({ theme }) => theme.colors.text}; font-weight: 500; }
  .g { font-size: 12.5px; color: ${({ theme }) => theme.colors.muted}; }
`;

const TwoCol = styled.div`
  display: grid;
  gap: 14px;
  ${({ theme }) => theme.bp.lg} { grid-template-columns: 1.3fr 1fr; gap: 20px; }
`;

const List = styled.ul`
  display: flex;
  flex-direction: column;
  li { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid ${({ theme }) => theme.colors.line}; min-width: 0; }
  li:last-child { border-bottom: 0; }
  .time { width: 48px; flex-shrink: 0; font-weight: 700; font-size: 14px; color: ${({ theme }) => theme.colors.ink}; }
  .who { flex: 1; min-width: 0; }
  .who b { display: block; font-size: 14.5px; color: ${({ theme }) => theme.colors.ink}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .who span { font-size: 12.5px; color: ${({ theme }) => theme.colors.muted}; }
`;

const FunnelRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
  span { width: 104px; flex-shrink: 0; font-size: 13px; color: ${({ theme }) => theme.colors.text}; }
  .bar { flex: 1; height: 26px; border-radius: 8px; background: ${({ theme }) => theme.colors.soft}; overflow: hidden; }
  .fill { height: 100%; border-radius: 8px; background: ${({ theme }) => theme.gradient}; display: flex; align-items: center; justify-content: flex-end; padding-right: 8px; color: #fff; font-size: 12.5px; font-weight: 700; }
`;

const statusTone = { confirmado: "green", aguardando: "yellow", cancelado: "gray", concluido: "purple", faltou: "red" } as const;
const statusLabel = { confirmado: "Confirmado", aguardando: "Aguardando", cancelado: "Cancelado", concluido: "Concluído", faltou: "Faltou" };

function Metrics({ list }: { list: Metric[] }) {
  return (
    <Grid $min={210} $gap={10}>
      {list.map((m) => (
        <MetricCard key={m.key} $ok={m.ok} title={m.hint}>
          <div className="top">
            <span className="k">{m.key}</span>
            <Badge $t={m.ok ? "green" : "yellow"}>{m.ok ? "Na meta" : "Atenção"}</Badge>
          </div>
          <span className="v">{m.value}</span>
          <span className="l">{m.hint}</span>
          <Spark data={m.trend} color={m.ok ? "#6F3E90" : "#C98A12"} />
          <span className="g">Meta em contrato: {m.goal}</span>
        </MetricCard>
      ))}
    </Grid>
  );
}

export function Dashboard() {
  const { appointments, patients, txns, chats } = useStore();
  const [tab, setTab] = useState<"atendimento" | "vendas">("atendimento");
  const today = iso(new Date());
  const todays = appointments.filter((a) => a.date === today).sort((a, b) => a.time.localeCompare(b.time));
  const pName = (id: string) => patients.find((p) => p.id === id)?.name ?? "Paciente";
  const monthIn = txns.filter((t) => t.kind === "entrada" && t.status === "pago").reduce((s, t) => s + t.value, 0);
  const lights = (["verde", "amarelo", "vermelho", "critico"] as Light[]).map((l) => ({ l, n: patients.filter((p) => p.light === l).length }));
  const priority = patients.filter((p) => p.light === "critico" || p.light === "vermelho");
  const leads = chats.filter((c) => c.kind === "vendas").length;
  const okCount = serviceMetrics.filter((m) => m.ok).length;

  return (
    <Page>
      <PageHead title="Bom dia, Dra. Renata 👋" sub="Gestão, indicadores e operação da clínica em tempo real." />

      <Kpis>
        <Kpi as="a" href="#agenda"><span className="ic"><FiCalendar /></span><b>{todays.length}</b><span>Consultas hoje</span><em>{todays.filter((a) => a.status === "confirmado" || a.status === "concluido").length} confirmadas</em></Kpi>
        <Kpi as="a" href="#financeiro"><span className="ic"><FiDollarSign /></span><b>{brl(44600)}</b><span>Faturamento no mês</span><em>▲ 8% vs. outubro</em></Kpi>
        <Kpi as="a" href="#vendas"><span className="ic"><FiUserPlus /></span><b>186</b><span>Leads no mês</span><em>{leads} conversas abertas</em></Kpi>
        <Kpi><span className="ic"><FiCheckCircle /></span><b>{okCount}/12</b><span>Metas do contrato</span><em>na meta este mês</em></Kpi>
      </Kpis>

      <Card>
        <CardHead style={{ flexWrap: "wrap" }}>
          <div>
            <h2>Indicadores</h2>
            <small>{tab === "atendimento" ? "As 12 métricas definidas em contrato" : "Métricas de vendas e conversão"}</small>
          </div>
          <Segmented label="Tipo de indicador" value={tab} onChange={setTab} options={[{ value: "atendimento", label: "Atendimento (12)" }, { value: "vendas", label: "Vendas" }]} />
        </CardHead>
        <Metrics list={tab === "atendimento" ? serviceMetrics : salesMetrics} />
      </Card>

      <TwoCol>
        <Card>
          <CardHead><h2>Agenda de hoje</h2><a href="#agenda" style={{ fontSize: 13.5, fontWeight: 600, color: "#6F3E90", display: "inline-flex", gap: 4, alignItems: "center", minHeight: 40 }}>Ver agenda <FiArrowRight /></a></CardHead>
          <List>
            {todays.map((a) => (
              <li key={a.id}>
                <span className="time">{a.time}</span>
                <Avatar $size={36}>{initials(pName(a.patientId))}</Avatar>
                <div className="who"><b>{pName(a.patientId)}</b><span>{a.type} · {a.professional}</span></div>
                <Badge $t={statusTone[a.status]}>{statusLabel[a.status]}</Badge>
              </li>
            ))}
          </List>
        </Card>

        <div style={{ display: "grid", gap: 14 }}>
          <Card>
            <CardHead><h2>Farol do paciente</h2><small>Meta: todos no verde</small></CardHead>
            <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
              <Donut size={130} data={lights.map(({ l, n }) => ({ label: lightInfo[l].label, value: n, color: lightInfo[l].color }))}
                center={<div><b style={{ fontSize: 24, color: "#24152F" }}>{Math.round((lights[0].n / patients.length) * 100)}%</b><Muted style={{ display: "block", fontSize: 12 }}>no verde</Muted></div>} />
              <ul style={{ flex: 1, minWidth: 150, display: "grid", gap: 8 }}>
                {lights.map(({ l, n }) => (
                  <li key={l} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}>
                    <LightDot $l={l} /> <span style={{ flex: 1 }}>{lightInfo[l].label}</span> <b style={{ color: "#24152F" }}>{n}</b>
                  </li>
                ))}
              </ul>
            </div>
          </Card>

          <Card>
            <CardHead><h2>Ações prioritárias</h2><Badge $t="red"><FiAlertCircle /> {priority.length}</Badge></CardHead>
            <List>
              {priority.slice(0, 4).map((p) => (
                <li key={p.id}>
                  <LightDot $l={p.light} $size={12} />
                  <div className="who"><b>{p.name}</b><span>{lightInfo[p.light].action}</span></div>
                  <Button $v="soft" $sm as="a" href={`tel:${p.phone.replace(/\D/g, "")}`} aria-label={`Ligar para ${p.name}`}><FiPhoneCall /> Ligar</Button>
                </li>
              ))}
            </List>
          </Card>
        </div>
      </TwoCol>

      <Card>
        <CardHead><h2>Funil de vendas do mês</h2><small>Do lead ao comparecimento</small></CardHead>
        {funnel.map((f) => (
          <FunnelRow key={f.label}>
            <span>{f.label}</span>
            <div className="bar"><div className="fill" style={{ width: `${Math.max(18, (f.value / funnel[0].value) * 100)}%` }}>{f.value}</div></div>
          </FunnelRow>
        ))}
        <Muted style={{ display: "block", marginTop: 12 }}>Conversão de lead em consulta: <b style={{ color: "#24152F" }}>{Math.round((funnel[3].value / funnel[0].value) * 100)}%</b></Muted>
      </Card>
    </Page>
  );
}
