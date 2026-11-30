"use client";

import { createGlobalStyle } from "styled-components";

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root { color-scheme: light; }
  @media (prefers-color-scheme: dark) { :root { color-scheme: light; } html, body { background-color: #F8F3F0; color: #3F3049; } }
  html { color-scheme: light; -webkit-text-size-adjust: 100%; -webkit-tap-highlight-color: transparent; }
  body {
    font-family: var(--font-poppins), system-ui, -apple-system, "Segoe UI", sans-serif;
    background: ${({ theme }) => theme.colors.bg};
    color: ${({ theme }) => theme.colors.text};
    line-height: 1.5;
    font-size: 15px;
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }
  img, svg { display: block; max-width: 100%; }
  a { color: inherit; text-decoration: none; -webkit-touch-callout: none; touch-action: manipulation; }
  [role="button"], label, summary, input, select, textarea { touch-action: manipulation; }
  button, input, select, textarea { font: inherit; color: inherit; }
  button { cursor: pointer; -webkit-tap-highlight-color: transparent; border: 0; background: none; touch-action: manipulation; -webkit-appearance: none; appearance: none; }
  ul, ol { list-style: none; }
  h1, h2, h3, h4 { color: ${({ theme }) => theme.colors.ink}; line-height: 1.25; letter-spacing: -0.01em; }
  input, select, textarea { font-size: 16px; } /* evita zoom automático no iPhone */
  /* Safari (iPhone): remove o visual nativo que quebra larguras, sombras e cantos */
  input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="file"]), select, textarea {
    -webkit-appearance: none; appearance: none; min-width: 0; max-width: 100%; border-radius: 12px;
  }
  input[type="search"]::-webkit-search-decoration, input[type="search"]::-webkit-search-cancel-button { -webkit-appearance: none; }
  /* data e hora no iOS ignoram a largura e estouram o layout */
  input[type="date"], input[type="time"], input[type="datetime-local"] { display: block; width: 100%; min-height: 46px; line-height: 1.2; }
  input::-webkit-date-and-time-value { text-align: left; min-height: 1.2em; }
  select {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5 6 6.5l5-5' fill='none' stroke='%23675873' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") !important;
    background-repeat: no-repeat !important; background-position: right 14px center !important; padding-right: 38px !important;
  }
  input[type="checkbox"], input[type="radio"] { width: 20px; height: 20px; flex-shrink: 0; }
  :focus-visible { outline: 3px solid ${({ theme }) => theme.colors.orange}; outline-offset: 2px; border-radius: 8px; }
  ::selection { background: rgba(236, 148, 83, .3); }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
  }
`;
