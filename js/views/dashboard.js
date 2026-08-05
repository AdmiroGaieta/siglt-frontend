SigltRouter.registar("dashboard", async (container) => {
  const [dados, alertas] = await Promise.all([SigltApi.get("/Dashboard"), SigltApi.get("/Notificacao/alertas").catch(()=>[])]);
  const criticos = alertas.filter(a=>a.severidade==="critico");
  const banner = criticos.length ? `<div style="background:#FDEDEC;border-left:4px solid var(--vermelho);border-radius:8px;padding:12px 16px;margin-bottom:20px;"><strong style="color:var(--vermelho);">⚠ ${criticos.length} alerta(s) crítico(s)</strong><div style="font-size:13px;color:var(--vermelho);margin-top:4px;">${SigltUi.escapeHtml(criticos[0].mensagem)}</div></div>` : "";

  container.innerHTML = `
    <div class="cabecalho-view"><h1>Dashboard</h1></div>
    ${banner}
    <div class="grid-cards">
      <div class="card-indicador"><div class="titulo">Viaturas ativas</div><div class="valor">${dados.transporte.viaturasAtivas}</div></div>
      <div class="card-indicador"><div class="titulo">Viagens em curso</div><div class="valor">${dados.transporte.viagensEmCurso}</div></div>
      <div class="card-indicador"><div class="titulo">Entregas pendentes</div><div class="valor">${dados.logistica.entregasPendentes}</div></div>
      <div class="card-indicador"><div class="titulo">Entregas concluídas</div><div class="valor">${dados.logistica.entregasConcluidas}</div></div>
      <div class="card-indicador"><div class="titulo">Stock total</div><div class="valor">${SigltUi.formatarNumero(dados.stock.quantidadeTotalDisponivel)}</div>${dados.stock.produtosCriticos>0?`<div class="extra" style="color:var(--vermelho)">⚠ ${dados.stock.produtosCriticos} crítico(s)</div>`:""}</div>
      <div class="card-indicador"><div class="titulo">Efetivos</div><div class="valor">${dados.efetivos.colaboradoresDisponiveis}/${dados.efetivos.totalEfetivos}</div><div class="extra">disponíveis</div></div>
      <div class="card-indicador"><div class="titulo">Custo manutenção (mês)</div><div class="valor" style="font-size:18px">${SigltUi.formatarNumero(dados.transporte.custoTotalManutencaoMes)} Kz</div></div>
      <div class="card-indicador"><div class="titulo">Custo combustível (mês)</div><div class="valor" style="font-size:18px">${SigltUi.formatarNumero(dados.transporte.custoTotalCombustivelMes)} Kz</div></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
      <div class="cartao"><h2 style="margin-top:0;font-size:15px;">Logística</h2><canvas id="g-logistica" height="160"></canvas></div>
      <div class="cartao"><h2 style="margin-top:0;font-size:15px;">Efetivos por área</h2><div id="areas-lista"></div></div>
    </div>
  `;

  // Gráfico de barras simples em canvas
  const c = document.getElementById("g-logistica");
  const ctx = c.getContext("2d");
  const W = c.offsetWidth || 400; const H = 160; c.width = W;
  const vals = [dados.logistica.entregasPendentes, dados.logistica.entregasConcluidas, dados.transporte.viagensEmCurso];
  const labels = ["Pendentes","Concluídas","Viagens"];
  const cores = ["#1976D2","#2E7D32","#F57C00"];
  const max = Math.max(...vals, 1);
  const pad = {t:20,b:30,l:10,r:10};
  const cW = W-pad.l-pad.r; const cH = H-pad.t-pad.b;
  const bW = (cW/vals.length)*0.55; const gap = cW/vals.length;
  ctx.fillStyle="#F5F7FA"; ctx.fillRect(0,0,W,H);
  vals.forEach((v,i) => {
    const x = pad.l + gap*i + (gap-bW)/2;
    const bH = (v/max)*cH; const y = pad.t+cH-bH;
    ctx.fillStyle = cores[i];
    ctx.beginPath(); ctx.roundRect?.(x,y,bW,bH,4) || ctx.rect(x,y,bW,bH); ctx.fill();
    ctx.fillStyle="#1F2937"; ctx.font="bold 12px Arial"; ctx.textAlign="center"; ctx.fillText(v,x+bW/2,y-4);
    ctx.fillStyle="#6B7280"; ctx.font="11px Arial"; ctx.fillText(labels[i],x+bW/2,pad.t+cH+16);
  });

  // Efetivos por área
  const totalEf = dados.efetivos.totalEfetivos || 1;
  const porArea = dados.efetivos.totalPorArea || {};
  document.getElementById("areas-lista").innerHTML = Object.entries(porArea).map(([a,n]) => `
    <div style="margin-bottom:12px;">
      <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;"><span>${SigltUi.escapeHtml(a)}</span><span style="font-weight:700">${n}</span></div>
      <div class="barra-progresso"><div style="width:${Math.round((n/totalEf)*100)}%"></div></div>
    </div>`).join("") || "<div class='vazio'>Sem dados.</div>";
});
