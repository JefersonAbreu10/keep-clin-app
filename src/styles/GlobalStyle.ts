"use client";

import { createGlobalStyle } from "styled-components";

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { -webkit-text-size-adjust: 100%; -webkit-tap-highlight-color: transparent; }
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
  a { color: inherit; text-decoration: none; }
  button, input, select, textarea { font: inherit; color: inherit; }
  button { cursor: pointer; border: 0; background: none; touch-action: manipulation; }
  ul, ol { list-style: none; }
  h1, h2, h3, h4 { color: ${({ theme }) => theme.colors.ink}; line-height: 1.25; letter-spacing: -0.01em; }
  input, select, textarea { font-size: 16px; } /* evita zoom automático no iPhone */
  :focus-visible { outline: 3px solid ${({ theme }) => theme.colors.orange}; outline-offset: 2px; border-radius: 8px; }
  ::selection { background: rgba(236, 148, 83, .3); }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
  }
`;
