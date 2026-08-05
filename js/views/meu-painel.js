SigltRouter.registar("meu-painel", async (container) => {
  const dados = await SigltApi.get("/eu");
  const perfil = SigltAuth.getPerfil();

  const badgeEstado = (e) => {
    const m = { Ativo:"badge-verde", Disponivel:"badge-verde", EmViagem:"badge-azul", Descanso:"badge-cinza", Ferias:"badge-azul", Licenca:"badge-azul", Suspenso:"badge-vermelho", Inativo:"badge-cinza", SemViatura:"badge-cinza" };
    return `<span class="badge ${m[e]||"badge-cinza"}">${e}</span>`;
  };

  let htmlMotorista = "";
  if (dados.motorista) {
    const m = dados.motorista;
    const diasValidade = Math.floor((new Date(m.validadeCarta) - new Date()) / 86400000);
    const alertaCarta = diasValidade < 0
      ? `<div style="background:#FDEDEC;border-left:4px solid var(--vermelho);border-radius:8px;padding:12px 14px;margin-bottom:16px;font-size:13px;color:var(--vermelho);"><strong>⚠ Carta EXPIRADA</strong> — expirou há ${-diasValidade} dia(s)</div>`
      : diasValidade <= 30
      ? `<div style="background:#FFF8E1;border-left:4px solid #F57C00;border-radius:8px;padding:12px 14px;margin-bottom:16px;font-size:13px;color:#E65100;"><strong>⚡ Carta expira em ${diasValidade} dia(s)</strong></div>`
      : "";

    htmlMotorista = `
      ${alertaCarta}
      <div class="painel-card">
        <h2>🚚 Informação de Motorista</h2>
        <div class="info-linha"><span class="info-label">Estado operacional</span><span>${badgeEstado(m.estadoOperacional)}</span></div>
        <div class="info-linha"><span class="info-label">Nº da carta</span><span>${SigltUi.escapeHtml(m.numeroCarta)}</span></div>
        <div class="info-linha"><span class="info-label">Categoria</span><span>${SigltUi.escapeHtml(m.categoriaCarta)}</span></div>
        <div class="info-linha"><span class="info-label">Validade da carta</span><span>${SigltUi.formatarData(m.validadeCarta)}</span></div>
      </div>
    `;
  }

  const f = dados.funcionario;
  container.innerHTML = `
    <div class="cabecalho-view"><h1>Meu Painel</h1></div>

    ${htmlMotorista}

    <div class="painel-card">
      <h2>👤 Os meus dados</h2>
      ${f ? `
        <div class="info-linha"><span class="info-label">Nome</span><span>${SigltUi.escapeHtml(f.nome)}</span></div>
        <div class="info-linha"><span class="info-label">Área</span><span>${SigltUi.escapeHtml(f.area || "—")}</span></div>
        <div class="info-linha"><span class="info-label">Cargo</span><span>${SigltUi.escapeHtml(f.cargo || "—")}</span></div>
        <div class="info-linha"><span class="info-label">Estado</span><span>${badgeEstado(f.estado)}</span></div>
        <div class="info-linha"><span class="info-label">Data de admissão</span><span>${SigltUi.formatarData(f.dataAdmissao)}</span></div>
      ` : '<div class="vazio">Sem dados de funcionário associados.</div>'}
      <div class="info-linha"><span class="info-label">Email</span><span>${SigltUi.escapeHtml(dados.email)}</span></div>
      <div class="info-linha"><span class="info-label">Último acesso</span><span>${SigltUi.formatarDataHora(dados.ultimoLogin)}</span></div>
    </div>

    ${dados.motorista ? `
    <div class="painel-card">
      <h2>📋 As minhas viagens</h2>
      <div id="minhas-viagens"><div class="carregando">A carregar…</div></div>
    </div>
    <div class="painel-card">
      <h2>📅 As minhas escalas do mês</h2>
      <div id="minhas-escalas"><div class="carregando">A carregar…</div></div>
    </div>
    ` : ""}

    ${f ? `
    <div class="painel-card">
      <h2>📁 Histórico RH</h2>
      <div id="historico-rh"><div class="carregando">A carregar…</div></div>
    </div>
    ` : ""}

    <div class="painel-card">
      <h2>🔑 Alterar password</h2>
      <form id="form-pass">
        <div class="campo"><label>Nova password</label><input type="password" id="pp-nova" required minlength="8"></div>
        <div class="campo"><label>Confirmar</label><input type="password" id="pp-conf" required></div>
        <button type="submit" class="botao botao-primario">Guardar</button>
      </form>
    </div>
  `;

  // Viagens do motorista
  if (dados.motorista) {
    try {
      const v = await SigltApi.get("/eu/viagens?tamanhoPagina=10");
      const itens = v?.items || [];
      const cores = { Planeada:"badge-cinza", EmCurso:"badge-azul", Concluida:"badge-verde", Cancelada:"badge-vermelho" };
      document.getElementById("minhas-viagens").innerHTML = itens.length
        ? `<table class="tabela"><thead><tr><th>#</th><th>Veículo</th><th>Rota</th><th>Saída</th><th>Estado</th><th>Entregas</th></tr></thead><tbody>${itens.map(v => `<tr><td>#${v.id}</td><td>${SigltUi.escapeHtml(v.veiculo||"—")}</td><td>${SigltUi.escapeHtml(v.rota||"—")}</td><td>${SigltUi.formatarDataHora(v.dataHoraSaida)}</td><td><span class="badge ${cores[v.estado]||"badge-cinza"}">${v.estado}</span></td><td>${v.entregasConcluidas}/${v.totalEntregas}</td></tr>`).join("")}</tbody></table>`
        : `<div class="vazio">Ainda não tens viagens registadas.</div>`;
    } catch { document.getElementById("minhas-viagens").innerHTML = `<div class="vazio">Não foi possível carregar.</div>`; }

    try {
      const hoje = new Date();
      const escalas = await SigltApi.get(`/eu/escalas?mes=${hoje.getMonth()+1}&ano=${hoje.getFullYear()}`);
      const cores2 = { Trabalho:"badge-verde", Folga:"badge-cinza", Ferias:"badge-azul", Licenca:"badge-azul" };
      document.getElementById("minhas-escalas").innerHTML = escalas?.length
        ? `<table class="tabela"><thead><tr><th>Início</th><th>Fim</th><th>Tipo</th><th>Observação</th></tr></thead><tbody>${escalas.map(e => `<tr><td>${SigltUi.formatarData(e.dataInicio)}</td><td>${SigltUi.formatarData(e.dataFim)}</td><td><span class="badge ${cores2[e.tipoEscala]||"badge-cinza"}">${e.tipoEscala}</span></td><td>${SigltUi.escapeHtml(e.observacao||"—")}</td></tr>`).join("")}</tbody></table>`
        : `<div class="vazio">Sem escalas para este mês.</div>`;
    } catch { document.getElementById("minhas-escalas").innerHTML = `<div class="vazio">Não foi possível carregar.</div>`; }
  }

  if (f) {
    try {
      const hist = await SigltApi.get("/eu/historico-rh");
      document.getElementById("historico-rh").innerHTML = hist?.length
        ? `<table class="tabela"><thead><tr><th>Evento</th><th>Data</th><th>Observação</th></tr></thead><tbody>${hist.map(h => `<tr><td>${SigltUi.escapeHtml(h.tipoEvento)}</td><td>${SigltUi.formatarData(h.dataInicio)}</td><td>${SigltUi.escapeHtml(h.observacao||"—")}</td></tr>`).join("")}</tbody></table>`
        : `<div class="vazio">Sem histórico RH.</div>`;
    } catch { document.getElementById("historico-rh").innerHTML = `<div class="vazio">Não foi possível carregar.</div>`; }
  }

  document.getElementById("form-pass").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const p1 = document.getElementById("pp-nova").value;
    const p2 = document.getElementById("pp-conf").value;
    if (p1 !== p2) { SigltUi.toast("As passwords não coincidem.", "erro"); return; }
    try { await SigltApi.post("/eu/alterar-password", p1); SigltUi.toast("Password alterada com sucesso.", "sucesso"); ev.target.reset(); } catch (e) { SigltUi.erro(e); }
  });
});
