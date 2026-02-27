import emailjs from '@emailjs/browser';

export interface OnboardingEmailPayload {
  fullName: string;
  role: string;
  department: string;
  startDate: string;
  workType: 'Presencial' | 'Remoto' | 'Hibrido';
  resources: {
    email: boolean;
    office: boolean;
    teams: boolean;
    vpn: boolean;
    ramal: boolean;
  };
  systemAccess: {
    enabled: boolean;
  };
  folders: {
    commercial: boolean;
    pcp: boolean;
    financial: boolean;
    it: boolean;
    expertise: boolean;
    balancing: boolean;
    nfe: boolean;
    public: boolean;
    salomao: boolean;
    sgq: boolean;
    administrative: boolean;
  };
}

const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const recipientEmail =
  import.meta.env.VITE_RECEIVER_EMAIL ?? 'gabriel.carvalho@eletricavisao.com.br';

const looksLikePlaceholder = (value: string | undefined) =>
  !value || value.startsWith('your_') || value.includes('example');

export const isEmailConfigured =
  Boolean(serviceId && templateId && publicKey) &&
  !looksLikePlaceholder(serviceId) &&
  !looksLikePlaceholder(templateId) &&
  !looksLikePlaceholder(publicKey);
const missingEmailConfig = [
  !serviceId || looksLikePlaceholder(serviceId) ? 'VITE_EMAILJS_SERVICE_ID' : null,
  !templateId || looksLikePlaceholder(templateId) ? 'VITE_EMAILJS_TEMPLATE_ID' : null,
  !publicKey || looksLikePlaceholder(publicKey) ? 'VITE_EMAILJS_PUBLIC_KEY' : null
].filter(Boolean) as string[];

const labelMap: Record<string, string> = {
  email: 'Email corporativo',
  office: 'Pacote Microsoft Office',
  teams: 'Microsoft Teams',
  vpn: 'Acesso VPN',
  ramal: 'Ramal',
  commercial: 'Comercial',
  pcp: 'PCP',
  financial: 'Financeiro',
  it: 'TI',
  expertise: 'Peritagem',
  balancing: 'Balanceamento',
  nfe: 'NF-e',
  public: 'Publica',
  salomao: 'Salomao',
  sgq: 'SGQ',
  administrative: 'Administrativo'
};

const selectedLabels = (data: Record<string, boolean>) =>
  Object.entries(data)
    .filter(([, enabled]) => enabled)
    .map(([key]) => labelMap[key] ?? key);

const formatMessage = (payload: OnboardingEmailPayload) => {
  const resources = selectedLabels(payload.resources);
  const folders = selectedLabels(payload.folders);

  return [
    'Nova solicitacao de onboarding',
    '',
    'SECAO 1 - Informacoes Basicas',
    `Nome Completo: ${payload.fullName}`,
    `Cargo / Funcao: ${payload.role}`,
    `Departamento: ${payload.department}`,
    `Data de Inicio: ${payload.startDate}`,
    `Tipo de Trabalho: ${payload.workType}`,
    '',
    'SECAO 2 - Recursos',
    `Recursos: ${resources.length ? resources.join(', ') : 'Nenhum'}`,
    `Acesso ao sistema ERP (Alterdata): ${payload.systemAccess.enabled ? 'Sim' : 'Nao'}`,
    '',
    'SECAO 3 - Acesso a Pastas na Nuvem',
    `Pastas: ${folders.length ? folders.join(', ') : 'Nenhuma'}`
  ].join('\n');
};

export const sendOnboardingRequestEmail = async (payload: OnboardingEmailPayload): Promise<void> => {
  if (!isEmailConfigured || !serviceId || !templateId || !publicKey) {
    throw new Error(
      `Servico de email nao configurado. Configure: ${missingEmailConfig.join(', ')}`
    );
  }

  const subject = `Solicitacao de Onboarding - ${payload.fullName} - ${payload.department}`;
  const message = formatMessage(payload);

  try {
    await emailjs.send(
      serviceId,
      templateId,
      {
        to_email: recipientEmail,
        subject,
        message,
        full_name: payload.fullName,
        role: payload.role,
        department: payload.department,
        start_date: payload.startDate,
        work_type: payload.workType
      },
      {
        publicKey
      }
    );
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null) {
      const err = error as { status?: number; text?: string; message?: string };
      const details = [err.message, err.text, err.status ? `status ${err.status}` : null]
        .filter(Boolean)
        .join(' | ');
      throw new Error(details || 'Erro no envio via EmailJS.');
    }
    throw new Error('Erro no envio via EmailJS.');
  }
};

