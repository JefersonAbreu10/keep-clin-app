"use client";

import { useEffect, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { FiSend, FiX } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa6";
import { LunaRobot } from "./LunaRobot";
import { IconBtn } from "./ui";

const WA = "https://wa.me/5585985398589?text=" + encodeURIComponent("Olá! Conheci a Luna no aplicativo demonstrativo e quero a Keep Clin na minha clínica.");

// Resposta da Luna para qualquer mensagem
const LUNA_REPLY = [
  "Olá, eu sou a Luna 💜, serei a sua assistente pessoal!",
  "Após a criação e configuração do seu aplicativo, eu vou tirar dúvidas, emitir relatórios, realizar comandos e muito mais.",
  "Imagine perguntar “Luna, quantos pacientes faltaram esta semana?” ou “Luna, gere o relatório financeiro do mês” e ter a resposta em segundos, a qualquer hora.",
  "Com a Keep Clin, a sua clínica ganha uma secretária humana 100% comissionada, especialista em vendas e sucesso do cliente, metas definidas em contrato e um aplicativo feito sob medida para a sua rotina. A gente cresce junto com o seu sucesso.",
  "Vamos colocar a Luna e a Keep Clin para trabalhar na sua clínica?",
];

const suggestions = ["Quantos pacientes faltaram?", "Gere o relatório do mês", "Agende um retorno", "O que você faz?"];

type Msg = { id: number; from: "luna" | "user"; text: string[]; cta?: boolean };

const float = keyframes`0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}`;
const pulse = keyframes`0%{box-shadow:0 0 0 0 rgba(236,148,83,.5)}70%{box-shadow:0 0 0 14px rgba(236,148,83,0)}100%{box-shadow:0 0 0 0 rgba(236,148,83,0)}`;
const pop = keyframes`from{transform:translateY(16px) scale(.97);opacity:0}to{transform:none;opacity:1}`;
const dots = keyframes`0%,80%,100%{opacity:.25}40%{opacity:1}`;

const Fab = styled.button`
  position: fixed;
  right: 14px;
  bottom: calc(18px + env(safe-area-inset-bottom, 0px));
  z-index: 70;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #fff;
  border: 1px solid ${({ theme }) => theme.colors.line};
  box-shadow: ${({ theme }) => theme.shadow.md};
  animation: ${pulse} 2.6s infinite;
  transition: transform .2s;
  svg { animation: ${float} 3s ease-in-out infinite; }
  &:active { transform: scale(.94); }
  .tip {
    position: absolute;
    right: 64px;
    top: 50%;
    transform: translateY(-50%);
    padding: 6px 12px;
    border-radius: 12px;
    background: ${({ theme }) => theme.colors.ink};
    color: #fff;
    font-size: 12.5px;
    font-weight: 600;
    white-space: nowrap;
    pointer-events: none;
  }
  ${({ theme }) => theme.bp.lg} {
    right: 24px;
    bottom: 22px;
    width: 66px;
    height: 66px;
  }
`;

const Panel = styled.div`
  position: fixed;
  z-index: 110;
  inset: auto 0 0 0;
  height: min(88vh, 640px);
  height: min(88svh, 640px);
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 24px 24px 0 0;
  box-shadow: ${({ theme }) => theme.shadow.lg};
  animation: ${pop} .25s cubic-bezier(.2,.8,.2,1);
  padding-bottom: env(safe-area-inset-bottom, 0px);
  ${({ theme }) => theme.bp.md} {
    inset: auto 24px 24px auto;
    width: 400px;
    height: min(640px, calc(100vh - 48px));
    height: min(640px, calc(100svh - 48px));
    border-radius: 24px;
    border: 1px solid ${({ theme }) => theme.colors.line};
  }
  header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 10px 12px 16px;
    border-radius: 24px 24px 0 0;
    background: ${({ theme }) => theme.gradientSoft};
    border-bottom: 1px solid ${({ theme }) => theme.colors.line};
  }
  header .who { flex: 1; min-width: 0; }
  header b { display: block; font-size: 16px; color: ${({ theme }) => theme.colors.ink}; }
  header small { display: flex; align-items: center; gap: 6px; font-size: 12.5px; color: ${({ theme }) => theme.colors.green}; font-weight: 600; }
  header small i { width: 7px; height: 7px; border-radius: 50%; background: #2BC48A; }
`;

const Msgs = styled.div`
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: ${({ theme }) => theme.colors.bg};
`;

const Bubble = styled.div<{ $me: boolean }>`
  display: flex;
  gap: 8px;
  align-items: flex-end;
  align-self: ${({ $me }) => ($me ? "flex-end" : "flex-start")};
  max-width: 92%;
  .b {
    padding: 10px 14px;
    border-radius: ${({ $me }) => ($me ? "18px 18px 4px 18px" : "18px 18px 18px 4px")};
    background: ${({ $me, theme }) => ($me ? theme.colors.purple : "#fff")};
    color: ${({ $me, theme }) => ($me ? "#fff" : theme.colors.ink)};
    box-shadow: 0 1px 2px rgba(0,0,0,.06);
    font-size: 14.5px;
    line-height: 1.5;
    animation: ${pop} .2s ease;
  }
  .b p + p { margin-top: 8px; }
  .b p:first-child { font-weight: ${({ $me }) => ($me ? 400 : 600)}; }
  .cta { margin-top: 12px; display: inline-flex; align-items: center; gap: 8px; min-height: 42px; padding: 0 16px; border-radius: 999px; font-weight: 600; font-size: 14px; color: #fff; background: #0F7A40; svg { width: 18px; height: 18px; } }
`;

const Typing = styled.div`
  display: flex; gap: 8px; align-items: flex-end; align-self: flex-start;
  .b { padding: 12px 14px; border-radius: 18px 18px 18px 4px; background: #fff; display: flex; gap: 4px; }
  i { width: 7px; height: 7px; border-radius: 50%; background: ${({ theme }) => theme.colors.muted}; animation: ${dots} 1.2s infinite; }
  i:nth-child(2) { animation-delay: .2s; } i:nth-child(3) { animation-delay: .4s; }
`;

const Sugs = styled.div`
  display: flex;
  gap: 6px;
  padding: 8px 12px 0;
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
  button { flex-shrink: 0; min-height: 36px; padding: 0 12px; border-radius: 999px; font-size: 13px; font-weight: 500; color: ${({ theme }) => theme.colors.purple}; background: ${({ theme }) => theme.colors.blueSoft}; }
`;

const Form = styled.form`
  display: flex;
  gap: 8px;
  padding: 10px 12px 12px;
  input { flex: 1; min-width: 0; min-height: 46px; padding: 0 16px; border-radius: 999px; border: 1px solid ${({ theme }) => theme.colors.line}; background: #fff; &:focus { outline: none; border-color: ${({ theme }) => theme.colors.purple}; box-shadow: 0 0 0 3px rgba(111,62,144,.15); } }
  button { width: 46px; height: 46px; flex-shrink: 0; border-radius: 50%; display: grid; place-items: center; color: #fff; background: ${({ theme }) => theme.gradient}; svg { width: 19px; height: 19px; } &:disabled { opacity: .5; } }
`;

export function Luna() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [tip, setTip] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(0);

  // Mostra o balão "Fale com a Luna" por alguns segundos na primeira abertura
  useEffect(() => {
    const t1 = setTimeout(() => setTip(true), 2500);
    const t2 = setTimeout(() => setTip(false), 6500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  useEffect(() => { endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" }); }, [msgs.length, typing]);

  useEffect(() => {
    if (!open) return;
    if (msgs.length === 0) reply();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  function reply() {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { id: ++idRef.current, from: "luna", text: LUNA_REPLY, cta: true }]);
    }, 1100);
  }

  const send = (t: string) => {
    const v = t.trim();
    if (!v || typing) return;
    setMsgs((m) => [...m, { id: ++idRef.current, from: "user", text: [v] }]);
    setText("");
    reply();
  };

  return (
    <>
      {!open && (
        <Fab onClick={() => { setOpen(true); setTip(false); }} aria-label="Abrir a Luna, assistente virtual" aria-haspopup="dialog">
          <LunaRobot size={40} />
          {tip && <span className="tip">Olá! Eu sou a Luna 👋</span>}
        </Fab>
      )}
      {open && (
        <Panel role="dialog" aria-modal="false" aria-label="Luna, assistente virtual">
          <header>
            <LunaRobot size={42} />
            <div className="who"><b>Luna</b><small><i aria-hidden /> Assistente virtual da Keep Clin</small></div>
            <IconBtn onClick={() => setOpen(false)} aria-label="Fechar a Luna"><FiX /></IconBtn>
          </header>
          <Msgs aria-live="polite">
            {msgs.map((m) => (
              <Bubble key={m.id} $me={m.from === "user"}>
                {m.from === "luna" && <LunaRobot size={28} />}
                <div className="b">
                  {m.text.map((p, i) => <p key={i}>{p}</p>)}
                  {m.cta && <a className="cta" href={WA} target="_blank" rel="noopener noreferrer"><FaWhatsapp aria-hidden /> Quero a Keep Clin</a>}
                </div>
              </Bubble>
            ))}
            {typing && <Typing aria-label="Luna está digitando"><LunaRobot size={28} /><div className="b"><i /><i /><i /></div></Typing>}
            <div ref={endRef} />
          </Msgs>
          <Sugs aria-label="Sugestões">
            {suggestions.map((s) => <button key={s} type="button" onClick={() => send(s)}>{s}</button>)}
          </Sugs>
          <Form onSubmit={(e) => { e.preventDefault(); send(text); }}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Pergunte algo para a Luna" aria-label="Mensagem para a Luna" />
            <button type="submit" disabled={!text.trim() || typing} aria-label="Enviar"><FiSend /></button>
          </Form>
        </Panel>
      )}
    </>
  );
}
