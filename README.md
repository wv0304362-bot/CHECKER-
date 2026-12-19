Hub de APIs Públicas & Utilitários (IP, CEP, Dados e Mídia)
​Um repositório modular reunindo coleções de APIs públicas, consultas de rede (IP/DNS/ASN), consultas cadastrais abertas (CEP, CNPJ, feriados, bancos) e utilitários práticos — incluindo documentação de fluxo para download direto de vídeo a partir de link do YouTube (respeitando termos de uso, direitos autorais e políticas da plataforma).
​Este projeto foi pensado para ser fácil de navegar, testar e expandir: cada categoria fica isolada em sua própria pasta, com exemplos de entrada, formato de saída, requisitos de autenticação, limites de taxa e observações de estabilidade.
​Por que este repositório existe
​Quem desenvolve bots, painéis, automações ou aplicações web costuma perder tempo caçando endpoints gratuitos que ainda estão ativos, descobrindo quais exigem token, quais bloqueiam navegador por CORS e quais retornam JSON limpo. Aqui tudo fica centralizado em um único índice, com separação clara entre:
​Consultas públicas gerais (CEP, CNPJ, DDD, feriados, moedas, clima, tradução, livros, etc.).
​Inteligência e geolocalização de IP (ASN, ISP, fuso horário, coordenadas, proxy/VPN quando disponível).
​Mídia e extração por link (arquitetura e guias de uso para baixar vídeo direto por URL do YouTube, com foco em ferramentas de linha de comando/backend e cuidados legais).
​Estrutura de pastas planejada
​apis-publicas/ — Catálogo e exemplos de APIs abertas diversas (CEP, empresas, finanças, utilidades).
​consulta-ip/ — Endpoints de IP e rede (como ipwho.is, ipinfo.io e alternativas de contingência).
​cep-e-enderecos/ — Fontes dedicadas a endereçamento postal brasileiro e fallback entre provedores.
​midia-youtube/ — Documentação completa e fluxo de referência para download direto de vídeo por link do YouTube.
​docs/ — Guias de padronização, tratamento de erro, fallback automático, CORS e boas práticas.
​Como cada categoria funciona
​1. Pasta de APIs de consultas públicas (apis-publicas/)
​Reúne serviços HTTP (em geral REST retornando JSON) voltados a dados estruturados sem necessidade de scraping pesado.
​Como funciona na prática: o cliente envia um GET (ou POST em casos específicos) com o identificador na URL ou nos parâmetros (por exemplo, um CEP, código de banco ou sigla de moeda) e recebe um objeto padronizado.
​O que documentar em cada subpasta: URL base, método, parâmetros obrigatórios, exemplo de resposta, latência média, se exige chave/token, política de cache e um provedor reserva (porque APIs gratuitas oscilam ou mudam de rota).
​Tipos comuns incluídos:
​Endereçamento e localização (CEP, municípios, estados, DDD).
​Dados empresariais e financeiros abertos (CNPJ, câmbio, taxas, instituições).
​Conteúdo e utilidades (feriados nacionais, horários, dicionários, metadados).
​2. Pasta de consulta de IP (consulta-ip/)
​Focada em identificar o IP de origem ou consultar um IP específico para obter contexto de rede e localização aproximada.
​Como funciona na prática: alguns serviços detectam automaticamente o IP de quem chamou o endpoint; outros aceitam o IP no caminho da URL. A resposta costuma trazer país, região, cidade, latitude/longitude, organização (ASN/ISP) e timezone.
​Exemplos de serviços contemplados na curadoria:
​ipwho.is — muito usado para consultas rápidas de geolocalização e ASN sem fricção inicial, ótimo para testes e protótipos.
​ipinfo.io — referência clássica de mercado com esquema previsível; planos gratuitos têm limite mensal/diário e recursos avançados podem exigir token.
​Provedores complementares de contingência — entram na rotação caso o principal retorne 429 (muitas requisições), timeout ou bloqueio regional.
​Limitações importantes: geolocalização por IP é aproximada (muitas vezes aponta para o nó da operadora ou cidade vizinha, não para o endereço exato) e pode mudar drasticamente com CGNAT, VPN, proxy ou IPv6.
​3. Pasta de CEP e endereços (cep-e-enderecos/)
​Embora CEP possa aparecer em listas gerais, vale manter uma pasta própria porque aplicações brasileiras dependem muito de redundância.
​Como funciona na prática: consulta o código postal e retorna logradouro, bairro, cidade, UF e, quando disponível, códigos IBGE ou coordenadas.
​Estratégia recomendada: consultar um provedor principal e, em caso de falha ou CEP não encontrado ainda na base secundária, cair automaticamente no próximo — evitando que o formulário ou bot quebre para o usuário final.
​4. Pasta de download direto de vídeo do YouTube (midia-youtube/)
​Além de APIs de consulta, o repositório cobre um arquivo/guia completo sobre baixar vídeo direto por link do YouTube.
​Como funciona na prática: diferentemente de uma API JSON simples, o YouTube separa fluxos de áudio e vídeo (especialmente em resoluções altas), exige negociação de formatos/manifestos e muda proteções com frequência. Por isso, em produção, costuma-se usar motores dedicados de extração/muxing (em vez de tentar montar URL estática na mão) e salvar o resultado final (ex.: MP4/MKV ou áudio extraído).
​O que o arquivo completo cobre:
​Diferença entre formatos progressivos e streams separados (áudio + vídeo).
​Seleção de qualidade, resolução e extração apenas de áudio.
​Tratamento de links curtos, playlists, restrições e erros comuns de rede.
​Aviso explícito sobre Termos de Serviço, direitos autorais e uso permitido (conteúdo próprio, domínio público ou autorização expressa).
​Padrão de qualidade para o repositório crescer
​Para o projeto não virar só um dump de links mortos:
​1. Status visível: marcar cada API como ativa, instável, exige token ou descontinuada, com data da última verificação.
​2. Fallback em tudo: ensinar o leitor a nunca depender de um único endpoint gratuito.
​3. Respeito a limites: explicar rate limit, User-Agent identificável, backoff exponencial e cache local.
​4. Segurança e privacidade: não commitar chaves/tokens, mascarar IPs em logs de exemplo e deixar claro o escopo legal da pasta de mídia.
​5. Contribuição simples: um modelo curto de issue/PR para a comunidade reportar API que caiu ou sugerir nova fonte.
​Roadmap sugerido
​Fase 1: README.md completo + estrutura das pastas + índice de APIs de IP e CEP.
​Fase 2: Expansão das APIs públicas por subpasta com exemplos de resposta e matriz de limites.
​Fase 3: Guia completo de midia-youtube (fluxos, formatos, erros e boas práticas).
​Fase 4: Checklist de testes periódicos para manter o repositório vivo e relevante.
