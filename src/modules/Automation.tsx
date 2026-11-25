"use client";

import { useState } from "react";
import styled from "styled-components";
import { FaWhatsapp } from "react-icons/fa6";
import { FiMail, FiMessageSquare, FiClock, FiEye, FiBell } from "react-icons/fi";
import { useStore } from "@/lib/store";
import type { Automation as Auto } from "@/data/mock";
import { Page, PageHead, Card, Button, Badge, Toggle, Modal, Muted, Row, Grid, Fill, Scroll } from "@/components/ui";

const previews: Record<string, string> = {
  n1: "Olá, Ana Paula! 😊 Sua consulta com a Dra. Renata está marcada para amanhã às 09:20. Responda 1 para confirmar ou 2 para remarcar.",
  n2: "Oi, Ana Paula! Daqui a 2 horas é a sua consulta. Endereço: Av. Santos Dumont, 1500, sala 802. Até já!",
  n3: "Ana Paula, de 0 a 10, quanto você indicaria a Clínica Bem Viver para um amigo? Sua opinião é muito importante.",
  n4: "Oi, Roberto! Sentimos sua falta hoje. Quer remarcar? Temos horários na sexta: 14h ou 16h.",
  n5: "Olá, Marcos! Já está na hora do seu retorno. Posso agendar para a próxima semana?",
  n6: "Feliz aniversário, Carla! 🎉 Toda a equipe da Clínica Bem Viver deseja um dia incrível.",
  n7: "Olá, Rafael. Identificamos um pagamento em aberto de R$ 250. Para facilitar, segue o Pix: clinica@bemviver.com",
  n8: "Alerta para a equipe: 2 pacientes no farol crítico precisam de contato hoje (Fernanda Souza e Eduardo Ramos).",
};

const Item = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: 10px;
  .top { display: flex; gap: 12px; align-items: flex-start; }
  .ic { width: 42px; height: 42px; border-radius: 14px; flex-shrink: 0; display: grid; place-items: center; svg { width: 20px; height: 20px; } }
  .t { flex: 1; min-width: 0; }
  .t b { display: block; font-size: 15px; color: ${({ theme }) => theme.colors.ink}; }
  .t p { font-size: 13.5px; color: ${({ theme }) => theme.colors.muted}; }
`;

const Bubble = styled.div`
  align-self: flex-start;
  max-width: 92%;
  padding: 10px 14px;
  border-radius: 16px 16px 16px 4px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0,0,0,.08);
  font-size: 14.5px;
  color: ${({ theme }) => theme.colors.ink};
`;

const chIcon = (c: Auto["channel"]) => (c === "WhatsApp" ? <FaWhatsapp /> : c === "E-mail" ? <FiMail /> : <FiMessageSquare />);
const chStyle = (c: Auto["channel"]) => (c === "WhatsApp" ? { background: "#E3F7EA", color: "#157A50" } : c === "E-mail" ? { background: "#EAE7F6", color: "#6F3E90" } : { background: "#FCEBDD", color: "#8F4A17" });

export function Automation() {
  const { automations, set, toast } = useStore();
  const [prev, setPrev] = useState<Auto | null>(null);
  const on = automations.filter((a) => a.enabled);

  return (
    <Page>
      <PageHead title="Automação e notificações" sub="Mensagens que saem sozinhas, no momento certo." />

      <Grid $min={200} $gap={10} style={{ flexShrink: 0 }}>
        <Card $pad={12}><Muted>Automações ativas</Muted><div style={{ fontSize: 24, fontWeight: 700, color: "#24152F" }}>{on.length} de {automations.length}</div></Card>
        <Card $pad={12}><Muted>Mensagens enviadas no mês</Muted><div style={{ fontSize: 24, fontWeight: 700, color: "#24152F" }}>{automations.reduce((s, a) => s + a.sent, 0).toLocaleString("pt-BR")}</div></Card>
        <Card $pad={12}><Muted>Horas de trabalho poupadas</Muted><div style={{ fontSize: 24, fontWeight: 700, color: "#157A50" }}>≈ 38 h</div></Card>
      </Grid>

      <Fill><Scroll>
      <Grid $min={300} $gap={12}>
        {automations.map((a) => (
          <Item key={a.id} style={a.enabled ? undefined : { background: "#F8F3F0", borderStyle: "dashed" }}>
            <div className="top">
              <span className="ic" style={chStyle(a.channel)}>{chIcon(a.channel)}</span>
              <div className="t"><b>{a.title}</b><p>{a.desc}</p></div>
              <Toggle on={a.enabled} label={a.title} onChange={(v) => { set("automations", (as) => as.map((x) => (x.id === a.id ? { ...x, enabled: v } : x))); toast(v ? "Automação ativada" : "Automação pausada"); }} />
            </div>
            <Row $wrap $gap={6}>
              <Badge $t="purple"><FiClock /> {a.when}</Badge>
              <Badge>{a.channel}</Badge>
              {!a.enabled && <Badge $t="yellow">Pausada</Badge>}
              <Badge $t="green">{a.sent} enviadas</Badge>
            </Row>
            <Button $v="ghost" $sm onClick={() => setPrev(a)}><FiEye /> Ver mensagem</Button>
          </Item>
        ))}
      </Grid>
      </Scroll></Fill>

      <Card $pad={14} style={{ flexShrink: 0 }}>
        <Row $gap={12}>
          <span style={{ width: 42, height: 42, borderRadius: 14, display: "grid", placeItems: "center", background: "#FCEBDD", color: "#8F4A17", flexShrink: 0 }}><FiBell /></span>
          <div><b style={{ color: "#24152F" }}>Notificações para a equipe</b><Muted style={{ display: "block", fontSize: 14 }}>A equipe recebe alertas de novos leads, faltas, pagamentos atrasados e pacientes no farol crítico.</Muted></div>
        </Row>
      </Card>

      {prev && (
        <Modal title={prev.title} onClose={() => setPrev(null)} footer={<Button onClick={() => { setPrev(null); toast("Mensagem de teste enviada"); }}>Enviar teste</Button>}>
          <Muted>Exemplo da mensagem enviada · {prev.when}</Muted>
          <div style={{ padding: 16, borderRadius: 16, background: "#F3EDE9", display: "flex" }}>
            <Bubble>{previews[prev.id]}</Bubble>
          </div>
          <Muted>O texto é personalizado com o nome do paciente, o horário e o profissional.</Muted>
        </Modal>
      )}
    </Page>
  );
}
