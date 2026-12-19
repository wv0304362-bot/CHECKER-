APIs de IA — Inteligência Artificial
​Catálogo de plataformas, gateways e provedores de modelos (LLM, multimodal, áudio, imagem e execução local) para integrar em bots, painéis e automações.
​Plataformas e endpoints

# Provedor / Plataforma Link Foco principal
1 Google Gemini API https://aistudio.google.com/ Multimodal, texto, código, chaves e testes rápidos
2 Groq API https://console.groq.com/ Inferência de baixíssima latência
3 OpenRouter https://openrouter.ai/ Roteamento unificado entre vários modelos
4 NVIDIA NIM https://build.nvidia.com/ Catálogo de modelos acelerados e prototipagem
5 Cloudflare Workers AI https://developers.cloudflare.com/workers-ai/ Inferência na borda (edge)
6 Cohere API https://dashboard.cohere.com/ Busca, embeddings, RAG e texto
7 SambaNova Cloud https://cloud.sambanova.ai/ Inferência rápida em nuvem
8 Vercel AI Gateway https://vercel.com/ai-gateway Camada central de acesso e controle de modelos
9 Mistral AI https://console.mistral.ai/ Modelos abertos/comerciais, código e chat
10 Ollama https://ollama.com/ Execução local de modelos (sem depender de API externa)
11 Hugging Face https://huggingface.co/ Hub de modelos, datasets e Inference API
12 Cerebras AI https://cloud.cerebras.ai/ Inferência de alta velocidade
13 Pollinations AI https://pollinations.ai/ Geração multimídia/texto via URL e APIs abertas
14 Z.AI (GLM) https://open.bigmodel.cn/ Família GLM (texto, código e multimodal)
15 SiliconFlow https://siliconflow.com/ Agregador de modelos com foco em custo/latência
16 DeepInfra https://deepinfra.com/ Hospedagem serverless de modelos open-weights
17 Fireworks AI https://fireworks.ai/ Inferência otimizada para produção
18 AI21 Labs https://studio.ai21.com/ Modelos corporativos e tarefas estruturadas
19 AssemblyAI https://www.assemblyai.com/ Transcrição, áudio e inteligência de fala
20 Synap https://synap.ai/ Acesso/integração de modelos
21 OpenCode Zen https://opencode.ai/zen Camada de modelos voltada a fluxo de código
22 DeepSeek API https://platform.deepseek.com/ Raciocínio e programação
23 xAI API (Grok) https://console.x.ai/ Modelos Grok via API
24 Together AI https://www.together.ai/ Modelos open-source, fine-tuning e inferência

Como usar bem essa lista no repositório
​Fallback entre provedores: use um provedor principal (ex.: Gemini ou Groq) e um secundário (ex.: OpenRouter ou DeepInfra) para não travar o bot em caso de 429 (rate limit) ou instabilidade.
​Formato compatível: muitas plataformas seguem o padrão de requisições/respostas estilo OpenAI, o que facilita trocar o baseURL e a chave sem reescrever tudo.
​Local vs. nuvem: Ollama é o caminho quando você quer rodar modelos localmente sem cota externa; gateways como OpenRouter e Vercel AI Gateway ajudam a centralizar billing e testes.
​Segurança: nunca commite API keys no GitHub — use variáveis de ambiente (.env ignorado no .gitignore) e rotacione chaves se algum token vazar.
​By LOTUZIN
