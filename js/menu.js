const SigltMenu = (() => {
  const ITENS = [
    { view:"dashboard", label:"Dashboard", icone:"📊", modulo:"Dashboard" },
    { view:"rh", label:"RH", icone:"👥", modulo:"RH" },
    { view:"motoristas", label:"Motoristas", icone:"🚚", modulo:"Frota" },
    { view:"veiculos", label:"Frota", icone:"🚛", modulo:"Frota" },
    { view:"escalas", label:"Escalas", icone:"📅", modulo:"Frota" },
    { view:"logistica", label:"Logística", icone:"📦", modulo:"Logistica" },
    { view:"stock", label:"Stock", icone:"🏭", modulo:"Stock" },
    { view:"relatorios", label:"Relatórios", icone:"📄", modulo:null },
  ];

  let _navegacao = null;

  async function carregarModulosLicenciados() {
    try { _navegacao = await SigltApi.get("/Sistema/navegacao"); } catch { _navegacao = null; }
    renderizar();
  }

  function renderizar() {
    const sidebar = document.getElementById("sidebar");
    if (!sidebar) return;
    const perfil = SigltAuth.getPerfil();
    const hash = window.location.hash.replace("#", "") || "dashboard";
    const vistas = _navegacao?.vistas || [];

    // Portal próprio (motorista/funcionário)
    if (SigltAuth.isPortalProprio()) {
      sidebar.innerHTML = `
        <div class="menu-secao-titulo">Meu Portal</div>
        <a href="#" class="menu-item ${hash === "meu-painel" ? "ativo" : ""}" data-view="meu-painel">🏠 <span>Meu Painel</span></a>
        <a href="#" class="menu-item ${hash === "perfil" ? "ativo" : ""}" data-view="perfil">👤 <span>Meu Perfil</span></a>
      `;
    } else {
      let html = '<div class="menu-secao-titulo">Módulos</div>';
      for (const item of ITENS) {
        if (!vistas.includes(item.view)) continue;
        html += `<a href="#" class="menu-item ${hash === item.view ? "ativo" : ""}" data-view="${item.view}">${item.icone} <span>${item.label}</span></a>`;
      }
      if (SigltAuth.isAdministrador()) {
        html += '<div class="menu-secao-titulo">Administração</div>';
        html += `<a href="#" class="menu-item ${hash === "usuarios" ? "ativo" : ""}" data-view="usuarios">👑 <span>Usuários</span></a>`;
        html += `<a href="#" class="menu-item ${hash === "auditoria" ? "ativo" : ""}" data-view="auditoria">🔍 <span>Auditoria</span></a>`;
      }
      sidebar.innerHTML = html;
    }

    sidebar.querySelectorAll(".menu-item").forEach(a => {
      a.addEventListener("click", (ev) => {
        ev.preventDefault();
        document.getElementById("sidebar").classList.remove("aberta");
        SigltRouter.irPara(a.dataset.view);
      });
    });
  }

  return { carregarModulosLicenciados, renderizar };
})();
