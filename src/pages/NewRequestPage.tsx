import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Checkbox } from '../components/Checkbox';
import { Select } from '../components/Select';
import { TextInput } from '../components/TextInput';
import { isEmailConfigured, sendOnboardingRequestEmail } from '../services/emailService';
import { DEPARTMENTS, WORK_TYPES } from '../utils/constants';

interface OnboardingFormData {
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

const defaultValues: OnboardingFormData = {
  fullName: '',
  role: '',
  department: '',
  startDate: '',
  workType: 'Presencial',
  resources: {
    email: false,
    office: false,
    teams: false,
    vpn: false,
    ramal: false
  },
  systemAccess: {
    enabled: false
  },
  folders: {
    commercial: false,
    pcp: false,
    financial: false,
    it: false,
    expertise: false,
    balancing: false,
    nfe: false,
    public: false,
    salomao: false,
    sgq: false,
    administrative: false
  }
};

export const NewRequestPage = () => {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const {
    register,
    watch,
    setValue,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<OnboardingFormData>({ defaultValues });

  const systemAccessEnabled = watch('systemAccess.enabled');

  const onSubmit = handleSubmit(async (values) => {
    try {
      setSubmitError(null);
      setSubmitSuccess(null);
      await sendOnboardingRequestEmail({
        ...values,
        systemAccess: {
          enabled: values.systemAccess.enabled
        }
      });
      reset(defaultValues);
      setSubmitSuccess('Solicitacao enviada com sucesso para gabriel.carvalho@eletricavisao.com.br.');
    } catch (error: unknown) {
      let message = 'Falha ao enviar solicitacao.';
      if (error instanceof Error) {
        message = error.message;
      } else if (typeof error === 'object' && error !== null) {
        const err = error as { text?: string; message?: string; status?: number };
        message =
          [err.message, err.text, err.status ? `status ${err.status}` : null]
            .filter(Boolean)
            .join(' | ') || message;
      }
      setSubmitError(`Falha ao enviar solicitacao: ${message}`);
    }
  });

  const resourceItems = useMemo(
    () => [
      { key: 'email', label: 'Email corporativo' },
      { key: 'office', label: 'Pacote Microsoft Office' },
      { key: 'teams', label: 'Microsoft Teams' },
      { key: 'vpn', label: 'Acesso VPN' },
      { key: 'ramal', label: 'Ramal' }
    ] as const,
    []
  );

  const folderItems = useMemo(
    () => [
      { key: 'commercial', label: 'Comercial' },
      { key: 'pcp', label: 'PCP' },
      { key: 'financial', label: 'Financeiro' },
      { key: 'it', label: 'TI' },
      { key: 'expertise', label: 'Peritagem' },
      { key: 'balancing', label: 'Balanceamento' },
      { key: 'nfe', label: 'NF-e' },
      { key: 'public', label: 'Publica' },
      { key: 'salomao', label: 'Salomao' },
      { key: 'sgq', label: 'SGQ' },
      { key: 'administrative', label: 'Administrativo' }
    ] as const,
    []
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Solicitacao de Onboarding</h1>
        <p className="text-sm text-slate-500">Preencha os dados e envie. O pedido sera recebido por e-mail.</p>
      </div>
      {!isEmailConfigured ? (
        <div className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Configure `.env` com `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` e `VITE_EMAILJS_PUBLIC_KEY`.
        </div>
      ) : null}

      <form onSubmit={onSubmit} className="space-y-6">
        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-600">Secao 1 - Informacoes Basicas</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <TextInput
              label="Nome Completo"
              id="fullName"
              placeholder="Nome completo do colaborador"
              error={errors.fullName?.message}
              {...register('fullName', { required: 'Nome completo e obrigatorio' })}
            />

            <TextInput
              label="Cargo / Funcao"
              id="role"
              placeholder="Cargo"
              error={errors.role?.message}
              {...register('role', { required: 'Cargo e obrigatorio' })}
            />

            <Select
              label="Departamento"
              id="department"
              options={DEPARTMENTS}
              value={watch('department')}
              onChange={(value) => setValue('department', value, { shouldValidate: true })}
              error={errors.department?.message}
            />
            <input type="hidden" {...register('department', { required: 'Departamento e obrigatorio' })} />

            <TextInput
              label="Data de Inicio"
              id="startDate"
              type="date"
              error={errors.startDate?.message}
              {...register('startDate', { required: 'Data de inicio e obrigatoria' })}
            />

            <Select
              label="Tipo de Trabalho"
              id="workType"
              options={WORK_TYPES}
              value={watch('workType')}
              onChange={(value) => setValue('workType', value as OnboardingFormData['workType'])}
            />
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-600">Secao 2 - Recursos</h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {resourceItems.map((item) => (
              <Checkbox
                key={item.key}
                id={`resource-${item.key}`}
                label={item.label}
                checked={watch(`resources.${item.key}`)}
                onChange={(checked) => setValue(`resources.${item.key}`, checked)}
              />
            ))}
            <Checkbox
              id="system-access-enabled"
              label="Acesso ao sistema ERP (Alterdata)"
              checked={systemAccessEnabled}
              onChange={(checked) => {
                setValue('systemAccess.enabled', checked);
              }}
            />
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-600">Secao 3 - Acesso a Pastas na Nuvem</h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {folderItems.map((item) => (
              <Checkbox
                key={item.key}
                id={`folder-${item.key}`}
                label={item.label}
                checked={watch(`folders.${item.key}`)}
                onChange={(checked) => setValue(`folders.${item.key}`, checked)}
              />
            ))}
          </div>
        </section>

        {submitError ? <p className="text-sm text-red-600">{submitError}</p> : null}
        {submitSuccess ? <p className="text-sm text-emerald-700">{submitSuccess}</p> : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-brand-600 px-5 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {isSubmitting ? 'Enviando...' : 'Enviar'}
        </button>
      </form>
    </div>
  );
};

