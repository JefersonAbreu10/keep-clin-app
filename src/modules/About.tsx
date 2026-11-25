"use client";

import styled from "styled-components";
import { FaWhatsapp } from "react-icons/fa6";
import { FiCheck, FiExternalLink, FiInfo } from "react-icons/fi";
import { Page, Card, Button, LogoMark, Muted } from "@/components/ui";
import { openWelcome } from "@/components/Welcome";

const Hero = styled.section`
  position: relative;
  overflow: hidden;
  padding: 28px 22px;
  border-radius: 24px;
  color: ${({ theme }) => theme.colors.ink};
  background: #fff;
  border: 1px solid ${({ theme }) => theme.colors.line};
  ${({ theme }) => theme.bp.md} { padding: 40px; }
  &::after { content: ""; position: absolute; width: 360px; height: 360px; right: -120px; top: -140px; border-radius: 50%; background: ${({ theme }) => theme.gradient}; opacity: .22; filter: blur(40px); }
  > * { position: relative; z-index: 1; }
  .tag { display: inline-flex; align-items: center; gap: 6px; margin-top: 18px; padding: 6px 12px; border-radius: 999px; font-size: 13px; font-weight: 600; color: #8F4A17; background: #FCEBDD; svg { width: 15px; height: 15px; } }
  h1 { margin-top: 12px; color: ${({ theme }) => theme.colors.ink}; font-size: 26px; max-width: 640px; text-wrap: balance; ${({ theme }) => theme.bp.md} { font-size: 34px; } ${({ theme }) => theme.bp.lg} { font-size: clamp(28px, 2.4vw, 38px); } }
  h1 span { background: ${({ theme }) => theme.gradient}; -webkit-background-clip: text; background-clip: text; color: transparent; }
  p { margin-top: 12px; font-size: 15.5px; line-height: 1.6; color: ${({ theme }) => theme.colors.text}; max-width: 680px; }
  .btns { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }
`;

/* No computador: chamada à esquerda e os dois cartões à direita, sem cortar nada.
   Em telas baixas a área rola em vez de espremer o conteúdo. */
const AboutPage = styled(Page)`
  ${({ theme }) => theme.bp.lg} {
    height: auto;
    min-height: 100%;
    display: grid;
    grid-template-columns: minmax(0, 1.35fr) minmax(300px, 1fr);
    grid-template-rows: auto auto;
    align-content: start;
    > section { grid-row: span 2; align-self: stretch; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; }
  }
  > * { flex-shrink: 0; min-width: 0; }
`;

const Cards = styled.div`
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  ${({ theme }) => theme.bp.lg} { grid-row: span 2; grid-template-columns: 1fr; align-content: start; }
`;

const Feat = styled.li`
  display: flex;
  gap: 10px;
  align-items: flex-start;
  font-size: 14.5px;
  svg { flex-shrink: 0; margin-top: 2px; width: 22px; height: 22px; padding: 4px; border-radius: 50%; color: #fff; background: ${({ theme }) => theme.gradient}; }
`;

const wa = "https://wa.me/5585985398589?text=" + encodeURIComponent("Olá! Testei o aplicativo demonstrativo da Keep Clin e quero um sob medida para a minha clínica.");

export function About() {
  return (
    <AboutPage>
      <Hero>
        <LogoMark $size={52}>K</LogoMark>
        <span className="tag"><FiInfo /> Versão demonstrativa</span>
        <h1>Este é apenas um <span>demonstrativo</span>, de forma simplificada.</h1>
        <p>
          Os pacientes, valores e conversas que você vê aqui são fictícios, e algumas funções, como a conexão do WhatsApp e a
          assinatura, são simuladas. No dia a dia, a Keep Clin cria um aplicativo que se adequa às necessidades e à rotina da sua
          clínica: com os módulos que você usa, os indicadores que importam para você e a sua identidade visual.
        </p>
        <div className="btns">
          <Button $v="whatsapp" as="a" href={wa} target="_blank" rel="noopener noreferrer"><FaWhatsapp /> Quero o meu aplicativo</Button>
          <Button $v="ghost" as="a" href="https://linktr.ee/keep.clin.ai" target="_blank" rel="noopener noreferrer"><FiExternalLink /> Conhecer a Keep Clin</Button>
          <Button $v="soft" onClick={openWelcome}><FiInfo /> O que pode ser automatizado</Button>
        </div>
      </Hero>

      <Cards>
        <Card>
          <h2 style={{ fontSize: 17 }}>No aplicativo sob medida</h2>
          <ul style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {[
              "WhatsApp oficial da clínica conectado de verdade, com várias pessoas atendendo",
              "Módulos criados para a sua rotina, sem o que você não usa",
              "Indicadores e metas do contrato atualizados em tempo real",
              "Prontuário e receituário com assinatura digital",
              "Integração com agenda, financeiro e o que a clínica já usa",
              "Acesso pelo celular e pelo computador, com login para cada pessoa",
            ].map((t) => <Feat key={t}><FiCheck aria-hidden />{t}</Feat>)}
          </ul>
        </Card>
        <Card>
          <h2 style={{ fontSize: 17 }}>Junto com a secretária Keep Clin</h2>
          <p style={{ marginTop: 10, fontSize: 14.5 }}>
            O aplicativo é a ferramenta da nossa secretária humana, 100% comissionada, especialista em vendas e sucesso do cliente.
            Ela usa o método SPIN, acompanha as 12 metas definidas em contrato e o farol de cada paciente.
          </p>
          <Muted style={{ display: "block", marginTop: 12 }}>A gente cresce junto com o seu sucesso.</Muted>
        </Card>
      </Cards>
    </AboutPage>
  );
}
