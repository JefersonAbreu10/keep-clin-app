"use client";

import { useState } from "react";
import styled from "styled-components";
import { FiDownload, FiUsers, FiTrendingUp, FiDollarSign, FiCalendar, FiActivity, FiStar } from "react-icons/fi";
import { useStore, brl } from "@/lib/store";
import { monthly, origins, serviceMetrics, salesMetrics, funnel } from "@/data/mock";
import { Page, PageHead, Card, CardHead, Button, Bars, Segmented, Grid, Muted, Spark, Badge, Fill, Scroll } from "@/components/ui";

const Rep = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: 8px;
  .sp { @media (min-width: 1080px) and (max-height: 900px) { display: none; } }
  .ic { width: 42px; height: 42px; border-radius: 14px; display: grid; place-items: center; background: ${({ theme }) => theme.gradientSoft}; color: ${({ theme }) => theme.colors.purple}; svg { width: 20px; height: 20px; } }
  h3 { font-size: 16px; }
  p { font-size: 13.5px; color: ${({ theme }) => theme.colors.muted}; }
  .big { font-size: 22px; font-weight: 700; color: ${({ theme }) => theme.colors.ink}; }
`;

const OriginRow = styled.div`
  display: grid;
  grid-template-columns: 90px 1fr 40px;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
  font-size: 13.5px;
  .bar { height: 12px; border-radius: 6px; background: ${({ theme }) => theme.colors.soft}; overflow: hidden; }
  .fill { height: 100%; border-radius: 6px; background: ${({ theme }) => theme.gradient}; }
  b { text-align: right; color: ${({ theme }) => theme.colors.ink}; }
`;

const csv = (rows: (string | number)[][]) => "﻿" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");

export function Reports() {
  const { patients, appointments, txns, toast } = useStore();
  const [period, setPeriod] = useState<"mes" | "tri" | "sem">("mes");

  const download = (name: string, rows: (string | number)[][]) => {
    const blob = new Blob([csv(rows)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `keepclin-${name}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast("Relatório baixado (planilha CSV)");
  };

  const shown = period === "mes" ? monthly.slice(-1) : period === "tri" ? monthly.slice(-3) : monthly;
  const revenue = shown.reduce((s, m) => s + m.in, 0);
  const profit = shown.reduce((s, m) => s + m.in - m.out, 0);
  const faltas = appointments.filter((a) => a.status === "faltou").length;

  const reports = [
    { Icon: FiActivity, title: "Atendimento (12 métricas)", desc: "Indicadores do contrato com meta e resultado.", big: `${serviceMetrics.filter((m) => m.ok).length}/12 na meta`, trend: [8, 9, 9, 10, 10, 11, 11],
      rows: () => [["Indicador", "Descrição", "Resultado", "Meta", "Situação"], ...serviceMetrics.map((m) => [m.key, m.hint, m.value, m.goal, m.ok ? "Na meta" : "Atenção"])] },
    { Icon: FiTrendingUp, title: "Vendas e conversão", desc: "Leads, ligações, agendamentos e ticket médio.", big: `${Math.round((funnel[3].value / funnel[0].value) * 100)}% agendam · ${Math.round((funnel[4].value / funnel[0].value) * 100)}% comparecem`, trend: [24, 27, 29, 31, 34, 36, 38],
      rows: () => [["Indicador", "Resultado", "Meta"], ...salesMetrics.map((m) => [m.label, m.value, m.goal])] },
    { Icon: FiDollarSign, title: "Financeiro", desc: "Entradas, saídas e lucro por mês.", big: brl(revenue), trend: shown.map((m) => m.in),
      rows: () => [["Data", "Descrição", "Categoria", "Tipo", "Valor", "Situação"], ...txns.map((t) => [t.date, t.desc, t.category, t.kind, t.value, t.status])] },
    { Icon: FiUsers, title: "Pacientes e farol", desc: "Satisfação, origem e histórico de cada paciente.", big: `${patients.filter((p) => p.light === "verde").length} no verde`, trend: [4, 5, 5, 6, 6, 7, 7],
      rows: () => [["Nome", "Telefone", "Origem", "Farol", "Visitas", "Total"], ...patients.map((p) => [p.name, p.phone, p.origin, p.light, p.visits, p.spent])] },
    { Icon: FiCalendar, title: "Agenda e faltas", desc: "Ocupação, comparecimento e faltas.", big: `${faltas} falta${faltas === 1 ? "" : "s"} no período`, trend: [20, 17, 15, 13, 11, 9, 8],
      rows: () => [["Data", "Hora", "Tipo", "Profissional", "Situação", "Valor"], ...appointments.map((a) => [a.date, a.time, a.type, a.professional, a.status, a.value])] },
    { Icon: FiStar, title: "Satisfação (NPS e CSAT)", desc: "O que os pacientes dizem da clínica.", big: "NPS 78 · CSAT 4,8", trend: [52, 58, 62, 66, 70, 74, 78],
      rows: () => [["Indicador", "Resultado"], ["NPS", 78], ["CSAT", 4.8], ["Reclamações no mês", 2]] },
  ];

  return (
    <Page>
      <PageHead title="Relatórios" sub="Resultados da clínica, prontos para baixar.">
        <Segmented label="Período" value={period} onChange={setPeriod} options={[{ value: "mes", label: "Mês" }, { value: "tri", label: "Trimestre" }, { value: "sem", label: "Semestre" }]} />
      </PageHead>

      <Grid $min={200} $gap={10} style={{ flexShrink: 0 }}>
        <Card $pad={12}><Muted>Faturamento</Muted><div style={{ fontSize: 22, fontWeight: 700, color: "#24152F" }}>{brl(revenue)}</div></Card>
        <Card $pad={12}><Muted>Lucro</Muted><div style={{ fontSize: 22, fontWeight: 700, color: "#157A50" }}>{brl(profit)}</div></Card>
        <Card $pad={12}><Muted>Novos pacientes</Muted><div style={{ fontSize: 22, fontWeight: 700, color: "#24152F" }}>{period === "mes" ? 41 : period === "tri" ? 118 : 224}</div></Card>
        <Card $pad={12}><Muted>Metas do contrato</Muted><div style={{ fontSize: 22, fontWeight: 700, color: "#24152F" }}>{serviceMetrics.filter((m) => m.ok).length}/12 <Badge $t="green">na meta</Badge></div></Card>
      </Grid>

      <Fill $cols="minmax(0, 1fr) minmax(0, 1.5fr)">
      <div style={{ display: "grid", gap: 14, gridTemplateRows: "auto auto", alignContent: "start" }}>
        <Card $pad={14}>
          <CardHead><h2>Faturamento por mês</h2></CardHead>
          <Bars data={monthly.map((m) => ({ label: m.m, a: m.in }))} fmt={(v) => brl(v)} height={150} />
        </Card>
        <Card $pad={14}>
          <CardHead><h2>De onde vêm os pacientes</h2><small>% dos novos</small></CardHead>
          {origins.map((o) => (
            <OriginRow key={o.label}><span>{o.label}</span><div className="bar"><div className="fill" style={{ width: `${o.value * 2}%` }} /></div><b>{o.value}%</b></OriginRow>
          ))}
        </Card>
      </div>

      <Scroll>
      <Grid $min={250} $gap={12}>
        {reports.map((r) => (
          <Rep key={r.title}>
            <span className="ic"><r.Icon /></span>
            <div><h3>{r.title}</h3><p>{r.desc}</p></div>
            <span className="big">{r.big}</span>
            <div className="sp"><Spark data={r.trend} /></div>
            <Button $v="ghost" $sm onClick={() => download(r.title.toLowerCase().replace(/[^a-z]+/g, "-"), r.rows())}><FiDownload /> Baixar planilha</Button>
          </Rep>
        ))}
      </Grid>
      </Scroll>
      </Fill>
    </Page>
  );
}
