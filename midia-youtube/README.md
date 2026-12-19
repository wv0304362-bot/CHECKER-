Pasta midia-youtube/ — Download de Vídeo e Áudio do YouTube
​Documentação do módulo de mídia do repositório CHECKER-. Esta pasta reúne o script de instalação (install.sh) e o utilitário em Node.js (baixar-youtube.js) para baixar vídeo (MP4) ou extrair áudio (MP3) a partir de um link do YouTube usando yt-dlp e ffmpeg.
​Como o módulo funciona
​Em vez de tentar montar URLs diretas no braço (que quebram com facilidade quando o player muda), o fluxo delega a extração e a junção de faixas para ferramentas dedicadas:
​1. Instalação de dependências (install.sh): detecta o ambiente (como Termux no Android, Debian/Ubuntu ou macOS) e instala/atualiza yt-dlp, ffmpeg e o runtime necessário.
​2. Validação e parâmetros (baixar-youtube.js): confere se a URL pertence a domínios válidos do YouTube e lê opções como resolução máxima, extração apenas de áudio e pasta de saída.
​3. Seleção e junção de fluxos: como vídeos em resoluções maiores costumam separar vídeo e áudio, o yt-dlp baixa os streams compatíveis e o ffmpeg faz a mesclagem final no formato escolhido.
​Onde pode ser usado (não é só para um index.html)
​Por ser um utilitário de linha de comando/backend, ele não depende de um index.html fixo:
​Terminal e Termux: execução direta por comando para baixar arquivos locais sem interface web.
​Automações e bots: pode ser chamado por processos filhos (child_process) em scripts de apoio ou fluxos internos de edição.
​Painéis próprios: qualquer index.html ou front-end só entra como camada visual se você criar um endpoint local que dispare o script no servidor — não é obrigatório para usar a pasta.
​Limitações e cuidados importantes
​Direitos autorais e termos: utilize apenas em conteúdos próprios, sob licença aberta ou com autorização expressa; respeite as políticas da plataforma.
​Bloqueios e cookies: em IPs de nuvem ou redes restritas, o YouTube pode exigir verificação; se usar arquivo de cookies local, mantenha-o fora do GitHub (no .gitignore).
​Atualizações: como o yt-dlp acompanha mudanças do YouTube, rodar atualizações periódicas costuma resolver falhas repentinas de extração.


​By LOTUZIN
