SigltRouter.registar("auditoria", async (container) => {
  if (!SigltAuth.isAdministrador()) { container.innerHTML = `<div class="vazio">Apenas o Administrador pode aceder à auditoria.</div>`; return; }
  let pag = 1, entidade = "";
  const render = async () => {
    container.innerHTML = `<div class="cabecalho-view"><h1>🔍 Auditoria</h1></div>
      <div class="barra-acoes">
        <select id="f-ent"><option value="">Todas as entidades</option>${["Viagem","Funcionario","Veiculo","Motorista","Entrega","Stock","Usuario"].map(e=>`<option value="${e}"${entidade===e?" selected":""}>${e}</option>`).join("")}</select>
        <button class="botao botao-secundario" id="btn-f">Filtrar</button>
      </div>
      <div id="ac"><div class="carregando">A carregar…</div></div>`;
    document.getElementById("btn-f").addEventListener("click",()=>{entidade=document.getElementById("f-ent").value;pag=1;renderTabela();});
    await renderTabela();
  };
  async function renderTabela() {
    const ac=document.getElementById("ac");
    const dados=await SigltApi.get(`/Auditoria?pagina=${pag}&tamanhoPagina=50${entidade?`&entidade=${entidade}`:""}`);
    const {itens,total,tamanhoPagina}=dados;
    const totalP=Math.ceil(total/tamanhoPagina);
    const bc={Criacao:"badge-verde",Atualizacao:"badge-azul",Remocao:"badge-vermelho",Login:"badge-cinza",LoginFalhado:"badge-vermelho"};
    ac.innerHTML=`<div class="cartao">
      <p style="font-size:12px;color:var(--suave);margin-bottom:12px;">${total} registo(s) — Pág. ${pag}/${totalP||1}</p>
      <table class="tabela"><thead><tr><th>Data/Hora</th><th>Utilizador</th><th>Entidade</th><th>ID</th><th>Acção</th><th>IP</th></tr></thead>
      <tbody>${itens.map(a=>`<tr><td>${SigltUi.formatarDataHora(a.dataHora)}</td><td>${SigltUi.escapeHtml(a.utilizador)}</td><td>${SigltUi.escapeHtml(a.entidade)}</td><td>${a.entidadeId||"—"}</td><td><span class="badge ${bc[a.acao]||"badge-cinza"}">${a.acao}</span></td><td style="font-size:11px;color:var(--suave)">${a.enderecoIp||"—"}</td></tr>`).join("")||`<tr><td colspan="6" class="vazio">Sem registos.</td></tr>`}
      </tbody></table>
      <div style="display:flex;gap:10px;margin-top:14px;justify-content:flex-end;">
        ${pag>1?`<button class="botao botao-secundario" id="btn-ant">← Anterior</button>`:""}
        ${pag<totalP?`<button class="botao botao-secundario" id="btn-seg">Seguinte →</button>`:""}
      </div>
    </div>`;
    document.getElementById("btn-ant")?.addEventListener("click",()=>{pag--;renderTabela();});
    document.getElementById("btn-seg")?.addEventListener("click",()=>{pag++;renderTabela();});
  }
  await render();
});
