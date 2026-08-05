SigltRouter.registar("stock", async (container) => {
  let aba = "produtos";
  const ABAS = {produtos:"Produtos",categorias:"Categorias",consulta:"Consultar",movimento:"Movimento",ajuste:"Ajustar",criticos:"Críticos"};
  const render = async () => {
    container.innerHTML = `<div class="cabecalho-view"><h1>Stock</h1></div>
      <div class="barra-acoes" id="abas-s"></div><div id="sc"></div>`;
    Object.entries(ABAS).forEach(([a,l])=>{
      const b=document.createElement("button");
      b.className=`botao ${a===aba?"botao-primario":"botao-secundario"}`;
      b.textContent=l;
      b.addEventListener("click",async()=>{aba=a;await render();});
      document.getElementById("abas-s").appendChild(b);
    });
    const sc=document.getElementById("sc");
    if(aba==="produtos") await renderProdutos(sc);
    else if(aba==="categorias") await renderCategorias(sc);
    else if(aba==="consulta") await renderConsulta(sc);
    else if(aba==="movimento") await renderMovimento(sc);
    else if(aba==="ajuste") await renderAjuste(sc);
    else await renderCriticos(sc);
  };

  async function renderProdutos(sc) {
    const [prods,cats]=await Promise.all([SigltApi.get("/Stock/produtos"),SigltApi.get("/Categoria")]);
    sc.innerHTML=`<div class="cartao"><div class="barra-acoes"><button class="botao botao-primario" id="btn-np">+ Novo Produto</button></div>
      <table class="tabela"><thead><tr><th>Código</th><th>Nome</th><th>Categoria</th><th>Unidade</th><th>Em Stock</th><th>Mínimo</th><th></th></tr></thead>
      <tbody>${prods.map(p=>`<tr>
        <td>${SigltUi.escapeHtml(p.codigo)}</td><td>${SigltUi.escapeHtml(p.nome)}</td>
        <td>${SigltUi.escapeHtml(p.categoriaNome||"—")}</td><td>${SigltUi.escapeHtml(p.unidade)}</td>
        <td>${SigltUi.formatarNumero(p.quantidadeTotalEmStock)}</td><td>${SigltUi.formatarNumero(p.quantidadeMinima)}</td>
        <td><button class="botao botao-secundario" data-id="${p.id}" data-acao="ed">Editar</button></td>
      </tr>`).join("")||`<tr><td colspan="7" class="vazio">Sem produtos.</td></tr>`}
      </tbody></table></div>`;
    const modalProd=(p)=>{
      const e=!!p;
      const oc=cats.map(c=>`<option value="${c.id}"${e&&p.categoriaId===c.id?" selected":""}>${SigltUi.escapeHtml(c.nome)}</option>`).join("");
      const m=SigltUi.abrirModal(`<h2>${e?"Editar":"Novo"} Produto</h2><form id="fp">
        <div class="campo"><label>Código</label><input id="pcd" value="${e?SigltUi.escapeHtml(p.codigo):""}" required></div>
        <div class="campo"><label>Nome</label><input id="pn" value="${e?SigltUi.escapeHtml(p.nome):""}" required></div>
        <div class="campo"><label>Categoria</label><select id="pc">${oc}</select></div>
        <div class="campo"><label>Unidade</label><input id="pu" value="${e?SigltUi.escapeHtml(p.unidade):""}" required></div>
        <div class="campo"><label>Qtd. mínima</label><input type="number" id="pm" step="0.01" value="${e?p.quantidadeMinima:""}" required></div>
        <div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Guardar</button></div>
      </form>`);
      m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
      m.querySelector("#fp").addEventListener("submit",async(ev)=>{
        ev.preventDefault();
        const d={codigo:document.getElementById("pcd").value,nome:document.getElementById("pn").value,categoriaId:+document.getElementById("pc").value,unidade:document.getElementById("pu").value,quantidadeMinima:+document.getElementById("pm").value};
        try{if(e) await SigltApi.put(`/Stock/produtos/${p.id}`,d); else await SigltApi.post("/Stock/produtos",d);SigltUi.fecharModal();SigltUi.toast("Guardado.","sucesso");await renderProdutos(sc);}catch(err){SigltUi.erro(err);}
      });
    };
    document.getElementById("btn-np").addEventListener("click",()=>modalProd(null));
    sc.querySelectorAll('[data-acao="ed"]').forEach(b=>{const p=prods.find(x=>x.id===+b.dataset.id);b.addEventListener("click",()=>modalProd(p));});
  }

  async function renderCategorias(sc) {
    const cats=await SigltApi.get("/Categoria");
    sc.innerHTML=`<div class="cartao"><div class="barra-acoes"><button class="botao botao-primario" id="btn-nc">+ Nova Categoria</button></div>
      <table class="tabela"><thead><tr><th>Nome</th><th>Descrição</th><th></th></tr></thead>
      <tbody>${cats.map(c=>`<tr><td>${SigltUi.escapeHtml(c.nome)}</td><td>${SigltUi.escapeHtml(c.descricao||"—")}</td><td><button class="botao botao-secundario" data-id="${c.id}" data-acao="ed">Editar</button></td></tr>`).join("")||`<tr><td colspan="3" class="vazio">Sem categorias.</td></tr>`}
      </tbody></table></div>`;
    const modalCat=(c)=>{
      const e=!!c;
      const m=SigltUi.abrirModal(`<h2>${e?"Editar":"Nova"} Categoria</h2><form id="fcat">
        <div class="campo"><label>Nome</label><input id="cn" value="${e?SigltUi.escapeHtml(c.nome):""}" required></div>
        <div class="campo"><label>Descrição</label><input id="cd" value="${e?SigltUi.escapeHtml(c.descricao||""):""}" ></div>
        <div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Guardar</button></div>
      </form>`);
      m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
      m.querySelector("#fcat").addEventListener("submit",async(ev)=>{
        ev.preventDefault();
        const d={nome:document.getElementById("cn").value,descricao:document.getElementById("cd").value||null};
        try{if(e) await SigltApi.put(`/Categoria/${c.id}`,d); else await SigltApi.post("/Categoria",d);SigltUi.fecharModal();SigltUi.toast("Guardado.","sucesso");await renderCategorias(sc);}catch(err){SigltUi.erro(err);}
      });
    };
    document.getElementById("btn-nc").addEventListener("click",()=>modalCat(null));
    sc.querySelectorAll('[data-acao="ed"]').forEach(b=>{const c=cats.find(x=>x.id===+b.dataset.id);b.addEventListener("click",()=>modalCat(c));});
  }

  async function renderConsulta(sc) {
    const itens=await SigltApi.get("/Stock");
    sc.innerHTML=`<div class="cartao"><table class="tabela"><thead><tr><th>Produto</th><th>Centro</th><th>Qtd. Actual</th><th>Estado</th></tr></thead>
      <tbody>${itens.map(i=>`<tr><td>${SigltUi.escapeHtml(i.produtoNome||"—")}</td><td>${SigltUi.escapeHtml(i.centroLogisticoNome||"—")}</td><td>${SigltUi.formatarNumero(i.quantidadeAtual)}</td><td>${i.abaixoDoMinimo?'<span class="badge badge-vermelho">Crítico</span>':'<span class="badge badge-verde">OK</span>'}</td></tr>`).join("")||`<tr><td colspan="4" class="vazio">Sem stock.</td></tr>`}
      </tbody></table></div>`;
  }

  async function renderMovimento(sc) {
    const [prods,centros]=await Promise.all([SigltApi.get("/Stock/produtos"),SigltApi.get("/Logistica/centros-logisticos")]);
    sc.innerHTML=`<div class="cartao" style="max-width:480px;"><form id="fmov">
      <div class="campo"><label>Produto</label><select id="mp">${prods.map(p=>`<option value="${p.id}">${SigltUi.escapeHtml(p.nome)} (${SigltUi.escapeHtml(p.codigo)})</option>`).join("")}</select></div>
      <div class="campo"><label>Centro Logístico</label><select id="mc">${centros.map(c=>`<option value="${c.id}">${SigltUi.escapeHtml(c.nome)}</option>`).join("")}</select></div>
      <div class="campo"><label>Tipo</label><select id="mt">
        <optgroup label="Entradas"><option value="EntradaCompra">Entrada — Compra</option><option value="EntradaRecepcao">Entrada — Receção</option><option value="EntradaTransferencia">Entrada — Transferência</option></optgroup>
        <optgroup label="Saídas"><option value="SaidaExpedicao">Saída — Expedição</option><option value="SaidaEntrega">Saída — Entrega</option><option value="SaidaTransferencia">Saída — Transferência</option></optgroup>
        <option value="AjusteInventario">Ajuste de Inventário</option>
      </select></div>
      <div class="campo"><label>Quantidade</label><input type="number" id="mq" step="0.01" required></div>
      <div class="campo"><label>Doc. referência</label><input id="md" placeholder="opcional"></div>
      <button type="submit" class="botao botao-primario">Registar Movimento</button>
    </form></div>`;
    document.getElementById("fmov").addEventListener("submit",async(ev)=>{
      ev.preventDefault();
      try{await SigltApi.post("/Stock/movimentos",{produtoId:+document.getElementById("mp").value,centroLogisticoId:+document.getElementById("mc").value,tipo:document.getElementById("mt").value,quantidade:+document.getElementById("mq").value,documentoReferencia:document.getElementById("md").value||null});SigltUi.toast("Movimento registado.","sucesso");ev.target.reset();}catch(err){SigltUi.erro(err);}
    });
  }

  async function renderAjuste(sc) {
    const [prods,centros]=await Promise.all([SigltApi.get("/Stock/produtos"),SigltApi.get("/Logistica/centros-logisticos")]);
    sc.innerHTML=`<div class="cartao" style="max-width:480px;">
      <p style="font-size:13px;color:var(--suave);margin-top:0;">Define a quantidade exacta num armazém (após inventário físico). A diferença fica registada automaticamente.</p>
      <form id="faj">
        <div class="campo"><label>Produto</label><select id="ajp">${prods.map(p=>`<option value="${p.id}">${SigltUi.escapeHtml(p.nome)}</option>`).join("")}</select></div>
        <div class="campo"><label>Centro Logístico</label><select id="ajc">${centros.map(c=>`<option value="${c.id}">${SigltUi.escapeHtml(c.nome)}</option>`).join("")}</select></div>
        <div class="campo"><label>Nova quantidade</label><input type="number" id="ajq" step="0.01" min="0" required></div>
        <div class="campo"><label>Doc. referência</label><input id="ajd" placeholder="opcional"></div>
        <button type="submit" class="botao botao-primario">Ajustar</button>
      </form>
    </div>`;
    document.getElementById("faj").addEventListener("submit",async(ev)=>{
      ev.preventDefault();
      try{await SigltApi.post("/Stock/ajustar",{produtoId:+document.getElementById("ajp").value,centroLogisticoId:+document.getElementById("ajc").value,novaQuantidade:+document.getElementById("ajq").value,documentoReferencia:document.getElementById("ajd").value||null});SigltUi.toast("Stock ajustado.","sucesso");ev.target.reset();}catch(err){SigltUi.erro(err);}
    });
  }

  async function renderCriticos(sc) {
    const itens=await SigltApi.get("/Stock/abaixo-do-minimo");
    sc.innerHTML=`<div class="cartao"><table class="tabela"><thead><tr><th>Produto</th><th>Centro</th><th>Qtd. Actual</th></tr></thead>
      <tbody>${itens.map(i=>`<tr><td>${SigltUi.escapeHtml(i.produtoNome||"—")}</td><td>${SigltUi.escapeHtml(i.centroLogisticoNome||"—")}</td><td style="color:var(--vermelho);font-weight:700;">${SigltUi.formatarNumero(i.quantidadeAtual)}</td></tr>`).join("")||`<tr><td colspan="3" class="vazio">🎉 Nenhum produto crítico!</td></tr>`}
      </tbody></table></div>`;
  }

  await render();
});
