# Formulario de Solicitacao de Onboarding

## Configuracao

1. Instale as dependencias:
   npm install
2. Configure as variaveis de ambiente:
   copy .env.example .env
3. Configure o template do EmailJS com as variaveis:
   `to_email`, `subject`, `message`, `full_name`, `role`, `department`, `start_date`, `work_type`
4. Rode o projeto:
   npm run dev

## Comportamento

- Formulario publico unico (sem login)
- Sem banco de dados
- O envio dispara automaticamente um e-mail formatado com a solicitacao
