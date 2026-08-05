SigltRouter.registar("logistica", async (container) => {
  let aba = "viagens";
  const ABAS = ["viagens","cargas","rotas","centros","entregas"];
  const render = async () => {
    container.innerHTML = `<div class="cabecalho-view"><h1>Logística</h1></div>
      <div class="barra-acoes" id="abas-l"></div><div id="lc"></div>`;
    ABAS.forEach(a=>{
      const b=document.createElement("button");
      b.className=`botao ${a===aba?"botao-primario":"botao-secundario"}`;
      b.textContent={viagens:"Viagens",cargas:"Cargas",rotas:"Rotas",centros:"Centros Logísticos",entregas:"Entregas"}[a];
      b.addEventListener("click",async()=>{aba=a;await render();});
      document.getElementById("abas-l").appendChild(b);
    });
    const lc = document.getElementById("lc");
    if(aba==="viagens") await renderViagens(lc);
    else if(aba==="cargas") await renderCargas(lc);
    else if(aba==="rotas") await renderRotas(lc);
    else if(aba==="centros") await renderCentros(lc);
    else await renderEntregas(lc);
  };

  async function renderViagens(lc) {
    const viagens = await SigltApi.get("/Logistica/viagens");
    const bc={Planeada:"badge-cinza",EmCurso:"badge-azul",Concluida:"badge-verde",Cancelada:"badge-vermelho"};
    lc.innerHTML=`<div class="cartao"><div class="barra-acoes"><button class="botao botao-primario" id="btn-nv">+ Nova Viagem</button></div>
      <table class="tabela"><thead><tr><th>#</th><th>Veículo</th><th>Motorista</th><th>Rota</th><th>Saída</th><th>Estado</th><th></th></tr></thead>
      <tbody>${viagens.map(v=>`<tr>
        <td>#${v.id}</td><td>${SigltUi.escapeHtml(v.veiculo||"—")}</td><td>${SigltUi.escapeHtml(v.motorista||"—")}</td>
        <td>${SigltUi.escapeHtml(v.rota||"—")}</td><td>${SigltUi.formatarDataHora(v.dataHoraSaida)}</td>
        <td><span class="badge ${bc[v.estado]||"badge-cinza"}">${v.estado}</span></td>
        <td>
          ${v.estado==="Planeada"?`<button class="botao botao-secundario" data-id="${v.id}" data-acao="ini">Iniciar</button>`:""}
          ${v.estado==="EmCurso"?`<button class="botao botao-secundario" data-id="${v.id}" data-acao="con">Concluir</button>`:""}
          ${v.estado==="Planeada"?`<button class="botao botao-perigo" data-id="${v.id}" data-acao="can">Cancelar</button>`:""}
        </td>
      </tr>`).join("")||`<tr><td colspan="7" class="vazio">Sem viagens.</td></tr>`}
      </tbody></table></div>`;
    document.getElementById("btn-nv").addEventListener("click",()=>novaViagem(lc));
    lc.querySelectorAll("[data-acao='ini']").forEach(b=>b.addEventListener("click",async()=>{try{await SigltApi.post(`/Logistica/viagens/${b.dataset.id}/iniciar`);SigltUi.toast("Viagem iniciada.","sucesso");await renderViagens(lc);}catch(err){SigltUi.erro(err);}}));
    lc.querySelectorAll("[data-acao='con']").forEach(b=>b.addEventListener("click",()=>{
      const m=SigltUi.abrirModal(`<h2>Concluir Viagem</h2><form id="fcv"><div class="campo"><label>Km percorridos</label><input type="number" id="ckm" step="0.01" required></div><div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Concluir</button></div></form>`);
      m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
      m.querySelector("#fcv").addEventListener("submit",async(ev)=>{ev.preventDefault();try{await SigltApi.post(`/Logistica/viagens/${b.dataset.id}/concluir`,{quilometragemPercorrida:+document.getElementById("ckm").value});SigltUi.fecharModal();SigltUi.toast("Viagem concluída.","sucesso");await renderViagens(lc);}catch(err){SigltUi.erro(err);}});
    }));
    lc.querySelectorAll("[data-acao='can']").forEach(b=>b.addEventListener("click",async()=>{const m=prompt("Motivo do cancelamento:");if(!m)return;try{await SigltApi.post(`/Logistica/viagens/${b.dataset.id}/cancelar`,m);SigltUi.toast("Viagem cancelada.","sucesso");await renderViagens(lc);}catch(err){SigltUi.erro(err);}}));
  }

  async function novaViagem(lc) {
    const [veiculos,motoristas,rotas,cargas] = await Promise.all([SigltApi.get("/Veiculo/disponiveis"),SigltApi.get("/Motorista/disponiveis"),SigltApi.get("/Logistica/rotas"),SigltApi.get("/Logistica/cargas")]);
    if(!veiculos.length||!motoristas.length){SigltUi.toast("Precisas de veículo e motorista disponíveis.","erro");return;}
    const cargasPend = cargas.filter(c=>c.estadoEntrega==="Pendente");
    const m=SigltUi.abrirModal(`<h2>Nova Viagem</h2><form id="fv">
      <div class="campo"><label>Veículo</label><select id="vv">${veiculos.map(v=>`<option value="${v.id}">${SigltUi.escapeHtml(v.matricula)} — ${SigltUi.escapeHtml(v.marca)} ${SigltUi.escapeHtml(v.modelo)}</option>`).join("")}</select></div>
      <div class="campo"><label>Motorista</label><select id="vm">${motoristas.map(m=>`<option value="${m.id}">${SigltUi.escapeHtml(m.nomeFuncionario||"#"+m.id)}</option>`).join("")}</select></div>
      <div class="campo"><label>Rota</label><select id="vr"><option value="">— sem rota —</option>${rotas.map(r=>`<option value="${r.id}">${SigltUi.escapeHtml(r.nome)}</option>`).join("")}</select></div>
      <div class="campo"><label>Data/hora saída</label><input type="datetime-local" id="vs" required></div>
      <div class="campo"><label>Cargas pendentes</label>${cargasPend.length?cargasPend.map(c=>`<label style="display:flex;align-items:center;gap:8px;font-weight:400;margin-bottom:4px;"><input type="checkbox" class="ck-carga" value="${c.id}"> ${SigltUi.escapeHtml(c.descricao)}</label>`).join(""):"<p style='font-size:13px;color:var(--suave)'>Sem cargas pendentes.</p>"}</div>
      <div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Criar</button></div>
    </form>`);
    m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
    m.querySelector("#fv").addEventListener("submit",async(ev)=>{
      ev.preventDefault();
      const cargasIds=Array.from(m.querySelectorAll(".ck-carga:checked")).map(c=>+c.value);
      try{await SigltApi.post("/Logistica/viagens",{veiculoId:+document.getElementById("vv").value,motoristaId:+document.getElementById("vm").value,rotaId:document.getElementById("vr").value?+document.getElementById("vr").value:null,dataHoraSaida:document.getElementById("vs").value,cargasIds});SigltUi.fecharModal();SigltUi.toast("Viagem criada.","sucesso");await renderViagens(lc);}catch(err){SigltUi.erro(err);}
    });
  }

  async function renderCargas(lc) {
    const [cargas,centros]=await Promise.all([SigltApi.get("/Logistica/cargas"),SigltApi.get("/Logistica/centros-logisticos")]);
    const bc={Pendente:"badge-cinza",EmTransporte:"badge-azul",Entregue:"badge-verde",Cancelado:"badge-vermelho"};
    lc.innerHTML=`<div class="cartao"><div class="barra-acoes"><button class="botao botao-primario" id="btn-nc">+ Nova Carga</button></div>
      <table class="tabela"><thead><tr><th>Descrição</th><th>Origem</th><th>Destino</th><th>Qtd.</th><th>Estado Entrega</th></tr></thead>
      <tbody>${cargas.map(c=>`<tr><td>${SigltUi.escapeHtml(c.descricao)}</td><td>${SigltUi.escapeHtml(c.origem||"—")}</td><td>${SigltUi.escapeHtml(c.destino||"—")}</td><td>${SigltUi.formatarNumero(c.quantidade)}</td><td><span class="badge ${bc[c.estadoEntrega]||"badge-cinza"}">${c.estadoEntrega||"—"}</span></td></tr>`).join("")||`<tr><td colspan="5" class="vazio">Sem cargas.</td></tr>`}
      </tbody></table></div>`;
    document.getElementById("btn-nc").addEventListener("click",()=>{
      const oc=centros.map(c=>`<option value="${c.id}">${SigltUi.escapeHtml(c.nome)}</option>`).join("");
      const m=SigltUi.abrirModal(`<h2>Nova Carga</h2><form id="fc"><div class="campo"><label>Descrição</label><input id="cd" required></div><div class="campo"><label>Quantidade</label><input type="number" id="cq" step="0.01" required></div><div class="campo"><label>Peso (kg)</label><input type="number" id="cp" step="0.01"></div><div class="campo"><label>Origem</label><select id="co">${oc}</select></div><div class="campo"><label>Destino</label><select id="cdd">${oc}</select></div><div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Criar</button></div></form>`);
      m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
      m.querySelector("#fc").addEventListener("submit",async(ev)=>{ev.preventDefault();try{await SigltApi.post("/Logistica/cargas",{descricao:document.getElementById("cd").value,quantidade:+document.getElementById("cq").value,peso:document.getElementById("cp").value?+document.getElementById("cp").value:null,origemId:+document.getElementById("co").value,destinoId:+document.getElementById("cdd").value});SigltUi.fecharModal();SigltUi.toast("Carga criada.","sucesso");await renderCargas(lc);}catch(err){SigltUi.erro(err);}});
    });
  }

  async function renderRotas(lc) {
    const [rotas,centros]=await Promise.all([SigltApi.get("/Logistica/rotas"),SigltApi.get("/Logistica/centros-logisticos")]);
    lc.innerHTML=`<div class="cartao"><div class="barra-acoes"><button class="botao botao-primario" id="btn-nr">+ Nova Rota</button></div>
      <table class="tabela"><thead><tr><th>Nome</th><th>Origem</th><th>Destino</th><th>Distância</th><th>Tempo est.</th></tr></thead>
      <tbody>${rotas.map(r=>`<tr><td>${SigltUi.escapeHtml(r.nome)}</td><td>${SigltUi.escapeHtml(r.origem||"—")}</td><td>${SigltUi.escapeHtml(r.destino||"—")}</td><td>${SigltUi.formatarNumero(r.distanciaKm)} km</td><td>${r.tempoEstimadoMinutos} min</td></tr>`).join("")||`<tr><td colspan="5" class="vazio">Sem rotas.</td></tr>`}
      </tbody></table></div>`;
    document.getElementById("btn-nr").addEventListener("click",()=>{
      const oc=centros.map(c=>`<option value="${c.id}">${SigltUi.escapeHtml(c.nome)}</option>`).join("");
      const m=SigltUi.abrirModal(`<h2>Nova Rota</h2><form id="fr"><div class="campo"><label>Nome</label><input id="rn" required></div><div class="campo"><label>Origem</label><select id="ro">${oc}</select></div><div class="campo"><label>Destino</label><select id="rd">${oc}</select></div><div class="campo"><label>Distância (km)</label><input type="number" id="rdk" step="0.01" required></div><div class="campo"><label>Tempo (min)</label><input type="number" id="rt" required></div><div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Criar</button></div></form>`);
      m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
      m.querySelector("#fr").addEventListener("submit",async(ev)=>{ev.preventDefault();try{await SigltApi.post("/Logistica/rotas",{nome:document.getElementById("rn").value,origemId:+document.getElementById("ro").value,destinoId:+document.getElementById("rd").value,distanciaKm:+document.getElementById("rdk").value,tempoEstimadoMinutos:+document.getElementById("rt").value});SigltUi.fecharModal();SigltUi.toast("Rota criada.","sucesso");await renderRotas(lc);}catch(err){SigltUi.erro(err);}});
    });
  }

  async function renderCentros(lc) {
    const centros=await SigltApi.get("/Logistica/centros-logisticos");
    lc.innerHTML=`<div class="cartao"><div class="barra-acoes"><button class="botao botao-primario" id="btn-ncl">+ Novo Centro</button></div>
      <table class="tabela"><thead><tr><th>Nome</th><th>Tipo</th><th>Endereço</th></tr></thead>
      <tbody>${centros.map(c=>`<tr><td>${SigltUi.escapeHtml(c.nome)}</td><td><span class="badge badge-azul">${c.tipo}</span></td><td>${SigltUi.escapeHtml(c.endereco||"—")}</td></tr>`).join("")||`<tr><td colspan="3" class="vazio">Sem centros.</td></tr>`}
      </tbody></table></div>`;
    document.getElementById("btn-ncl").addEventListener("click",()=>{
      const m=SigltUi.abrirModal(`<h2>Novo Centro Logístico</h2><form id="fcl"><div class="campo"><label>Nome</label><input id="cn" required></div><div class="campo"><label>Tipo</label><select id="ct"><option value="Armazem">Armazém</option><option value="PontoDistribuicao">Ponto de Distribuição</option></select></div><div class="campo"><label>Endereço</label><input id="ce"></div><div class="campo"><label>Latitude</label><input type="number" id="clat" step="any"></div><div class="campo"><label>Longitude</label><input type="number" id="clng" step="any"></div><div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Criar</button></div></form>`);
      m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
      m.querySelector("#fcl").addEventListener("submit",async(ev)=>{ev.preventDefault();try{await SigltApi.post("/Logistica/centros-logisticos",{nome:document.getElementById("cn").value,tipo:document.getElementById("ct").value,endereco:document.getElementById("ce").value||null,latitude:document.getElementById("clat").value?+document.getElementById("clat").value:null,longitude:document.getElementById("clng").value?+document.getElementById("clng").value:null});SigltUi.fecharModal();SigltUi.toast("Centro criado.","sucesso");await renderCentros(lc);}catch(err){SigltUi.erro(err);}});
    });
  }

  async function renderEntregas(lc) {
    const entregas=await SigltApi.get("/Logistica/entregas");
    const bc={Pendente:"badge-cinza",EmTransporte:"badge-azul",Entregue:"badge-verde",Cancelado:"badge-vermelho"};
    lc.innerHTML=`<div class="cartao"><table class="tabela"><thead><tr><th>Carga</th><th>Viagem</th><th>Estado</th><th>Data Entrega</th><th></th></tr></thead>
      <tbody>${entregas.map(e=>`<tr><td>${SigltUi.escapeHtml(e.cargaDescricao||"#"+e.cargaId)}</td><td>${e.viagemId?"#"+e.viagemId:"—"}</td><td><span class="badge ${bc[e.estado]||"badge-cinza"}">${e.estado}</span></td><td>${SigltUi.formatarData(e.dataEntrega)}</td>
      <td>${e.estado==="EmTransporte"?`<button class="botao botao-secundario" data-id="${e.id}">Marcar Entregue</button>`:""}</td></tr>`).join("")||`<tr><td colspan="5" class="vazio">Sem entregas.</td></tr>`}
      </tbody></table></div>`;
    lc.querySelectorAll("[data-id]").forEach(b=>b.addEventListener("click",async()=>{try{await SigltApi.patch(`/Logistica/entregas/${b.dataset.id}/estado`,{novoEstado:"Entregue"});SigltUi.toast("Marcada como Entregue.","sucesso");await renderEntregas(lc);}catch(err){SigltUi.erro(err);}}));
  }

  await render();
});
