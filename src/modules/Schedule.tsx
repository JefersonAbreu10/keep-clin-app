"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";
import { FiPlus, FiCheck, FiX, FiUserX, FiClock, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { useStore, brl, initials, uid } from "@/lib/store";
import { iso, addDays, professionals, type Appointment } from "@/data/mock";
import { Page, PageHead, Card, CardHead, Button, IconBtn, Badge, Avatar, Modal, Field, Grid, Empty, Muted, Row, Segmented, Fill, Scroll } from "@/components/ui";

const Week = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  padding: 2px;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
  button {
    flex: 1 0 60px;
    min-height: 64px;
    scroll-snap-align: start;
    @media (max-width: 559px) { flex-basis: 50px; padding: 7px 4px; b { font-size: 18px; } }
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 8px 6px;
    border-radius: 14px;
    background: #fff;
    border: 1px solid ${({ theme }) => theme.colors.line};
    small { font-size: 12px; color: ${({ theme }) => theme.colors.muted}; text-transform: capitalize; }
    b { font-size: 20px; color: ${({ theme }) => theme.colors.ink}; }
    i { width: 6px; height: 6px; border-radius: 50%; background: ${({ theme }) => theme.colors.orange}; }
    i.none { background: transparent; }
    &[aria-pressed="true"] { background: ${({ theme }) => theme.gradient}; border-color: transparent; small, b { color: #fff; } i { background: #fff; } }
  }
`;

const WeekCard = styled(Row)`
  @media (max-width: 419px) { .wk { display: none; } }
`;

const Layout = styled(Fill)`
  ${({ theme }) => theme.bp.lg} { grid-template-columns: minmax(0, 1fr) 300px; }
`;

const Slot = styled.li<{ $st: Appointment["status"] }>`
  display: grid;
  grid-template-columns: 52px 1fr;
  gap: 12px;
  @media (max-width: 559px) { grid-template-columns: 1fr; gap: 6px; .time { display: flex; gap: 8px; align-items: baseline; } .time small { display: inline; } }
  padding: 12px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.line};
  &:last-child { border-bottom: 0; }
  .time { font-weight: 700; color: ${({ theme }) => theme.colors.ink}; font-size: 15px; }
  .time small { display: block; font-weight: 500; font-size: 12px; color: ${({ theme }) => theme.colors.muted}; }
  .box {
    min-width: 0;
    padding: 12px;
    border-radius: 14px;
    border-left: 4px solid ${({ $st }) => ({ confirmado: "#157A50", aguardando: "#C98A12", cancelado: "#B9ACB4", concluido: "#6F3E90", faltou: "#C9353A" })[$st]};
    background: ${({ theme }) => theme.colors.bg};
    opacity: ${({ $st }) => ($st === "cancelado" ? 0.6 : 1)};
  }
  .who { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .who b { display: block; font-size: 14.5px; color: ${({ theme }) => theme.colors.ink}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .who span { font-size: 12.5px; color: ${({ theme }) => theme.colors.muted}; }
  .acts { display: flex; gap: 6px; margin-top: 10px; flex-wrap: wrap; }
  @media (max-width: 559px) { .acts { display: grid; grid-template-columns: 1fr 1fr; } .acts > * { width: 100%; justify-content: center; min-height: 40px; padding-left: 8px; padding-right: 8px; } }
`;

const tone = { confirmado: "green", aguardando: "yellow", cancelado: "gray", concluido: "purple", faltou: "red" } as const;
const label = { confirmado: "Confirmado", aguardando: "Aguardando confirmação", cancelado: "Cancelado", concluido: "Concluído", faltou: "Faltou" };

export function Schedule() {
  const { appointments, patients, set, toast } = useStore();
  const [offset, setOffset] = useState(0);
  const [day, setDay] = useState(iso(new Date()));
  const [prof, setProf] = useState<string>("todos");
  const [form, setForm] = useState<Appointment | null>(null);

  const weekRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = weekRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (el && weekRef.current) weekRef.current.scrollTo({ left: el.offsetLeft - weekRef.current.offsetLeft - 8, behavior: "smooth" });
  }, [day, offset]);
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(new Date(), i - 3 + offset)), [offset]);
  const pName = (id: string) => patients.find((p) => p.id === id)?.name ?? "Paciente";

  const list = appointments
    .filter((a) => a.date === day && (prof === "todos" || a.professional === prof))
    .sort((a, b) => a.time.localeCompare(b.time));

  const setStatus = (id: string, status: Appointment["status"], msg: string) => {
    set("appointments", (as) => as.map((a) => (a.id === id ? { ...a, status } : a)));
    toast(msg);
  };

  const save = () => {
    if (!form) return;
    if (!form.patientId) { toast("Escolha o paciente"); return; }
    const clash = appointments.some((a) => a.id !== form.id && a.date === form.date && a.time === form.time && a.professional === form.professional && a.status !== "cancelado");
    if (clash) { toast("Esse horário já está ocupado para esse profissional"); return; }
    set("appointments", (as) => [...as.filter((a) => a.id !== form.id), form]);
    setDay(form.date);
    toast("Consulta agendada · confirmação enviada no WhatsApp");
    setForm(null);
  };

  const dayAll = appointments.filter((a) => a.date === day && a.status !== "cancelado");
  const occupancy = Math.min(100, Math.round((dayAll.reduce((s, a) => s + a.duration, 0) / (9 * 60 * professionals.length)) * 100 * 3));
  const selected = new Date(day + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <Page>
      <PageHead title="Agendamentos" sub="Agenda da clínica, confirmações e faltas.">
        <Button onClick={() => setForm({ id: uid(), patientId: "", date: day, time: "09:00", duration: 40, type: "Consulta", professional: professionals[0], status: "aguardando", value: 250 })}><FiPlus /> Agendar</Button>
      </PageHead>

      <Card $pad={8} style={{ flexShrink: 0 }}>
        <WeekCard $gap={4} style={{ flexWrap: "nowrap" }}>
          <IconBtn className="wk" onClick={() => setOffset((o) => o - 7)} aria-label="Semana anterior"><FiChevronLeft /></IconBtn>
          <Week role="group" aria-label="Escolher dia" ref={weekRef}>
            {days.map((d) => {
              const k = iso(d);
              const has = appointments.some((a) => a.date === k && a.status !== "cancelado");
              return (
                <button key={k} aria-pressed={day === k} onClick={() => setDay(k)} aria-label={d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}>
                  <small>{d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "")}</small>
                  <b>{d.getDate()}</b>
                  <i className={has ? "" : "none"} />
                </button>
              );
            })}
          </Week>
          <IconBtn className="wk" onClick={() => setOffset((o) => o + 7)} aria-label="Próxima semana"><FiChevronRight /></IconBtn>
        </WeekCard>
      </Card>

      <Layout>
        <Card $fill>
          <CardHead style={{ flexWrap: "wrap" }}>
            <h2 style={{ textTransform: "capitalize" }}>{selected}</h2>
            <Segmented label="Profissional" value={prof} onChange={setProf} options={[{ value: "todos", label: "Todos" }, ...professionals.map((p) => ({ value: p, label: p.split(" ").slice(0, 2).join(" ") }))]} />
          </CardHead>
          <Scroll>
          {list.length === 0 ? <Empty>Nenhuma consulta neste dia. <br /><Button $v="soft" $sm style={{ marginTop: 12 }} onClick={() => setForm({ id: uid(), patientId: "", date: day, time: "09:00", duration: 40, type: "Consulta", professional: professionals[0], status: "aguardando", value: 250 })}><FiPlus /> Agendar consulta</Button></Empty> : (
            <ul>
              {list.map((a) => (
                <Slot key={a.id} $st={a.status}>
                  <span className="time">{a.time}<small>{a.duration} min</small></span>
                  <div className="box">
                    <div className="who">
                      <Avatar $size={34}>{initials(pName(a.patientId))}</Avatar>
                      <div style={{ minWidth: 0, flex: 1 }}><b>{pName(a.patientId)}</b><span>{a.type} · {a.professional}</span></div>
                    </div>
                    <Row $wrap $gap={6} style={{ marginTop: 8 }}><Badge $t={tone[a.status]}>{label[a.status]}</Badge><Muted>{brl(a.value)}</Muted></Row>
                    {(a.status === "aguardando" || a.status === "confirmado") && (
                      <div className="acts">
                        {a.status === "aguardando" && <Button $sm $v="soft" onClick={() => setStatus(a.id, "confirmado", "Consulta confirmada")}><FiCheck /> Confirmar</Button>}
                        <Button $sm $v="ghost" onClick={() => setStatus(a.id, "concluido", "Atendimento concluído")}><FiClock /> Concluir</Button>
                        <Button $sm $v="ghost" onClick={() => setStatus(a.id, "faltou", "Falta registrada · reagendamento enviado")}><FiUserX /> Faltou</Button>
                        <Button $sm $v="danger" onClick={() => setStatus(a.id, "cancelado", "Consulta cancelada")}><FiX /> Cancelar</Button>
                      </div>
                    )}
                  </div>
                </Slot>
              ))}
            </ul>
          )}
          </Scroll>
        </Card>

        <div style={{ display: "grid", gap: 14, alignContent: "start", overflowY: "auto" }}>
          <Card>
            <CardHead><h2>Resumo do dia</h2></CardHead>
            <Grid $min={120} $gap={10}>
              {[
                ["Consultas", dayAll.length],
                ["Confirmadas", dayAll.filter((a) => a.status === "confirmado").length],
                ["Aguardando", dayAll.filter((a) => a.status === "aguardando").length],
                ["Faltas", dayAll.filter((a) => a.status === "faltou").length],
              ].map(([l, v]) => (
                <div key={l as string} style={{ padding: 12, borderRadius: 14, background: "#F8F3F0" }}>
                  <b style={{ fontSize: 22, color: "#24152F", display: "block" }}>{v}</b><Muted>{l}</Muted>
                </div>
              ))}
            </Grid>
            <div style={{ marginTop: 14 }}>
              <Row $between><Muted>Ocupação da agenda</Muted><b style={{ color: "#24152F" }}>{occupancy}%</b></Row>
              <div style={{ marginTop: 6, height: 10, borderRadius: 6, background: "#F1E8E4", overflow: "hidden" }}><div style={{ width: `${occupancy}%`, height: "100%", background: "linear-gradient(90deg,#EC9453,#6F3E90)" }} /></div>
            </div>
          </Card>
          <Card>
            <CardHead><h2>Confirmação automática</h2></CardHead>
            <p style={{ fontSize: 14 }}>Cada consulta recebe uma mensagem de confirmação no WhatsApp 24 h antes e um lembrete 2 h antes.</p>
            <Button $v="soft" $sm as="a" href="#automacao" style={{ marginTop: 12 }}>Ver automações</Button>
          </Card>
        </div>
      </Layout>

      {form && (
        <Modal title="Agendar consulta" onClose={() => setForm(null)}
          footer={<><Button $v="ghost" onClick={() => setForm(null)}>Cancelar</Button><Button onClick={save}>Agendar</Button></>}>
          <Field label="Paciente">
            <select value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>
              <option value="">Selecione…</option>
              {[...patients].sort((a, b) => a.name.localeCompare(b.name)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </Field>
          <Grid $min={150}>
            <Field label="Data"><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
            <Field label="Horário"><input type="time" value={form.time} step={600} onChange={(e) => setForm({ ...form, time: e.target.value })} /></Field>
            <Field label="Tipo">
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Appointment["type"] })}>{["Avaliação", "Consulta", "Retorno", "Procedimento"].map((t) => <option key={t}>{t}</option>)}</select>
            </Field>
            <Field label="Duração">
              <select value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}>{[20, 30, 40, 60, 90].map((d) => <option key={d} value={d}>{d} min</option>)}</select>
            </Field>
          </Grid>
          <Field label="Profissional">
            <select value={form.professional} onChange={(e) => setForm({ ...form, professional: e.target.value })}>{professionals.map((p) => <option key={p}>{p}</option>)}</select>
          </Field>
          <Field label="Valor (R$)"><input type="number" inputMode="decimal" min={0} value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} /></Field>
        </Modal>
      )}
    </Page>
  );
}
