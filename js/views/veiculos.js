SigltRouter.registar("veiculos", async (container) => {
  let aba = "frota";
  const render = async () => {
    container.innerHTML = `<div class="cabecalho-view"><h1>Frota</h1></div>
      <div class="barra-acoes" id="abas-f"></div><div id="frota-corpo"></div>`;
    ["frota","manutencoes","abastecimentos"].forEach(a=>{
      const b=document.createElement("button");
      b.className=`botao ${a===aba?"botao-primario":"botao-secundario"}`;
      b.textContent=a.charAt(0).toUpperCase()+a.slice(1);
      b.addEventListener("click",async()=>{aba=a;await render();});
      document.getElementById("abas-f").appendChild(b);
    });
    const corpo = document.getElementById("frota-corpo");
    if (aba==="frota") await renderVeiculos(corpo);
    else if (aba==="manutencoes") await renderMans(corpo);
    else await renderAbs(corpo);
  };

  async function renderVeiculos(corpo) {
    const veiculos = await SigltApi.get("/Veiculo");
    const bc={Ativo:"badge-verde",Manutencao:"badge-azul",Indisponivel:"badge-vermelho"};
    corpo.innerHTML=`<div class="cartao"><div class="barra-acoes"><button class="botao botao-primario" id="btn-nv">+ Novo Veículo</button></div>
      <table class="tabela"><thead><tr><th>Matrícula</th><th>Marca/Modelo</th><th>Tipo</th><th>Km</th><th>Estado</th><th></th></tr></thead>
      <tbody>${veiculos.map(v=>`<tr>
        <td><strong>${SigltUi.escapeHtml(v.matricula)}</strong></td>
        <td>${SigltUi.escapeHtml(v.marca)} ${SigltUi.escapeHtml(v.modelo)}</td>
        <td>${SigltUi.escapeHtml(v.tipo)}</td>
        <td>${SigltUi.formatarNumero(v.quilometragem)} km</td>
        <td><span class="badge ${bc[v.estado]||"badge-cinza"}">${v.estado}</span></td>
        <td>
          <button class="botao botao-secundario" data-id="${v.id}" data-acao="ed">Editar</button>
          <button class="botao botao-secundario" data-id="${v.id}" data-acao="docs">Docs</button>
          <button class="botao botao-secundario" data-id="${v.id}" data-acao="man">Manutenção</button>
        </td>
      </tr>`).join("")||`<tr><td colspan="6" class="vazio">Sem veículos.</td></tr>`}
      </tbody></table></div>`;

    document.getElementById("btn-nv").addEventListener("click",()=>modalVeiculo(null,corpo));
    corpo.querySelectorAll('[data-acao="ed"]').forEach(b=>{const v=veiculos.find(x=>x.id===+b.dataset.id);b.addEventListener("click",()=>modalVeiculo(v,corpo));});
    corpo.querySelectorAll('[data-acao="docs"]').forEach(b=>b.addEventListener("click",()=>modalDocs(+b.dataset.id)));
    corpo.querySelectorAll('[data-acao="man"]').forEach(b=>b.addEventListener("click",()=>modalMan(+b.dataset.id,corpo)));
  }

  function modalVeiculo(v,corpo) {
    const e=!!v;
    const m=SigltUi.abrirModal(`<h2>${e?"Editar":"Novo"} Veículo</h2><form id="fv">
      <div class="campo"><label>Matrícula</label><input id="vm" value="${e?SigltUi.escapeHtml(v.matricula):""}" required></div>
      <div class="campo"><label>Marca</label><input id="vmk" value="${e?SigltUi.escapeHtml(v.marca):""}" required></div>
      <div class="campo"><label>Modelo</label><input id="vmd" value="${e?SigltUi.escapeHtml(v.modelo):""}" required></div>
      <div class="campo"><label>Tipo</label><input id="vt" value="${e?SigltUi.escapeHtml(v.tipo):""}" required></div>
      <div class="campo"><label>Capacidade</label><input type="number" id="vc" step="0.01" value="${e?v.capacidade:""}" required></div>
      ${!e?`<div class="campo"><label>Km inicial</label><input type="number" id="vk" value="0" required></div>`:""}
      <div class="campo"><label>Validade Seguro</label><input type="date" id="vs" value="${e&&v.validadeSeguro?v.validadeSeguro.slice(0,10):""}"></div>
      <div class="campo"><label>Validade Inspecção</label><input type="date" id="vi" value="${e&&v.validadeInspecao?v.validadeInspecao.slice(0,10):""}"></div>
      <div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Guardar</button></div>
    </form>`);
    m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
    m.querySelector("#fv").addEventListener("submit",async(ev)=>{
      ev.preventDefault();
      try {
        const d={matricula:document.getElementById("vm").value,marca:document.getElementById("vmk").value,modelo:document.getElementById("vmd").value,tipo:document.getElementById("vt").value,capacidade:+document.getElementById("vc").value,quilometragem:e?v.quilometragem:+document.getElementById("vk").value,validadeSeguro:document.getElementById("vs").value||null,validadeInspecao:document.getElementById("vi").value||null};
        if(e) await SigltApi.put(`/Veiculo/${v.id}`,d); else await SigltApi.post("/Veiculo",d);
        SigltUi.fecharModal(); SigltUi.toast("Guardado.","sucesso"); await renderVeiculos(corpo);
      } catch(err){SigltUi.erro(err);}
    });
  }

  async function modalDocs(veiculoId) {
    const docs = await SigltApi.get(`/DocumentoVeiculo/veiculo/${veiculoId}`);
    const m=SigltUi.abrirModal(`<h2>Documentos</h2>
      <table class="tabela" style="margin-bottom:16px;"><thead><tr><th>Tipo</th><th>Nome</th><th>Validade</th><th>Estado</th><th></th></tr></thead>
      <tbody>${docs.map(d=>`<tr><td>${d.tipoDocumento}</td><td>${SigltUi.escapeHtml(d.nomeDocumento)}</td><td>${SigltUi.formatarData(d.dataValidade)}</td><td>${d.expirado?'<span class="badge badge-vermelho">Expirado</span>':'<span class="badge badge-verde">Válido</span>'}</td><td><button class="botao botao-perigo" data-did="${d.id}">✕</button></td></tr>`).join("")||`<tr><td colspan="5" class="vazio">Sem documentos.</td></tr>`}</tbody></table>
      <hr style="border:none;border-top:1px solid var(--borda);margin:16px 0;"><h3 style="font-size:14px;margin:0 0 10px">Adicionar</h3>
      <form id="fd">
        <div class="campo"><label>Tipo</label><select id="dt"><option>Seguro</option><option>Inspecao</option><option>Licenca</option><option>Outro</option></select></div>
        <div class="campo"><label>Nome / Referência</label><input id="dn" required></div>
        <div class="campo"><label>Emissão</label><input type="date" id="de" required></div>
        <div class="campo"><label>Validade</label><input type="date" id="dv"></div>
        <div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Fechar</button><button type="submit" class="botao botao-primario">Adicionar</button></div>
      </form>`);
    m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
    m.querySelectorAll("[data-did]").forEach(b=>b.addEventListener("click",async()=>{try{await SigltApi.delete(`/DocumentoVeiculo/${b.dataset.did}`);SigltUi.fecharModal();SigltUi.toast("Eliminado.","sucesso");modalDocs(veiculoId);}catch(err){SigltUi.erro(err);}}));
    m.querySelector("#fd").addEventListener("submit",async(ev)=>{
      ev.preventDefault();
      try{await SigltApi.post("/DocumentoVeiculo",{veiculoId,tipoDocumento:document.getElementById("dt").value,nomeDocumento:document.getElementById("dn").value,dataEmissao:document.getElementById("de").value,dataValidade:document.getElementById("dv").value||null});SigltUi.fecharModal();SigltUi.toast("Documento adicionado.","sucesso");modalDocs(veiculoId);}catch(err){SigltUi.erro(err);}
    });
  }

  function modalMan(veiculoId,corpo) {
    const m=SigltUi.abrirModal(`<h2>Registar Manutenção</h2><form id="fm">
      <div class="campo"><label>Tipo</label><select id="mt"><option value="Preventiva">Preventiva</option><option value="Corretiva">Corretiva</option></select></div>
      <div class="campo"><label>Descrição</label><input id="md" required></div>
      <div class="campo"><label>Custo (Kz)</label><input type="number" id="mc" step="0.01" required></div>
      <div class="campo"><label>Km actual</label><input type="number" id="mk" step="0.01" required></div>
      <div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Guardar</button></div>
    </form>`);
    m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
    m.querySelector("#fm").addEventListener("submit",async(ev)=>{
      ev.preventDefault();
      try{await SigltApi.post("/Veiculo/manutencao",{veiculoId,tipo:document.getElementById("mt").value,descricao:document.getElementById("md").value,custo:+document.getElementById("mc").value,quilometragem:+document.getElementById("mk").value});SigltUi.fecharModal();SigltUi.toast("Manutenção registada.","sucesso");await renderVeiculos(corpo);}catch(err){SigltUi.erro(err);}
    });
  }

  async function renderMans(corpo) { corpo.innerHTML=`<div class="vazio">Use o botão "Manutenção" em cada veículo na aba Frota.</div>`; }
  async function renderAbs(corpo) {
    corpo.innerHTML=`<div class="cartao"><div class="barra-acoes"><button class="botao botao-primario" id="btn-ab">+ Registar Abastecimento</button></div></div>`;
    document.getElementById("btn-ab").addEventListener("click",async()=>{
      const veiculos=await SigltApi.get("/Veiculo");
      const m=SigltUi.abrirModal(`<h2>Registar Abastecimento</h2><form id="fa">
        <div class="campo"><label>Veículo</label><select id="av">${veiculos.map(v=>`<option value="${v.id}">${SigltUi.escapeHtml(v.matricula)}</option>`).join("")}</select></div>
        <div class="campo"><label>Litros</label><input type="number" id="al" step="0.01" required></div>
        <div class="campo"><label>Custo (Kz)</label><input type="number" id="ac" step="0.01" required></div>
        <div class="campo"><label>Km actual</label><input type="number" id="ak" step="0.01" required></div>
        <div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Guardar</button></div>
      </form>`);
      m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
      m.querySelector("#fa").addEventListener("submit",async(ev)=>{
        ev.preventDefault();
        try{await SigltApi.post("/Veiculo/abastecimento",{veiculoId:+document.getElementById("av").value,litros:+document.getElementById("al").value,custo:+document.getElementById("ac").value,quilometragem:+document.getElementById("ak").value});SigltUi.fecharModal();SigltUi.toast("Abastecimento registado.","sucesso");}catch(err){SigltUi.erro(err);}
      });
    });
  }
  await render();
});
