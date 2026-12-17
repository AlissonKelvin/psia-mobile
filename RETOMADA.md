# PSIA | Guia de retomada

O paciente registra o que aconteceu entre sessões. A psicóloga pode consultar os relatos e preparar a próxima sessão pelo aplicativo. Use dados fictícios na demonstração.

## Rodar no Windows

Abra dois terminais PowerShell na pasta `psia-mobile`. Nesta máquina já existem `node_modules`, `..\backend\venv`, os dois arquivos `.env` e o PostgreSQL 18 com as migrações aplicadas.

### 1. API

No primeiro terminal, para testar no próprio computador ou emulador Android padrão, execute

```powershell
Set-Location ..\backend
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Abra [saúde da API](http://127.0.0.1:8000/health), [conexão com o banco](http://127.0.0.1:8000/db-check) e [Swagger](http://127.0.0.1:8000/docs). Os dois primeiros devem responder com `ok`. Se o banco falhar, confira `Get-Service *postgres*` e a configuração de conexão no backend.

Para celular físico, use uma rede privada de confiança, com PC e celular na mesma rede. Rode `ipconfig` e localize o IPv4 da interface conectada a essa rede. Troque `127.0.0.1` no comando acima pelo IPv4 do PC e use esse mesmo endereço nos links. Confirme que o celular abre `http://IP_DO_PC:8000/health`. Se falhar, confira a interface, VPN, firewall e isolamento de dispositivos no Wi-Fi. Evite expor a API na internet.

### 2. Aplicativo

No segundo terminal, escolha **uma** URL. O valor definido no PowerShell vale para esta sessão e substitui o IP antigo do `.env`.

```powershell
# Emulador padrão do Android Studio
$env:EXPO_PUBLIC_API_URL = "http://10.0.2.2:8000"
# Para celular físico, descomente a linha abaixo e substitua IP_DO_PC
# $env:EXPO_PUBLIC_API_URL = "http://IP_DO_PC:8000"
npm.cmd start -- --clear
```

Pressione **a** com o emulador aberto ou leia o QR no celular com uma versão do Expo Go compatível com o SDK 55. Para tornar o endereço persistente, edite `psia-mobile/.env` e abra um novo terminal. Reinicie o Expo após a troca. Encerre cada processo com Ctrl+C.

Priorize o teste nativo. O backend não configura CORS para o navegador e o envio de áudio usa o formato de arquivo do React Native. O comando acima inicia o ambiente de desenvolvimento. Para entregar uma instalação independente, ainda é preciso configurar a distribuição e uma API acessível por HTTPS.

## Demonstração com duas contas

1. Toque em **Criar conta de psicóloga**, conclua o cadastro e entre. Quem já usava a versão anterior precisa entrar novamente na primeira vez.
2. Escolha **Cadastrar paciente**. Use outro e-mail e uma senha exclusiva. O app abre a ficha do paciente.
3. Volte à lista, abra **Perfil** e toque em **Sair da conta**. Entre com a conta do paciente, envie um relato fictício e confira o histórico.
4. Saia pelo perfil e entre como psicóloga. Busque o paciente pelo nome ou e-mail e expanda o relato para revisar a análise.
5. Em **Pré-sessão**, escolha 7, 14 ou 30 dias e toque em **Gerar resumo**. A visão geral abaixo considera todo o histórico. A geração usa a Groq e só fica disponível se houver análises no período.

### Alternativa para testar diretamente na API

Os passos manuais gravam dados no banco. O envio de relatos aciona a Groq e pode consumir cota ou gerar custo. Use contas descartáveis, senhas exclusivas e conteúdo inventado.

1. No Swagger, abra `POST /users/`, clique em **Try it out** e execute com o corpo abaixo, substituindo a senha.

   ```json
   {"name":"Psicóloga Demo","email":"psi-demo@example.com","password":"SUBSTITUA","role":"psychologist"}
   ```

2. Em `POST /auth/login`, envie apenas `email` e `password`. Copie o valor de `access_token` para **Authorize** no Swagger, sem o prefixo Bearer. O token expira em 60 minutos.
3. Com a psicóloga autenticada, execute `POST /patients/` com outro nome, e-mail e senha, sem `role`. Guarde o campo `id` retornado, diferente de `user_id`. O vínculo é criado nessa rota. Para recuperar o ID use `GET /patients/`.
4. No celular, entre com a segunda conta. Envie um texto fictício e confira o histórico. Depois teste a permissão do microfone e o envio de áudio. Se o envio der erro, confira o histórico antes de repetir. A API salva o texto ou a transcrição antes de concluir a análise.
5. No Swagger, ainda como psicóloga, use o ID do paciente nas consultas abaixo.

| Consulta GET | Resultado |
| --- | --- |
| `/journal-entries/patient/{patient_id}` | Relatos e respectivas análises |
| `/patients/{patient_id}/session-summary` | Todos os relatos, emoções, gatilhos, padrões e focos sugeridos |
| `/patients/{patient_id}/session-ai-summary?days=7` | Resumo narrativo dos relatos analisados no período, sete dias por padrão |

## Onde mexer

- **App** — Expo SDK 55, React Native, TypeScript, Expo Router e NativeWind. Telas em `src/app`. O app usa SecureStore no celular e mantém o JWT apenas em memória no navegador. O perfil vem de `GET /auth/me`. O provedor de sessão limpa o cache na saída ou quando a API sinaliza expiração com HTTP 401.
- **Diário** — `src/services/journal-service.ts` usa POST e GET em `/journal-entries/` e POST multipart em `/journal-entries/audio`. A gravação usa Expo Audio e o histórico usa TanStack Query.
- **API** — repositório irmão `../backend`, com FastAPI, SQLAlchemy, Alembic e PostgreSQL. Veja `app/routers` para os endpoints e `app/services` para transcrição, análise e resumo.
- **IA** — o SDK Python da OpenAI aponta para a Groq. O áudio vai para Whisper `whisper-large-v3`. O servidor remove o arquivo temporário e guarda a transcrição no banco. A Groq também recebe texto para análise e dados das análises para o resumo. O modelo configurado localmente é `llama-3.1-8b-instant`. Confirme a disponibilidade e a cota antes da demonstração.

### Se precisar recriar o ambiente

No app, use `npm.cmd ci` com o lockfile. O ambiente inspecionado usa Node 24. No backend, o `pyproject.toml` ainda omite dependências usadas pelo código. Em uma cópia nova, a partir da pasta do backend, use

```powershell
py -3.14 -m venv venv
.\venv\Scripts\python.exe -m pip install fastapi uvicorn sqlalchemy pydantic-settings psycopg2-binary python-multipart alembic PyJWT "pwdlib[argon2]" email-validator openai
```

Crie um banco PostgreSQL de desenvolvimento. Em `backend/.env`, configure `DATABASE_URL` (postgresql+psycopg2://usuario:senha@localhost:5432/banco), `SECRET_KEY` aleatória e forte, `GROQ_API_KEY` e `GROQ_LLM_MODEL`. Mantenha os segredos fora do app e do Git. Confira o banco de destino antes de executar `.\venv\Scripts\python.exe -m alembic upgrade head`. Essa instalação do zero ainda precisa ser validada.

## Antes de usar com pacientes

1. Restringir a listagem pública de usuários e o cadastro com perfil arbitrário. Trocar a chave JWT curta sinalizada pelo PyJWT.
2. Implementar convite e definição de senha pelo próprio paciente na API e no app.
3. Validar com a psicóloga quais informações ajudam na preparação da sessão.
4. Testar isolamento entre contas, falhas da IA, reenvio e recuperação de dados no ambiente de destino.
5. Definir hospedagem, HTTPS, backups, retenção e exclusão dos dados. Revisar privacidade, sigilo e processamento por terceiros com a psicóloga antes de qualquer piloto real. Manter os resumos sujeitos à revisão profissional.
