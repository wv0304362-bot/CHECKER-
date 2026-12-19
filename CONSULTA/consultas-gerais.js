/**
 * consultas-gerais.js
 * Hub em arquivo único (JS puro) para consultas públicas brasileiras:
 * - CNPJ (BrasilAPI -> ReceitaWS -> MinhaReceita)
 * - CEP (ViaCEP -> BrasilAPI)
 * - Bancos (BrasilAPI)
 * - DDD e cidades (BrasilAPI)
 * - Feriados nacionais (BrasilAPI)
 * - Câmbio / Moedas (AwesomeAPI)
 * - Tabela FIPE (Parallelum - marcas, modelos, anos e preço)
 * - Placa de veículo (opcional via token: API Placas / APIBrasil / Simples API)
 *
 * Funciona tanto no navegador quanto em Node.js 18+ (fetch nativo).
 */

(function (global) {
  const DEFAULT_TIMEOUT_MS = 7000;

  function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(timer));
  }

  function apenasNumeros(valor) {
    return String(valor || "").replace(/\D/g, "");
  }

  function limparPlaca(placa) {
    return String(placa || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  }

  function validarPlaca(placa) {
    const p = limparPlaca(placa);
    // Padrão antigo (ABC1234) ou Mercosul (ABC1D23)
    return /^[A-Z]{3}[0-9]{4}$/.test(p) || /^[A-Z]{3}[0-9][A-Z][0-9]{2}$/.test(p);
  }

  // --- 1. CEP (ViaCEP -> BrasilAPI) ---
  async function consultarCep(cepInput) {
    const cep = apenasNumeros(cepInput);
    if (cep.length !== 8) throw new Error("CEP inválido: informe 8 dígitos.");

    const erros = [];
    try {
      const res = await fetchWithTimeout(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await res.json();
      if (!res.ok || data.erro) throw new Error("CEP não encontrado no ViaCEP");
      return {
        provider: "viacep",
        cep: data.cep,
        logradouro: data.logradouro || "",
        bairro: data.bairro || "",
        cidade: data.localidade || "",
        uf: data.uf || "",
        ibge: data.ibge || null,
        ddd: data.ddd || null,
        raw: data
      };
    } catch (e) {
      erros.push(`viacep: ${e.message}`);
    }

    try {
      const res = await fetchWithTimeout(`https://brasilapi.com.br/api/cep/v2/${cep}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Falha na BrasilAPI");
      return {
        provider: "brasilapi",
        cep: data.cep,
        logradouro: data.street || "",
        bairro: data.neighborhood || "",
        cidade: data.city || "",
        uf: data.state || "",
        coordinates: data.location?.coordinates || null,
        raw: data
      };
    } catch (e) {
      erros.push(`brasilapi: ${e.message}`);
    }

    throw new Error(`Falha ao consultar CEP (${erros.join(" | ")})`);
  }

  // --- 2. CNPJ (BrasilAPI -> MinhaReceita -> ReceitaWS) ---
  async function consultarCnpj(cnpjInput) {
    const cnpj = apenasNumeros(cnpjInput);
    if (cnpj.length !== 14) throw new Error("CNPJ inválido: informe 14 dígitos.");

    const providers = [
      {
        name: "brasilapi",
        url: `https://brasilapi.com.br/api/cnpj/v1/${cnpj}`,
        parse: (d) => ({
          provider: "brasilapi",
          cnpj: d.cnpj,
          razaoSocial: d.razao_social,
          nomeFantasia: d.nome_fantasia || null,
          situacao: d.descricao_situacao_cadastral,
          abertura: d.data_inicio_atividade,
          cnaePrincipal: d.cnae_fiscal_descricao,
          cidade: d.municipio,
          uf: d.uf,
          telefone: d.ddd_telefone_1 || null,
          raw: d
        })
      },
      {
        name: "minhareceita",
        url: `https://minhareceita.org/${cnpj}`,
        parse: (d) => ({
          provider: "minhareceita",
          cnpj: d.cnpj,
          razaoSocial: d.razao_social,
          nomeFantasia: d.nome_fantasia || null,
          situacao: d.descricao_situacao_cadastral,
          abertura: d.data_inicio_atividade,
          cnaePrincipal: d.cnae_fiscal_descricao,
          cidade: d.municipio,
          uf: d.uf,
          telefone: d.ddd_telefone_1 || null,
          raw: d
        })
      },
      {
        name: "receitaws",
        url: `https://receitaws.com.br/v1/cnpj/${cnpj}`,
        parse: (d) => {
          if (d.status === "ERROR") throw new Error(d.message || "Erro ReceitaWS");
          return {
            provider: "receitaws",
            cnpj: apenasNumeros(d.cnpj),
            razaoSocial: d.nome,
            nomeFantasia: d.fantasia || null,
            situacao: d.situacao,
            abertura: d.abertura,
            cnaePrincipal: d.atividade_principal?.[0]?.text || null,
            cidade: d.municipio,
            uf: d.uf,
            telefone: d.telefone || null,
            raw: d
          };
        }
      }
    ];

    const erros = [];
    for (const p of providers) {
      try {
        const res = await fetchWithTimeout(p.url);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
        return p.parse(data);
      } catch (e) {
        erros.push(`${p.name}: ${e.message}`);
      }
    }
    throw new Error(`Falha ao consultar CNPJ (${erros.join(" | ")})`);
  }

  // --- 3. Bancos (BrasilAPI) ---
  async function consultarBanco(codigo) {
    const num = apenasNumeros(codigo);
    const url = num
      ? `https://brasilapi.com.br/api/banks/v1/${num}`
      : "https://brasilapi.com.br/api/banks/v1";
    const res = await fetchWithTimeout(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Banco não encontrado.");
    return data;
  }

  // --- 4. DDD (BrasilAPI) ---
  async function consultarDdd(dddInput) {
    const ddd = apenasNumeros(dddInput);
    if (ddd.length !== 2) throw new Error("DDD inválido: informe 2 dígitos.");
    const res = await fetchWithTimeout(`https://brasilapi.com.br/api/ddd/v1/${ddd}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "DDD não encontrado.");
    return { ddd, estado: data.state, cidades: data.cities };
  }

  // --- 5. Feriados nacionais (BrasilAPI) ---
  async function consultarFeriados(ano = new Date().getFullYear()) {
    const res = await fetchWithTimeout(`https://brasilapi.com.br/api/feriados/v1/${ano}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Falha ao buscar feriados.");
    return data;
  }

  // --- 6. Câmbio / Moedas (AwesomeAPI) ---
  async function consultarMoeda(pares = "USD-BRL,EUR-BRL,BTC-BRL") {
    const res = await fetchWithTimeout(`https://economia.awesomeapi.com.br/last/${encodeURIComponent(pares)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Falha ao consultar cotação.");
    return data;
  }

  // --- 7. Tabela FIPE (Parallelum - 100% pública, sem token) ---
  const fipe = {
    async marcas(tipo = "carros") {
      // tipo: "carros" | "motos" | "caminhoes"
      const res = await fetchWithTimeout(`https://parallelum.com.br/fipe/api/v1/${tipo}/marcas`);
      if (!res.ok) throw new Error("Falha ao listar marcas FIPE.");
      return res.json();
    },
    async modelos(tipo, codigoMarca) {
      const res = await fetchWithTimeout(
        `https://parallelum.com.br/fipe/api/v1/${tipo}/marcas/${codigoMarca}/modelos`
      );
      if (!res.ok) throw new Error("Falha ao listar modelos FIPE.");
      return res.json();
    },
    async anos(tipo, codigoMarca, codigoModelo) {
      const res = await fetchWithTimeout(
        `https://parallelum.com.br/fipe/api/v1/${tipo}/marcas/${codigoMarca}/modelos/${codigoModelo}/anos`
      );
      if (!res.ok) throw new Error("Falha ao listar anos FIPE.");
      return res.json();
    },
    async valor(tipo, codigoMarca, codigoModelo, codigoAno) {
      const res = await fetchWithTimeout(
        `https://parallelum.com.br/fipe/api/v1/${tipo}/marcas/${codigoMarca}/modelos/${codigoModelo}/anos/${codigoAno}`
      );
      if (!res.ok) throw new Error("Falha ao consultar valor FIPE.");
      return res.json();
    }
  };

  // --- 8. Placa de Veículo (exige token do provedor) ---
  async function consultarPlaca(placaInput, opts = {}) {
    const placa = limparPlaca(placaInput);
    if (!validarPlaca(placa)) {
      throw new Error("Placa inválida. Use padrão antigo (ABC1234) ou Mercosul (ABC1D23).");
    }

    const erros = [];

    // Opção A: API Placas (Bearer token único)
    if (opts.apiPlacasToken) {
      try {
        const res = await fetchWithTimeout(
          `https://apiplacas.com.br/v3/basico/${placa}`,
          { headers: { Authorization: `Bearer ${opts.apiPlacasToken}` } }
        );
        const data = await res.json();
        if (!res.ok || data.error) throw new Error(data.message || "Falha na API Placas");
        return { provider: "apiplacas", placa, dados: data.basico?.dados || data, raw: data };
      } catch (e) {
        erros.push(`apiplacas: ${e.message}`);
      }
    }

    // Opção B: Simples API (API Key no Authorization)
    if (opts.simplesApiKey) {
      try {
        const res = await fetchWithTimeout("https://api.simplesapi.com.br/v1/vehicle/plate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${opts.simplesApiKey}`
          },
          body: JSON.stringify({ plate: placa })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Falha na Simples API");
        return { provider: "simplesapi", placa, dados: data, raw: data };
      } catch (e) {
        erros.push(`simplesapi: ${e.message}`);
      }
    }

    // Opção C: APIBrasil (Bearer + DeviceToken opcional conforme rota)
    if (opts.apiBrasilBearer) {
      try {
        const headers = {
          "Content-Type": "application/json",
          Authorization: `Bearer ${opts.apiBrasilBearer}`
        };
        if (opts.apiBrasilDeviceToken) headers.DeviceToken = opts.apiBrasilDeviceToken;
        const res = await fetchWithTimeout("https://gateway.apibrasil.io/api/v2/vehicles/dados", {
          method: "POST",
          headers,
          body: JSON.stringify({ placa })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Falha na APIBrasil");
        return { provider: "apibrasil", placa, dados: data, raw: data };
      } catch (e) {
        erros.push(`apibrasil: ${e.message}`);
      }
    }

    if (erros.length === 0) {
      throw new Error(
        "Nenhum token de placa informado. Passe apiPlacasToken, simplesApiKey ou apiBrasilBearer em opts."
      );
    }
    throw new Error(`Falha ao consultar placa (${erros.join(" | ")})`);
  }

  global.ConsultasGerais = {
    consultarCep,
    consultarCnpj,
    consultarBanco,
    consultarDdd,
    consultarFeriados,
    consultarMoeda,
    fipe,
    consultarPlaca,
    validarPlaca
  };
})(typeof window !== "undefined" ? window : globalThis);
