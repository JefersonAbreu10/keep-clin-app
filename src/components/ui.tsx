"use client";

import { cloneElement, isValidElement, useEffect, useId, useRef, type ReactElement, type ReactNode } from "react";
import styled, { css, keyframes } from "styled-components";
import { FiX, FiSearch } from "react-icons/fi";
import type { Light } from "@/data/mock";

/* ---------- Layout ---------- */

export const Page = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
  ${({ theme }) => theme.bp.md} { gap: 16px; }
  ${({ theme }) => theme.bp.lg} { height: 100%; min-height: 0; gap: 14px; }
`;

/* No computador, ocupa o espaço que sobra da tela (sem rolar a página). */
export const Fill = styled.div<{ $cols?: string; $gap?: number }>`
  display: grid;
  gap: ${({ $gap = 14 }) => $gap}px;
  min-width: 0;
  ${({ theme }) => theme.bp.lg} {
    flex: 1;
    min-height: 0;
    ${({ $cols }) => ($cols ? `grid-template-columns: ${$cols};` : "")}
    > * { min-height: 0; }
  }
`;

/* Lista que rola por dentro do quadro no computador. */
export const Scroll = styled.div.attrs({ tabIndex: 0 })`
  min-width: 0;
  ${({ theme }) => theme.bp.lg} {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    margin-right: -6px;
    padding-right: 6px;
    scrollbar-width: thin;
    scrollbar-color: #D9CED4 transparent;
  }
`;

const HeadWrap = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  h1 { font-size: 22px; ${({ theme }) => theme.bp.md} { font-size: 26px; } ${({ theme }) => theme.bp.lg} { font-size: 23px; } }
  p { margin-top: 2px; font-size: 14px; color: ${({ theme }) => theme.colors.muted}; }
  ${({ theme }) => theme.bp.lg} { flex-shrink: 0; }
  .actions { display: flex; gap: 8px; flex-wrap: wrap; }
`;

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <HeadWrap>
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children && <div className="actions">{children}</div>}
    </HeadWrap>
  );
}

export const Card = styled.section<{ $pad?: number; $fill?: boolean }>`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.line};
  border-radius: ${({ theme }) => theme.radius.lg};
  box-shadow: ${({ theme }) => theme.shadow.sm};
  padding: ${({ $pad = 16 }) => $pad}px;
  min-width: 0;
  ${({ theme }) => theme.bp.md} { padding: ${({ $pad = 16 }) => $pad + 2}px; }
  ${({ theme, $fill }) => $fill && css`${theme.bp.lg} { display: flex; flex-direction: column; min-height: 0; overflow: hidden; }`}
`;

export const CardHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  flex-shrink: 0;
  h2, h3 { font-size: 16px; }
  small { font-size: 13px; color: ${({ theme }) => theme.colors.muted}; }
`;

export const Grid = styled.div<{ $min?: number; $gap?: number }>`
  display: grid;
  gap: ${({ $gap = 12 }) => $gap}px;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, ${({ $min = 240 }) => $min}px), 1fr));
`;

export const Row = styled.div<{ $gap?: number; $wrap?: boolean; $between?: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ $gap = 8 }) => $gap}px;
  ${({ $wrap }) => $wrap && "flex-wrap: wrap;"}
  ${({ $between }) => $between && "justify-content: space-between;"}
  min-width: 0;
`;

export const Muted = styled.span`
  color: ${({ theme }) => theme.colors.muted};
  font-size: 13px;
`;

/* ---------- Botões ---------- */

type BtnVariant = "primary" | "ghost" | "soft" | "danger" | "whatsapp";
export const Button = styled.button<{ $v?: BtnVariant; $sm?: boolean; $block?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: ${({ $sm }) => ($sm ? 38 : 46)}px;
  padding: 0 ${({ $sm }) => ($sm ? 14 : 18)}px;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-weight: 600;
  font-size: ${({ $sm }) => ($sm ? 14 : 15)}px;
  white-space: nowrap;
  transition: transform .15s ease, box-shadow .2s ease, background .2s ease, opacity .2s;
  ${({ $block }) => $block && "width: 100%;"}
  svg { width: 18px; height: 18px; flex-shrink: 0; }
  &:active { transform: scale(.97); }
  &:disabled { opacity: .5; cursor: not-allowed; }
  ${({ $v = "primary", theme }) =>
    $v === "primary" ? css`color: #fff; background: ${theme.gradient}; box-shadow: 0 8px 20px rgba(111,62,144,.25);`
    : $v === "ghost" ? css`color: ${theme.colors.ink}; background: #fff; border: 1px solid ${theme.colors.line}; @media (hover:hover){&:hover{border-color:${theme.colors.orange};}}`
    : $v === "soft" ? css`color: ${theme.colors.purple}; background: ${theme.colors.blueSoft};`
    : $v === "danger" ? css`color: ${theme.colors.red}; background: ${theme.colors.redSoft};`
    : css`color: #fff; background: #0F7A40; box-shadow: 0 8px 20px rgba(15,122,64,.28);`}
`;

export const IconBtn = styled.button`
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 14px;
  color: ${({ theme }) => theme.colors.ink};
  transition: background .2s;
  svg { width: 20px; height: 20px; }
  @media (hover: hover) { &:hover { background: ${({ theme }) => theme.colors.soft}; } }
  &:active { transform: scale(.94); }
`;

/* ---------- Selos ---------- */

type Tone = "green" | "yellow" | "red" | "purple" | "gray" | "orange";
export const Badge = styled.span<{ $t?: Tone }>`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;
  svg { width: 13px; height: 13px; flex-shrink: 0; }
  ${({ $t = "gray", theme }) => {
    const m: Record<Tone, [string, string]> = {
      green: [theme.colors.greenSoft, theme.colors.green],
      yellow: [theme.colors.yellowSoft, theme.colors.yellow],
      red: [theme.colors.redSoft, theme.colors.red],
      purple: [theme.colors.blueSoft, theme.colors.purple],
      orange: ["#FCEBDD", "#8F4A17"],
      gray: [theme.colors.soft, theme.colors.muted],
    };
    return css`background: ${m[$t][0]}; color: ${m[$t][1]};`;
  }}
`;

export const lightInfo: Record<Light, { label: string; color: string; tone: Tone; action: string }> = {
  verde: { label: "Satisfeito", color: "#2BC48A", tone: "green", action: "Manter o relacionamento" },
  amarelo: { label: "Neutro", color: "#F5C04A", tone: "yellow", action: "Encantar" },
  vermelho: { label: "Se afastando", color: "#E5484D", tone: "red", action: "Ligar e reagendar" },
  critico: { label: "Crítico", color: "#7A1F3D", tone: "red", action: "Contato prioritário" },
};

export const LightDot = styled.i<{ $l: Light; $size?: number }>`
  display: inline-block;
  flex-shrink: 0;
  width: ${({ $size = 10 }) => $size}px;
  height: ${({ $size = 10 }) => $size}px;
  border-radius: 50%;
  background: ${({ $l }) => lightInfo[$l].color};
  box-shadow: 0 0 0 3px ${({ $l }) => lightInfo[$l].color}26;
`;

export const Avatar = styled.span<{ $size?: number; $dark?: boolean }>`
  width: ${({ $size = 40 }) => $size}px;
  height: ${({ $size = 40 }) => $size}px;
  flex-shrink: 0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: ${({ $size = 40 }) => Math.round($size * 0.36)}px;
  font-weight: 700;
  color: #fff;
  background: ${({ theme, $dark }) => ($dark ? theme.colors.purpleDark : theme.gradient)};
`;

export const LogoMark = styled.span<{ $size?: number }>`
  width: ${({ $size = 36 }) => $size}px;
  height: ${({ $size = 36 }) => $size}px;
  flex-shrink: 0;
  border-radius: 28%;
  display: grid;
  place-items: center;
  color: #fff;
  font-weight: 700;
  font-size: ${({ $size = 36 }) => Math.round($size * 0.56)}px;
  background: ${({ theme }) => theme.gradient};
  box-shadow: 0 6px 16px rgba(111, 62, 144, .3);
`;

/* ---------- Formulários ---------- */

const FieldWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  label { font-size: 13px; font-weight: 600; color: ${({ theme }) => theme.colors.ink}; }
  input, select, textarea {
    width: 100%;
    min-height: 46px;
    padding: 10px 14px;
    border-radius: 12px;
    border: 1px solid ${({ theme }) => theme.colors.line};
    background: #fff;
    transition: border-color .2s, box-shadow .2s;
    &:focus { outline: none; border-color: ${({ theme }) => theme.colors.purple}; box-shadow: 0 0 0 3px rgba(111,62,144,.15); }
  }
  textarea { resize: vertical; min-height: 92px; line-height: 1.5; }
`;

export function Field({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  const child = isValidElement(children) ? cloneElement(children as ReactElement<{ id?: string }>, { id }) : children;
  return <FieldWrap><label htmlFor={id}>{label}</label>{child}</FieldWrap>;
}

const SearchWrap = styled.label`
  position: relative;
  display: flex;
  flex: 1 1 180px;
  min-width: 180px;
  max-height: 46px;
  svg { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); width: 18px; height: 18px; color: ${({ theme }) => theme.colors.muted}; }
  input {
    width: 100%;
    min-height: 46px;
    padding: 0 14px 0 42px;
    border-radius: ${({ theme }) => theme.radius.pill};
    border: 1px solid ${({ theme }) => theme.colors.line};
    background: #fff;
    &:focus { outline: none; border-color: ${({ theme }) => theme.colors.purple}; box-shadow: 0 0 0 3px rgba(111,62,144,.15); }
  }
`;

export function Search({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <SearchWrap>
      <FiSearch aria-hidden />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </SearchWrap>
  );
}

const SegWrap = styled.div`
  display: inline-flex;
  padding: 4px;
  gap: 2px;
  border-radius: ${({ theme }) => theme.radius.pill};
  @media (max-width: 819px) { flex-wrap: wrap; border-radius: 16px; overflow: visible; button { flex: 1 0 auto; } }
  background: ${({ theme }) => theme.colors.soft};
  overflow-x: auto;
  max-width: 100%;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
  button {
    min-height: 38px;
    padding: 0 14px;
    border-radius: ${({ theme }) => theme.radius.pill};
    font-size: 14px;
    font-weight: 600;
    white-space: nowrap;
    color: ${({ theme }) => theme.colors.muted};
    &[aria-pressed="true"] { background: #fff; color: ${({ theme }) => theme.colors.ink}; box-shadow: ${({ theme }) => theme.shadow.sm}; }
  }
`;

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <SegWrap role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} aria-pressed={value === o.value} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </SegWrap>
  );
}

const ToggleBtn = styled.button<{ $on: boolean }>`
  position: relative;
  width: 52px;
  height: 32px;
  &::before { content: ""; position: absolute; inset: -8px -4px; }
  flex-shrink: 0;
  border-radius: 999px;
  background: ${({ $on, theme }) => ($on ? theme.colors.green : "#D9CED4")};
  transition: background .2s;
  &::after {
    content: "";
    position: absolute;
    top: 3px; left: 3px;
    width: 26px; height: 26px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 2px 6px rgba(0,0,0,.2);
    transform: translateX(${({ $on }) => ($on ? 20 : 0)}px);
    transition: transform .2s;
  }
`;

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <ToggleBtn role="switch" aria-checked={on} aria-label={label} $on={on} onClick={() => onChange(!on)} />;
}

/* ---------- Modal (vira folha inferior no celular) ---------- */

const fade = keyframes`from{opacity:0}to{opacity:1}`;
const up = keyframes`from{transform:translateY(24px);opacity:.4}to{transform:none;opacity:1}`;

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(36, 21, 47, .45);
  -webkit-backdrop-filter: blur(3px);
  backdrop-filter: blur(3px);
  cursor: pointer; /* o iPhone só entende toque em áreas "clicáveis" */
  animation: ${fade} .2s ease;
  ${({ theme }) => theme.bp.md} { align-items: center; padding: 24px; }
`;

const Sheet = styled.div<{ $wide?: boolean }>`
  cursor: auto;
  width: 100%;
  max-height: 92vh;
  max-height: 92svh;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 24px 24px 0 0;
  box-shadow: ${({ theme }) => theme.shadow.lg};
  animation: ${up} .25s cubic-bezier(.2,.8,.2,1);
  padding-bottom: env(safe-area-inset-bottom, 0px);
  ${({ theme }) => theme.bp.md} { max-width: ${({ $wide }) => ($wide ? 760 : 540)}px; border-radius: 24px; max-height: 88vh; }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 14px 14px 10px 20px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.line};
    h2 { font-size: 18px; }
  }
  .body { padding: 18px 20px; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; gap: 14px; }
  footer { padding: 12px 16px 14px; border-top: 1px solid ${({ theme }) => theme.colors.line}; display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap; @media (max-width: 559px) { > * { flex: 1 1 auto; } } }
  @media (max-width: 559px) { .body { padding: 16px; } header { padding-left: 16px; } }
  &::before {
    content: "";
    align-self: center;
    width: 40px; height: 4px; margin-top: 8px;
    border-radius: 4px;
    background: ${({ theme }) => theme.colors.line};
    ${({ theme }) => theme.bp.md} { display: none; }
  }
`;

export function Modal({ title, onClose, children, footer, wide }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    ref.current?.querySelector<HTMLElement>("input, select, textarea, button")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); prev?.focus?.(); };
  }, [onClose]);
  return (
    <Overlay onClick={(e) => e.target === e.currentTarget && onClose()}>
      <Sheet role="dialog" aria-modal="true" aria-labelledby={id} $wide={wide} ref={ref}>
        <header>
          <h2 id={id}>{title}</h2>
          <IconBtn onClick={onClose} aria-label="Fechar"><FiX /></IconBtn>
        </header>
        <div className="body" tabIndex={0}>{children}</div>
        {footer && <footer>{footer}</footer>}
      </Sheet>
    </Overlay>
  );
}

/* ---------- Gráficos leves (SVG) ---------- */

export function Spark({ data, color = "#6F3E90", height = 34 }: { data: number[]; color?: string; height?: number }) {
  if (data.length < 2) data = [data[0] ?? 0, data[0] ?? 0];
  const w = 100, h = height, min = Math.min(...data), max = Math.max(...data);
  const pts = data.map((v, i) => [ (i / (data.length - 1)) * w, h - 3 - ((v - min) / (max - min || 1)) * (h - 6) ]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const gid = useId().replace(/:/g, "");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" width="100%" height={h} aria-hidden>
      <defs><linearGradient id={gid} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".22" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={`${d} L${w},${h} L0,${h} Z`} fill={`url(#${gid})`} />
      <path d={d} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Bars({ data, height = 180, fmt = (v: number) => String(v) }: { data: { label: string; a: number; b?: number }[]; height?: number; fmt?: (v: number) => string }) {
  const max = Math.max(...data.flatMap((d) => [d.a, d.b ?? 0]));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height, paddingTop: 18 }} role="img" aria-label={data.map((d) => `${d.label}: ${fmt(d.a)}${d.b !== undefined ? ` e ${fmt(d.b)}` : ""}`).join("; ")}>
      {data.map((d) => (
        <div key={d.label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%" }}>
          <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 4 }}>
            <div title={fmt(d.a)} style={{ width: d.b !== undefined ? "40%" : "62%", maxWidth: 34, height: `${(d.a / max) * 100}%`, borderRadius: "8px 8px 4px 4px", background: "linear-gradient(180deg,#EC9453,#6F3E90)" }} />
            {d.b !== undefined && <div title={fmt(d.b)} style={{ width: "40%", maxWidth: 34, height: `${(d.b / max) * 100}%`, borderRadius: "8px 8px 4px 4px", background: "#E3D6DE" }} />}
          </div>
          <span style={{ fontSize: 12.5, color: "#675873", fontWeight: 600 }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function Donut({ data, size = 150, center }: { data: { label: string; value: number; color: string }[]; size?: number; center?: ReactNode }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = 42, c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={data.map((d) => `${d.label} ${Math.round((d.value / total) * 100)}%`).join(", ")}>
        <circle cx="50" cy="50" r={r} fill="none" stroke="#F1E8E4" strokeWidth="12" />
        {data.map((d) => {
          const len = (d.value / total) * c;
          const el = <circle key={d.label} cx="50" cy="50" r={r} fill="none" stroke={d.color} strokeWidth="12" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-acc} transform="rotate(-90 50 50)" />;
          acc += len;
          return el;
        })}
      </svg>
      {center && <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center" }}>{center}</div>}
    </div>
  );
}

export const Empty = styled.div`
  padding: 32px 16px;
  text-align: center;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 14px;
`;

export const Table = styled.div`
  width: 100%;
  overflow-x: auto;
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th { text-align: left; font-size: 12.5px; font-weight: 600; color: ${({ theme }) => theme.colors.muted}; padding: 8px 10px; border-bottom: 1px solid ${({ theme }) => theme.colors.line}; white-space: nowrap; }
  td { padding: 12px 10px; border-bottom: 1px solid ${({ theme }) => theme.colors.line}; vertical-align: middle; }
  tr:last-child td { border-bottom: 0; }
`;
