"use client";

import { useMemo, useState } from "react";
import styled from "styled-components";
import { FiPlus, FiPhone, FiMail, FiMessageCircle, FiCalendar, FiEdit2, FiChevronRight } from "react-icons/fi";
import { useStore, brl, fmtDate, initials, uid } from "@/lib/store";
import type { Light, Patient } from "@/data/mock";
import { Page, PageHead, Card, Button, Search, Segmented, Avatar, Badge, LightDot, lightInfo, Modal, Field, Grid, Empty, Muted, Row } from "@/components/ui";

const ListWrap = styled.ul`
  display: grid;
  gap: 10px;
  ${({ theme }) => theme.bp.md} { grid-template-columns: repeat(2, 1fr); }
  ${({ theme }) => theme.bp.xl} { grid-template-columns: repeat(3, 1fr); }
`;

const Item = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  text-align: left;
  border-radius: 18px;
  background: #fff;
  border: 1px solid ${({ theme }) => theme.colors.line};
  box-shadow: ${({ theme }) => theme.shadow.sm};
  transition: border-color .2s, transform .15s;
  @media (hover: hover) { &:hover { border-color: ${({ theme }) => theme.colors.orange}; } }
  &:active { transform: scale(.99); }
  .info { flex: 1; min-width: 0; }
  b { display: block; font-size: 15px; color: ${({ theme }) => theme.colors.ink}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .meta { display: flex; align-items: center; gap: 6px; font-size: 13px; color: ${({ theme }) => theme.colors.muted}; margin-top: 2px; flex-wrap: wrap; }
  > svg { color: ${({ theme }) => theme.colors.muted}; flex-shrink: 0; }
`;

const Info = styled.dl`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 16px;
  dt { font-size: 12.5px; color: ${({ theme }) => theme.colors.muted}; }
  dd { font-size: 14.5px; font-weight: 600; color: ${({ theme }) => theme.colors.ink}; word-break: break-word; }
`;

const Section = styled.div`
  h3 { font-size: 15px; margin-bottom: 8px; }
  li { display: flex; justify-content: space-between; gap: 8px; padding: 9px 0; border-bottom: 1px solid ${({ theme }) => theme.colors.line}; font-size: 14px; }
  li:last-child { border: 0; }
`;

const blank = (): Patient => ({
  id: uid(), name: "", phone: "", email: "", birth: "", cpf: "", origin: "WhatsApp", plan: "Particular",
  light: "amarelo", lastVisit: new Date().toISOString().slice(0, 10), visits: 0, spent: 0, notes: "", tags: ["Novo"],
});

const age = (birth: string) => (birth ? Math.floor((Date.now() - new Date(birth).getTime()) / 3.156e10) : 0);

export function Patients() {
  const { patients, appointments, records, set, toast } = useStore();
  const [q, setQ] = useState("");
  const [f, setF] = useState<"todos" | Light>("todos");
  const [open, setOpen] = useState<Patient | null>(null);
  const [edit, setEdit] = useState<Patient | null>(null);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return patients
      .filter((p) => (f === "todos" ? true : p.light === f))
      .filter((p) => !t || p.name.toLowerCase().includes(t) || p.phone.replace(/\D/g, "").includes(t.replace(/\D/g, "") || "§"))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [patients, q, f]);

  const save = () => {
    if (!edit) return;
    if (!edit.name.trim() || !edit.phone.trim()) { toast("Preencha nome e telefone"); return; }
    set("patients", (ps) => (ps.some((p) => p.id === edit.id) ? ps.map((p) => (p.id === edit.id ? edit : p)) : [edit, ...ps]));
    toast(patients.some((p) => p.id === edit.id) ? "Paciente atualizado" : "Paciente cadastrado");
    if (open?.id === edit.id) setOpen(edit);
    setEdit(null);
  };

  const up = (k: keyof Patient) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setEdit((p) => (p ? { ...p, [k]: e.target.value } : p));

  const hist = open ? appointments.filter((a) => a.patientId === open.id).sort((a, b) => b.date.localeCompare(a.date)) : [];
  const recs = open ? records.filter((r) => r.patientId === open.id) : [];

  return (
    <Page>
      <PageHead title="Pacientes" sub={`${patients.length} pacientes cadastrados`}>
        <Button onClick={() => setEdit(blank())}><FiPlus /> Novo paciente</Button>
      </PageHead>

      <Card $pad={12}>
        <Row $wrap $gap={10}>
          <Search value={q} onChange={setQ} placeholder="Buscar por nome ou telefone" />
          <Segmented label="Filtrar pelo farol" value={f} onChange={setF} options={[
            { value: "todos", label: "Todos" }, { value: "verde", label: "Verde" }, { value: "amarelo", label: "Amarelo" },
            { value: "vermelho", label: "Vermelho" }, { value: "critico", label: "Crítico" },
          ]} />
        </Row>
      </Card>

      {list.length === 0 ? <Empty>Nenhum paciente encontrado.</Empty> : (
        <ListWrap>
          {list.map((p) => (
            <li key={p.id}>
              <Item onClick={() => setOpen(p)} aria-label={`Abrir ficha de ${p.name}`}>
                <Avatar $size={44}>{initials(p.name)}</Avatar>
                <div className="info">
                  <b>{p.name}</b>
                  <div className="meta"><LightDot $l={p.light} /> {lightInfo[p.light].label} · {p.phone}</div>
                  <div className="meta">{p.nextVisit ? <>Próxima: {fmtDate(p.nextVisit)}</> : <>Última visita: {fmtDate(p.lastVisit)}</>} · {p.origin}</div>
                </div>
                <FiChevronRight aria-hidden />
              </Item>
            </li>
          ))}
        </ListWrap>
      )}

      {open && (
        <Modal title="Ficha do paciente" onClose={() => setOpen(null)} wide
          footer={<>
            <Button $v="ghost" onClick={() => setEdit(open)}><FiEdit2 /> Editar</Button>
            <Button $v="whatsapp" as="a" href="#atendimento"><FiMessageCircle /> WhatsApp</Button>
            <Button as="a" href="#agenda"><FiCalendar /> Agendar</Button>
          </>}>
          <Row $gap={14}>
            <Avatar $size={56}>{initials(open.name)}</Avatar>
            <div style={{ minWidth: 0 }}>
              <h3 style={{ fontSize: 19 }}>{open.name}</h3>
              <Row $wrap $gap={6} style={{ marginTop: 4 }}>
                <Badge $t={lightInfo[open.light].tone}><LightDot $l={open.light} $size={8} /> {lightInfo[open.light].label}</Badge>
                {open.tags.map((t) => <Badge key={t} $t="purple">{t}</Badge>)}
              </Row>
            </div>
          </Row>
          <Card $pad={14} style={{ background: "#F8F3F0", boxShadow: "none" }}>
            <Muted>Próxima ação pelo farol</Muted>
            <div style={{ fontWeight: 700, color: "#24152F" }}>{lightInfo[open.light].action}</div>
          </Card>
          <Info>
            <div><dt>Telefone</dt><dd><a href={`tel:${open.phone.replace(/\D/g, "")}`} style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><FiPhone size={14} /> {open.phone}</a></dd></div>
            <div><dt>E-mail</dt><dd><a href={`mailto:${open.email}`} style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><FiMail size={14} /> {open.email || "—"}</a></dd></div>
            <div><dt>Idade</dt><dd>{open.birth ? `${age(open.birth)} anos` : "—"}</dd></div>
            <div><dt>CPF</dt><dd>{open.cpf || "—"}</dd></div>
            <div><dt>Origem</dt><dd>{open.origin}</dd></div>
            <div><dt>Plano</dt><dd>{open.plan}</dd></div>
            <div><dt>Visitas</dt><dd>{open.visits}</dd></div>
            <div><dt>Total investido</dt><dd>{brl(open.spent)}</dd></div>
          </Info>
          {open.notes && <Section><h3>Observações</h3><p style={{ fontSize: 14.5 }}>{open.notes}</p></Section>}
          <Grid $min={240} $gap={16}>
            <Section>
              <h3>Histórico de consultas</h3>
              <ul>{hist.length ? hist.map((a) => <li key={a.id}><span>{fmtDate(a.date)} · {a.type}</span><Muted>{a.time}</Muted></li>) : <li><Muted>Sem consultas registradas</Muted></li>}</ul>
            </Section>
            <Section>
              <h3>Prontuários</h3>
              <ul>{recs.length ? recs.map((r) => <li key={r.id}><a href="#prontuarios">{r.title}</a><Muted>{fmtDate(r.date)}</Muted></li>) : <li><Muted>Nenhum documento</Muted></li>}</ul>
            </Section>
          </Grid>
        </Modal>
      )}

      {edit && (
        <Modal title={patients.some((p) => p.id === edit.id) ? "Editar paciente" : "Novo paciente"} onClose={() => setEdit(null)}
          footer={<><Button $v="ghost" onClick={() => setEdit(null)}>Cancelar</Button><Button onClick={save}>Salvar</Button></>}>
          <Field label="Nome completo"><input value={edit.name} onChange={up("name")} autoComplete="off" /></Field>
          <Grid $min={180}>
            <Field label="Telefone"><input value={edit.phone} onChange={up("phone")} inputMode="tel" placeholder="(85) 90000-0000" /></Field>
            <Field label="E-mail"><input value={edit.email} onChange={up("email")} type="email" inputMode="email" /></Field>
            <Field label="Data de nascimento"><input value={edit.birth} onChange={up("birth")} type="date" /></Field>
            <Field label="CPF"><input value={edit.cpf} onChange={up("cpf")} inputMode="numeric" /></Field>
            <Field label="Origem">
              <select value={edit.origin} onChange={up("origin")}>{["Instagram", "Google", "Indicação", "Site", "WhatsApp"].map((o) => <option key={o}>{o}</option>)}</select>
            </Field>
            <Field label="Plano">
              <select value={edit.plan} onChange={up("plan")}><option>Particular</option><option>Convênio</option></select>
            </Field>
            <Field label="Farol">
              <select value={edit.light} onChange={up("light")}>{(["verde", "amarelo", "vermelho", "critico"] as Light[]).map((l) => <option key={l} value={l}>{lightInfo[l].label}</option>)}</select>
            </Field>
          </Grid>
          <Field label="Observações"><textarea value={edit.notes} onChange={up("notes")} /></Field>
        </Modal>
      )}
    </Page>
  );
}
