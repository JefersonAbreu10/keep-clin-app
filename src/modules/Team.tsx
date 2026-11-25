"use client";

import { useState } from "react";
import styled from "styled-components";
import { FiUserPlus, FiMail, FiEdit2 } from "react-icons/fi";
import { useStore, initials, uid } from "@/lib/store";
import type { Member } from "@/data/mock";
import { Page, PageHead, Card, Button, Badge, Avatar, Toggle, Modal, Field, Muted, Row, Grid, Fill, Scroll } from "@/components/ui";

const modules = ["Painel", "Pacientes", "Agenda", "Atendimento", "Vendas", "Financeiro", "Prontuários", "Relatórios", "Equipe", "Automação"];
const roleTone = { Administrador: "purple", Profissional: "orange", Secretária: "green", Financeiro: "yellow" } as const;
const presets: Record<Member["role"], string[]> = {
  Administrador: modules,
  Profissional: ["Pacientes", "Agenda", "Prontuários"],
  Secretária: ["Painel", "Pacientes", "Agenda", "Atendimento", "Vendas", "Relatórios", "Automação"],
  Financeiro: ["Financeiro", "Relatórios"],
};

const MemberCard = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: 12px;
  .top { display: flex; align-items: center; gap: 12px; }
  .n { flex: 1; min-width: 0; }
  .n b { display: block; font-size: 15px; color: ${({ theme }) => theme.colors.ink}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .n span { font-size: 13px; color: ${({ theme }) => theme.colors.muted}; display: flex; gap: 4px; align-items: center; word-break: break-all; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .chips span { font-size: 12.5px; padding: 3px 9px; border-radius: 999px; background: ${({ theme }) => theme.colors.bg}; border: 1px solid ${({ theme }) => theme.colors.line}; }
`;

const Checks = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  label { display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 12px; border-radius: 12px; border: 1px solid ${({ theme }) => theme.colors.line}; font-size: 14px; cursor: pointer; }
  input { width: 18px; height: 18px; accent-color: ${({ theme }) => theme.colors.purple}; }
`;

export function Team() {
  const { team, set, toast } = useStore();
  const [form, setForm] = useState<Member | null>(null);

  const save = () => {
    if (!form || !form.name.trim() || !form.email.trim()) { toast("Preencha nome e e-mail"); return; }
    const isNew = !team.some((m) => m.id === form.id);
    set("team", (ts) => (isNew ? [...ts, form] : ts.map((m) => (m.id === form.id ? form : m))));
    toast(isNew ? `Convite enviado para ${form.email}` : "Acessos atualizados");
    setForm(null);
  };

  return (
    <Page>
      <PageHead title="Equipe e acessos" sub="Quem usa o aplicativo e o que cada pessoa pode ver.">
        <Button onClick={() => setForm({ id: uid(), name: "", role: "Secretária", email: "", active: true, access: presets["Secretária"] })}><FiUserPlus /> Convidar</Button>
      </PageHead>

      <Fill><Scroll>
      <Grid $min={280} $gap={12}>
        {team.map((m) => (
          <MemberCard key={m.id} style={m.active ? undefined : { background: "#F8F3F0", borderStyle: "dashed" }}>
            <div className="top">
              <Avatar $size={46} $dark={!m.active}>{initials(m.name)}</Avatar>
              <div className="n"><b>{m.name}</b><span><FiMail size={13} /> {m.email}</span></div>
              <Toggle on={m.active} label={`Acesso de ${m.name}`} onChange={(v) => { set("team", (ts) => ts.map((x) => (x.id === m.id ? { ...x, active: v } : x))); toast(v ? "Acesso ativado" : "Acesso bloqueado"); }} />
            </div>
            <Row $between><Badge $t={roleTone[m.role]}>{m.role}</Badge><Muted>{m.active ? "Ativo" : "Bloqueado"}</Muted></Row>
            <div className="chips">{m.access.map((a) => <span key={a}>{a}</span>)}</div>
            <Button $v="ghost" $sm onClick={() => setForm(m)}><FiEdit2 /> Editar acessos</Button>
          </MemberCard>
        ))}
      </Grid>
      </Scroll></Fill>

      <Card $pad={14} style={{ flexShrink: 0 }}>
        <h2 style={{ fontSize: 16 }}>Segurança</h2>
        <Muted style={{ display: "block", marginTop: 6, fontSize: 14 }}>Cada pessoa entra com o próprio login, vê só os módulos liberados e todas as ações ficam registradas. Os dados dos pacientes seguem a LGPD.</Muted>
      </Card>

      {form && (
        <Modal title={team.some((m) => m.id === form.id) ? "Editar acessos" : "Convidar pessoa"} onClose={() => setForm(null)}
          footer={<><Button $v="ghost" onClick={() => setForm(null)}>Cancelar</Button><Button onClick={save}>{team.some((m) => m.id === form.id) ? "Salvar" : "Enviar convite"}</Button></>}>
          <Field label="Nome"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="E-mail"><input type="email" inputMode="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label="Função">
            <select value={form.role} onChange={(e) => { const role = e.target.value as Member["role"]; setForm({ ...form, role, access: presets[role] }); }}>
              {Object.keys(presets).map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
          <div>
            <b style={{ fontSize: 13, color: "#24152F", display: "block", marginBottom: 8 }}>Módulos liberados</b>
            <Checks>
              {modules.map((mod) => (
                <label key={mod}>
                  <input type="checkbox" checked={form.access.includes(mod)} onChange={(e) => setForm({ ...form, access: e.target.checked ? [...form.access, mod] : form.access.filter((a) => a !== mod) })} />
                  {mod}
                </label>
              ))}
            </Checks>
          </div>
        </Modal>
      )}
    </Page>
  );
}
