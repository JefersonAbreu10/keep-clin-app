"use client";

import { useMemo, useState } from "react";
import styled from "styled-components";
import { FiPlus, FiArrowDownLeft, FiArrowUpRight, FiCheck } from "react-icons/fi";
import { useStore, brl, fmtDate, uid } from "@/lib/store";
import { monthly, type Txn } from "@/data/mock";
import { Page, PageHead, Card, CardHead, Button, Badge, Bars, Donut, Segmented, Modal, Field, Grid, Muted, Row, Empty, Fill, Scroll } from "@/components/ui";

const Kpis = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  ${({ theme }) => theme.bp.lg} { grid-template-columns: repeat(4, 1fr); gap: 14px; flex-shrink: 0; }
  b { display: block; font-size: 21px; color: ${({ theme }) => theme.colors.ink}; line-height: 1.2; ${({ theme }) => theme.bp.md} { font-size: 25px; } }
  span { font-size: 13px; color: ${({ theme }) => theme.colors.muted}; }
`;

const Two = styled(Fill)`
  ${({ theme }) => theme.bp.md} { grid-template-columns: 1fr 1fr; }
  ${({ theme }) => theme.bp.lg} { grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); }
  .left { display: grid; gap: 14px; min-height: 0; ${({ theme }) => theme.bp.lg} { grid-template-rows: 1fr 1fr; } }
`;

const TxList = styled.ul`
  li { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid ${({ theme }) => theme.colors.line}; }
  li:last-child { border: 0; }
  .ic { width: 38px; height: 38px; flex-shrink: 0; border-radius: 12px; display: grid; place-items: center; svg { width: 18px; height: 18px; } }
  .in { background: ${({ theme }) => theme.colors.greenSoft}; color: ${({ theme }) => theme.colors.green}; }
  .out { background: ${({ theme }) => theme.colors.redSoft}; color: ${({ theme }) => theme.colors.red}; }
  .d { flex: 1; min-width: 0; }
  .d b { display: block; font-size: 14.5px; color: ${({ theme }) => theme.colors.ink}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .d span { font-size: 12.5px; color: ${({ theme }) => theme.colors.muted}; }
  .v { text-align: right; flex-shrink: 0; }
  .v b { display: block; font-size: 14.5px; white-space: nowrap; }
  .v button { min-height: 40px; display: inline-flex; align-items: center; }
  @media (max-width: 559px) {
    li { display: grid; grid-template-columns: 38px minmax(0, 1fr); column-gap: 12px; row-gap: 6px; align-items: start; }
    .d b { white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
    .v { grid-column: 2; display: flex; align-items: center; justify-content: space-between; gap: 8px; text-align: left; }
  }
`;

const colors = ["#6F3E90", "#EC9453", "#BA726C", "#3B1F4F", "#D8B4A0", "#9C7BB5"];
const stTone = { pago: "green", pendente: "yellow", atrasado: "red" } as const;

export function Finance() {
  const { txns, set, toast } = useStore();
  const [f, setF] = useState<"todos" | "entrada" | "saida" | "aberto">("todos");
  const [form, setForm] = useState<Txn | null>(null);

  const totals = useMemo(() => {
    const inn = txns.filter((t) => t.kind === "entrada" && t.status === "pago").reduce((s, t) => s + t.value, 0);
    const out = txns.filter((t) => t.kind === "saida" && t.status === "pago").reduce((s, t) => s + t.value, 0);
    const rec = txns.filter((t) => t.kind === "entrada" && t.status !== "pago").reduce((s, t) => s + t.value, 0);
    const pay = txns.filter((t) => t.kind === "saida" && t.status !== "pago").reduce((s, t) => s + t.value, 0);
    return { inn, out, rec, pay };
  }, [txns]);

  const byCat = useMemo(() => {
    const m = new Map<string, number>();
    txns.filter((t) => t.kind === "saida").forEach((t) => m.set(t.category, (m.get(t.category) ?? 0) + t.value));
    return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([label, value], i) => ({ label, value, color: colors[i % colors.length] }));
  }, [txns]);

  const list = txns
    .filter((t) => (f === "todos" ? true : f === "aberto" ? t.status !== "pago" : t.kind === f))
    .sort((a, b) => b.date.localeCompare(a.date));

  const save = () => {
    if (!form || !form.desc.trim() || !form.value) { toast("Preencha descrição e valor"); return; }
    set("txns", (ts) => [form, ...ts]);
    toast("Lançamento registrado");
    setForm(null);
  };

  const k = (fmt: number) => brl(fmt);
  const lastMonth = monthly[monthly.length - 1];

  return (
    <Page>
      <PageHead title="Financeiro" sub="Entradas, saídas e resultado da clínica.">
        <Button onClick={() => setForm({ id: uid(), date: new Date().toISOString().slice(0, 10), desc: "", category: "Consultas", kind: "entrada", value: 0, status: "pago", method: "Pix" })}><FiPlus /> Lançamento</Button>
      </PageHead>

      <Kpis>
        <Card><b>{k(lastMonth.in)}</b><span>Faturamento do mês</span></Card>
        <Card><b>{k(lastMonth.out)}</b><span>Despesas do mês</span></Card>
        <Card><b style={{ color: "#157A50" }}>{k(lastMonth.in - lastMonth.out)}</b><span>Lucro do mês · {Math.round(((lastMonth.in - lastMonth.out) / lastMonth.in) * 100)}% de margem</span></Card>
        <Card><b>{k(totals.rec)}</b><span>A receber · {k(totals.pay)} a pagar</span></Card>
      </Kpis>

      <Two>
        <div className="left">
        <Card $fill>
          <CardHead style={{ flexWrap: "wrap", rowGap: 6 }}><h2>Entradas x saídas</h2><Row $gap={12} style={{ flexWrap: "nowrap" }}><Muted style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap" }}><i style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, background: "#B07090", marginRight: 6 }} />Entradas</Muted><Muted style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap" }}><i style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, background: "#E3D6DE", marginRight: 6 }} />Saídas</Muted></Row></CardHead>
          <div style={{ flex: 1, minHeight: 0, display: "flex" }}><div style={{ width: "100%", alignSelf: "stretch" }}><Bars data={monthly.map((m) => ({ label: m.m, a: m.in, b: m.out }))} fmt={(v) => brl(v)} height={160} /></div></div>
        </Card>
        <Card $fill>
          <CardHead><h2>Despesas por categoria</h2></CardHead>
          <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
            <Donut size={130} data={byCat} center={<b style={{ color: "#24152F", fontSize: 14 }}>{brl(byCat.reduce((s, c) => s + c.value, 0))}</b>} />
            <ul style={{ flex: 1, minWidth: 150, display: "grid", gap: 8 }}>
              {byCat.map((c) => (
                <li key={c.label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5 }}>
                  <i style={{ width: 10, height: 10, borderRadius: 3, background: c.color, flexShrink: 0 }} /><span style={{ flex: 1 }}>{c.label}</span><b style={{ color: "#24152F" }}>{brl(c.value)}</b>
                </li>
              ))}
            </ul>
          </div>
        </Card>
        </div>

      <Card $fill>
        <CardHead style={{ flexWrap: "wrap" }}>
          <h2>Lançamentos</h2>
          <Segmented label="Filtrar lançamentos" value={f} onChange={setF} options={[{ value: "todos", label: "Todos" }, { value: "entrada", label: "Entradas" }, { value: "saida", label: "Saídas" }, { value: "aberto", label: "Em aberto" }]} />
        </CardHead>
        <Scroll>
        {list.length === 0 ? <Empty>Nenhum lançamento.</Empty> : (
          <TxList>
            {list.map((t) => (
              <li key={t.id}>
                <span className={`ic ${t.kind === "entrada" ? "in" : "out"}`}>{t.kind === "entrada" ? <FiArrowDownLeft aria-label="Entrada" /> : <FiArrowUpRight aria-label="Saída" />}</span>
                <div className="d"><b>{t.desc}</b><span>{fmtDate(t.date)} · {t.category} · {t.method}</span></div>
                <div className="v">
                  <b style={{ color: t.kind === "entrada" ? "#157A50" : "#24152F" }}>{t.kind === "entrada" ? "+" : "−"} {brl(t.value)}</b>
                  {t.status === "pago" ? <Badge $t="green">Pago</Badge> : (
                    <button onClick={() => { set("txns", (ts) => ts.map((x) => (x.id === t.id ? { ...x, status: "pago" } : x))); toast("Marcado como pago"); }} aria-label={`Marcar ${t.desc} como pago`}>
                      <Badge $t={stTone[t.status]}>{t.status === "pendente" ? "Pendente" : "Atrasado"} · <FiCheck /> pagar</Badge>
                    </button>
                  )}
                </div>
              </li>
            ))}
          </TxList>
        )}
        </Scroll>
      </Card>
      </Two>

      {form && (
        <Modal title="Novo lançamento" onClose={() => setForm(null)} footer={<><Button $v="ghost" onClick={() => setForm(null)}>Cancelar</Button><Button onClick={save}>Salvar</Button></>}>
          <Segmented label="Tipo" value={form.kind} onChange={(v) => setForm({ ...form, kind: v, category: v === "entrada" ? "Consultas" : "Insumos" })} options={[{ value: "entrada", label: "Entrada" }, { value: "saida", label: "Saída" }]} />
          <Field label="Descrição"><input value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} placeholder={form.kind === "entrada" ? "Ex.: Consulta · Ana Paula" : "Ex.: Material descartável"} /></Field>
          <Grid $min={150}>
            <Field label="Valor (R$)"><input type="number" inputMode="decimal" min={0} value={form.value || ""} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} /></Field>
            <Field label="Data"><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
            <Field label="Categoria">
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {(form.kind === "entrada" ? ["Consultas", "Procedimentos", "Outros"] : ["Insumos", "Estrutura", "Marketing", "Tecnologia", "Pessoal", "Outros"]).map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Forma de pagamento">
              <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value as Txn["method"] })}>{["Pix", "Cartão", "Dinheiro", "Boleto", "Convênio"].map((m) => <option key={m}>{m}</option>)}</select>
            </Field>
            <Field label="Situação">
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Txn["status"] })}><option value="pago">Pago</option><option value="pendente">Pendente</option></select>
            </Field>
          </Grid>
        </Modal>
      )}
    </Page>
  );
}
