"use client";

import { useState, type ReactNode } from "react";
import { useServerInsertedHTML } from "next/navigation";
import { ServerStyleSheet, StyleSheetManager, ThemeProvider } from "styled-components";
import { theme } from "@/styles/theme";
import { GlobalStyle } from "@/styles/GlobalStyle";

/*
 * Proteção dos estilos no navegador.
 * Algumas extensões (simuladores de celular, VPNs, tradutores) trocam ou removem
 * a tag <style data-styled> depois que a página carrega. O styled-components
 * continua escrevendo na tag antiga, que já não está na página, e tudo o que é
 * desenhado depois (botões, cartões, telas internas) aparece sem estilo.
 * Aqui guardamos a tag original e, se ela sair da página, colocamos de volta.
 */
if (typeof window !== "undefined" && !(window as unknown as { __kcStyleGuard?: boolean }).__kcStyleGuard) {
  (window as unknown as { __kcStyleGuard?: boolean }).__kcStyleGuard = true;
  const tracked = new Set<HTMLStyleElement>();
  const track = () => document.querySelectorAll<HTMLStyleElement>("style[data-styled]").forEach((el) => tracked.add(el));
  const restore = () => {
    tracked.forEach((el) => {
      if (!el.isConnected) (document.head || document.documentElement).appendChild(el);
    });
    track();
  };
  const touchesStyles = (n: Node) =>
    n.nodeName === "STYLE" || n.nodeName === "HEAD" || (n instanceof Element && !!n.querySelector?.("style[data-styled]"));
  const start = () => {
    track();
    new MutationObserver((records) => {
      if (records.some((r) => [...r.removedNodes, ...r.addedNodes].some(touchesStyles))) queueMicrotask(restore);
    }).observe(document.documentElement, { childList: true, subtree: true });
    window.setInterval(restore, 1500); // reforço caso alguma troca escape do observador
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
}

// Coleta o CSS do styled-components no servidor (App Router) para evitar "flash" sem estilo.
export default function StyledComponentsRegistry({ children }: { children: ReactNode }) {
  const [sheet] = useState(() => new ServerStyleSheet());

  useServerInsertedHTML(() => {
    const styles = sheet.getStyleElement();
    sheet.instance.clearTag();
    return <>{styles}</>;
  });

  const content = (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      {children}
    </ThemeProvider>
  );

  // enableVendorPrefixes: o styled-components v6 não gera mais os prefixos -webkit-
  // por padrão, e o Safari do iPhone ainda depende deles (ex.: backdrop-filter).
  // disableCSSOMInjection: grava as regras como texto dentro da tag <style>, assim elas
  // sobrevivem se uma extensão tirar e devolver a tag (ver a proteção no topo do arquivo).
  if (typeof window !== "undefined") return <StyleSheetManager enableVendorPrefixes disableCSSOMInjection>{content}</StyleSheetManager>;

  return <StyleSheetManager sheet={sheet.instance} enableVendorPrefixes>{content}</StyleSheetManager>;
}
