"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import QRCode from "qrcode";
import { FaWhatsapp } from "react-icons/fa6";
import { FiArrowLeft, FiSend, FiSmartphone, FiRefreshCw, FiCheck, FiPower, FiZap, FiPhone } from "react-icons/fi";
import { useStore, initials, uid } from "@/lib/store";
import type { Chat, Message } from "@/data/mock";
import { Page, PageHead, Card, Button, IconBtn, Badge, Avatar, Search, Muted, Row, Segmented } from "@/components/ui";

type Kind = "atendimento" | "vendas";

const stages: NonNullable<Chat["stage"]>[] = ["Novo lead", "Qualificado", "Proposta", "Agendado", "Perdido"];
const stageTone = { "Novo lead": "orange", Qualificado: "purple", Proposta: "yellow", Agendado: "green", Perdido: "gray" } as const;

const quick: Record<Kind, string[]> = {
  atendimento: [
    "Posso confirmar sua consulta?",
    "Temos horários na sexta à tarde. Qual fica melhor: 14h ou 16h?",
    "Nosso endereço: Av. Santos Dumont, 1500, sala 802.",
    "Não precisa levar exames, só um documento com foto.",
  ],
  vendas: [
    "O que te motivou a nos procurar?",
    "Qual é a sua principal preocupação hoje?",
    "Como isso tem afetado a sua rotina?",
    "Qual seria o resultado ideal para você?",
  ],
};

const autoReplies: Record<Kind, string[]> = {
  atendimento: ["Perfeito, obrigado! 🙏", "Pode ser às 16h.", "Combinado, até lá!", "Ótimo, obrigada pelo retorno."],
  vendas: ["Quero resolver isso logo, está atrapalhando meu dia a dia.", "Tenho medo de ser muito demorado.", "Gostaria de me sentir mais segura.", "Tem horário essa semana?"],
};

/* ---------- conexão por QR ---------- */

const ConnectWrap = styled(Card)`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
  > * { min-width: 0; }
  align-items: center;
  ${({ theme }) => theme.bp.md} { grid-template-columns: minmax(0, 1fr) 300px; gap: 32px; padding: 32px; }
  h2 { font-size: 19px; display: flex; align-items: flex-start; gap: 10px; svg { color: #25D366; width: 26px; height: 26px; flex-shrink: 0; } }
  ol { margin-top: 14px; display: grid; gap: 10px; counter-reset: s; }
  ol li { display: flex; gap: 12px; align-items: flex-start; font-size: 14.5px; counter-increment: s; }
  ol li::before { content: counter(s); flex-shrink: 0; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font-size: 13px; font-weight: 700; color: #fff; background: ${({ theme }) => theme.gradient}; }
  .note { margin-top: 16px; padding: 12px 14px; border-radius: 14px; background: ${({ theme }) => theme.colors.bg}; font-size: 13px; color: ${({ theme }) => theme.colors.muted}; }
`;

const QrBox = styled.div`
  justify-self: center;
  width: 100%;
  max-width: 280px;
  text-align: center;
  .frame { position: relative; padding: 14px; border-radius: 22px; background: #fff; border: 1px solid ${({ theme }) => theme.colors.line}; box-shadow: ${({ theme }) => theme.shadow.md}; }
  img { width: 100%; height: auto; image-rendering: pixelated; }
  .logo { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 46px; height: 46px; border-radius: 14px; border: 4px solid #fff; display: grid; place-items: center; font-weight: 700; font-size: 22px; color: #fff; background: ${({ theme }) => theme.gradient}; }
  small { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 10px; font-size: 13px; color: ${({ theme }) => theme.colors.muted}; }
`;

const spin = keyframes`to{transform:rotate(360deg)}`;
const Loading = styled.div`
  display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 40px 0; text-align: center;
  i { width: 42px; height: 42px; border-radius: 50%; border: 4px solid ${({ theme }) => theme.colors.line}; border-top-color: #25D366; animation: ${spin} .8s linear infinite; }
`;

function Connect({ kind, onConnected }: { kind: Kind; onConnected: () => void }) {
  const [src, setSrc] = useState("");
  const [secs, setSecs] = useState(30);
  const [step, setStep] = useState<"qr" | "linking">("qr");
  const seed = useRef(0);

  const gen = async () => {
    seed.current += 1;
    const payload = `keepclin-demo|${kind}|${Date.now()}|${seed.current}`;
    setSrc(await QRCode.toDataURL(payload, { margin: 1, width: 480, errorCorrectionLevel: "H", color: { dark: "#24152F", light: "#FFFFFF" } }));
    setSecs(30);
  };

  useEffect(() => { gen(); /* eslint-disable-line react-hooks/exhaustive-deps */ }, []);
  useEffect(() => {
    if (step !== "qr") return;
    const t = setInterval(() => setSecs((s) => { if (s <= 1) { gen(); return 30; } return s - 1; }), 1000);
    return () => clearInterval(t);
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const simulate = () => { setStep("linking"); setTimeout(onConnected, 1800); };

  return (
    <ConnectWrap>
      <div>
        <h2><FaWhatsapp /> Conecte o WhatsApp de {kind === "atendimento" ? "atendimento" : "vendas"}</h2>
        <Muted style={{ display: "block", marginTop: 6, fontSize: 14 }}>
          {kind === "atendimento"
            ? "As conversas com pacientes aparecem aqui em tempo real, para a equipe responder de um só lugar."
            : "Os leads chegam aqui em tempo real, com o funil de vendas e as perguntas do método SPIN."}
        </Muted>
        <ol>
          <li><span>Abra o WhatsApp no celular da clínica.</span></li>
          <li><span>Toque em <b>Mais opções ⋮</b> ou <b>Configurações</b> e escolha <b>Aparelhos conectados</b>.</span></li>
          <li><span>Toque em <b>Conectar um aparelho</b> e aponte a câmera para o QR code.</span></li>
        </ol>
        <div className="note">
          <b>Demonstração:</b> este QR code é ilustrativo e não conecta um WhatsApp de verdade. Use o botão abaixo para ver como fica com as conversas.
        </div>
        <Button $v="whatsapp" style={{ marginTop: 16 }} onClick={simulate} disabled={step === "linking"}><FiSmartphone /> Simular conexão</Button>
      </div>
      {step === "qr" ? (
        <QrBox>
          <div className="frame">
            {src ? <img src={src} alt="QR code para conectar o WhatsApp (demonstração)" width={252} height={252} /> : <div style={{ aspectRatio: "1" }} />}
            <span className="logo" aria-hidden>K</span>
          </div>
          <small><FiRefreshCw aria-hidden /> Novo código em {secs}s</small>
        </QrBox>
      ) : (
        <Loading role="status"><i aria-hidden /><b style={{ color: "#24152F" }}>Conectando…</b><Muted>Sincronizando as conversas</Muted></Loading>
      )}
    </ConnectWrap>
  );
}

/* ---------- chat ---------- */

const ChatWrap = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  > * { min-width: 0; }
  height: calc(100vh - 190px - env(safe-area-inset-bottom, 0px));
  height: calc(100svh - 190px - env(safe-area-inset-bottom, 0px));
  min-height: 440px;
  background: #fff;
  border: 1px solid ${({ theme }) => theme.colors.line};
  border-radius: ${({ theme }) => theme.radius.lg};
  box-shadow: ${({ theme }) => theme.shadow.sm};
  overflow: hidden;
  ${({ theme }) => theme.bp.md} { grid-template-columns: 300px minmax(0, 1fr); height: calc(100vh - 190px); height: calc(100svh - 190px); }
  ${({ theme }) => theme.bp.lg} { grid-template-columns: 320px minmax(0, 1fr); height: auto; flex: 1; min-height: 0; }
`;

const ListCol = styled.div<{ $hide: boolean }>`
  display: ${({ $hide }) => ($hide ? "none" : "flex")};
  flex-direction: column;
  min-height: 0;
  border-right: 1px solid ${({ theme }) => theme.colors.line};
  ${({ theme }) => theme.bp.md} { display: flex; }
  .top { padding: 12px; display: grid; gap: 10px; border-bottom: 1px solid ${({ theme }) => theme.colors.line}; }
  ul { overflow-y: auto; flex: 1; overscroll-behavior: contain; }
`;

const ChatItem = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  text-align: left;
  border-bottom: 1px solid ${({ theme }) => theme.colors.line};
  min-height: 72px;
  &[aria-current="true"] { background: ${({ theme }) => theme.colors.blueSoft}; }
  @media (hover: hover) { &:hover { background: ${({ theme }) => theme.colors.bg}; } }
  .txt { flex: 1; min-width: 0; }
  .row { display: flex; justify-content: space-between; gap: 8px; align-items: baseline; }
  b { font-size: 14.5px; color: ${({ theme }) => theme.colors.ink}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  time { font-size: 12px; color: ${({ theme }) => theme.colors.muted}; flex-shrink: 0; }
  p { font-size: 13px; color: ${({ theme }) => theme.colors.muted}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .un { min-width: 20px; height: 20px; padding: 0 6px; border-radius: 10px; display: grid; place-items: center; font-size: 11.5px; font-weight: 700; color: #fff; background: #128C4A; }
`;

const ConvCol = styled.div<{ $hide: boolean }>`
  display: ${({ $hide }) => ($hide ? "none" : "flex")};
  flex-direction: column;
  min-height: 0;
  ${({ theme }) => theme.bp.md} { display: flex; }
  .head { display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-bottom: 1px solid ${({ theme }) => theme.colors.line}; min-height: 62px; }
  .head .who { flex: 1; min-width: 0; }
  .head b { display: block; font-size: 15px; color: ${({ theme }) => theme.colors.ink}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .head small { font-size: 12.5px; color: ${({ theme }) => theme.colors.green}; font-weight: 600; }
  .back { ${({ theme }) => theme.bp.md} { display: none; } }
  .stages { display: flex; gap: 6px; padding: 8px 12px; overflow-x: auto; border-bottom: 1px solid ${({ theme }) => theme.colors.line}; scrollbar-width: none; &::-webkit-scrollbar { display: none; } }
  .stages button { flex-shrink: 0; min-height: 34px; padding: 0 12px; border-radius: 999px; font-size: 13px; font-weight: 600; border: 1px solid ${({ theme }) => theme.colors.line}; color: ${({ theme }) => theme.colors.muted}; }
  .stages button[aria-pressed="true"] { color: #fff; background: ${({ theme }) => theme.colors.purple}; border-color: transparent; }
`;

const Msgs = styled.div`
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  background: #F8F3F0 radial-gradient(rgba(111,62,144,.06) 1px, transparent 1px) 0 0 / 18px 18px;
`;

const pop = keyframes`from{transform:translateY(6px);opacity:0}to{transform:none;opacity:1}`;
const Bubble = styled.div<{ $me: boolean }>`
  max-width: min(82%, 520px);
  align-self: ${({ $me }) => ($me ? "flex-end" : "flex-start")};
  padding: 8px 12px 6px;
  border-radius: ${({ $me }) => ($me ? "16px 16px 4px 16px" : "16px 16px 16px 4px")};
  background: ${({ $me }) => ($me ? "#E7DDF0" : "#fff")};
  box-shadow: 0 1px 1px rgba(0,0,0,.06);
  font-size: 14.5px;
  color: ${({ theme }) => theme.colors.ink};
  animation: ${pop} .2s ease;
  white-space: pre-wrap;
  word-break: break-word;
  .meta { display: flex; justify-content: flex-end; gap: 4px; align-items: center; margin-top: 2px; font-size: 11.5px; color: ${({ theme }) => theme.colors.muted}; svg { width: 13px; height: 13px; color: #53BDEB; } }
  .by { display: block; font-size: 11.5px; font-weight: 700; color: ${({ theme }) => theme.colors.purple}; margin-bottom: 2px; }
`;

const dots = keyframes`0%,80%,100%{opacity:.25}40%{opacity:1}`;
const Typing = styled.div`
  align-self: flex-start;
  padding: 10px 14px;
  border-radius: 16px 16px 16px 4px;
  background: #fff;
  display: flex; gap: 4px;
  i { width: 7px; height: 7px; border-radius: 50%; background: ${({ theme }) => theme.colors.muted}; animation: ${dots} 1.2s infinite; }
  i:nth-child(2) { animation-delay: .2s; } i:nth-child(3) { animation-delay: .4s; }
`;

const Composer = styled.form`
  border-top: 1px solid ${({ theme }) => theme.colors.line};
  padding: 8px 10px;
  display: grid;
  gap: 8px;
  .quick { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; &::-webkit-scrollbar { display: none; } }
  .quick button { flex-shrink: 0; display: inline-flex; align-items: center; gap: 4px; min-height: 34px; padding: 0 12px; border-radius: 999px; font-size: 13px; font-weight: 500; background: ${({ theme }) => theme.colors.bg}; border: 1px solid ${({ theme }) => theme.colors.line}; svg { width: 13px; height: 13px; color: ${({ theme }) => theme.colors.orange}; } }
  .row { display: flex; gap: 8px; align-items: flex-end; padding-right: 70px; ${({ theme }) => theme.bp.lg} { padding-right: 62px; } }
  textarea { flex: 1; resize: none; min-height: 46px; max-height: 120px; padding: 11px 16px; border-radius: 22px; border: 1px solid ${({ theme }) => theme.colors.line}; background: #fff; line-height: 1.4; &:focus { outline: none; border-color: ${({ theme }) => theme.colors.purple}; } }
  .send { width: 46px; height: 46px; flex-shrink: 0; border-radius: 50%; display: grid; place-items: center; color: #fff; background: #128C4A; svg { width: 20px; height: 20px; } &:disabled { background: #8FC9A8; } }
`;

const nowHM = () => new Date().toTimeString().slice(0, 5);

export function WhatsApp({ kind }: { kind: Kind }) {
  const { chats, waConnected, set, toast } = useStore();
  const connected = waConnected[kind];
  const mine = useMemo(() => chats.filter((c) => c.kind === kind), [chats, kind]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mobileConv, setMobileConv] = useState(false);
  const [q, setQ] = useState("");
  const [stageF, setStageF] = useState<"todos" | NonNullable<Chat["stage"]>>("todos");
  const [text, setText] = useState("");
  const [typing, setTyping] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const replyIdx = useRef(0);

  const active = mine.find((c) => c.id === activeId) ?? null;
  useEffect(() => { if (!activeId && mine[0] && window.matchMedia("(min-width: 820px)").matches) setActiveId(mine[0].id); }, [mine, activeId]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [active?.messages.length, typing, activeId]);

  const updateChat = (id: string, fn: (c: Chat) => Chat) => set("chats", (cs) => cs.map((c) => (c.id === id ? fn(c) : c)));

  const open = (c: Chat) => {
    setActiveId(c.id);
    setMobileConv(true);
    if (c.unread) updateChat(c.id, (x) => ({ ...x, unread: 0 }));
  };

  // Simula mensagens chegando em tempo real
  useEffect(() => {
    if (!connected) return;
    const t = setTimeout(() => {
      const pool = mine.filter((c) => c.id !== activeId);
      const target = pool[Math.floor(Math.random() * pool.length)];
      if (!target) return;
      const msg: Message = { id: uid(), from: "paciente", text: kind === "vendas" ? "Oi! Ainda tem horário para avaliação esta semana?" : "Bom dia! Consigo remarcar meu horário?", at: nowHM() };
      updateChat(target.id, (c) => ({ ...c, unread: c.unread + 1, messages: [...c.messages, msg] }));
      toast(`Nova mensagem de ${target.name.split(" ")[0]}`);
    }, 22000);
    return () => clearTimeout(t);
  }, [connected, kind, activeId]); // eslint-disable-line react-hooks/exhaustive-deps

  const send = (body: string) => {
    const t = body.trim();
    if (!t || !active) return;
    const id = active.id;
    updateChat(id, (c) => ({ ...c, messages: [...c.messages, { id: uid(), from: "clinica", text: t, at: nowHM(), by: "Juliana" }] }));
    setText("");
    setTimeout(() => setTyping(id), 900);
    setTimeout(() => {
      setTyping(null);
      const r = autoReplies[kind][replyIdx.current++ % autoReplies[kind].length];
      updateChat(id, (c) => ({ ...c, messages: [...c.messages, { id: uid(), from: "paciente", text: r, at: nowHM() }] }));
    }, 2800);
  };

  if (!connected) {
    return (
      <Page>
        <PageHead title={kind === "atendimento" ? "Atendimento" : "Vendas"} sub="WhatsApp em tempo real" />
        <Connect kind={kind} onConnected={() => { set("waConnected", (w) => ({ ...w, [kind]: true })); toast("WhatsApp conectado"); }} />
      </Page>
    );
  }

  const shown = mine
    .filter((c) => (kind === "vendas" && stageF !== "todos" ? c.stage === stageF : true))
    .filter((c) => !q.trim() || c.name.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <Page>
      <PageHead title={kind === "atendimento" ? "Atendimento" : "Vendas"} sub={kind === "atendimento" ? "Conversas com pacientes no WhatsApp, em tempo real." : "Leads do WhatsApp, funil e método SPIN."}>
        <Badge $t="green" style={{ minHeight: 34, padding: "0 12px" }}><FaWhatsapp /> Conectado</Badge>
        <Button $v="ghost" $sm onClick={() => { set("waConnected", (w) => ({ ...w, [kind]: false })); toast("WhatsApp desconectado"); }}><FiPower /> Desconectar</Button>
      </PageHead>

      <ChatWrap>
        <ListCol $hide={mobileConv}>
          <div className="top">
            <Search value={q} onChange={setQ} placeholder="Buscar conversa" />
            {kind === "vendas" && (
              <Segmented label="Etapa do funil" value={stageF} onChange={setStageF} options={[{ value: "todos", label: "Todos" }, ...stages.slice(0, 4).map((s) => ({ value: s, label: s }))]} />
            )}
          </div>
          <ul>
            {shown.map((c) => {
              const last = c.messages[c.messages.length - 1];
              return (
                <li key={c.id}>
                  <ChatItem onClick={() => open(c)} aria-current={c.id === activeId ? "true" : undefined}>
                    <Avatar $size={44}>{initials(c.name)}</Avatar>
                    <div className="txt">
                      <div className="row"><b>{c.name}</b><time>{last?.at}</time></div>
                      <div className="row">
                        <p>{last?.from === "clinica" ? "Você: " : ""}{last?.text}</p>
                        {c.unread > 0 && <span className="un" aria-label={`${c.unread} não lidas`}>{c.unread}</span>}
                      </div>
                      {(c.stage || c.tag) && <div style={{ marginTop: 4 }}>{c.stage ? <Badge $t={stageTone[c.stage]}>{c.stage}</Badge> : <Badge>{c.tag}</Badge>}</div>}
                    </div>
                  </ChatItem>
                </li>
              );
            })}
          </ul>
        </ListCol>

        <ConvCol $hide={!mobileConv}>
          {active ? (
            <>
              <div className="head">
                <IconBtn className="back" onClick={() => setMobileConv(false)} aria-label="Voltar para as conversas"><FiArrowLeft /></IconBtn>
                <Avatar $size={40}>{initials(active.name)}</Avatar>
                <div className="who"><b>{active.name}</b><small>{typing === active.id ? "digitando…" : "online"}</small></div>
                <IconBtn as="a" href={`tel:${active.phone.replace(/\D/g, "")}`} aria-label={`Ligar para ${active.name}`}><FiPhone /></IconBtn>
              </div>
              {kind === "vendas" && (
                <div className="stages" role="group" aria-label="Etapa do lead">
                  {stages.map((s) => (
                    <button key={s} aria-pressed={active.stage === s} onClick={() => { updateChat(active.id, (c) => ({ ...c, stage: s })); toast(`Lead movido para "${s}"`); }}>{s}</button>
                  ))}
                </div>
              )}
              <Msgs aria-live="polite">
                {active.messages.map((m) => (
                  <Bubble key={m.id} $me={m.from === "clinica"}>
                    {m.from === "clinica" && m.by && <span className="by">{m.by}</span>}
                    {m.text}
                    <span className="meta">{m.at}{m.from === "clinica" && <FiCheck aria-label="lida" />}</span>
                  </Bubble>
                ))}
                {typing === active.id && <Typing aria-label="digitando"><i /><i /><i /></Typing>}
                <div ref={endRef} />
              </Msgs>
              <Composer onSubmit={(e) => { e.preventDefault(); send(text); }}>
                <div className="quick" aria-label={kind === "vendas" ? "Perguntas do método SPIN" : "Respostas rápidas"}>
                  {quick[kind].map((t, i) => (
                    <button type="button" key={t} onClick={() => send(t)}>
                      {kind === "vendas" && <b style={{ color: "#6F3E90" }}>{"SPIN"[i]}</b>}
                      {kind === "atendimento" && <FiZap aria-hidden />}
                      {t.length > 34 ? t.slice(0, 32) + "…" : t}
                    </button>
                  ))}
                </div>
                <div className="row">
                  <textarea
                    rows={1}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(text); } }}
                    placeholder="Escreva uma mensagem"
                    aria-label="Mensagem"
                  />
                  <button className="send" type="submit" disabled={!text.trim()} aria-label="Enviar"><FiSend /></button>
                </div>
              </Composer>
            </>
          ) : (
            <Row style={{ flex: 1, justifyContent: "center", flexDirection: "column", gap: 6, padding: 24, textAlign: "center" }}>
              <FaWhatsapp size={40} color="#25D366" />
              <b style={{ color: "#24152F" }}>Escolha uma conversa</b>
              <Muted>As mensagens chegam aqui em tempo real.</Muted>
            </Row>
          )}
        </ConvCol>
      </ChatWrap>
    </Page>
  );
}
