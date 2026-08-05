const SigltApi = (() => {
  let _access = null, _refresh = null;
  const salvarTokens = (a, r) => { _access = a; _refresh = r; sessionStorage.setItem("siglt_at", a); sessionStorage.setItem("siglt_rt", r); };
  const limparTokens = () => { _access = null; _refresh = null; sessionStorage.removeItem("siglt_at"); sessionStorage.removeItem("siglt_rt"); };
  const getAccessToken = () => _access || sessionStorage.getItem("siglt_at");
  const getRefreshToken = () => _refresh || sessionStorage.getItem("siglt_rt");

async function chamar(caminho, { method = "GET", body, semAuth = false } = {}) {
    const headers = { "Content-Type": "application/json" };
    if (!semAuth) { const t = getAccessToken(); if (t) headers["Authorization"] = `Bearer ${t}`; }
    const url = `${SIGLT_CONFIG.apiBaseUrl}${caminho}`;

    let resp;
    try {
      resp = await fetch(url, {
        method, headers,
        body: body !== undefined ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined
      });
    } catch (netErr) {
      throw new Error("Sem ligação ao servidor. Verifica a tua internet.");
    }

    if (resp.status === 401 && !semAuth) {
      const rt = getRefreshToken();
      if (rt) {
        try {
          const r2 = await fetch(`${SIGLT_CONFIG.apiBaseUrl}/Auth/refresh`, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refreshToken: rt })
          });
          if (r2.ok) {
            const d = await r2.json();
            salvarTokens(d.data.accessToken, d.data.refreshToken);
            headers["Authorization"] = `Bearer ${d.data.accessToken}`;
            resp = await fetch(url, { method, headers, body: body !== undefined ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined });
          } else { limparTokens(); window.location.reload(); return; }
        } catch { limparTokens(); window.location.reload(); return; }
      }
    }

    let json;
    try { json = await resp.json(); }
    catch { throw new Error(`Erro ${resp.status}: resposta inválida do servidor.`); }

    if (!resp.ok) {
      const mensagem = json?.retorno?.mensagem || json?.title || json?.message || "Ocorreu um erro inesperado.";
      const err = new Error(mensagem);
      err.codigo = json?.retorno?.codigo;
      err.erros = json?.erros;
      throw err;
    }

    return json.data;
}

  return {
    get: (c) => chamar(c, { method: "GET" }),
    post: (c, b) => chamar(c, { method: "POST", body: b }),
    put: (c, b) => chamar(c, { method: "PUT", body: b }),
    patch: (c, b) => chamar(c, { method: "PATCH", body: b }),
    delete: (c) => chamar(c, { method: "DELETE" }),
    semAuth: (c, o) => chamar(c, { ...o, semAuth: true }),
    salvarTokens, limparTokens, getAccessToken, getRefreshToken
  };
})();
