Pasta WhatsApp I/ — Conexão ao WhatsApp via Baileys
​Documentação do módulo de conexão do repositório CHECKER-. Esta pasta guarda o arquivo isolado responsável por abrir e manter a sessão com o WhatsApp usando @whiskeysockets/baileys, sem misturar servidor HTTP, comandos de grupo, e-mails ou integrações externas.
​Como o arquivo funciona
​O módulo foi enxugado para focar apenas no ciclo de vida da conexão:
​1. Estado e credenciais persistentes: carrega e salva a autenticação em disco via useMultiFileAuthState, evitando refazer o pareamento a cada reinício.
​2. Versão e chaves em cache: consulta a versão compatível do protocolo (fetchLatestBaileysVersion) e usa makeCacheableSignalKeyStore + NodeCache para reduzir retries e melhorar a estabilidade.
​3. Pareamento por código: quando a conta ainda não está registrada e um número é informado, solicita e formata o código de pareamento (requestPairingCode).
​4. Controle de status e reconexão: acompanha connection.update, atualiza o estado (OFFLINE, CONECTANDO..., ONLINE) e agenda reconexão automática em quedas temporárias, parando apenas em DisconnectReason.loggedOut.
​5. Acesso controlado ao socket: expõe funções simples (iniciarWhatsApp, getSocket, getStatus) para outros módulos lerem o estado ou enviarem mensagens depois de conectado.
​Onde pode ser usado (não é só para um index.html)
​Por ser um módulo Node.js focado em transporte, ele não depende de um index.html fixo:
​Bots e automações em CLI / Termux: pode ser importado diretamente por um script principal que escuta eventos ou responde comandos.
​APIs e painéis próprios: um backend (Express, Fastify, http nativo, etc.) pode consumir getStatus() e iniciarWhatsApp() para exibir status em qualquer front-end ou index.html.
​Projetos modulares: separa a conexão da regra de negócio, facilitando trocar comandos, filas ou webhooks sem mexer na autenticação.
​Limitações e cuidados importantes
​Sessão sensível: nunca envie a pasta de autenticação/sessão (ex.: sessao_wa/) para o GitHub; deixe no .gitignore.
​Risco de bloqueio e políticas: automações não oficiais em contas pessoais ou comerciais podem sofrer restrições ou banimento; evite disparos em massa e respeite intervalos.
​Ambiente: exige Node.js com suporte às dependências do Baileys (@whiskeysockets/baileys, pino, node-cache) e não roda direto no navegador.
​
By LOTUZIN
