SigltRouter.registar("usuarios", async (container) => {
  if (!SigltAuth.isAdministrador()) { container.innerHTML = `<div class="vazio">Acesso restrito ao Administrador.</div>`; return; }
  const render = async () => {
    const [users,perfis,funcs]=await Promise.all([SigltApi.get("/Usuario"),SigltApi.get("/Perfil"),SigltApi.get("/Funcionario")]);
    container.innerHTML=`<div class="cabecalho-view"><h1>👑 Usuários</h1></div>
      <div class="cartao"><div class="barra-acoes"><button class="botao botao-primario" id="btn-nu">+ Novo Utilizador</button></div>
        <table class="tabela"><thead><tr><th>Utilizador</th><th>Email</th><th>Perfil</th><th>Último Acesso</th><th>Estado</th><th></th></tr></thead>
        <tbody>${users.map(u=>`<tr>
          <td>${SigltUi.escapeHtml(u.nomeUtilizador)}</td>
          <td>${SigltUi.escapeHtml(u.email)}</td>
          <td>${SigltUi.escapeHtml(u.perfil)}</td>
          <td>${SigltUi.formatarDataHora(u.ultimoLogin)}</td>
          <td>${u.ativo?'<span class="badge badge-verde">Ativo</span>':'<span class="badge badge-vermelho">Inativo</span>'}</td>
          <td>
            <button class="botao botao-secundario" data-id="${u.id}" data-ativo="${u.ativo}" data-acao="tog">${u.ativo?"Desativar":"Ativar"}</button>
            <button class="botao botao-secundario" data-id="${u.id}" data-acao="pass">Reset Pass</button>
          </td>
        </tr>`).join("")||`<tr><td colspan="6" class="vazio">Sem utilizadores.</td></tr>`}
        </tbody></table></div>`;

    document.getElementById("btn-nu").addEventListener("click",()=>{
      const op=perfis.map(p=>`<option value="${p.id}">${SigltUi.escapeHtml(p.nome)}</option>`).join("");
      const of=`<option value="">— sem funcionário —</option>`+funcs.map(f=>`<option value="${f.id}">${SigltUi.escapeHtml(f.nome)}</option>`).join("");
      const m=SigltUi.abrirModal(`<h2>Novo Utilizador</h2><form id="fu">
        <div class="campo"><label>Nome de utilizador</label><input id="un" required></div>
        <div class="campo"><label>Email</label><input type="email" id="ue" required></div>
        <div class="campo"><label>Password</label><input type="password" id="up" required minlength="8"></div>
        <div class="campo"><label>Perfil</label><select id="upr">${op}</select></div>
        <div class="campo"><label>Funcionário associado</label><select id="uf">${of}</select></div>
        <div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Criar</button></div>
      </form>`);
      m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
      m.querySelector("#fu").addEventListener("submit",async(ev)=>{
        ev.preventDefault();
        try{await SigltApi.post("/Usuario",{nomeUtilizador:document.getElementById("un").value,email:document.getElementById("ue").value,password:document.getElementById("up").value,perfilId:+document.getElementById("upr").value,funcionarioId:document.getElementById("uf").value?+document.getElementById("uf").value:null});SigltUi.fecharModal();SigltUi.toast("Utilizador criado.","sucesso");await render();}catch(err){SigltUi.erro(err);}
      });
    });

    container.querySelectorAll('[data-acao="tog"]').forEach(b=>b.addEventListener("click",async()=>{
      const ativo=b.dataset.ativo==="true";
      try{await SigltApi.patch(`/Usuario/${b.dataset.id}/ativo`,!ativo);SigltUi.toast(ativo?"Desativado.":"Ativado.","sucesso");await render();}catch(err){SigltUi.erro(err);}
    }));

    container.querySelectorAll('[data-acao="pass"]').forEach(b=>b.addEventListener("click",async()=>{
      const np=prompt("Nova password (mín. 8 caracteres, 1 maiúscula, 1 número):");
      if(!np) return;
      try{await SigltApi.post(`/Usuario/${b.dataset.id}/redefinir-password`,np);SigltUi.toast("Password redefinida.","sucesso");}catch(err){SigltUi.erro(err);}
    }));
  };
  await render();
});
