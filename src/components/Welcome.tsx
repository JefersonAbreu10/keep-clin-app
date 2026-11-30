"use client";

import { useEffect, useState } from "react";
import styled from "styled-components";
import { FaWhatsapp } from "react-icons/fa6";
import { FiCheck, FiZap } from "react-icons/fi";
import { Modal, Button, LogoMark } from "./ui";

export const openWelcome = () => window.dispatchEvent(new Event("keepclin:welcome"));

const automations = [
  "Agendamento automático pelo WhatsApp, 24 horas por dia",
  "Confirmação e lembrete de consultas",
  "Follow-up de leads e de orçamentos que não fecharam",
  "Aviso de falta com reagendamento automático",
  "Retornos programados no prazo certo",
  "Reativação de pacientes inativos (farol do paciente)",
  "Pesquisa de satisfação (NPS e CSAT) após a consulta",
  "Envio de receitas, atestados, exames e orientações",
  "Pré-cadastro e anamnese on-line antes da consulta",
  "Cobrança amigável e lembrete de pagamento com Pix",
  "Fila de espera e encaixes quando um horário vaga",
  "Mensagens de aniversário e datas especiais",
  "Relatórios automáticos e alertas das metas do contrato",
  "Avisos de estoque baixo de insumos",
  "Faturamento de convênios e conciliação financeira",
];

const Top = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  h3 { font-size: 19px; line-height: 1.25; }
`;

const Lead = styled.p`
  font-size: 15px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.text};
  b { color: ${({ theme }) => theme.colors.ink}; }
`;

const Box = styled.div`
  padding: 14px;
  border-radius: 16px;
  background: ${({ theme }) => theme.gradientSoft};
  border: 1px solid ${({ theme }) => theme.colors.line};
  h4 { display: flex; align-items: center; gap: 8px; font-size: 15px; color: ${({ theme }) => theme.colors.ink}; svg { color: ${({ theme }) => theme.colors.orange}; } }
  ul { margin-top: 10px; display: grid; gap: 7px; ${({ theme }) => theme.bp.md} { grid-template-columns: 1fr 1fr; column-gap: 16px; } }
  li { display: flex; gap: 8px; align-items: flex-start; font-size: 13.5px; line-height: 1.4; color: ${({ theme }) => theme.colors.text}; }
  li svg { flex-shrink: 0; margin-top: 1px; width: 18px; height: 18px; padding: 3px; border-radius: 50%; color: #fff; background: ${({ theme }) => theme.gradient}; }
`;

const Final = styled.p`
  text-align: center;
  font-size: 16px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.purple};
`;

export function Welcome() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Aparece sempre que a pessoa abre o aplicativo (inclusive no iPhone, que guarda abas abertas).
    // Nada é gravado no aparelho, então ao sair e entrar de novo o aviso volta.
    setOpen(true);
    const on = () => setOpen(true);
    window.addEventListener("keepclin:welcome", on);
    return () => window.removeEventListener("keepclin:welcome", on);
  }, []);

  const close = () => setOpen(false);

  if (!open) return null;
  return (
    <Modal title="Bem-vindo(a) à Keep Clin" onClose={close} wide
      footer={<>
        <Button $v="whatsapp" as="a" href={"https://wa.me/5585985398589?text=" + encodeURIComponent("Olá! Vi a demonstração do aplicativo da Keep Clin e quero um para a minha clínica.")} target="_blank" rel="noopener noreferrer"><FaWhatsapp /> Falar com a Keep Clin</Button>
        <Button onClick={close}>Explorar a demonstração</Button>
      </>}>
      <Top>
        <LogoMark $size={46}>K</LogoMark>
        <h3>Esta é uma pequena demonstração, simplificada, do aplicativo</h3>
      </Top>
      <Lead>
        Ele será <b>adaptado conforme a sua necessidade</b>. Os dados são fictícios, e muitas ações automatizadas acontecem
        nos bastidores e não aparecem nesta demonstração, como:
      </Lead>
      <Box>
        <h4><FiZap aria-hidden /> O que o seu aplicativo pode automatizar</h4>
        <ul>{automations.map((a) => <li key={a}><FiCheck aria-hidden />{a}</li>)}</ul>
      </Box>
      <Final>O seu sistema será criado com base na sua necessidade.</Final>
    </Modal>
  );
}
