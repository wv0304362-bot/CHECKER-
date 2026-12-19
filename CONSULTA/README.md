Pasta CONSULTA/ — Consultas Públicas Gerais (CEP, CNPJ, Bancos, DDD, FIPE e Placa)
​Documentação do módulo de consultas abertas e utilitários do repositório CHECKER-. Esta pasta reúne a lógica de busca estruturada para dados públicos brasileiros (com fallback entre provedores) e suporte opcional a consultas que exigem autenticação.
​Como o arquivo funciona
​O script centraliza chamadas HTTP com controle de tempo limite (timeout), normalização de entrada e redundância para reduzir quedas em produção:
​1. Validação e sanitização: remove máscaras e caracteres inválidos de CEP, CNPJ, DDD, códigos de banco e placas (padrão antigo e Mercosul) antes de consultar.
​2. Cascata de provedores (fallback): quando uma API pública falha, demora ou retorna erro, o fluxo tenta a próxima fonte compatível (por exemplo, combinando BrasilAPI, ViaCEP, MinhaReceita e ReceitaWS conforme o endpoint).
​3. Respostas padronizadas: devolve objetos consistentes para o restante da aplicação, facilitando exibir resultados em tabelas, cartões, respostas de bot ou logs.
​4. Camada de consulta de placa (opcional): como consultas veiculares abertas e sem chave não são confiáveis no longo prazo, o módulo separa provedores que exigem token/chave para evitar quebra silenciosa.
​Onde pode ser usado (não é só para um index.html)
​Assim como o módulo de IP, este arquivo não depende de um único index.html:
​Qualquer index.html ou página estática: pode alimentar formulários de CEP/CNPJ, painéis de consulta rápida ou páginas múltiplas sem duplicar requisições.
​Projetos web e apps híbridos: funciona em interfaces SPA, modals de cadastro e WebViews embutidos em aplicativos móveis.
​Scripts, bots e automações: em ambientes compatíveis com fetch moderno (incluindo Node.js recente ou rotinas de backend), as funções de consulta podem ser importadas diretamente para validar dados antes de salvar ou responder um comando.
​Limitações e cuidados importantes
​Rate limit e estabilidade: APIs gratuitas mudam de rota ou limitam requisições por minuto; cache local e nova tentativa com espera ajudam a manter o fluxo estável.
​Segurança de tokens: nunca envie chaves de API de placa ou credenciais privadas para o repositório; leia via variáveis de ambiente ou entrada segura em tempo de execução.
​Privacidade e LGPD: priorize campos cadastrais e técnicos permitidos, evitando armazenar consultas sensíveis em logs públicos.
​By LOTUZIN
