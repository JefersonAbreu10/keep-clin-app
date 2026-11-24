"use client";

import { useEffect, useState, type ReactNode } from "react";
import styled, { keyframes } from "styled-components";
import {
  FiGrid, FiUsers, FiCalendar, FiMessageCircle, FiTrendingUp, FiDollarSign, FiFileText,
  FiBarChart2, FiShield, FiZap, FiInfo, FiMoreHorizontal, FiX, FiRotateCcw, FiExternalLink,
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
  { key: "automacao", label: "Automação e notificações", short: "Automação", Icon: FiZap, group: "Configurações" },
  { key: "sobre", label: "Sobre esta demonstração", short: "Sobre", Icon: FiInfo, group: "Configurações" },
];

const bottomKeys: RouteKey[] = ["painel", "agenda", "atendimento", "vendas"];

/* ---------- estilos ---------- */

const Wrap = styled.div`
  min-height: 100svh;
  ${({ theme }) => theme.bp.lg} { display: grid; grid-template-columns: 264px 1fr; }
`;

const Side = styled.aside`
  display: none;
  ${({ theme }) => theme.bp.lg} {
    display: flex;
    flex-direction: column;
    position: sticky;
    top: 0;
    height: 100svh;
    padding: 20px 14px;
    background: #FFFFFF;
    border-right: 1px solid ${({ theme }) => theme.colors.line};
    color: ${({ theme }) => theme.colors.text};
    overflow-y: auto;
  }
`;

const Brand = styled.a`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 8px 18px;
  b { font-size: 19px; color: ${({ theme }) => theme.colors.ink}; letter-spacing: -.02em; }
  b span { font-weight: 300; }
  small { display: block; font-size: 12px; color: ${({ theme }) => theme.colors.muted}; margin-top: -2px; }
`;

const Group = styled.p`
  margin: 14px 10px 6px;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: .1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.muted};
`;

const SideLink = styled.a`
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
  padding: 9px 12px;
  border-radius: 12px;
  font-size: 14.5px;
  font-weight: 500;
  line-height: 1.3;
  transition: background .2s, color .2s;
  svg { width: 19px; height: 19px; flex-shrink: 0; }
  svg { color: ${({ theme }) => theme.colors.muted}; }
  @media (hover: hover) { &:hover { background: ${({ theme }) => theme.colors.bg}; color: ${({ theme }) => theme.colors.ink}; } }
  &[aria-current="page"] {
    color: ${({ theme }) => theme.colors.purple};
    font-weight: 600;
    background: ${({ theme }) => theme.gradientSoft};
    box-shadow: inset 3px 0 0 #EC9453;
    svg { color: ${({ theme }) => theme.colors.purple}; }
  }
  .dot { margin-left: auto; min-width: 20px; height: 20px; padding: 0 6px; border-radius: 10px; display: grid; place-items: center; font-size: 11.5px; font-weight: 700; color: #fff; background: #E5484D; }
`;

const DemoCard = styled.div`
  margin-top: auto;
  padding: 14px;
  border-radius: 16px;
  background: ${({ theme }) => theme.gradientSoft};
  border: 1px solid ${({ theme }) => theme.colors.line};
  font-size: 13px;
  line-height: 1.45;
  color: ${({ theme }) => theme.colors.text};
  b { display: block; color: ${({ theme }) => theme.colors.ink}; margin-bottom: 4px; }
  button { margin-top: 10px; display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: ${({ theme }) => theme.colors.purple}; min-height: 32px; }
  svg { width: 15px; height: 15px; }
`;

const Main = styled.main`
  min-width: 0;
  padding: 0 14px calc(92px + env(safe-area-inset-bottom, 0px));
  ${({ theme }) => theme.bp.md} { padding: 0 24px 100px; }
  ${({ theme }) => theme.bp.lg} { padding: 0 32px 40px; }
`;

const Top = styled.header`
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 -14px 14px;
  padding: calc(8px + env(safe-area-inset-top, 0px)) 14px 8px;
  background: rgba(248, 243, 240, .88);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid ${({ theme }) => theme.colors.line};
  ${({ theme }) => theme.bp.md} { margin: 0 -24px 20px; padding: 12px 24px; }
  ${({ theme }) => theme.bp.lg} { margin: 0 -32px 24px; padding: 14px 32px; }
  .title { flex: 1; min-width: 0; }
  .title b { display: block; font-size: 15px; color: ${({ theme }) => theme.colors.ink}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .title small { display: block; font-size: 12px; color: ${({ theme }) => theme.colors.muted}; }
  .mobile-logo { ${({ theme }) => theme.bp.lg} { display: none; } }
`;

const DemoPill = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 34px;
  padding: 0 12px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  color: #8F4A17;
  background: #FCEBDD;
  white-space: nowrap;
  i { width: 7px; height: 7px; border-radius: 50%; background: #EC9453; }
`;

const User = styled.div`
  display: none;
  ${({ theme }) => theme.bp.md} {
    display: flex;
    align-items: center;
    gap: 10px;
    padding-left: 12px;
    border-left: 1px solid ${({ theme }) => theme.colors.line};
    font-size: 13px;
    b { display: block; color: ${({ theme }) => theme.colors.ink}; font-size: 14px; }
    span { color: ${({ theme }) => theme.colors.muted}; }
  }
`;

const Bottom = styled.nav`
  position: fixed;
  left: 0; right: 0; bottom: 0;
  z-index: 60;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  padding: 6px 6px calc(6px + env(safe-area-inset-bottom, 0px));
  background: rgba(255, 255, 255, .94);
  backdrop-filter: blur(16px);
  border-top: 1px solid ${({ theme }) => theme.colors.line};
  ${({ theme }) => theme.bp.lg} { display: none; }
  a, button {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    min-height: 54px;
    border-radius: 14px;
    font-size: 11.5px;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.muted};
    svg { width: 22px; height: 22px; }
    &[aria-current="page"] { color: ${({ theme }) => theme.colors.purple}; }
    &[aria-current="page"]::before {
      content: ""; position: absolute; top: 0; width: 28px; height: 3px; border-radius: 0 0 3px 3px;
      background: ${({ theme }) => theme.gradient};
    }
  }
  .dot { position: absolute; top: 6px; left: calc(50% + 6px); min-width: 17px; height: 17px; padding: 0 4px; border-radius: 9px; font-size: 10.5px; display: grid; place-items: center; color: #fff; background: #E5484D; }
`;

const slide = keyframes`from{transform:translateY(100%)}to{transform:none}`;
const MoreSheet = styled.div`
  position: fixed;
  inset: 0;
  z-index: 90;
  display: flex;
  align-items: flex-end;
  background: rgba(36, 21, 47, .45);
  ${({ theme }) => theme.bp.lg} { display: none; }
  .sheet {
    width: 100%;
    max-height: 86svh;
    overflow-y: auto;
    padding: 10px 16px calc(20px + env(safe-area-inset-bottom, 0px));
    border-radius: 24px 24px 0 0;
    background: #fff;
    animation: ${slide} .25s cubic-bezier(.2,.8,.2,1);
  }
  .head { display: flex; align-items: center; justify-content: space-between; padding: 6px 0 8px; h2 { font-size: 18px; } }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .grid a {
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
    min-height: 92px; padding: 10px 6px; border-radius: 16px; text-align: center;
    font-size: 13px; font-weight: 600; color: ${({ theme }) => theme.colors.ink};
    background: ${({ theme }) => theme.colors.bg}; border: 1px solid ${({ theme }) => theme.colors.line};
    svg { width: 24px; height: 24px; color: ${({ theme }) => theme.colors.purple}; }
    &[aria-current="page"] { border-color: ${({ theme }) => theme.colors.purple}; background: ${({ theme }) => theme.colors.blueSoft}; }
  }
  .reset { margin-top: 14px; width: 100%; min-height: 46px; display: flex; align-items: center; justify-content: center; gap: 8px; border-radius: 14px; font-weight: 600; font-size: 14px; color: ${({ theme }) => theme.colors.muted}; background: ${({ theme }) => theme.colors.soft}; svg { width: 16px; height: 16px; } }
`;

const Toast = styled.div`
  position: fixed;
  left: 50%;
  bottom: calc(84px + env(safe-area-inset-bottom, 0px));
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
  ${({ theme }) => theme.bp.lg} { bottom: 28px; }
`;

/* ---------- componente ---------- */

export function Shell({ route, children }: { route: RouteKey; children: ReactNode }) {
  const { chats, reset, toast, toastMsg } = useStore();
  const [more, setMore] = useState(false);
  const current = routes.find((r) => r.key === route)!;
  const unread = (k: "atendimento" | "vendas") => chats.filter((c) => c.kind === k).reduce((s, c) => s + c.unread, 0);
  const badge = (k: RouteKey) => (k === "atendimento" || k === "vendas" ? unread(k) : 0);

  useEffect(() => { setMore(false); }, [route]);
  useEffect(() => {
    if (!more) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMore(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [more]);

  const today = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const doReset = () => { reset(); toast("Demonstração restaurada"); };
  let lastGroup = "";

  return (
    <Wrap>
      <Side aria-label="Menu principal">
        <Brand href="#painel">
          <LogoMark $size={38}>K</LogoMark>
          <div><b>Keep <span>Clin</span></b><small>Clínica Bem Viver</small></div>
        </Brand>
        <nav>
          {routes.map((r) => {
            const g = r.group !== lastGroup ? (lastGroup = r.group) : null;
            return (
              <div key={r.key}>
                {g && <Group>{g}</Group>}
                <SideLink href={`#${r.key}`} aria-current={route === r.key ? "page" : undefined}>
                  <r.Icon aria-hidden /> {r.label}
                  {badge(r.key) > 0 && <span className="dot" aria-label={`${badge(r.key)} não lidas`}>{badge(r.key)}</span>}
                </SideLink>
              </div>
            );
          })}
        </nav>
        <DemoCard>
          <b>Versão demonstrativa</b>
          Os dados são fictícios. Criamos o aplicativo sob medida para a rotina da sua clínica.
          <button onClick={doReset}><FiRotateCcw aria-hidden /> Restaurar dados de exemplo</button>
        </DemoCard>
      </Side>

      <Main>
        <Top>
          <span className="mobile-logo"><LogoMark $size={34}>K</LogoMark></span>
          <div className="title">
            <b>{current.label}</b>
            <small>{today}</small>
          </div>
          <DemoPill href="#sobre"><i aria-hidden /> Demonstração</DemoPill>
          <User>
            <span style={{ display: "grid", placeItems: "center", width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#EC9453,#BA726C 50%,#6F3E90)", color: "#fff", fontWeight: 700, fontSize: 13 }}>RL</span>
            <div><b>Dra. Renata</b><span>Administradora</span></div>
          </User>
        </Top>
        {children}
      </Main>

      <Bottom aria-label="Navegação">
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
        <button onClick={() => setMore(true)} aria-haspopup="dialog" aria-current={!bottomKeys.includes(route) ? "page" : undefined}>
          <FiMoreHorizontal aria-hidden /> Mais
        </button>
      </Bottom>

      {more && (
        <MoreSheet onMouseDown={(e) => e.target === e.currentTarget && setMore(false)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label="Todos os módulos">
            <div className="head">
              <h2>Módulos</h2>
              <IconBtn onClick={() => setMore(false)} aria-label="Fechar"><FiX /></IconBtn>
            </div>
            <div className="grid">
              {routes.map((r) => (
                <a key={r.key} href={`#${r.key}`} aria-current={route === r.key ? "page" : undefined}>
                  <r.Icon aria-hidden /> {r.short}
                </a>
              ))}
            </div>
            <button className="reset" onClick={doReset}><FiRotateCcw aria-hidden /> Restaurar dados de exemplo</button>
            <a className="reset" style={{ marginTop: 8 }} href="https://linktr.ee/keep.clin.ai" target="_blank" rel="noopener noreferrer"><FiExternalLink aria-hidden /> Voltar para a Keep Clin</a>
          </div>
        </MoreSheet>
      )}

      {toastMsg && <Toast role="status">{toastMsg}</Toast>}
    </Wrap>
  );
}
