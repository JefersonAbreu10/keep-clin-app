"use client";

import { useEffect, useState, type ReactNode } from "react";
import styled, { keyframes } from "styled-components";
import {
  FiGrid, FiUsers, FiCalendar, FiMessageCircle, FiTrendingUp, FiDollarSign, FiFileText,
  FiBarChart2, FiShield, FiZap, FiInfo, FiMenu, FiX, FiRotateCcw, FiExternalLink,
} from "react-icons/fi";
import { LogoMark, IconBtn } from "./ui";
import { useStore } from "@/lib/store";
import type { IconType } from "react-icons";

export type RouteKey =
  | "painel" | "pacientes" | "agenda" | "atendimento" | "vendas" | "financeiro"
  | "prontuarios" | "relatorios" | "equipe" | "automacao" | "sobre";

export const routes: { key: RouteKey; label: string; short: string; Icon: IconType; group: string }[] = [
  { key: "painel", label: "Gestão e indicadores", short: "Painel", Icon: FiGrid, group: "Gestão" },
  { key: "pacientes", label: "Pacientes", short: "Pacientes", Icon: FiUsers, group: "Gestão" },
  { key: "agenda", label: "Agendamentos", short: "Agenda", Icon: FiCalendar, group: "Gestão" },
  { key: "atendimento", label: "Atendimento", short: "Atendimento", Icon: FiMessageCircle, group: "WhatsApp" },
  { key: "vendas", label: "Vendas", short: "Vendas", Icon: FiTrendingUp, group: "WhatsApp" },
  { key: "financeiro", label: "Financeiro", short: "Financeiro", Icon: FiDollarSign, group: "Clínica" },
  { key: "prontuarios", label: "Prontuários", short: "Prontuários", Icon: FiFileText, group: "Clínica" },
  { key: "relatorios", label: "Relatórios", short: "Relatórios", Icon: FiBarChart2, group: "Clínica" },
  { key: "equipe", label: "Equipe e acessos", short: "Equipe", Icon: FiShield, group: "Configurações" },
  { key: "automacao", label: "Automação", short: "Automação", Icon: FiZap, group: "Configurações" },
  { key: "sobre", label: "Sobre a demonstração", short: "Sobre", Icon: FiInfo, group: "Configurações" },
];

const bottomKeys: RouteKey[] = ["painel", "pacientes", "agenda", "atendimento", "vendas"];

/* ---------- estrutura ---------- */

const Wrap = styled.div`
  min-height: 100vh;
  min-height: 100svh;
  ${({ theme }) => theme.bp.lg} {
    display: grid;
    grid-template-columns: 236px minmax(0, 1fr);
    height: 100vh;
    height: 100svh;
    overflow: hidden;
  }
  ${({ theme }) => theme.bp.xl} { grid-template-columns: 252px minmax(0, 1fr); }
`;

const Side = styled.aside`
  display: none;
  ${({ theme }) => theme.bp.lg} {
    display: flex;
    flex-direction: column;
    height: 100vh;
    height: 100svh;
    padding: 16px 12px 14px;
    background: #fff;
    border-right: 1px solid ${({ theme }) => theme.colors.line};
    overflow-y: auto;
    scrollbar-width: thin;
  }
`;

/* Itens do menu (usados no menu lateral e no menu hambúrguer) */
const Brand = styled.a`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 2px 8px 12px;
  b { font-size: 18px; color: ${({ theme }) => theme.colors.ink}; letter-spacing: -.02em; }
  b span { font-weight: 300; }
  small { display: block; font-size: 12px; color: ${({ theme }) => theme.colors.muted}; margin-top: -2px; }
`;

const Group = styled.p`
  margin: 10px 10px 4px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.muted};
`;

const NavLink = styled.a`
  display: flex;
  align-items: center;
  gap: 11px;
  min-height: 40px;
  padding: 7px 12px;
  border-radius: 12px;
  font-size: 14.5px;
  font-weight: 500;
  line-height: 1.25;
  color: ${({ theme }) => theme.colors.text};
  transition: background .15s, color .15s;
  svg { width: 19px; height: 19px; flex-shrink: 0; color: ${({ theme }) => theme.colors.muted}; }
  @media (hover: hover) { &:hover { background: ${({ theme }) => theme.colors.bg}; color: ${({ theme }) => theme.colors.ink}; } }
  &[aria-current="page"] {
    color: ${({ theme }) => theme.colors.purple};
    font-weight: 600;
    background: ${({ theme }) => theme.gradientSoft};
    box-shadow: inset 3px 0 0 #EC9453;
    svg { color: ${({ theme }) => theme.colors.purple}; }
  }
  .dot { margin-left: auto; min-width: 20px; height: 20px; padding: 0 6px; border-radius: 10px; display: grid; place-items: center; font-size: 11.5px; font-weight: 700; color: #fff; background: #C9353A; }
`;

const DemoCard = styled.div`
  margin-top: auto;
  padding: 12px;
  border-radius: 14px;
  background: ${({ theme }) => theme.gradientSoft};
  border: 1px solid ${({ theme }) => theme.colors.line};
  font-size: 12.5px;
  line-height: 1.4;
  color: ${({ theme }) => theme.colors.text};
  b { display: block; color: ${({ theme }) => theme.colors.ink}; margin-bottom: 2px; font-size: 13px; }
  button { margin-top: 6px; display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 600; color: ${({ theme }) => theme.colors.purple}; min-height: 32px; }
  svg { width: 14px; height: 14px; }
`;

const Main = styled.main`
  min-width: 0;
  padding: 0 14px calc(150px + env(safe-area-inset-bottom, 0px));
  ${({ theme }) => theme.bp.md} { padding: 0 22px 150px; }
  @media (max-width: 359px) { padding-left: 10px; padding-right: 10px; }
  ${({ theme }) => theme.bp.lg} {
    display: flex;
    flex-direction: column;
    height: 100vh;
    height: 100svh;
    min-height: 0;
    padding: 0 22px 18px;
  }
  ${({ theme }) => theme.bp.xl} { padding: 0 28px 20px; }
`;

const Content = styled.div`
  ${({ theme }) => theme.bp.lg} {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow-y: auto; /* só em telas muito baixas */
    scrollbar-width: thin;
  }
`;

const Top = styled.header`
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 -14px 14px;
  padding: calc(6px + env(safe-area-inset-top, 0px)) 10px 6px;
  background: rgba(248, 243, 240, .9);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid ${({ theme }) => theme.colors.line};
  @media (max-width: 359px) { margin: 0 -10px 12px; padding-left: 6px; padding-right: 6px; gap: 4px; }
  ${({ theme }) => theme.bp.md} { margin: 0 -22px 16px; padding: 10px 22px; }
  ${({ theme }) => theme.bp.lg} { position: static; flex-shrink: 0; margin: 0 -22px 14px; padding: 10px 22px; min-height: 60px; }
  ${({ theme }) => theme.bp.xl} { margin: 0 -28px 16px; padding: 10px 28px; }
  .menu { ${({ theme }) => theme.bp.lg} { display: none; } }
  .title { flex: 1; min-width: 0; }
  .title b { display: block; font-size: 15px; color: ${({ theme }) => theme.colors.ink}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .title small { display: block; font-size: 12px; color: ${({ theme }) => theme.colors.muted}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .title small::first-letter { text-transform: uppercase; }
`;

const DemoPill = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 12px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  color: #8F4A17;
  background: #FCEBDD;
  white-space: nowrap;
  i { width: 7px; height: 7px; border-radius: 50%; background: #EC9453; flex-shrink: 0; }
  .s { display: none; }
  @media (max-width: 400px) { .l { display: none; } .s { display: inline; } padding: 0 10px; }
`;

const User = styled.div`
  display: none;
  ${({ theme }) => theme.bp.md} {
    display: flex;
    align-items: center;
    gap: 10px;
    padding-left: 12px;
    border-left: 1px solid ${({ theme }) => theme.colors.line};
    font-size: 12.5px;
    b { display: block; color: ${({ theme }) => theme.colors.ink}; font-size: 13.5px; }
    span { color: ${({ theme }) => theme.colors.muted}; }
    .av { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; color: #fff; font-weight: 700; font-size: 13px; background: ${({ theme }) => theme.gradient}; }
  }
`;

/* Barra inferior (celular e tablet) */
const Bottom = styled.nav`
  position: fixed;
  left: 0; right: 0; bottom: 0;
  z-index: 60;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  padding: 4px 4px calc(4px + env(safe-area-inset-bottom, 0px));
  background: rgba(255, 255, 255, .95);
  backdrop-filter: blur(16px);
  border-top: 1px solid ${({ theme }) => theme.colors.line};
  ${({ theme }) => theme.bp.lg} { display: none; }
  a {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    min-height: 56px;
    border-radius: 14px;
    font-size: 11.5px;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.muted};
    svg { width: 22px; height: 22px; }
    @media (max-width: 359px) { font-size: 10.5px; letter-spacing: -.01em; }
    &[aria-current="page"] { color: ${({ theme }) => theme.colors.purple}; }
    &[aria-current="page"]::before {
      content: ""; position: absolute; top: 0; width: 28px; height: 3px; border-radius: 0 0 3px 3px;
      background: ${({ theme }) => theme.gradient};
    }
  }
  .dot { position: absolute; top: 5px; left: calc(50% + 6px); min-width: 17px; height: 17px; padding: 0 4px; border-radius: 9px; font-size: 10.5px; display: grid; place-items: center; color: #fff; background: #C9353A; }
`;

/* Menu hambúrguer (gaveta lateral) */
const fade = keyframes`from{opacity:0}to{opacity:1}`;
const slideIn = keyframes`from{transform:translateX(-100%)}to{transform:none}`;
const Drawer = styled.div`
  position: fixed;
  inset: 0;
  z-index: 95;
  background: rgba(36, 21, 47, .42);
  animation: ${fade} .2s ease;
  ${({ theme }) => theme.bp.lg} { display: none; }
  .panel {
    position: absolute;
    top: 0; bottom: 0; left: 0;
    width: min(86vw, 330px);
    display: flex;
    flex-direction: column;
    padding: calc(12px + env(safe-area-inset-top, 0px)) 12px calc(14px + env(safe-area-inset-bottom, 0px));
    background: #fff;
    box-shadow: ${({ theme }) => theme.shadow.lg};
    overflow-y: auto;
    overscroll-behavior: contain;
    animation: ${slideIn} .25s cubic-bezier(.2,.8,.2,1);
  }
  .head { display: flex; align-items: center; justify-content: space-between; }
  .foot { margin-top: 14px; display: grid; gap: 8px; }
  .foot button, .foot a { min-height: 44px; display: flex; align-items: center; justify-content: center; gap: 8px; border-radius: 12px; font-size: 14px; font-weight: 600; color: ${({ theme }) => theme.colors.text}; background: ${({ theme }) => theme.colors.bg}; svg { width: 16px; height: 16px; } }
`;

const Toast = styled.div`
  position: fixed;
  left: 50%;
  bottom: calc(80px + env(safe-area-inset-bottom, 0px));
  z-index: 120;
  transform: translateX(-50%);
  max-width: calc(100vw - 32px);
  padding: 12px 18px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.ink};
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  box-shadow: ${({ theme }) => theme.shadow.lg};
  @media (max-width: 1079px) { left: 14px; right: 82px; transform: none; max-width: none; bottom: calc(84px + env(safe-area-inset-bottom, 0px)); }
  ${({ theme }) => theme.bp.lg} { bottom: 24px; }
`;

/* ---------- componente ---------- */

export function Shell({ route, children }: { route: RouteKey; children: ReactNode }) {
  const { chats, reset, toast, toastMsg } = useStore();
  const [menu, setMenu] = useState(false);
  const current = routes.find((r) => r.key === route)!;
  const unread = (k: "atendimento" | "vendas") => chats.filter((c) => c.kind === k).reduce((s, c) => s + c.unread, 0);
  const badge = (k: RouteKey) => (k === "atendimento" || k === "vendas" ? unread(k) : 0);

  useEffect(() => { setMenu(false); }, [route]);
  useEffect(() => {
    if (!menu) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [menu]);

  const today = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const doReset = () => { reset(); toast("Demonstração restaurada"); };

  const nav = (
    <nav aria-label="Módulos">
      {routes.map((r, i) => (
        <div key={r.key}>
          {(i === 0 || routes[i - 1].group !== r.group) && <Group>{r.group}</Group>}
          <NavLink href={`#${r.key}`} aria-current={route === r.key ? "page" : undefined}>
            <r.Icon aria-hidden /> {r.label}
            {badge(r.key) > 0 && <span className="dot" aria-label={`${badge(r.key)} não lidas`}>{badge(r.key)}</span>}
          </NavLink>
        </div>
      ))}
    </nav>
  );

  const brand = (
    <Brand href="#painel">
      <LogoMark $size={36}>K</LogoMark>
      <b>Keep <span>Clin</span></b>
    </Brand>
  );

  return (
    <Wrap>
      <Side aria-label="Menu principal">
        {brand}
        {nav}
        <DemoCard>
          <b>Versão demonstrativa</b>
          Dados fictícios. Criamos o aplicativo sob medida para a sua clínica.
          <button onClick={doReset}><FiRotateCcw aria-hidden /> Restaurar exemplo</button>
        </DemoCard>
      </Side>

      <Main>
        <Top>
          <IconBtn className="menu" onClick={() => setMenu(true)} aria-label="Abrir menu" aria-haspopup="dialog" aria-expanded={menu}><FiMenu /></IconBtn>
          <div className="title">
            <b>{current.label}</b>
            <small>{today}</small>
          </div>
          <DemoPill href="#sobre" aria-label="Demonstração: saiba mais"><i aria-hidden /><span className="l">Demonstração</span><span className="s">Demo</span></DemoPill>
          <User>
            <span className="av">RL</span>
            <div><b>Dra. Renata</b><span>Administradora</span></div>
          </User>
        </Top>
        <Content>{children}</Content>
      </Main>

      <Bottom aria-label="Atalhos">
        {bottomKeys.map((k) => {
          const r = routes.find((x) => x.key === k)!;
          return (
            <a key={k} href={`#${k}`} aria-current={route === k ? "page" : undefined}>
              <r.Icon aria-hidden />
              {r.short}
              {badge(k) > 0 && <span className="dot" aria-label={`${badge(k)} não lidas`}>{badge(k)}</span>}
            </a>
          );
        })}
      </Bottom>

      {menu && (
        <Drawer onMouseDown={(e) => e.target === e.currentTarget && setMenu(false)}>
          <div className="panel" role="dialog" aria-modal="true" aria-label="Menu">
            <div className="head">
              {brand}
              <IconBtn onClick={() => setMenu(false)} aria-label="Fechar menu"><FiX /></IconBtn>
            </div>
            {nav}
            <div className="foot">
              <button onClick={doReset}><FiRotateCcw aria-hidden /> Restaurar dados de exemplo</button>
              <a href="https://linktr.ee/keep.clin.ai" target="_blank" rel="noopener noreferrer"><FiExternalLink aria-hidden /> Conhecer a Keep Clin</a>
            </div>
          </div>
        </Drawer>
      )}

      {toastMsg && <Toast role="status">{toastMsg}</Toast>}
    </Wrap>
  );
}
