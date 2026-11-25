// Dados fictícios, só para demonstração.

export type Light = "verde" | "amarelo" | "vermelho" | "critico";

export type Patient = {
  id: string;
  name: string;
  phone: string;
  email: string;
  birth: string; // AAAA-MM-DD
  cpf: string;
  origin: "Instagram" | "Google" | "Indicação" | "Site" | "WhatsApp";
  plan: "Particular" | "Convênio";
  light: Light;
  lastVisit: string;
  nextVisit?: string;
  visits: number;
  spent: number;
  notes: string;
  tags: string[];
  proNotes?: ProNote[];
  files?: Attachment[];
};

export type ProNote = { id: string; by: string; at: string; text: string };
export type Attachment = { id: string; name: string; kind: "Exame" | "Imagem" | "Documento" | "Termo"; at: string; size: string; sentAt?: string };

export type Appointment = {
  id: string;
  patientId: string;
  date: string; // AAAA-MM-DD
  time: string; // HH:MM
  duration: number; // minutos
  type: "Avaliação" | "Consulta" | "Retorno" | "Procedimento";
  professional: string;
  status: "confirmado" | "aguardando" | "cancelado" | "concluido" | "faltou";
  value: number;
};

export type Message = { id: string; from: "paciente" | "clinica"; text: string; at: string; by?: string };
export type Chat = {
  id: string;
  kind: "atendimento" | "vendas";
  name: string;
  phone: string;
  stage?: "Novo lead" | "Qualificado" | "Proposta" | "Agendado" | "Perdido";
  unread: number;
  tag?: string;
  messages: Message[];
};

export type Txn = {
  id: string;
  date: string;
  desc: string;
  category: string;
  kind: "entrada" | "saida";
  value: number;
  status: "pago" | "pendente" | "atrasado";
  method: "Pix" | "Cartão" | "Dinheiro" | "Boleto" | "Convênio";
};

export type RecordItem = { drug: string; dose: string; usage: string };
export type MedicalRecord = {
  id: string;
  patientId: string;
  date: string;
  kind: "Receituário" | "Evolução" | "Atestado";
  title: string;
  notes: string;
  items: RecordItem[];
  signed?: { by: string; at: string; image: string };
  sentAt?: string;
};

export type Member = {
  id: string;
  name: string;
  role: "Administrador" | "Profissional" | "Secretária" | "Financeiro";
  email: string;
  active: boolean;
  access: string[];
};

export type Automation = {
  id: string;
  title: string;
  desc: string;
  channel: "WhatsApp" | "E-mail" | "SMS";
  when: string;
  enabled: boolean;
  sent: number;
};

const pad = (n: number) => String(n).padStart(2, "0");
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const today = new Date();
const T = (n: number) => iso(addDays(today, n));

export const professionals = ["Dra. Renata Lima", "Dr. Paulo Mendes", "Dra. Camila Rocha"];

export const patients: Patient[] = [
  { id: "p1", name: "Ana Paula Souza", phone: "(85) 98812-3401", email: "ana.souza@email.com", birth: "1991-04-12", cpf: "***.412.***-07", origin: "Instagram", plan: "Particular", light: "verde", lastVisit: T(-12), nextVisit: T(0), visits: 6, spent: 2140, notes: "Prefere horários pela manhã.", tags: ["Fidelizada"], proNotes: [{ id: "n1", by: "Dra. Renata Lima", at: T(-12), text: "Paciente relata melhora significativa. Manter o tratamento atual e reavaliar em 30 dias." }, { id: "n2", by: "Dra. Renata Lima", at: T(-40), text: "Primeira consulta. Queixa principal bem definida, sem alergias conhecidas." }], files: [{ id: "f1", name: "Hemograma completo.pdf", kind: "Exame", at: T(-14), size: "312 KB", sentAt: T(-14) }, { id: "f2", name: "Termo de consentimento.pdf", kind: "Termo", at: T(-40), size: "128 KB", sentAt: T(-40) }] },
  { id: "p2", name: "Marcos Dias", phone: "(85) 99731-5502", email: "marcos.dias@email.com", birth: "1985-09-30", cpf: "***.903.***-11", origin: "Google", plan: "Convênio", light: "verde", lastVisit: T(-30), nextVisit: T(0), visits: 4, spent: 980, notes: "Retorno trimestral.", tags: ["Retorno"] },
  { id: "p3", name: "Beatriz Nunes", phone: "(85) 98450-7703", email: "bia.nunes@email.com", birth: "1998-01-22", cpf: "***.122.***-45", origin: "Indicação", plan: "Particular", light: "amarelo", lastVisit: T(-48), nextVisit: T(0), visits: 1, spent: 250, notes: "Primeira consulta, veio por indicação da Ana Paula.", tags: ["Novo"] },
  { id: "p4", name: "Thiago Melo", phone: "(85) 99120-8804", email: "thiago.melo@email.com", birth: "1979-11-05", cpf: "***.051.***-90", origin: "Site", plan: "Particular", light: "verde", lastVisit: T(-7), nextVisit: T(0), visits: 9, spent: 4320, notes: "Paciente de procedimento contínuo.", tags: ["VIP"], proNotes: [{ id: "n3", by: "Dra. Camila Rocha", at: T(-7), text: "Sessão 9 sem intercorrências. Boa resposta ao procedimento." }], files: [{ id: "f3", name: "Foto evolução sessão 9.jpg", kind: "Imagem", at: T(-7), size: "1,2 MB" }] },
  { id: "p5", name: "Luiza Costa", phone: "(85) 98877-9905", email: "luiza.costa@email.com", birth: "2001-06-18", cpf: "***.618.***-33", origin: "Instagram", plan: "Particular", light: "amarelo", lastVisit: T(-60), nextVisit: T(1), visits: 2, spent: 600, notes: "Não respondeu à última pesquisa de satisfação.", tags: [] },
  { id: "p6", name: "Roberto Alves", phone: "(85) 99654-1006", email: "roberto.alves@email.com", birth: "1968-02-27", cpf: "***.227.***-02", origin: "Indicação", plan: "Convênio", light: "vermelho", lastVisit: T(-95), visits: 5, spent: 1450, notes: "Faltou nas duas últimas consultas.", tags: ["Reagendar"] },
  { id: "p7", name: "Fernanda Souza", phone: "(85) 98123-4507", email: "fernanda.s@email.com", birth: "1993-08-09", cpf: "***.809.***-61", origin: "WhatsApp", plan: "Particular", light: "critico", lastVisit: T(-150), visits: 3, spent: 890, notes: "Reclamou do tempo de espera. Prioridade de contato.", tags: ["Prioridade"] },
  { id: "p8", name: "Carla Rocha", phone: "(85) 99876-2208", email: "carla.rocha@email.com", birth: "1988-12-14", cpf: "***.214.***-58", origin: "Google", plan: "Particular", light: "verde", lastVisit: T(-20), nextVisit: T(2), visits: 7, spent: 2780, notes: "", tags: ["Fidelizada"] },
  { id: "p9", name: "João Pedro Lima", phone: "(85) 98765-3309", email: "jp.lima@email.com", birth: "2004-03-03", cpf: "***.303.***-14", origin: "Instagram", plan: "Particular", light: "amarelo", lastVisit: T(-35), nextVisit: T(3), visits: 2, spent: 500, notes: "", tags: [] },
  { id: "p10", name: "Rafael Moura", phone: "(85) 99234-6610", email: "rafael.moura@email.com", birth: "1990-07-21", cpf: "***.721.***-76", origin: "Site", plan: "Convênio", light: "vermelho", lastVisit: T(-80), visits: 3, spent: 720, notes: "Interessado em pacote de procedimentos.", tags: ["Reagendar"] },
  { id: "p11", name: "Patrícia Gomes", phone: "(85) 98345-7711", email: "patricia.g@email.com", birth: "1983-05-16", cpf: "***.516.***-29", origin: "Indicação", plan: "Particular", light: "verde", lastVisit: T(-5), nextVisit: T(6), visits: 11, spent: 5600, notes: "Indicou 3 pacientes.", tags: ["VIP", "Indicadora"] },
  { id: "p12", name: "Eduardo Ramos", phone: "(85) 99456-8812", email: "eduardo.r@email.com", birth: "1975-10-08", cpf: "***.008.***-83", origin: "Google", plan: "Particular", light: "critico", lastVisit: T(-180), visits: 2, spent: 400, notes: "Sem contato há 6 meses.", tags: ["Prioridade"] },
];

const ap = (id: string, patientId: string, d: number, time: string, type: Appointment["type"], prof: number, status: Appointment["status"], value: number, duration = 40): Appointment =>
  ({ id, patientId, date: T(d), time, duration, type, professional: professionals[prof], status, value });

export const appointments: Appointment[] = [
  ap("a1", "p2", 0, "08:30", "Retorno", 0, "concluido", 180),
  ap("a2", "p1", 0, "09:20", "Consulta", 0, "confirmado", 250),
  ap("a3", "p3", 0, "10:10", "Avaliação", 1, "aguardando", 200),
  ap("a4", "p4", 0, "11:00", "Procedimento", 2, "confirmado", 680, 60),
  ap("a5", "p8", 0, "14:00", "Consulta", 0, "confirmado", 250),
  ap("a6", "p9", 0, "15:20", "Avaliação", 1, "aguardando", 200),
  ap("a7", "p11", 0, "16:30", "Retorno", 2, "confirmado", 180),
  ap("a8", "p5", 1, "09:00", "Consulta", 0, "confirmado", 250),
  ap("a9", "p10", 1, "10:30", "Avaliação", 1, "aguardando", 200),
  ap("a10", "p8", 2, "14:00", "Procedimento", 2, "confirmado", 680, 60),
  ap("a11", "p9", 3, "15:00", "Retorno", 0, "aguardando", 180),
  ap("a12", "p11", 6, "08:30", "Consulta", 2, "confirmado", 250),
  ap("a13", "p6", -2, "10:00", "Consulta", 0, "faltou", 250),
  ap("a14", "p1", -12, "09:00", "Consulta", 0, "concluido", 250),
  ap("a15", "p4", -7, "11:00", "Procedimento", 2, "concluido", 680, 60),
];

const now = new Date();
const hh = (minAgo: number) => { const d = new Date(now.getTime() - minAgo * 60000); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };

export const chats: Chat[] = [
  { id: "c1", kind: "atendimento", name: "Ana Paula Souza", phone: "(85) 98812-3401", unread: 0, tag: "Confirmação", messages: [
    { id: "m1", from: "clinica", text: "Bom dia, Ana Paula! Passando para confirmar sua consulta hoje às 09:20 com a Dra. Renata. Posso confirmar?", at: hh(140), by: "Keep Clin" },
    { id: "m2", from: "paciente", text: "Bom dia! Pode confirmar sim 😊", at: hh(132) },
    { id: "m3", from: "clinica", text: "Confirmado! Te esperamos. Qualquer coisa é só chamar.", at: hh(131), by: "Juliana" },
  ] },
  { id: "c2", kind: "atendimento", name: "Roberto Alves", phone: "(85) 99654-1006", unread: 2, tag: "Reagendamento", messages: [
    { id: "m1", from: "clinica", text: "Olá, Roberto! Sentimos sua falta na consulta de terça. Está tudo bem? Quer remarcar para esta semana?", at: hh(90), by: "Juliana" },
    { id: "m2", from: "paciente", text: "Oi, tive um imprevisto no trabalho.", at: hh(12) },
    { id: "m3", from: "paciente", text: "Tem horário na sexta à tarde?", at: hh(11) },
  ] },
  { id: "c3", kind: "atendimento", name: "Luiza Costa", phone: "(85) 98877-9905", unread: 1, tag: "Dúvida", messages: [
    { id: "m1", from: "paciente", text: "Oi! Preciso levar algum exame amanhã?", at: hh(25) },
  ] },
  { id: "c4", kind: "atendimento", name: "Fernanda Souza", phone: "(85) 98123-4507", unread: 0, tag: "Pós-atendimento", messages: [
    { id: "m1", from: "clinica", text: "Oi, Fernanda! Aqui é a Juliana, da clínica. Queremos ouvir você sobre a sua última visita. Como podemos melhorar?", at: hh(300), by: "Juliana" },
    { id: "m2", from: "paciente", text: "Esperei bastante na recepção, mas o atendimento da doutora foi ótimo.", at: hh(280) },
  ] },
  { id: "v1", kind: "vendas", name: "Mariana Teixeira", phone: "(85) 99101-2201", stage: "Novo lead", unread: 1, tag: "Instagram", messages: [
    { id: "m1", from: "paciente", text: "Oi, vi o anúncio no Instagram. Quanto custa a avaliação?", at: hh(4) },
  ] },
  { id: "v2", kind: "vendas", name: "Gustavo Henrique", phone: "(85) 98222-3302", stage: "Qualificado", unread: 0, tag: "Google", messages: [
    { id: "m1", from: "paciente", text: "Boa tarde, gostaria de informações sobre o procedimento.", at: hh(70) },
    { id: "m2", from: "clinica", text: "Boa tarde, Gustavo! Claro. Antes, me conta: o que te motivou a nos procurar agora?", at: hh(66), by: "Juliana" },
    { id: "m3", from: "paciente", text: "Estou incomodado há meses e quero resolver antes das férias.", at: hh(60) },
    { id: "m4", from: "clinica", text: "Entendi. E como isso tem afetado a sua rotina? Assim consigo indicar a melhor opção para você.", at: hh(58), by: "Juliana" },
  ] },
  { id: "v3", kind: "vendas", name: "Sofia Martins", phone: "(85) 99333-4403", stage: "Proposta", unread: 0, tag: "Indicação", messages: [
    { id: "m1", from: "clinica", text: "Sofia, preparei o plano que conversamos, com as 3 sessões e o acompanhamento. Posso te enviar os horários disponíveis?", at: hh(180), by: "Juliana" },
    { id: "m2", from: "paciente", text: "Pode sim! De preferência à tarde.", at: hh(170) },
  ] },
  { id: "v4", kind: "vendas", name: "Lucas Andrade", phone: "(85) 98444-5504", stage: "Agendado", unread: 0, tag: "Site", messages: [
    { id: "m1", from: "clinica", text: "Avaliação agendada para quinta, às 15:20. Vou te mandar um lembrete um dia antes. 😊", at: hh(400), by: "Juliana" },
    { id: "m2", from: "paciente", text: "Perfeito, obrigado!", at: hh(395) },
  ] },
];

const tx = (id: string, d: number, desc: string, category: string, kind: Txn["kind"], value: number, status: Txn["status"], method: Txn["method"]): Txn =>
  ({ id, date: T(d), desc, category, kind, value, status, method });

export const txns: Txn[] = [
  tx("t1", 0, "Consulta · Marcos Dias", "Consultas", "entrada", 180, "pago", "Convênio"),
  tx("t2", 0, "Procedimento · Thiago Melo", "Procedimentos", "entrada", 680, "pendente", "Cartão"),
  tx("t3", -1, "Consulta · Patrícia Gomes", "Consultas", "entrada", 250, "pago", "Pix"),
  tx("t4", -1, "Material descartável", "Insumos", "saida", 420, "pago", "Boleto"),
  tx("t5", -2, "Aluguel da sala", "Estrutura", "saida", 3200, "pago", "Boleto"),
  tx("t6", -3, "Procedimento · Carla Rocha", "Procedimentos", "entrada", 680, "pago", "Cartão"),
  tx("t7", -4, "Energia elétrica", "Estrutura", "saida", 610, "pago", "Boleto"),
  tx("t8", -5, "Avaliação · João Pedro Lima", "Consultas", "entrada", 200, "pago", "Pix"),
  tx("t9", -6, "Consulta · Rafael Moura", "Consultas", "entrada", 250, "atrasado", "Boleto"),
  tx("t10", -7, "Software e sistemas", "Tecnologia", "saida", 290, "pago", "Cartão"),
  tx("t11", -8, "Pacote 3 sessões · Sofia Martins", "Procedimentos", "entrada", 1800, "pago", "Cartão"),
  tx("t12", -9, "Marketing digital", "Marketing", "saida", 900, "pago", "Pix"),
  tx("t13", -10, "Consulta · Ana Paula Souza", "Consultas", "entrada", 250, "pago", "Pix"),
  tx("t14", 3, "Laboratório parceiro", "Insumos", "saida", 750, "pendente", "Boleto"),
];

export const monthly = [
  { m: "Jun", in: 32400, out: 19800 },
  { m: "Jul", in: 35100, out: 20500 },
  { m: "Ago", in: 33800, out: 19900 },
  { m: "Set", in: 38900, out: 21200 },
  { m: "Out", in: 41200, out: 21800 },
  { m: "Nov", in: 44600, out: 22100 },
];

export const records: MedicalRecord[] = [
  { id: "r1", patientId: "p1", date: T(-12), kind: "Receituário", title: "Receita · uso contínuo", notes: "Manter acompanhamento em 30 dias.", items: [
    { drug: "Medicamento A 500 mg", dose: "1 comprimido", usage: "De 12 em 12 horas, por 7 dias" },
    { drug: "Medicamento B 10 mg", dose: "1 comprimido", usage: "À noite, por 30 dias" },
  ], signed: { by: "Dra. Renata Lima", at: T(-12), image: "" }, sentAt: T(-12) },
  { id: "r2", patientId: "p4", date: T(-7), kind: "Evolução", title: "Evolução · sessão 9", notes: "Boa resposta ao procedimento. Sem intercorrências. Próxima sessão em 15 dias.", items: [] },
  { id: "r3", patientId: "p3", date: T(0), kind: "Receituário", title: "Receita · avaliação inicial", notes: "", items: [
    { drug: "Medicamento C 20 mg", dose: "1 cápsula", usage: "Em jejum, por 14 dias" },
  ] },
];

export const team: Member[] = [
  { id: "u1", name: "Dra. Renata Lima", role: "Administrador", email: "renata@clinica.com", active: true, access: ["Painel", "Pacientes", "Agenda", "Atendimento", "Vendas", "Financeiro", "Prontuários", "Relatórios", "Equipe", "Automação"] },
  { id: "u2", name: "Dr. Paulo Mendes", role: "Profissional", email: "paulo@clinica.com", active: true, access: ["Pacientes", "Agenda", "Prontuários"] },
  { id: "u3", name: "Dra. Camila Rocha", role: "Profissional", email: "camila@clinica.com", active: true, access: ["Pacientes", "Agenda", "Prontuários"] },
  { id: "u4", name: "Juliana (Keep Clin)", role: "Secretária", email: "juliana@keepclin.com", active: true, access: ["Painel", "Pacientes", "Agenda", "Atendimento", "Vendas", "Relatórios", "Automação"] },
  { id: "u5", name: "Sérgio Prado", role: "Financeiro", email: "financeiro@clinica.com", active: false, access: ["Financeiro", "Relatórios"] },
];

export const automations: Automation[] = [
  { id: "n1", title: "Confirmação de consulta", desc: "Pede a confirmação do paciente pelo WhatsApp.", channel: "WhatsApp", when: "24 h antes", enabled: true, sent: 412 },
  { id: "n2", title: "Lembrete no dia", desc: "Lembra o horário e o endereço da clínica.", channel: "WhatsApp", when: "2 h antes", enabled: true, sent: 398 },
  { id: "n3", title: "Pesquisa de satisfação (NPS)", desc: "Pergunta de 0 a 10 se indicaria a clínica.", channel: "WhatsApp", when: "1 dia depois", enabled: true, sent: 276 },
  { id: "n4", title: "Aviso de falta", desc: "Alerta a secretária e oferece reagendamento ao paciente.", channel: "WhatsApp", when: "Ao marcar falta", enabled: true, sent: 31 },
  { id: "n5", title: "Retorno programado", desc: "Convida o paciente para o retorno no prazo indicado.", channel: "WhatsApp", when: "30 dias depois", enabled: true, sent: 154 },
  { id: "n6", title: "Aniversário do paciente", desc: "Mensagem carinhosa no dia do aniversário.", channel: "WhatsApp", when: "No aniversário", enabled: false, sent: 88 },
  { id: "n7", title: "Cobrança amigável", desc: "Lembra pagamentos pendentes com link de Pix.", channel: "E-mail", when: "3 dias após vencer", enabled: true, sent: 19 },
  { id: "n8", title: "Reativação (farol crítico)", desc: "Avisa a secretária para ligar aos pacientes em risco.", channel: "SMS", when: "Semanal", enabled: true, sent: 42 },
];

// As 12 métricas de atendimento (definidas em contrato) e as de vendas.
export type Metric = { key: string; label: string; value: string; goal: string; ok: boolean; hint: string; trend: number[] };

export const serviceMetrics: Metric[] = [
  { key: "FRT", label: "Tempo de 1ª resposta", value: "3 min", goal: "≤ 5 min", ok: true, hint: "Quanto tempo leva para responder", trend: [9, 8, 7, 6, 5, 4, 3] },
  { key: "SLA", label: "Prazos cumpridos", value: "97%", goal: "≥ 95%", ok: true, hint: "Se os prazos foram cumpridos", trend: [88, 90, 92, 94, 95, 96, 97] },
  { key: "TMA", label: "Tempo médio de atendimento", value: "6 min", goal: "≤ 8 min", ok: true, hint: "Quanto dura cada atendimento", trend: [10, 9, 9, 8, 7, 7, 6] },
  { key: "FCR", label: "Resolvido no 1º contato", value: "84%", goal: "≥ 80%", ok: true, hint: "Resolveu no primeiro contato", trend: [70, 73, 75, 78, 80, 82, 84] },
  { key: "Conversão", label: "Conversas → consultas", value: "38%", goal: "≥ 35%", ok: true, hint: "Conversas que viram consulta", trend: [24, 27, 29, 31, 34, 36, 38] },
  { key: "Show rate", label: "Comparecimento", value: "92%", goal: "≥ 90%", ok: true, hint: "Pacientes que compareceram", trend: [80, 83, 85, 87, 89, 91, 92] },
  { key: "No-show", label: "Faltas", value: "8%", goal: "≤ 10%", ok: true, hint: "Pacientes que faltaram", trend: [20, 17, 15, 13, 11, 9, 8] },
  { key: "Ocupação", label: "Agenda preenchida", value: "86%", goal: "≥ 85%", ok: true, hint: "Quanto da agenda foi preenchida", trend: [68, 71, 75, 78, 81, 84, 86] },
  { key: "CSAT", label: "Satisfação", value: "4,8", goal: "≥ 4,5", ok: true, hint: "Satisfação do paciente (1 a 5)", trend: [4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8] },
  { key: "NPS", label: "Indicaria a clínica", value: "78", goal: "≥ 70", ok: true, hint: "Se indicaria a clínica", trend: [52, 58, 62, 66, 70, 74, 78] },
  { key: "Retorno", label: "Pacientes que voltam", value: "64%", goal: "≥ 70%", ok: false, hint: "Pacientes que voltam", trend: [50, 53, 55, 58, 60, 62, 64] },
  { key: "Reclamações", label: "Reclamações no mês", value: "2", goal: "≤ 3", ok: true, hint: "O que precisa melhorar", trend: [9, 8, 6, 5, 4, 3, 2] },
];

export const salesMetrics: Metric[] = [
  { key: "Leads", label: "Leads no mês", value: "186", goal: "≥ 150", ok: true, hint: "Novos contatos interessados", trend: [110, 120, 132, 141, 158, 170, 186] },
  { key: "Ligações", label: "Ligações feitas", value: "142", goal: "≥ 120", ok: true, hint: "Ligações para leads e pacientes", trend: [80, 90, 101, 112, 125, 133, 142] },
  { key: "Agendados", label: "Leads agendados", value: "71", goal: "≥ 60", ok: true, hint: "Leads que marcaram consulta", trend: [38, 42, 47, 53, 58, 64, 71] },
  { key: "Ticket", label: "Ticket médio", value: "R$ 412", goal: "≥ R$ 380", ok: true, hint: "Valor médio por paciente", trend: [330, 345, 352, 370, 388, 401, 412] },
  { key: "Follow-up", label: "Follow-ups feitos", value: "96%", goal: "≥ 95%", ok: true, hint: "Leads acompanhados no prazo", trend: [80, 84, 88, 90, 93, 95, 96] },
  { key: "Receita", label: "Receita de novos", value: "R$ 18,4 mil", goal: "≥ R$ 15 mil", ok: true, hint: "Faturamento vindo de novos pacientes", trend: [9, 10.5, 12, 13.4, 15.1, 16.8, 18.4] },
];

export const funnel = [
  { label: "Leads", value: 186 },
  { label: "Qualificados", value: 124 },
  { label: "Propostas", value: 92 },
  { label: "Agendados", value: 71 },
  { label: "Compareceram", value: 65 },
];

export const origins = [
  { label: "Instagram", value: 42 },
  { label: "Google", value: 24 },
  { label: "Indicação", value: 19 },
  { label: "Site", value: 9 },
  { label: "WhatsApp", value: 6 },
];
