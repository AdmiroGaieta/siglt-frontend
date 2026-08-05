SigltRouter.registar("escalas", async (container) => {
  const hoje = new Date();
  let mes = hoje.getMonth() + 1, ano = hoje.getFullYear();

  const render = async () => {
    const nomeMes = new Date(ano, mes-1, 1).toLocaleString("pt-PT",{month:"long",year:"numeric"});
    container.innerHTML = `
      <div class="cabecalho-view"><h1>Escalas de Motoristas</h1></div>
      <div class="barra-acoes">
        <button class="botao botao-secundario" id="btn-ant">← Anterior</button>
        <span style="font-weight:700;padding:0 16px;">${nomeMes.charAt(0).toUpperCase()+nomeMes.slice(1)}</span>
        <button class="botao botao-secundario" id="btn-seg">Seguinte →</button>
        <button class="botao botao-primario" id="btn-ne" style="margin-left:auto">+ Nova Escala</button>
      </div>
      <div id="ec"><div class="carregando">A carregar…</div></div>`;
    document.getElementById("btn-ant").addEventListener("click",()=>{mes--;if(mes<1){mes=12;ano--;}render();});
    document.getElementById("btn-seg").addEventListener("click",()=>{mes++;if(mes>12){mes=1;ano++;}render();});
    document.getElementById("btn-ne").addEventListener("click",()=>novaEscala());
    await renderEscalas();
  };

  async function renderEscalas() {
    const ec = document.getElementById("ec");
    const escalas = await SigltApi.get(`/EscalaMotorista?mes=${mes}&ano=${ano}`);
    const bc={Trabalho:"badge-verde",Folga:"badge-cinza",Ferias:"badge-azul",Licenca:"badge-azul"};
    ec.innerHTML = `<div class="cartao"><table class="tabela">
      <thead><tr><th>Motorista</th><th>Início</th><th>Fim</th><th>Tipo</th><th>Observação</th><th></th></tr></thead>
      <tbody>${escalas.map(e=>`<tr>
        <td>${SigltUi.escapeHtml(e.nomeMotorista||"—")}</td>
        <td>${SigltUi.formatarData(e.dataInicio)}</td>
        <td>${SigltUi.formatarData(e.dataFim)}</td>
        <td><span class="badge ${bc[e.tipoEscala]||"badge-cinza"}">${e.tipoEscala}</span></td>
        <td>${SigltUi.escapeHtml(e.observacao||"—")}</td>
        <td><button class="botao botao-perigo" data-id="${e.id}">✕</button></td>
      </tr>`).join("")||`<tr><td colspan="6" class="vazio">Sem escalas neste mês.</td></tr>`}
      </tbody></table></div>`;
    ec.querySelectorAll("[data-id]").forEach(b=>b.addEventListener("click",async()=>{
      if(!confirm("Eliminar esta escala?")) return;
      try{await SigltApi.delete(`/EscalaMotorista/${b.dataset.id}`);SigltUi.toast("Eliminado.","sucesso");await renderEscalas();}catch(err){SigltUi.erro(err);}
    }));
  }

  async function novaEscala() {
    const mots = await SigltApi.get("/Motorista");
    const m = SigltUi.abrirModal(`<h2>Nova Escala</h2><form id="fe">
      <div class="campo"><label>Motorista</label><select id="em">${mots.map(m=>`<option value="${m.id}">${SigltUi.escapeHtml(m.nomeFuncionario||"#"+m.id)}</option>`).join("")}</select></div>
      <div class="campo"><label>Tipo</label><select id="et"><option value="Trabalho">Trabalho</option><option value="Folga">Folga</option><option value="Ferias">Férias</option><option value="Licenca">Licença</option></select></div>
      <div class="campo"><label>Data início</label><input type="date" id="ei" required></div>
      <div class="campo"><label>Data fim</label><input type="date" id="ef" required></div>
      <div class="campo"><label>Observação</label><input type="text" id="eo"></div>
      <div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Guardar</button></div>
    </form>`);
    m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
    m.querySelector("#fe").addEventListener("submit",async(ev)=>{
      ev.preventDefault();
      try{await SigltApi.post("/EscalaMotorista",{motoristaId:+document.getElementById("em").value,tipoEscala:document.getElementById("et").value,dataInicio:document.getElementById("ei").value,dataFim:document.getElementById("ef").value,observacao:document.getElementById("eo").value||null});SigltUi.fecharModal();SigltUi.toast("Escala criada.","sucesso");await renderEscalas();}catch(err){SigltUi.erro(err);}
    });
  }
  await render();
});
