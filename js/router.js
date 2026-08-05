const SigltRouter = (() => {
  const _views = {};
  const registar = (nome, fn) => { _views[nome] = fn; };

  async function renderizarAtual() {
    const hash = window.location.hash.replace("#", "") || "dashboard";
    const container = document.getElementById("conteudo");
    const fn = _views[hash];
    if (!fn) { container.innerHTML = `<div class="vazio">Vista "${hash}" não encontrada.</div>`; return; }
    container.innerHTML = '<div class="carregando">A carregar…</div>';
    try { await fn(container); } catch (e) { container.innerHTML = `<div class="vazio">Erro: ${SigltUi.escapeHtml(e.message)}</div>`; }
    document.querySelectorAll(".menu-item").forEach(a => {
      a.classList.toggle("ativo", a.dataset.view === hash);
    });
  }

  const irPara = (view) => { window.location.hash = view; };

  window.addEventListener("hashchange", renderizarAtual);

  return { registar, renderizarAtual, irPara };
})();
