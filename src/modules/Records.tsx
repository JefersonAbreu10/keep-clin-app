"use client";

import { useEffect, useRef, useState } from "react";
import styled, { createGlobalStyle } from "styled-components";
import { FiPlus, FiEdit2, FiPenTool, FiPrinter, FiTrash2, FiLock, FiFileText, FiChevronRight } from "react-icons/fi";
import { useStore, fmtDate, uid, initials } from "@/lib/store";
import { professionals, type MedicalRecord } from "@/data/mock";
import { Page, PageHead, Card, Button, IconBtn, Badge, Modal, Field, Grid, Muted, Row, Search, Segmented, Empty, Avatar, LogoMark, Fill, Scroll } from "@/components/ui";

const PrintStyle = createGlobalStyle`
  @media print {
    body * { visibility: hidden !important; }
    .print-doc, .print-doc * { visibility: visible !important; }
    .print-doc { position: fixed; inset: 0; padding: 32px; box-shadow: none !important; border: 0 !important; }
  }
`;

const List = styled.ul`
  display: grid;
  gap: 10px;
  ${({ theme }) => theme.bp.md} { grid-template-columns: repeat(2, 1fr); }
  ${({ theme }) => theme.bp.xl} { grid-template-columns: repeat(3, 1fr); }
`;

const Item = styled.button`
  width: 100%;
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 14px;
  text-align: left;
  border-radius: 18px;
  background: #fff;
  border: 1px solid ${({ theme }) => theme.colors.line};
  box-shadow: ${({ theme }) => theme.shadow.sm};
  @media (hover: hover) { &:hover { border-color: ${({ theme }) => theme.colors.orange}; } }
  .ic { width: 44px; height: 44px; border-radius: 14px; flex-shrink: 0; display: grid; place-items: center; background: ${({ theme }) => theme.gradientSoft}; color: ${({ theme }) => theme.colors.purple}; svg { width: 20px; height: 20px; } }
  .t { flex: 1; min-width: 0; }
  b { display: block; font-size: 15px; color: ${({ theme }) => theme.colors.ink}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  span { font-size: 13px; color: ${({ theme }) => theme.colors.muted}; }
  > svg { color: ${({ theme }) => theme.colors.muted}; flex-shrink: 0; }
`;

const Doc = styled.article`
  padding: 22px;
  border-radius: 16px;
  border: 1px solid ${({ theme }) => theme.colors.line};
  background: #fff;
  color: ${({ theme }) => theme.colors.ink};
  font-size: 14.5px;
  header { display: flex; align-items: center; gap: 12px; padding-bottom: 14px; border-bottom: 2px solid transparent; border-image: ${({ theme }) => theme.gradient} 1; }
  header b { display: block; font-size: 17px; }
  header small { font-size: 12.5px; color: ${({ theme }) => theme.colors.muted}; }
  h3 { margin: 18px 0 4px; font-size: 18px; text-align: center; letter-spacing: .04em; text-transform: uppercase; }
  .pt { text-align: center; font-size: 14px; color: ${({ theme }) => theme.colors.muted}; }
  ol { margin: 18px 0 0; padding-left: 0; counter-reset: i; display: grid; gap: 12px; }
  ol li { counter-increment: i; display: grid; grid-template-columns: 26px 1fr; gap: 6px; }
  ol li::before { content: counter(i) "."; font-weight: 700; color: ${({ theme }) => theme.colors.purple}; }
  ol li b { display: block; }
  ol li span { font-size: 13.5px; color: ${({ theme }) => theme.colors.text}; }
  .notes { margin-top: 16px; white-space: pre-wrap; }
  .sign { margin-top: 28px; display: flex; flex-direction: column; align-items: center; text-align: center; }
  .sign img { height: 70px; width: auto; }
  .line { width: 220px; border-top: 1px solid ${({ theme }) => theme.colors.ink}; margin-top: 4px; padding-top: 4px; font-size: 13px; }
  .stamp { margin-top: 8px; font-size: 11.5px; color: ${({ theme }) => theme.colors.green}; font-weight: 600; }
`;

const ItemRow = styled.div`
  display: grid;
  gap: 8px;
  padding: 12px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.bg};
  ${({ theme }) => theme.bp.sm} { grid-template-columns: 1.3fr 1fr 1.4fr auto; align-items: end; }
`;

const Pad = styled.canvas`
  width: 100%;
  height: 180px;
  border-radius: 14px;
  border: 2px dashed ${({ theme }) => theme.colors.line};
  background: #fff;
  touch-action: none;
  cursor: crosshair;
`;

function SignaturePad({ onChange }: { onChange: (data: string | null) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const dirty = useRef(false);
  useEffect(() => {
    const c = ref.current!;
    const r = c.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    c.width = r.width * dpr; c.height = r.height * dpr;
    const ctx = c.getContext("2d")!;
    ctx.scale(dpr, dpr); ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#24152F";
  }, []);
  const pos = (e: React.PointerEvent) => { const r = ref.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  return (
    <div>
      <Pad
        ref={ref}
        aria-label="Área para assinar com o dedo ou o mouse"
        onPointerDown={(e) => { drawing.current = true; ref.current!.setPointerCapture(e.pointerId); const ctx = ref.current!.getContext("2d")!; const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); }}
        onPointerMove={(e) => { if (!drawing.current) return; const ctx = ref.current!.getContext("2d")!; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); dirty.current = true; }}
        onPointerUp={() => { drawing.current = false; if (dirty.current) onChange(ref.current!.toDataURL("image/png")); }}
      />
      <Row $between style={{ marginTop: 6 }}>
        <Muted>Assine com o dedo (celular) ou o mouse.</Muted>
        <Button $v="ghost" $sm type="button" onClick={() => { const c = ref.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height); dirty.current = false; onChange(null); }}>Limpar</Button>
      </Row>
    </div>
  );
}

const blank = (): MedicalRecord => ({ id: uid(), patientId: "", date: new Date().toISOString().slice(0, 10), kind: "Receituário", title: "", notes: "", items: [{ drug: "", dose: "", usage: "" }] });

export function Records() {
  const { records, patients, set, toast } = useStore();
  const [q, setQ] = useState("");
  const [f, setF] = useState<"todos" | MedicalRecord["kind"]>("todos");
  const [view, setView] = useState<MedicalRecord | null>(null);
  const [edit, setEdit] = useState<MedicalRecord | null>(null);
  const [signing, setSigning] = useState<MedicalRecord | null>(null);
  const [sig, setSig] = useState<string | null>(null);
  const [signer, setSigner] = useState(professionals[0]);

  const pName = (id: string) => patients.find((p) => p.id === id)?.name ?? "Paciente";
  const list = records
    .filter((r) => (f === "todos" ? true : r.kind === f))
    .filter((r) => !q.trim() || (pName(r.patientId) + r.title).toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date));

  const save = () => {
    if (!edit) return;
    if (!edit.patientId) { toast("Escolha o paciente"); return; }
    const doc = { ...edit, title: edit.title.trim() || `${edit.kind} · ${fmtDate(edit.date)}`, items: edit.items.filter((i) => i.drug.trim()) };
    set("records", (rs) => (rs.some((r) => r.id === doc.id) ? rs.map((r) => (r.id === doc.id ? doc : r)) : [doc, ...rs]));
    toast(records.some((r) => r.id === doc.id) ? "Documento atualizado" : "Documento criado");
    setEdit(null);
    setView(doc);
  };

  const confirmSign = () => {
    if (!signing || !sig) { toast("Faça a assinatura primeiro"); return; }
    const signed = { ...signing, signed: { by: signer, at: new Date().toISOString().slice(0, 10), image: sig } };
    set("records", (rs) => rs.map((r) => (r.id === signed.id ? signed : r)));
    toast("Documento assinado");
    setSigning(null); setSig(null); setView(signed);
  };

  const remove = (r: MedicalRecord) => {
    set("records", (rs) => rs.filter((x) => x.id !== r.id));
    toast("Documento excluído");
    setView(null);
  };

  const setItem = (i: number, k: "drug" | "dose" | "usage", v: string) =>
    setEdit((e) => (e ? { ...e, items: e.items.map((it, j) => (j === i ? { ...it, [k]: v } : it)) } : e));

  return (
    <Page>
      <PrintStyle />
      <PageHead title="Prontuários" sub="Receituários, evoluções e atestados, com assinatura.">
        <Button onClick={() => setEdit(blank())}><FiPlus /> Novo documento</Button>
      </PageHead>

      <Card $pad={12} style={{ flexShrink: 0 }}>
        <Row $wrap $gap={10}>
          <Search value={q} onChange={setQ} placeholder="Buscar por paciente ou título" />
          <Segmented label="Tipo de documento" value={f} onChange={setF} options={[{ value: "todos", label: "Todos" }, { value: "Receituário", label: "Receituários" }, { value: "Evolução", label: "Evoluções" }, { value: "Atestado", label: "Atestados" }]} />
        </Row>
      </Card>

      <Fill><Scroll>
      {list.length === 0 ? <Empty>Nenhum documento encontrado.</Empty> : (
        <List>
          {list.map((r) => (
            <li key={r.id}>
              <Item onClick={() => setView(r)} aria-label={`Abrir ${r.title} de ${pName(r.patientId)}`}>
                <span className="ic"><FiFileText /></span>
                <div className="t">
                  <b>{pName(r.patientId)}</b>
                  <span>{r.title} · {fmtDate(r.date)}</span>
                  <div style={{ marginTop: 6 }}>{r.signed ? <Badge $t="green"><FiLock /> Assinado</Badge> : <Badge $t="yellow">Aguardando assinatura</Badge>}</div>
                </div>
                <FiChevronRight aria-hidden />
              </Item>
            </li>
          ))}
        </List>
      )}
      </Scroll></Fill>

      {view && (
        <Modal title={view.kind} onClose={() => setView(null)} wide
          footer={<>
            {!view.signed && <IconBtn onClick={() => remove(view)} aria-label="Excluir documento" style={{ marginRight: "auto", color: "#C9353A" }}><FiTrash2 /></IconBtn>}
            {!view.signed && <Button $v="ghost" onClick={() => { setEdit(view); setView(null); }}><FiEdit2 /> Editar</Button>}
            <Button $v="ghost" onClick={() => window.print()}><FiPrinter /> Imprimir / PDF</Button>
            {!view.signed && <Button onClick={() => { setSigning(view); setView(null); }}><FiPenTool /> Assinar</Button>}
          </>}>
          <Doc className="print-doc">
            <header>
              <LogoMark $size={42}>K</LogoMark>
              <div><b>Clínica Bem Viver</b><small>Av. Santos Dumont, 1500, sala 802 · Fortaleza, CE</small></div>
            </header>
            <h3>{view.kind}</h3>
            <p className="pt">Paciente: <b>{pName(view.patientId)}</b> · {fmtDate(view.date, { day: "2-digit", month: "long", year: "numeric" })}</p>
            {view.items.length > 0 && (
              <ol>{view.items.map((it, i) => <li key={i}><div><b>{it.drug}</b><span>{it.dose} · {it.usage}</span></div></li>)}</ol>
            )}
            {view.notes && <p className="notes">{view.notes}</p>}
            <div className="sign">
              {view.signed?.image ? <img src={view.signed.image} alt={`Assinatura de ${view.signed.by}`} /> : <div style={{ height: 70 }} />}
              <div className="line">{view.signed?.by ?? "Assinatura do profissional"}</div>
              {view.signed && <div className="stamp"><FiLock style={{ display: "inline", verticalAlign: -2 }} /> Assinado digitalmente em {fmtDate(view.signed.at, { day: "2-digit", month: "2-digit", year: "numeric" })}</div>}
            </div>
          </Doc>
          {view.signed && <Muted>Documentos assinados ficam bloqueados para edição.</Muted>}
        </Modal>
      )}

      {edit && (
        <Modal title={records.some((r) => r.id === edit.id) ? "Editar documento" : "Novo documento"} onClose={() => setEdit(null)} wide
          footer={<><Button $v="ghost" onClick={() => setEdit(null)}>Cancelar</Button><Button onClick={save}>Salvar</Button></>}>
          <Grid $min={180}>
            <Field label="Paciente">
              <select value={edit.patientId} onChange={(e) => setEdit({ ...edit, patientId: e.target.value })}>
                <option value="">Selecione…</option>
                {[...patients].sort((a, b) => a.name.localeCompare(b.name)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </Field>
            <Field label="Tipo">
              <select value={edit.kind} onChange={(e) => setEdit({ ...edit, kind: e.target.value as MedicalRecord["kind"] })}><option>Receituário</option><option>Evolução</option><option>Atestado</option></select>
            </Field>
            <Field label="Data"><input type="date" value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} /></Field>
          </Grid>
          <Field label="Título (opcional)"><input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} placeholder="Ex.: Receita · uso contínuo" /></Field>
          {edit.kind === "Receituário" && (
            <div style={{ display: "grid", gap: 8 }}>
              <b style={{ fontSize: 14, color: "#24152F" }}>Medicamentos</b>
              {edit.items.map((it, i) => (
                <ItemRow key={i}>
                  <Field label="Medicamento"><input value={it.drug} onChange={(e) => setItem(i, "drug", e.target.value)} placeholder="Nome e concentração" /></Field>
                  <Field label="Dose"><input value={it.dose} onChange={(e) => setItem(i, "dose", e.target.value)} placeholder="1 comprimido" /></Field>
                  <Field label="Como usar"><input value={it.usage} onChange={(e) => setItem(i, "usage", e.target.value)} placeholder="De 8 em 8 horas" /></Field>
                  <IconBtn type="button" aria-label="Remover medicamento" onClick={() => setEdit({ ...edit, items: edit.items.filter((_, j) => j !== i) })}><FiTrash2 /></IconBtn>
                </ItemRow>
              ))}
              <Button $v="soft" $sm type="button" style={{ justifySelf: "start" }} onClick={() => setEdit({ ...edit, items: [...edit.items, { drug: "", dose: "", usage: "" }] })}><FiPlus /> Adicionar medicamento</Button>
            </div>
          )}
          <Field label={edit.kind === "Evolução" ? "Evolução clínica" : "Observações"}><textarea value={edit.notes} onChange={(e) => setEdit({ ...edit, notes: e.target.value })} /></Field>
        </Modal>
      )}

      {signing && (
        <Modal title="Assinar documento" onClose={() => { setSigning(null); setSig(null); }}
          footer={<><Button $v="ghost" onClick={() => { setSigning(null); setSig(null); }}>Cancelar</Button><Button onClick={confirmSign} disabled={!sig}><FiPenTool /> Confirmar assinatura</Button></>}>
          <Row $gap={12}>
            <Avatar $size={40}>{initials(pName(signing.patientId))}</Avatar>
            <div><b style={{ color: "#24152F" }}>{signing.title}</b><Muted style={{ display: "block" }}>{pName(signing.patientId)}</Muted></div>
          </Row>
          <Field label="Profissional responsável">
            <select value={signer} onChange={(e) => setSigner(e.target.value)}>{professionals.map((p) => <option key={p}>{p}</option>)}</select>
          </Field>
          <SignaturePad onChange={setSig} />
          <Muted>Na demonstração, a assinatura é desenhada. No aplicativo real, pode ser integrada a certificado digital.</Muted>
        </Modal>
      )}
    </Page>
  );
}
