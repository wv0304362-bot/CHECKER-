/**
 * consulta-hub.js
 * Hub em arquivo único (JS puro) para:
 * - Consulta de IP com múltiplas APIs públicas e fallback automático
 * - Consulta de CEP (ViaCEP / BrasilAPI) com geocodificação para o mapa
 * - Mapa interativo que se move (Leaflet via CDN, sem exigir HTML pré-montado)
 */

(function (global) {
  const DEFAULT_TIMEOUT_MS = 6500;
  const LEAFLET_VERSION = "1.9.4";
  const LEAFLET_CSS = `https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/leaflet.css`;
  const LEAFLET_JS = `https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/leaflet.js`;

  function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(timer));
  }

  function limparCep(cep) {
    return String(cep || "").replace(/\D/g, "");
  }

  function validarIp(ip) {
    if (!ip) return false;
    const v4 = /^(25[0-5]|2[0-4]\d|[01]?\d\d?)\.(25[0-5]|2[0-4]\d|[01]?\d\d?)\.(25[0-5]|2[0-4]\d|[01]?\d\d?)\.(25[0-5]|2[0-4]\d|[01]?\d\d?)$/;
    const v6 = /^[0-9a-fA-F:]+$/;
    return v4.test(ip.trim()) || (ip.includes(":") && v6.test(ip.trim()));
  }

  // --- Normalizadores de APIs de IP ---
  const IP_PROVIDERS = [
    {
      name: "ipwho.is",
      async lookup(ip) {
        const target = ip ? `https://ipwho.is/${encodeURIComponent(ip)}` : "https://ipwho.is/";
        const res = await fetchWithTimeout(target);
        const data = await res.json();
        if (!res.ok || data.success === false) throw new Error(data.message || "ipwho.is falhou");
        return {
          provider: "ipwho.is",
          ip: data.ip,
          country: data.country,
          region: data.region,
          city: data.city,
          postal: data.postal || null,
          lat: Number(data.latitude),
          lon: Number(data.longitude),
          timezone: data.timezone?.id || null,
          isp: data.connection?.isp || data.connection?.org || null,
          asn: data.connection?.asn || null,
          raw: data
        };
      }
    },
    {
      name: "ipinfo.io",
      async lookup(ip, opts = {}) {
        const tokenParam = opts.ipinfoToken ? `?token=${encodeURIComponent(opts.ipinfoToken)}` : "";
        const path = ip ? `https://ipinfo.io/${encodeURIComponent(ip)}/json${tokenParam}` : `https://ipinfo.io/json${tokenParam}`;
        const res = await fetchWithTimeout(path);
        const data = await res.json();
        if (!res.ok || data.error) throw new Error(data.error?.message || "ipinfo.io falhou");
        const [lat, lon] = String(data.loc || ",").split(",").map(Number);
        return {
          provider: "ipinfo.io",
          ip: data.ip,
          country: data.country,
          region: data.region,
          city: data.city,
          postal: data.postal || null,
          lat: Number.isFinite(lat) ? lat : null,
          lon: Number.isFinite(lon) ? lon : null,
          timezone: data.timezone || null,
          isp: data.org || null,
          asn: null,
          raw: data
        };
      }
    },
    {
      name: "ipapi.co",
      async lookup(ip) {
        const url = ip ? `https://ipapi.co/${encodeURIComponent(ip)}/json/` : "https://ipapi.co/json/";
        const res = await fetchWithTimeout(url);
        const data = await res.json();
        if (!res.ok || data.error) throw new Error(data.reason || "ipapi.co falhou");
        return {
          provider: "ipapi.co",
          ip: data.ip,
          country: data.country_name,
          region: data.region,
          city: data.city,
          postal: data.postal || null,
          lat: Number(data.latitude),
          lon: Number(data.longitude),
          timezone: data.timezone || null,
          isp: data.org || null,
          asn: data.asn || null,
          raw: data
        };
      }
    },
    {
      name: "ip-api.com",
      async lookup(ip) {
        const q = ip ? `${encodeURIComponent(ip)}` : "";
        const url = `http://ip-api.com/json/${q}?fields=status,message,country,regionName,city,zip,lat,lon,timezone,isp,as,query`;
        const res = await fetchWithTimeout(url);
        const data = await res.json();
        if (!res.ok || data.status !== "success") throw new Error(data.message || "ip-api.com falhou");
        return {
          provider: "ip-api.com",
          ip: data.query,
          country: data.country,
          region: data.regionName,
          city: data.city,
          postal: data.zip || null,
          lat: Number(data.lat),
          lon: Number(data.lon),
          timezone: data.timezone || null,
          isp: data.isp || null,
          asn: data.as || null,
          raw: data
        };
      }
    }
  ];

  // --- APIs de CEP (Brasil) ---
  async function consultarCep(cepInput) {
    const cep = limparCep(cepInput);
    if (cep.length !== 8) throw new Error("CEP inválido: informe 8 dígitos.");

    const erros = [];

    // 1. ViaCEP
    try {
      const res = await fetchWithTimeout(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await res.json();
      if (!res.ok || data.erro) throw new Error("ViaCEP não encontrou o CEP");
      const endereco = {
        provider: "viacep",
        cep: data.cep,
        logradouro: data.logradouro || "",
        bairro: data.bairro || "",
        cidade: data.localidade || "",
        uf: data.uf || "",
        ibge: data.ibge || null,
        ddd: data.ddd || null
      };
      const coords = await geocodificarEndereco(`${endereco.logradouro}, ${endereco.cidade}, ${endereco.uf}, Brasil`);
      return { ...endereco, ...coords };
    } catch (e) {
      erros.push(`viacep: ${e.message}`);
    }

    // 2. BrasilAPI (v2 inclui location quando disponível)
    try {
      const res = await fetchWithTimeout(`https://brasilapi.com.br/api/cep/v2/${cep}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "BrasilAPI falhou");
      const lon = data.location?.coordinates?.longitude ? Number(data.location.coordinates.longitude) : null;
      const lat = data.location?.coordinates?.latitude ? Number(data.location.coordinates.latitude) : null;
      const endereco = {
        provider: "brasilapi",
        cep: data.cep,
        logradouro: data.street || "",
        bairro: data.neighborhood || "",
        cidade: data.city || "",
        uf: data.state || "",
        ibge: null,
        ddd: null
      };
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        return { ...endereco, lat, lon };
      }
      const coords = await geocodificarEndereco(`${endereco.logradouro}, ${endereco.cidade}, ${endereco.uf}, Brasil`);
      return { ...endereco, ...coords };
    } catch (e) {
      erros.push(`brasilapi: ${e.message}`);
    }

    throw new Error(`Falha ao consultar CEP (${erros.join(" | ")})`);
  }

  async function geocodificarEndereco(query) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
      const res = await fetchWithTimeout(url, {
        headers: { Accept: "application/json" }
      });
      const list = await res.json();
      if (Array.isArray(list) && list[0]) {
        return { lat: Number(list[0].lat), lon: Number(list[0].lon) };
      }
    } catch (_) {
      // ignora falha de geocodificação para não derrubar o endereço
    }
    return { lat: null, lon: null };
  }

  // --- Consulta de IP com cascata e opção de rodar todas em paralelo ---
  async function consultarIp(ipInput = "", opts = {}) {
    const ip = ipInput && validarIp(ipInput) ? ipInput.trim() : "";
    if (ipInput && !ip) throw new Error("Endereço IPv4/IPv6 inválido.");

    if (opts.allProviders) {
      const settled = await Promise.allSettled(
        IP_PROVIDERS.map((p) => p.lookup(ip, opts))
      );
      return settled.map((item, idx) => ({
        provider: IP_PROVIDERS[idx].name,
        ok: item.status === "fulfilled",
        data: item.status === "fulfilled" ? item.value : null,
        error: item.status === "rejected" ? item.reason?.message || String(item.reason) : null
      }));
    }

    const falhas = [];
    for (const provider of IP_PROVIDERS) {
      try {
        return await provider.lookup(ip, opts);
      } catch (err) {
        falhas.push(`${provider.name}: ${err.message}`);
      }
    }
    throw new Error(`Nenhuma API de IP respondeu (${falhas.join(" | ")})`);
  }

  // --- Carregamento dinâmico do Leaflet + Mapa que se move ---
  function garantirLeaflet() {
    if (global.L && typeof global.L.map === "function") {
      return Promise.resolve(global.L);
    }

    if (!document.querySelector('link[data-hub-leaflet="css"]')) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = LEAFLET_CSS;
      link.dataset.hubLeaflet = "css";
      document.head.appendChild(link);
    }

    return new Promise((resolve, reject) => {
      const existente = document.querySelector('script[data-hub-leaflet="js"]');
      if (existente) {
        existente.addEventListener("load", () => resolve(global.L));
        existente.addEventListener("error", reject);
        return;
      }
      const script = document.createElement("script");
      script.src = LEAFLET_JS;
      script.async = true;
      script.dataset.hubLeaflet = "js";
      script.onload = () => resolve(global.L);
      script.onerror = () => reject(new Error("Falha ao carregar Leaflet via CDN."));
      document.head.appendChild(script);
    });
  }

  function criarMapaMovel(containerOrId, options = {}) {
    const container =
      typeof containerOrId === "string"
        ? document.getElementById(containerOrId)
        : containerOrId;

    if (!container) throw new Error("Container do mapa não encontrado.");
    if (!container.style.height) container.style.height = options.height || "380px";
    if (!container.style.width) container.style.width = options.width || "100%";

    let map = null;
    let marker = null;
    let circle = null;

    async function moverPara(lat, lon, { zoom = 13, label = "", radiusMeters = 1500, animate = true } = {}) {
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
      const L = await garantirLeaflet();

      if (!map) {
        map = L.map(container, { zoomControl: true }).setView([lat, lon], zoom);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: "&copy; OpenStreetMap"
        }).addTo(map);
      }

      if (animate && typeof map.flyTo === "function") {
        map.flyTo([lat, lon], zoom, { duration: 1.1 });
      } else {
        map.setView([lat, lon], zoom);
      }

      if (!marker) {
        marker = L.marker([lat, lon]).addTo(map);
      } else {
        marker.setLatLng([lat, lon]);
      }

      if (label) marker.bindPopup(label).openPopup();

      if (radiusMeters > 0) {
        if (!circle) {
          circle = L.circle([lat, lon], { radius: radiusMeters, fillOpacity: 0.12 }).addTo(map);
        } else {
          circle.setLatLng([lat, lon]).setRadius(radiusMeters);
        }
      }
    }

    return {
      moverPara,
      async consultarEMoverIp(ip = "", opts = {}) {
        const info = await consultarIp(ip, opts);
        if (info.lat != null && info.lon != null) {
          await moverPara(info.lat, info.lon, {
            zoom: 11,
            radiusMeters: 4000,
            label: `<b>IP:</b> ${info.ip}<br>${info.city || ""} - ${info.region || ""}`
          });
        }
        return info;
      },
      async consultarEMoverCep(cep) {
        const info = await consultarCep(cep);
        if (info.lat != null && info.lon != null) {
          await moverPara(info.lat, info.lon, {
            zoom: 16,
            radiusMeters: 250,
            label: `<b>CEP:</b> ${info.cep}<br>${info.logradouro || info.bairro || ""}`
          });
        }
        return info;
      },
      getInstancia() {
        return map;
      }
    };
  }

  global.ConsultaHub = {
    consultarIp,
    consultarCep,
    geocodificarEndereco,
    criarMapaMovel,
    IP_PROVIDERS
  };
})(typeof window !== "undefined" ? window : globalThis);
