(async () => {
  const tela = document.getElementById("tela-login");
  const app = document.getElementById("app");

  // Verificar sessão existente
  if (SigltAuth.estaAutenticado()) {
    tela.hidden = true; app.hidden = false;
    document.getElementById("topbar-nome").textContent = SigltAuth.getUsuario()?.unique_name || SigltAuth.getUsuario()?.name || "—";
    await SigltMenu.carregarModulosLicenciados();
    const hash = window.location.hash.replace("#","");
    if (!hash || hash === "") {
      const perfil = SigltAuth.getPerfil();
      window.location.hash = (perfil === "Motorista" || perfil === "Funcionario") ? "meu-painel" : "dashboard";
    }
    await SigltRouter.renderizarAtual();
    actualizarBadgeAlertas();
  }

  // Login
  document.getElementById("form-login").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const btn = document.getElementById("btn-login");
    const erroEl = document.getElementById("login-erro");
    btn.disabled = true; btn.textContent = "A entrar…"; erroEl.hidden = true;
    try {
const dados = await SigltApi.post("/Auth/login", {
  nomeUtilizador: document.getElementById("login-utilizador").value,
  password: document.getElementById("login-password").value
});
      SigltAuth.salvar(dados);
      tela.hidden = true; app.hidden = false;
      document.getElementById("topbar-nome").textContent = dados.nomeUtilizador;
      await SigltMenu.carregarModulosLicenciados();
      const perfil = dados.perfil;
      window.location.hash = (perfil === "Motorista" || perfil === "Funcionario") ? "meu-painel" : "dashboard";
      await SigltRouter.renderizarAtual();
      actualizarBadgeAlertas();
    } catch (e) { erroEl.textContent = e.message || "Erro ao entrar."; erroEl.hidden = false; }
    finally { btn.disabled = false; btn.textContent = "Entrar"; }
  });

  // Logout
  document.getElementById("btn-logout").addEventListener("click", async (ev) => {
    ev.preventDefault();
    try { await SigltApi.post("/Auth/logout", { refreshToken: SigltApi.getRefreshToken() }); } catch {}
    SigltAuth.limpar();
    app.hidden = true; tela.hidden = false;
    window.location.hash = "";
  });

  // Menus dropdown
  document.getElementById("btn-usuario-menu").addEventListener("click", (ev) => {
    ev.stopPropagation();
    document.getElementById("alertas-dropdown").hidden = true;
    const d = document.getElementById("usuario-dropdown");
    d.hidden = !d.hidden;
  });

  document.getElementById("btn-sino").addEventListener("click", async (ev) => {
    ev.stopPropagation();
    document.getElementById("usuario-dropdown").hidden = true;
    const d = document.getElementById("alertas-dropdown");
    d.hidden = !d.hidden;
    if (!d.hidden) await carregarAlertas();
  });

  document.addEventListener("click", () => {
    document.getElementById("usuario-dropdown").hidden = true;
    document.getElementById("alertas-dropdown").hidden = true;
    document.getElementById("sidebar")?.classList.remove("aberta");
  });

  document.getElementById("btn-hamburger")?.addEventListener("click", (ev) => {
    ev.stopPropagation();
    document.getElementById("sidebar").classList.toggle("aberta");
  });

  document.getElementById("usuario-dropdown").querySelector('[data-view="perfil"]').addEventListener("click", (ev) => {
    ev.preventDefault();
    document.getElementById("usuario-dropdown").hidden = true;
    SigltRouter.irPara(SigltAuth.isPortalProprio() ? "meu-painel" : "perfil");
  });

  async function carregarAlertas() {
    if (SigltAuth.isPortalProprio()) return;
    const d = document.getElementById("alertas-dropdown");
    d.innerHTML = '<div class="alerta-vazio">A carregar…</div>';
    try {
      const alertas = await SigltApi.get("/Notificacao/alertas");
      if (!alertas?.length) { d.innerHTML = '<div class="alerta-vazio">✅ Sem alertas activos.</div>'; return; }
      document.getElementById("badge-alertas").textContent = alertas.length > 99 ? "99+" : alertas.length;
      document.getElementById("badge-alertas").hidden = false;
      d.innerHTML = alertas.map(a => `<div class="alerta-item ${a.severidade}"><div class="alerta-titulo">${SigltUi.escapeHtml(a.titulo)}</div><div style="font-size:12px;color:var(--suave)">${SigltUi.escapeHtml(a.mensagem)}</div></div>`).join("");
    } catch { d.innerHTML = '<div class="alerta-vazio">Não foi possível carregar.</div>'; }
  }

  async function actualizarBadgeAlertas() {
    if (SigltAuth.isPortalProprio()) return;
    try {
      const alertas = await SigltApi.get("/Notificacao/alertas");
      const badge = document.getElementById("badge-alertas");
      if (alertas?.length) { badge.textContent = alertas.length > 99 ? "99+" : alertas.length; badge.hidden = false; }
      else badge.hidden = true;
    } catch {}
  }
})();
