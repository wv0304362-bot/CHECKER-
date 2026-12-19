Pasta IP/ — Consulta de IP, CEP e Mapa Interativo
​Documentação do módulo de rede e geolocalização do repositório CHECKER-. Aqui fica o arquivo JavaScript autossuficiente responsável por consultar endereços IP (com fallback entre APIs), cruzar dados de CEP quando necessário e movimentar um mapa interativo sem depender de estrutura HTML rígida.  
​Como o arquivo funciona
​O script foi pensado como um hub único em JavaScript puro, organizado em etapas para não quebrar quando um provedor oscila:
​1. Validação e limpeza: normaliza entradas de IPv4/IPv6 e de CEP antes de disparar qualquer requisição.
​2. Consulta de IP em cascata (ou em paralelo): tenta provedores como ipwho.is, ipinfo.io, ipapi.co e ip-api.com com timeout controlado. Se um falhar, bloquear requisição ou estourar limite, o fluxo segue para o próximo; também é possível comparar respostas de vários provedores de uma vez.
​3. Normalização dos dados: padroniza campos essenciais (ip, país, região, cidade, CEP, latitude/longitude, fuso horário, ISP e ASN) para que o restante do projeto não dependa do formato específico de cada API.
​4. Consulta de CEP + geocodificação: quando o foco é endereçamento brasileiro, consulta fontes de CEP (como ViaCEP e BrasilAPI) e, se não houver coordenadas diretas, tenta localizar o ponto via Nominatim (OpenStreetMap).
​5. Mapa que se move (Leaflet sob demanda): carrega dinamicamente o CSS e o JS do Leaflet via CDN apenas quando o mapa é solicitado, cria marcador e raio aproximado e anima o deslocamento (flyTo / setView) até a nova coordenada.
​Onde pode ser usado (não é só para um index.html)
​Esse arquivo não exige um único index.html fixo — ele expõe funções globais (ConsultaHub) para você reaproveitar em vários lugares:
​Qualquer index.html ou página estática: basta importar o .js e apontar o ID ou elemento de qualquer <div> que você quiser transformar em mapa.
​Múltiplas telas / rotas / painéis: o mesmo arquivo pode alimentar uma aba de "Rastreador IP", outra de "Busca por CEP" e um modal de detalhes sem duplicar lógica.
​WebViews e apps híbridos: funciona bem dentro de visualizadores web embutidos em aplicativos (inclusive projetos empacotados no celular), desde que haja acesso à rede.
​Outros scripts e integrações: as funções de consulta e normalização (consultarIp, consultarCep, geocodificarEndereco) podem ser reutilizadas por camadas de interface próprias, dashboards ou testes rápidos, respeitando as diferenças entre ambiente de navegador (DOM/mapa) e ambiente sem interface gráfica.
​Limitações e cuidados importantes
​Precisão: geolocalização por IP é aproximada (nó da operadora, CGNAT, VPN ou proxy); o CEP costuma dar uma referência visual mais próxima no mapa.
​HTTPS vs. HTTP e CORS: endpoints sem TLS ou com restrição de origem podem ser bloqueados pelo navegador em sites https://, reforçando a importância do fallback.
​Chaves e privacidade: tokens opcionais (como ipinfo.io) nunca devem ir hardcoded para commits públicos, e logs de exemplo devem evitar expor IPs reais de terceiros.
​By LOTUZIN
