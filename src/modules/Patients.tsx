"use client";

import { useMemo, useRef, useState } from "react";
import styled from "styled-components";
import {
  FiPlus, FiPhone, FiMail, FiMessageCircle, FiCalendar, FiEdit2, FiChevronRight, FiArrowLeft,
  FiFileText, FiImage, FiPaperclip, FiSend, FiTrash2, FiUpload, FiCheck, FiLock, FiUser,
} from "react-icons/fi";
import { useStore, brl, fmtDate, initials, uid } from "@/lib/store";
import { professionals, type Light, type Patient, type Attachment } from "@/data/mock";
import { Page, PageHead, Card, Button, IconBtn, Search, Segmented, Avatar, Badge, LightDot, lightInfo, Modal, Field, Grid, Empty, Muted, Row, Fill, Scroll } from "@/components/ui";

/* ---------- layout ---------- */

const HeadWrap = styled.div<{ $hide: boolean }>`
  ${({ $hide }) => $hide && "@media (max-width: 819px) { display: none; }"}
  ${({ theme }) => theme.bp.lg} { flex-shrink: 0; }
`;

const Split = styled(Fill)`
  ${({ theme }) => theme.bp.md} { grid-template-columns: minmax(280px, 340px) minmax(0, 1fr); align-items: start; }
  ${({ theme }) => theme.bp.lg} { align-items: stretch; grid-template-columns: minmax(300px, 360px) minmax(0, 1fr); }
`;

const ListPane = styled(Card)<{ $hideMobile: boolean }>`
  display: ${({ $hideMobile }) => ($hideMobile ? "none" : "flex")};
  flex-direction: column;
  gap: 10px;
  ${({ theme }) => theme.bp.md} { display: flex; }
`;

const DetailPane = styled(Card)<{ $hideMobile: boolean }>`
  display: ${({ $hideMobile }) => ($hideMobile ? "none" : "flex")};
  flex-direction: column;
  ${({ theme }) => theme.bp.md} { display: flex; }
`;

const Item = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  text-align: left;
  border-radius: 14px;
  border: 1px solid transparent;
  transition: background .15s, border-color .15s;
  @media (hover: hover) { &:hover { background: ${({ theme }) => theme.colors.bg}; } }
  &[aria-current="true"] { background: ${({ theme }) => theme.gradientSoft}; border-color: ${({ theme }) => theme.colors.line}; }
  .info { flex: 1; min-width: 0; }
  b { display: block; font-size: 14.5px; color: ${({ theme }) => theme.colors.ink}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .meta { display: flex; align-items: center; gap: 6px; font-size: 12.5px; color: ${({ theme }) => theme.colors.muted}; margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  > svg { color: ${({ theme }) => theme.colors.muted}; flex-shrink: 0; ${({ theme }) => theme.bp.md} { display: none; } }
`;

const Head = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding-bottom: 12px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.line};
  flex-shrink: 0;
  .who { flex: 1; min-width: 180px; }
  h2 { font-size: 19px; }
  .acts { display: flex; gap: 8px; flex-wrap: wrap; }
  @media (max-width: 559px) { .acts { width: 100%; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; } .acts > * { min-width: 0; justify-content: center; padding-left: 4px; padding-right: 4px; gap: 6px; } }
  @media (max-width: 399px) { .acts > * svg { display: none; } }
  .back { ${({ theme }) => theme.bp.md} { display: none; } }
`;

const Tabs = styled.div`
  display: flex;
  gap: 4px;
  margin: 12px 0;
  flex-shrink: 0;
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
  button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 40px;
    padding: 0 14px;
    border-radius: 999px;
    font-size: 14px;
    font-weight: 600;
    white-space: nowrap;
    color: ${({ theme }) => theme.colors.muted};
    svg { width: 16px; height: 16px; }
    .n { min-width: 20px; height: 20px; padding: 0 6px; border-radius: 10px; font-size: 11.5px; display: grid; place-items: center; background: ${({ theme }) => theme.colors.soft}; color: ${({ theme }) => theme.colors.text}; }
    &[aria-selected="true"] { color: #fff; background: ${({ theme }) => theme.colors.purple}; .n { background: rgba(255,255,255,.25); color: #fff; } }
  }
`;

const Info = styled.dl`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 16px;
  ${({ theme }) => theme.bp.lg} { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  dt { font-size: 12.5px; color: ${({ theme }) => theme.colors.muted}; }
  dd { font-size: 14.5px; font-weight: 600; color: ${({ theme }) => theme.colors.ink}; word-break: break-word; }
  a { display: inline-flex; gap: 6px; align-items: center; }
`;

const Box = styled.div`
  padding: 12px 14px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.bg};
  border: 1px solid ${({ theme }) => theme.colors.line};
`;

const Note = styled.li`
  padding: 12px 14px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.bg};
  border-left: 3px solid ${({ theme }) => theme.colors.orange};
  .top { display: flex; align-items: center; gap: 8px; justify-content: space-between; font-size: 12.5px; color: ${({ theme }) => theme.colors.muted}; }
  .top b { color: ${({ theme }) => theme.colors.purple}; font-size: 13px; }
  p { margin-top: 4px; font-size: 14.5px; color: ${({ theme }) => theme.colors.ink}; white-space: pre-wrap; }
`;

const Att = styled.li`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid ${({ theme }) => theme.colors.line};
  background: #fff;
  .ic { width: 40px; height: 40px; border-radius: 12px; flex-shrink: 0; display: grid; place-items: center; background: ${({ theme }) => theme.gradientSoft}; color: ${({ theme }) => theme.colors.purple}; svg { width: 18px; height: 18px; } }
  .t { flex: 1; min-width: 0; }
  .t b { display: block; font-size: 14px; color: ${({ theme }) => theme.colors.ink}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .t span { display: block; font-size: 12.5px; color: ${({ theme }) => theme.colors.muted}; }
  .a { display: flex; gap: 6px; align-items: center; flex-shrink: 0; }
  @media (max-width: 520px) { flex-wrap: wrap; .a { width: 100%; justify-content: flex-end; } }
`;

const HistList = styled.ul`
  li { display: flex; justify-content: space-between; gap: 8px; padding: 10px 0; border-bottom: 1px solid ${({ theme }) => theme.colors.line}; font-size: 14px; }
  li:last-child { border: 0; }
`;

/* ---------- dados ---------- */

const blank = (): Patient => ({
  id: uid(), name: "", phone: "", email: "", birth: "", cpf: "", origin: "WhatsApp", plan: "Particular",
  light: "amarelo", lastVisit: new Date().toISOString().slice(0, 10), visits: 0, spent: 0, notes: "", tags: ["Novo"], proNotes: [], files: [],
});

const age = (birth: string) => (birth ? Math.floor((Date.now() - new Date(birth).getTime()) / 3.156e10) : 0);
const todayIso = () => new Date().toISOString().slice(0, 10);
const kindOf = (f: File): Attachment["kind"] => (f.type.startsWith("image/") ? "Imagem" : /exame|laudo|hemo/i.test(f.name) ? "Exame" : "Documento");
const sizeOf = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1).replace(".", ",")} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

type Tab = "dados" | "notas" | "anexos" | "historico";

export function Patients() {
  const { patients, appointments, records, set, toast } = useStore();
  const [q, setQ] = useState("");
  const [f, setF] = useState<"todos" | Light>("todos");
  const [selId, setSelId] = useState<string | null>(null);
  const [mobileDetail, setMobileDetail] = useState(false);
  const [tab, setTab] = useState<Tab>("dados");
  const [edit, setEdit] = useState<Patient | null>(null);
  const [noteText, setNoteText] = useState("");
  const [noteBy, setNoteBy] = useState(professionals[0]);
  const fileRef = useRef<HTMLInputElement>(null);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const digits = t.replace(/\D/g, "");
    return patients
      .filter((p) => (f === "todos" ? true : p.light === f))
      .filter((p) => !t || p.name.toLowerCase().includes(t) || (digits.length > 2 && p.phone.replace(/\D/g, "").includes(digits)))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [patients, q, f]);

  const sel = patients.find((p) => p.id === selId) ?? list[0] ?? null;
  const upd = (fn: (p: Patient) => Patient) => sel && set("patients", (ps) => ps.map((p) => (p.id === sel.id ? fn(p) : p)));

  const open = (p: Patient) => { setSelId(p.id); setMobileDetail(true); setTab("dados"); window.scrollTo({ top: 0 }); };

  const save = () => {
    if (!edit) return;
    if (!edit.name.trim() || !edit.phone.trim()) { toast("Preencha nome e telefone"); return; }
    const isNew = !patients.some((p) => p.id === edit.id);
    set("patients", (ps) => (isNew ? [edit, ...ps] : ps.map((p) => (p.id === edit.id ? edit : p))));
    toast(isNew ? "Paciente cadastrado" : "Paciente atualizado");
    setSelId(edit.id);
    setEdit(null);
  };

  const addNote = () => {
    const t = noteText.trim();
    if (!t) { toast("Escreva a nota"); return; }
    upd((p) => ({ ...p, proNotes: [{ id: uid(), by: noteBy, at: todayIso(), text: t }, ...(p.proNotes ?? [])] }));
    setNoteText("");
    toast("Nota salva no prontuário do paciente");
  };

  const onFiles = (fl: FileList | null) => {
    if (!fl?.length) return;
    const items: Attachment[] = Array.from(fl).map((file) => ({ id: uid(), name: file.name, kind: kindOf(file), at: todayIso(), size: sizeOf(file.size) }));
    upd((p) => ({ ...p, files: [...items, ...(p.files ?? [])] }));
    toast(items.length > 1 ? `${items.length} arquivos anexados` : "Arquivo anexado");
    if (fileRef.current) fileRef.current.value = "";
  };

  const sendFile = (id: string) => { upd((p) => ({ ...p, files: (p.files ?? []).map((x) => (x.id === id ? { ...x, sentAt: todayIso() } : x)) })); toast("Enviado ao paciente pelo WhatsApp"); };
  const removeFile = (id: string) => { upd((p) => ({ ...p, files: (p.files ?? []).filter((x) => x.id !== id) })); toast("Anexo removido"); };
  const sendRecord = (id: string) => { set("records", (rs) => rs.map((r) => (r.id === id ? { ...r, sentAt: todayIso() } : r))); toast("Documento enviado ao paciente pelo WhatsApp"); };

  const up = (k: keyof Patient) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setEdit((p) => (p ? { ...p, [k]: e.target.value } : p));

  const hist = sel ? appointments.filter((a) => a.patientId === sel.id).sort((a, b) => b.date.localeCompare(a.date)) : [];
  const recs = sel ? records.filter((r) => r.patientId === sel.id).sort((a, b) => b.date.localeCompare(a.date)) : [];
  const notes = sel?.proNotes ?? [];
  const files = sel?.files ?? [];

  return (
    <Page>
      <HeadWrap $hide={mobileDetail}>
        <PageHead title="Pacientes" sub={`${patients.length} pacientes cadastrados`}>
          <Button onClick={() => setEdit(blank())}><FiPlus /> Novo paciente</Button>
        </PageHead>
      </HeadWrap>

      <Split>
        <ListPane $pad={12} $fill $hideMobile={mobileDetail}>
          <Search value={q} onChange={setQ} placeholder="Buscar por nome ou telefone" />
          <Segmented label="Filtrar pelo farol" value={f} onChange={setF} options={[
            { value: "todos", label: "Todos" }, { value: "verde", label: "Verde" }, { value: "amarelo", label: "Amarelo" },
            { value: "vermelho", label: "Vermelho" }, { value: "critico", label: "Crítico" },
          ]} />
          <Scroll>
            {list.length === 0 ? <Empty>Nenhum paciente encontrado.</Empty> : (
              <ul>
                {list.map((p) => (
                  <li key={p.id}>
                    <Item onClick={() => open(p)} aria-current={sel?.id === p.id ? "true" : undefined} aria-label={`Abrir ficha de ${p.name}`}>
                      <Avatar $size={40}>{initials(p.name)}</Avatar>
                      <div className="info">
                        <b>{p.name}</b>
                        <div className="meta"><LightDot $l={p.light} $size={8} /> {lightInfo[p.light].label} · {p.phone}</div>
                      </div>
                      <FiChevronRight aria-hidden />
                    </Item>
                  </li>
                ))}
              </ul>
            )}
          </Scroll>
        </ListPane>

        <DetailPane $pad={16} $fill $hideMobile={!mobileDetail}>
          {!sel ? <Empty>Selecione um paciente.</Empty> : (
            <>
              <Head>
                <IconBtn className="back" onClick={() => setMobileDetail(false)} aria-label="Voltar para a lista"><FiArrowLeft /></IconBtn>
                <Avatar $size={52}>{initials(sel.name)}</Avatar>
                <div className="who">
                  <h2>{sel.name}</h2>
                  <Row $wrap $gap={6} style={{ marginTop: 4 }}>
                    <Badge $t={lightInfo[sel.light].tone}><LightDot $l={sel.light} $size={8} /> {lightInfo[sel.light].label}</Badge>
                    {sel.tags.map((t) => <Badge key={t} $t="purple">{t}</Badge>)}
                  </Row>
                </div>
                <div className="acts">
                  <Button $v="ghost" $sm onClick={() => setEdit(sel)}><FiEdit2 /> Editar</Button>
                  <Button $v="whatsapp" $sm as="a" href="#atendimento"><FiMessageCircle /> WhatsApp</Button>
                  <Button $sm as="a" href="#agenda"><FiCalendar /> Agendar</Button>
                </div>
              </Head>

              <Tabs role="tablist" aria-label="Seções da ficha">
                {([
                  ["dados", "Dados", FiUser, 0],
                  ["notas", "Notas", FiEdit2, notes.length],
                  ["anexos", "Anexos", FiPaperclip, files.length + recs.length],
                  ["historico", "Histórico", FiCalendar, hist.length],
                ] as const).map(([k, label, Icon, n]) => (
                  <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
                    <Icon aria-hidden /> {label} {n > 0 && <span className="n">{n}</span>}
                  </button>
                ))}
              </Tabs>

              <Scroll role="tabpanel">
                {tab === "dados" && (
                  <div style={{ display: "grid", gap: 14 }}>
                    <Box>
                      <Muted>Próxima ação pelo farol</Muted>
                      <div style={{ fontWeight: 700, color: "#24152F" }}>{lightInfo[sel.light].action}</div>
                    </Box>
                    <Info>
                      <div><dt>Telefone</dt><dd><a href={`tel:${sel.phone.replace(/\D/g, "")}`}><FiPhone size={14} /> {sel.phone}</a></dd></div>
                      <div><dt>E-mail</dt><dd>{sel.email ? <a href={`mailto:${sel.email}`}><FiMail size={14} /> {sel.email}</a> : "—"}</dd></div>
                      <div><dt>Idade</dt><dd>{sel.birth ? `${age(sel.birth)} anos` : "—"}</dd></div>
                      <div><dt>CPF</dt><dd>{sel.cpf || "—"}</dd></div>
                      <div><dt>Origem</dt><dd>{sel.origin}</dd></div>
                      <div><dt>Plano</dt><dd>{sel.plan}</dd></div>
                      <div><dt>Visitas</dt><dd>{sel.visits}</dd></div>
                      <div><dt>Total investido</dt><dd>{brl(sel.spent)}</dd></div>
                      <div><dt>Última visita</dt><dd>{fmtDate(sel.lastVisit)}</dd></div>
                      <div><dt>Próxima consulta</dt><dd>{sel.nextVisit ? fmtDate(sel.nextVisit) : "—"}</dd></div>
                    </Info>
                    {sel.notes && <Box><Muted>Observações da recepção</Muted><p style={{ fontSize: 14.5, color: "#24152F" }}>{sel.notes}</p></Box>}
                  </div>
                )}

                {tab === "notas" && (
                  <div style={{ display: "grid", gap: 14 }}>
                    <Box style={{ display: "grid", gap: 10, background: "#fff" }}>
                      <Field label="Nova nota do profissional">
                        <textarea value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Ex.: Paciente relatou melhora. Manter conduta e reavaliar em 30 dias." />
                      </Field>
                      <Row $wrap $gap={10} $between>
                        <div style={{ flex: 1, minWidth: 200 }}>
                          <Field label="Profissional">
                            <select value={noteBy} onChange={(e) => setNoteBy(e.target.value)}>{professionals.map((p) => <option key={p}>{p}</option>)}</select>
                          </Field>
                        </div>
                        <Button onClick={addNote} style={{ alignSelf: "flex-end" }}><FiCheck /> Salvar nota</Button>
                      </Row>
                    </Box>
                    {notes.length === 0 ? <Empty>Nenhuma nota ainda.</Empty> : (
                      <ul style={{ display: "grid", gap: 10 }}>
                        {notes.map((n) => (
                          <Note key={n.id}>
                            <div className="top">
                              <span><b>{n.by}</b> · {fmtDate(n.at, { day: "2-digit", month: "short", year: "numeric" })}</span>
                              <IconBtn style={{ width: 36, height: 36 }} aria-label="Excluir nota" onClick={() => { upd((p) => ({ ...p, proNotes: (p.proNotes ?? []).filter((x) => x.id !== n.id) })); toast("Nota excluída"); }}><FiTrash2 /></IconBtn>
                            </div>
                            <p>{n.text}</p>
                          </Note>
                        ))}
                      </ul>
                    )}
                    <Muted><FiLock style={{ display: "inline", verticalAlign: -2 }} /> As notas ficam visíveis só para a equipe, não para o paciente.</Muted>
                  </div>
                )}

                {tab === "anexos" && (
                  <div style={{ display: "grid", gap: 16 }}>
                    <Row $wrap $gap={10} $between>
                      <Muted style={{ fontSize: 14 }}>Prontuários, receitas e arquivos do paciente.</Muted>
                      <input ref={fileRef} type="file" multiple hidden onChange={(e) => onFiles(e.target.files)} aria-label="Escolher arquivos" />
                      <Button $v="soft" $sm onClick={() => fileRef.current?.click()}><FiUpload /> Anexar arquivo</Button>
                    </Row>

                    <div>
                      <b style={{ fontSize: 14, color: "#24152F", display: "block", marginBottom: 8 }}>Prontuários e receitas</b>
                      {recs.length === 0 ? <Muted>Nenhum documento. <a href="#prontuarios" style={{ color: "#6F3E90", fontWeight: 600 }}>Criar em Prontuários</a></Muted> : (
                        <ul style={{ display: "grid", gap: 8 }}>
                          {recs.map((r) => (
                            <Att key={r.id}>
                              <span className="ic"><FiFileText /></span>
                              <div className="t">
                                <b>{r.title}</b>
                                <span>{r.kind} · {fmtDate(r.date)} · {r.signed ? "Assinado" : "Aguardando assinatura"}</span>
                              </div>
                              <div className="a">
                                {r.sentAt ? <Badge $t="green"><FiCheck /> Enviado {fmtDate(r.sentAt)}</Badge>
                                  : <Button $v="whatsapp" $sm onClick={() => sendRecord(r.id)} disabled={!r.signed} title={r.signed ? "" : "Assine antes de enviar"}><FiSend /> Enviar</Button>}
                                <Button $v="ghost" $sm as="a" href="#prontuarios">Ver</Button>
                              </div>
                            </Att>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div>
                      <b style={{ fontSize: 14, color: "#24152F", display: "block", marginBottom: 8 }}>Arquivos</b>
                      {files.length === 0 ? <Muted>Nenhum arquivo anexado.</Muted> : (
                        <ul style={{ display: "grid", gap: 8 }}>
                          {files.map((a) => (
                            <Att key={a.id}>
                              <span className="ic">{a.kind === "Imagem" ? <FiImage /> : <FiPaperclip />}</span>
                              <div className="t"><b>{a.name}</b><span>{a.kind} · {a.size} · {fmtDate(a.at)}</span></div>
                              <div className="a">
                                {a.sentAt ? <Badge $t="green"><FiCheck /> Enviado {fmtDate(a.sentAt)}</Badge>
                                  : <Button $v="whatsapp" $sm onClick={() => sendFile(a.id)}><FiSend /> Enviar</Button>}
                                <IconBtn aria-label={`Remover ${a.name}`} onClick={() => removeFile(a.id)}><FiTrash2 /></IconBtn>
                              </div>
                            </Att>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}

                {tab === "historico" && (
                  <HistList>
                    {hist.length ? hist.map((a) => (
                      <li key={a.id}><span><b style={{ color: "#24152F" }}>{fmtDate(a.date)}</b> · {a.type} · {a.professional}</span><Muted>{a.time}</Muted></li>
                    )) : <li><Muted>Sem consultas registradas</Muted></li>}
                  </HistList>
                )}
              </Scroll>
            </>
          )}
        </DetailPane>
      </Split>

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
          <Field label="Observações da recepção"><textarea value={edit.notes} onChange={up("notes")} /></Field>
        </Modal>
      )}
    </Page>
  );
}
