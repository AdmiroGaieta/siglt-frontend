SigltRouter.registar("relatorios", async (container) => {
  let centros = [];
  try { centros = await SigltApi.get("/Logistica/centros-logisticos"); } catch {}

  container.innerHTML = `
    <div class="cabecalho-view"><h1>📄 Relatórios</h1></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;">
      <div class="cartao">
        <h2 style="margin-top:0;font-size:15px;color:var(--azul)">🚚 Guia de Remessa (PDF)</h2>
        <p style="font-size:13px;color:var(--suave)">Documento oficial de uma viagem com lista de cargas e campo para assinatura.</p>
        <div class="campo"><label>Nº da Viagem</label><input type="number" id="gr-id" min="1" placeholder="ex: 1"></div>
        <button class="botao botao-primario" style="width:100%" id="btn-gr">⬇ Descarregar PDF</button>
      </div>
      <div class="cartao">
        <h2 style="margin-top:0;font-size:15px;color:var(--azul)">📦 Stock (PDF)</h2>
        <p style="font-size:13px;color:var(--suave)">Estado actual do stock com produtos críticos destacados.</p>
        <div class="campo"><label>Centro logístico</label><select id="rs-centro"><option value="">Todos</option>${centros.map(c=>`<option value="${c.id}">${SigltUi.escapeHtml(c.nome)}</option>`).join("")}</select></div>
        <button class="botao botao-primario" style="width:100%" id="btn-stock">⬇ Descarregar PDF</button>
      </div>
      <div class="cartao">
        <h2 style="margin-top:0;font-size:15px;color:var(--azul)">🚛 Frota Mensal (PDF)</h2>
        <p style="font-size:13px;color:var(--suave)">Custos de manutenção e combustível por viatura num mês.</p>
        <div style="display:flex;gap:10px">
          <div class="campo" style="flex:1"><label>Mês</label><select id="rf-mes">${Array.from({length:12},(_,i)=>{const n=new Date(2000,i,1).toLocaleString("pt-PT",{month:"long"});return `<option value="${i+1}"${new Date().getMonth()===i?" selected":""}>${n.charAt(0).toUpperCase()+n.slice(1)}</option>`;}).join("")}</select></div>
          <div class="campo" style="flex:1"><label>Ano</label><input type="number" id="rf-ano" value="${new Date().getFullYear()}"></div>
        </div>
        <button class="botao botao-primario" style="width:100%" id="btn-frota">⬇ Descarregar PDF</button>
      </div>
      <div class="cartao">
        <h2 style="margin-top:0;font-size:15px;color:var(--azul)">👥 Efetivos (Excel)</h2>
        <p style="font-size:13px;color:var(--suave)">Lista completa de todos os funcionários com estado e informação de motorista.</p>
        <button class="botao botao-primario" style="width:100%" id="btn-ef">⬇ Descarregar Excel</button>
      </div>
      <div class="cartao">
        <h2 style="margin-top:0;font-size:15px;color:var(--azul)">📊 Movimentos Stock (Excel)</h2>
        <p style="font-size:13px;color:var(--suave)">Histórico de entradas, saídas e ajustes. Deixa em branco para exportar tudo.</p>
        <div style="display:flex;gap:10px">
          <div class="campo" style="flex:1"><label>Mês</label><select id="ms-mes"><option value="">Todos</option>${Array.from({length:12},(_,i)=>{const n=new Date(2000,i,1).toLocaleString("pt-PT",{month:"long"});return `<option value="${i+1}">${n.charAt(0).toUpperCase()+n.slice(1)}</option>`;}).join("")}</select></div>
          <div class="campo" style="flex:1"><label>Ano</label><input type="number" id="ms-ano" value="${new Date().getFullYear()}"></div>
        </div>
        <button class="botao botao-primario" style="width:100%" id="btn-mov">⬇ Descarregar Excel</button>
      </div>
    </div>`;

  async function descarregar(url, nome) {
    const resp = await fetch(`${SIGLT_CONFIG.apiBaseUrl}${url}`, { headers: { Authorization: `Bearer ${SigltApi.getAccessToken()}` } });
    if (!resp.ok) { const j=await resp.json().catch(()=>null); throw new Error(j?.retorno?.mensagem||`Erro ${resp.status}`); }
    const blob = await resp.blob();
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(a.href);
  }

  const setup = (btnId, getFn) => {
    const btn = document.getElementById(btnId);
    btn.addEventListener("click", async () => {
      const orig = btn.textContent; btn.disabled = true; btn.textContent = "A gerar…";
      try { await getFn(); SigltUi.toast("Ficheiro descarregado.", "sucesso"); } catch (e) { SigltUi.erro(e); }
      finally { btn.disabled = false; btn.textContent = orig; }
    });
  };

  setup("btn-gr", () => { const id = document.getElementById("gr-id").value; if (!id) throw new Error("Indica o nº da viagem."); return descarregar(`/Relatorio/viagem/${id}/guia-remessa`, `guia-remessa-${id}.pdf`); });
  setup("btn-stock", () => { const c = document.getElementById("rs-centro").value; return descarregar(`/Relatorio/stock${c?`?centroLogisticoId=${c}`:""}`, `stock-${Date.now()}.pdf`); });
  setup("btn-frota", () => descarregar(`/Relatorio/frota?mes=${document.getElementById("rf-mes").value}&ano=${document.getElementById("rf-ano").value}`, `frota-${document.getElementById("rf-ano").value}-${document.getElementById("rf-mes").value}.pdf`));
  setup("btn-ef", () => descarregar("/Relatorio/efetivos", `efetivos-${Date.now()}.xlsx`));
  setup("btn-mov", () => { const m = document.getElementById("ms-mes").value; const a = document.getElementById("ms-ano").value; return descarregar(`/Relatorio/stock/movimentos${m?`?mes=${m}&ano=${a}`:""}`, `movimentos-${Date.now()}.xlsx`); });
});
