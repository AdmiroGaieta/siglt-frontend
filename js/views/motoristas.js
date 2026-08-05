SigltRouter.registar("motoristas", async (container) => {
  const render = async () => {
    const [mots, funcs] = await Promise.all([SigltApi.get("/Motorista"), SigltApi.get("/Funcionario")]);
    const bc={Disponivel:"badge-verde",EmViagem:"badge-azul",Descanso:"badge-cinza",Ferias:"badge-azul",Licenca:"badge-azul",Suspenso:"badge-vermelho",Inativo:"badge-cinza",SemViatura:"badge-cinza"};
    container.innerHTML=`<div class="cabecalho-view"><h1>Motoristas</h1></div>
      <div class="cartao">
        <div class="barra-acoes"><button class="botao botao-primario" id="btn-nm">+ Novo Motorista</button></div>
        <table class="tabela"><thead><tr><th>Nome</th><th>Carta</th><th>Categoria</th><th>Validade</th><th>Estado</th><th></th></tr></thead>
        <tbody>${mots.map(m=>`<tr>
          <td>${SigltUi.escapeHtml(m.nomeFuncionario||"—")}</td>
          <td>${SigltUi.escapeHtml(m.numeroCarta)}</td>
          <td>${SigltUi.escapeHtml(m.categoriaCarta)}</td>
          <td>${SigltUi.formatarData(m.validadeCarta)}</td>
          <td><span class="badge ${bc[m.estadoOperacional]||"badge-cinza"}">${m.estadoOperacional}</span></td>
          <td>
            <button class="botao botao-secundario" data-editar="${m.id}">Editar</button>
            <button class="botao botao-secundario" data-id="${m.id}">Alterar Estado</button>
          </td>
        </tr>`).join("")||`<tr><td colspan="6" class="vazio">Sem motoristas.</td></tr>`}
        </tbody></table>
      </div>`;

    document.getElementById("btn-nm").addEventListener("click", () => {
      const funcsSemMot = funcs.filter(f => f.estado === "Ativo");
      const m = SigltUi.abrirModal(`<h2>Novo Motorista</h2><form id="fm">
        <div class="campo"><label>Funcionário</label><select id="mf">${funcsSemMot.map(f=>`<option value="${f.id}">${SigltUi.escapeHtml(f.nome)}</option>`).join("")}</select></div>
        <div class="campo"><label>Nº Carta</label><input id="mc" required></div>
        <div class="campo"><label>Categoria</label><input id="mk" placeholder="ex: B, C, D" required></div>
        <div class="campo"><label>Validade da carta</label><input type="date" id="mv" required></div>
        <div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Registar</button></div>
      </form>`);
      m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
      m.querySelector("#fm").addEventListener("submit",async(ev)=>{
        ev.preventDefault();
        try { await SigltApi.post("/Motorista",{funcionarioId:+document.getElementById("mf").value,numeroCarta:document.getElementById("mc").value,categoriaCarta:document.getElementById("mk").value,validadeCarta:document.getElementById("mv").value}); SigltUi.fecharModal(); SigltUi.toast("Motorista registado.","sucesso"); await render(); } catch(err){SigltUi.erro(err);}
      });
    });

    container.querySelectorAll('[data-editar]').forEach(btn => {
      const mot = mots.find(x=>x.id===+btn.dataset.editar);
      btn.addEventListener("click",()=>{
        const m=SigltUi.abrirModal(`<h2>Editar Motorista — ${SigltUi.escapeHtml(mot.nomeFuncionario||"")}</h2><form id="fed">
          <div class="campo"><label>Nº Carta</label><input id="ec" value="${SigltUi.escapeHtml(mot.numeroCarta||"")}" required></div>
          <div class="campo"><label>Categoria</label><input id="ek" placeholder="ex: B, C, D" value="${SigltUi.escapeHtml(mot.categoriaCarta||"")}" required></div>
          <div class="campo"><label>Validade da carta</label><input type="date" id="ev" value="${mot.validadeCarta ? mot.validadeCarta.substring(0,10) : ""}" required></div>
          <div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Guardar</button></div>
        </form>`);
        m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
        m.querySelector("#fed").addEventListener("submit",async(ev)=>{
          ev.preventDefault();
          try { await SigltApi.put(`/Motorista/${mot.id}`,{numeroCarta:document.getElementById("ec").value,categoriaCarta:document.getElementById("ek").value,validadeCarta:document.getElementById("ev").value}); SigltUi.fecharModal(); SigltUi.toast("Motorista atualizado.","sucesso"); await render(); } catch(err){SigltUi.erro(err);}
        });
      });
    });

    container.querySelectorAll('[data-id]').forEach(btn => {
      const mot = mots.find(x=>x.id===+btn.dataset.id);
      btn.addEventListener("click",()=>{
        const estados=["Disponivel","Descanso","Ferias","Licenca","Suspenso"];
        const m=SigltUi.abrirModal(`<h2>Alterar Estado — ${SigltUi.escapeHtml(mot.nomeFuncionario||"")}</h2><form id="fe">
          <div class="campo"><label>Novo estado</label><select id="ne">${estados.map(e=>`<option value="${e}"${mot.estadoOperacional===e?" selected":""}>${e}</option>`).join("")}</select></div>
          <div class="modal-acoes"><button type="button" class="botao botao-secundario" id="bcc">Cancelar</button><button type="submit" class="botao botao-primario">Guardar</button></div>
        </form>`);
        m.querySelector("#bcc").addEventListener("click",()=>SigltUi.fecharModal());
        m.querySelector("#fe").addEventListener("submit",async(ev)=>{
          ev.preventDefault();
          try { await SigltApi.patch(`/Motorista/${mot.id}/estado`,{novoEstado:document.getElementById("ne").value}); SigltUi.fecharModal(); SigltUi.toast("Estado atualizado.","sucesso"); await render(); } catch(err){SigltUi.erro(err);}
        });
      });
    });
  };
  await render();
});