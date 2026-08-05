SigltRouter.registar("perfil", async (container) => {
  const dados = await SigltApi.get("/eu");
  container.innerHTML = `
    <div class="cabecalho-view"><h1>Meu Perfil</h1></div>
    <div class="cartao" style="max-width:480px;margin-bottom:20px;">
      <form id="fp">
        <div class="campo"><label>Nome de utilizador</label><input value="${SigltUi.escapeHtml(dados.nomeUtilizador)}" disabled></div>
        <div class="campo"><label>Email</label><input type="email" id="pe" value="${SigltUi.escapeHtml(dados.email)}" required></div>
        <div class="campo"><label>Contacto</label><input type="text" id="pc" value="${SigltUi.escapeHtml(dados.funcionario?.contacto||"")}"></div>
        <div class="campo"><label>Perfil</label><input value="${SigltUi.escapeHtml(dados.perfil||"")}" disabled></div>
        <button type="submit" class="botao botao-primario">Guardar Alterações</button>
      </form>
    </div>
    <div class="cartao" style="max-width:480px;">
      <h2 style="margin-top:0;font-size:15px;">🔑 Alterar Password</h2>
      <form id="fpp">
        <div class="campo"><label>Nova password</label><input type="password" id="pp1" required minlength="8"></div>
        <div class="campo"><label>Confirmar</label><input type="password" id="pp2" required></div>
        <button type="submit" class="botao botao-primario">Guardar</button>
      </form>
    </div>`;
  document.getElementById("fp").addEventListener("submit",async(ev)=>{
    ev.preventDefault();
    try{await SigltApi.put("/eu",{email:document.getElementById("pe").value,contacto:document.getElementById("pc").value||null});SigltUi.toast("Perfil atualizado.","sucesso");}catch(e){SigltUi.erro(e);}
  });
  document.getElementById("fpp").addEventListener("submit",async(ev)=>{
    ev.preventDefault();
    if(document.getElementById("pp1").value!==document.getElementById("pp2").value){SigltUi.toast("Passwords não coincidem.","erro");return;}
    try{await SigltApi.post("/eu/alterar-password",document.getElementById("pp1").value);SigltUi.toast("Password alterada.","sucesso");ev.target.reset();}catch(e){SigltUi.erro(e);}
  });
});
