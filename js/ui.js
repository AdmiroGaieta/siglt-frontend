const SigltUi = (() => {
  let _toastTimer = null;

  function toast(msg, tipo = "info") {
    const el = document.getElementById("toast");
    el.textContent = msg; el.className = `toast ${tipo}`; el.hidden = false;
    clearTimeout(_toastTimer); _toastTimer = setTimeout(() => el.hidden = true, 3500);
  }
function erro(e) {
  let msg;
  if (typeof e === "string") {
    msg = e;
  } else if (e instanceof Error) {
    msg = e.message || "Ocorreu um erro.";
    if (e.erros && e.erros.length > 0) {
      msg += "\n• " + e.erros.join("\n• ");
    }
  } else {
    msg = "Ocorreu um erro inesperado.";
  }
  toast(msg, "erro");
  console.error("[SIGLT]", e);
}

  function abrirModal(html) {
    const fundo = document.createElement("div");
    fundo.className = "modal-fundo";
    fundo.innerHTML = `<div class="modal-caixa">${html}</div>`;
    fundo.addEventListener("click", (ev) => { if (ev.target === fundo) fecharModal(); });
    document.body.appendChild(fundo);
    return fundo.querySelector(".modal-caixa");
  }

  function fecharModal() { document.querySelector(".modal-fundo")?.remove(); }

  function escapeHtml(s) {
    if (s == null) return "";
    return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  }

  function formatarData(d) { if (!d) return "—"; return new Date(d).toLocaleDateString("pt-AO"); }
  function formatarDataHora(d) { if (!d) return "—"; return new Date(d).toLocaleString("pt-AO"); }
  function formatarNumero(n) { if (n == null) return "0"; return Number(n).toLocaleString("pt-AO", { maximumFractionDigits: 2 }); }

  return { toast, erro, abrirModal, fecharModal, escapeHtml, formatarData, formatarDataHora, formatarNumero };
})();
