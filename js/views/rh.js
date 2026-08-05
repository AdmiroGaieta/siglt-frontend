SigltRouter.registar("rh", async (container) => {
  let aba = "funcionarios";
  const render = async () => {
    container.innerHTML = `<div class="cabecalho-view"><h1>RH</h1></div>
      <div class="barra-acoes" id="abas"></div><div id="corpo"></div>`;
    const abas = ["funcionarios","areas","cargos"];
    document.getElementById("abas").innerHTML = abas.map(a=>
      `<button class="botao ${a===aba?"botao-primario":"botao-secundario"}" data-a="${a}">${a.charAt(0).toUpperCase()+a.slice(1)}</button>`).join("");
    document.querySelectorAll("[data-a]").forEach(b=>b.addEventListener("click",async()=>{aba=b.dataset.a;await render();}));
    const corpo = document.getElementById("corpo");
    if (aba==="funcionarios") await renderFuncs(corpo);
    else if (aba==="areas") await renderSimples(corpo,"Area","Área","areas","/Area");
    else await renderSimples(corpo,"Cargo","Cargo","cargos","/Cargo");
  };

  async function renderFuncs(corpo) {
    const [fs,areas,cargos] = await Promise.all([SigltApi.get("/Funcionario"),SigltApi.get("/Area"),SigltApi.get("/Cargo")]);
    const bc={Ativo:"badge-verde",Suspenso:"badge-vermelho",Inativo:"badge-cinza",Ferias:"badge-azul",Licenca:"badge-azul",Transferido:"badge-cinza",PendenteAlocacao:"badge-cinza"};
    corpo.innerHTML=`<div class="cartao"><div class="barra-acoes"><button class="botao botao-primario" id="btn-nf">+ Novo Funcionário</button></div>
      <table class="tabela"><thead><tr><th>Nome</th><th>Área</th><th>Cargo</th><th>Admissão</th><th>Estado</th><th></th></tr></thead>
      <tbody>${fs.map(f=>`<tr><td>${SigltUi.escapeHtml(f.nome)}</td><td>${SigltUi.escapeHtml(f.areaNome||"—")}</td><td>${SigltUi.escapeHtml(f.cargoNome||"—")}</td><td>${SigltUi.formatarData(f.dataAdmissao)}</td><td><span class="badge ${bc[f.estado]||"badge-cinza"}">${f.estado}</span></td>
      <td><button class="botao botao-secundario" data-id="${f.id}" data-acao="edit">Editar</button> <button class="botao botao-secundario" data-id="${f.id}" data-acao="trans">Transferir</button></td></tr>`).join("")||`<tr><td colspan="6" class="vazio">Sem funcionários.</td></tr>`}
      </tbody></table></div>`;
    document.getElementById("btn-nf").addEventListener("click",()=>modalFunc(null,areas,cargos,corpo));
    corpo.querySelectorAll('[data-acao="edit"]').forEach(b=>{ const f=fs.find(x=>x.id===+b.dataset.id); b.addEventListener("click",()=>modalFunc(f,areas,cargos,corpo)); });
    corpo.querySelectorAll('[data-acao="trans"]').forEach(b=>b.addEventListener("click",()=>modalTrans(+b.dataset.id,areas,cargos,corpo)));
  }

  function modalFunc(f,areas,cargos,corpo) {
    const e=!!f;
    const oA=areas.map(a=>`<option value="${a.id}"${e&&f.areaId===a.id?" selected":""}>${SigltUi.escapeHtml(a.nome)}</option>`).join("");
    const oC=cargos.map(c=>`<option value="${c.id}"${e&&f.cargoId===c.id?" selected":""}>${SigltUi.escapeHtml(c.nome)}</option>`).join("");
    const m=SigltUi.abrirModal(`<h2>${e?"Editar":"Novo"} Funcionário</h2><form id="ff">
      <div class="campo"><label>Nome</label><input id="fn" value="${e?SigltUi.escapeHtml(f.nome):""}" required></div>
      ${!e?`<div class="campo"><label>Documento</label><input id="fd" required></div>`:""}
      <div class="campo"><label>Email</label><input type="email" id="fe" value="${e?SigltUi.escapeHtml(f.email||""):""}" ></div>
      <div class="campo"><label>Área</label><select id="fa">${oA}</select></div>
      <div class="campo"><label>Cargo</label><select id="fc">${oC}</select></div>
      ${!e?`<div class="campo"><label>Admissão</label><input type="date" id="fm" required></div>`:
        `<div class="campo"><label>Estado</label><select id="fst">${["Ativo","Ferias","Licenca","Suspenso","Inativo"].map(s=>`<option${f.estado===s?" selected":""}>${s}</option>`).join("")}</select></div>`}
      <div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Guardar</button></div>
    </form>`);
    m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
    m.querySelector("#ff").addEventListener("submit",async(ev)=>{
      ev.preventDefault();
      try {
        if(e) await SigltApi.put(`/Funcionario/${f.id}`,{nome:document.getElementById("fn").value,email:document.getElementById("fe").value||null,areaId:+document.getElementById("fa").value,cargoId:+document.getElementById("fc").value,estado:document.getElementById("fst").value});
        else await SigltApi.post("/Funcionario",{nome:document.getElementById("fn").value,documentoIdentificacao:document.getElementById("fd").value,email:document.getElementById("fe").value||null,areaId:+document.getElementById("fa").value,cargoId:+document.getElementById("fc").value,dataAdmissao:document.getElementById("fm").value});
        SigltUi.fecharModal(); SigltUi.toast("Guardado.","sucesso"); await renderFuncs(corpo);
      } catch(err){SigltUi.erro(err);}
    });
  }

  function modalTrans(id,areas,cargos,corpo) {
    const m=SigltUi.abrirModal(`<h2>Transferir Funcionário</h2><form id="ft">
      <div class="campo"><label>Nova Área</label><select id="ta">${areas.map(a=>`<option value="${a.id}">${SigltUi.escapeHtml(a.nome)}</option>`).join("")}</select></div>
      <div class="campo"><label>Novo Cargo</label><select id="tc"><option value="">manter actual</option>${cargos.map(c=>`<option value="${c.id}">${SigltUi.escapeHtml(c.nome)}</option>`).join("")}</select></div>
      <div class="campo"><label>Observação</label><input type="text" id="to"></div>
      <div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Transferir</button></div>
    </form>`);
    m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
    m.querySelector("#ft").addEventListener("submit",async(ev)=>{
      ev.preventDefault();
      try {
        await SigltApi.post(`/Funcionario/${id}/transferir`,{novaAreaId:+document.getElementById("ta").value,novoCargoId:document.getElementById("tc").value?+document.getElementById("tc").value:null,observacao:document.getElementById("to").value||null});
        SigltUi.fecharModal(); SigltUi.toast("Transferido.","sucesso"); await renderFuncs(corpo);
      } catch(err){SigltUi.erro(err);}
    });
  }

  async function renderSimples(corpo,entidade,label,_campo,endpoint) {
    const itens = await SigltApi.get(endpoint);
    corpo.innerHTML=`<div class="cartao"><div class="barra-acoes"><button class="botao botao-primario" id="btn-n">+ Nova ${label}</button></div>
      <table class="tabela"><thead><tr><th>Nome</th><th>Descrição</th><th></th></tr></thead>
      <tbody>${itens.map(i=>`<tr><td>${SigltUi.escapeHtml(i.nome)}</td><td>${SigltUi.escapeHtml(i.descricao||"—")}</td><td><button class="botao botao-secundario" data-id="${i.id}" data-acao="e">Editar</button></td></tr>`).join("")||`<tr><td colspan="3" class="vazio">Sem registos.</td></tr>`}
      </tbody></table></div>`;
    const abrirModal=(item)=>{
      const ed=!!item;
      const m=SigltUi.abrirModal(`<h2>${ed?"Editar":"Nova"} ${label}</h2><form id="fs">
        <div class="campo"><label>Nome</label><input id="sn" value="${ed?SigltUi.escapeHtml(item.nome):""}" required></div>
        <div class="campo"><label>Descrição</label><input id="sd" value="${ed?SigltUi.escapeHtml(item.descricao||""):""}" ></div>
        <div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Guardar</button></div>
      </form>`);
      m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
      m.querySelector("#fs").addEventListener("submit",async(ev)=>{
        ev.preventDefault();
        try {
          const d={nome:document.getElementById("sn").value,descricao:document.getElementById("sd").value||null};
          if(ed) await SigltApi.put(`${endpoint}/${item.id}`,d); else await SigltApi.post(endpoint,d);
          SigltUi.fecharModal(); SigltUi.toast("Guardado.","sucesso"); await renderSimples(corpo,entidade,label,_campo,endpoint);
        } catch(err){SigltUi.erro(err);}
      });
    };
    document.getElementById("btn-n").addEventListener("click",()=>abrirModal(null));
    corpo.querySelectorAll('[data-acao="e"]').forEach(b=>{const i=itens.find(x=>x.id===+b.dataset.id); b.addEventListener("click",()=>abrirModal(i));});
  }

  await render();
});
