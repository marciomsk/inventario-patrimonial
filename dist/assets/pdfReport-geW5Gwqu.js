import{n as e}from"./format-CSwli7YR.js";function t(t){let{room:n,assets:r,states:i,sessionId:a}=t,o=r.filter(e=>!(!(n.id?e.roomId===n.id:e.localOriginal===n.label)||n.codigo&&e.plaqueta.trim()===n.codigo.trim())).sort((e,t)=>e.plaqueta.localeCompare(t.plaqueta,`pt-BR`)),s=o.filter(e=>!e.baixado),c=o.filter(e=>e.baixado).length,l=s.length,u=s.filter(e=>a&&i.get(e.id)?.conferido).length,d=l-u,f=l===0?0:Math.round(u/l*100),p=e(new Date().toISOString()),m=`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Laudo de Inventário - ${n.label}</title>
      <style>
        @page { size: A4; margin: 10mm 12mm; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #14211b; margin: 0; padding: 24px; font-size: 11px; line-height: 1.15; }
        header { border-bottom: 2px solid #0f5132; padding-bottom: 8px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: flex-start; }
        h1 { font-size: 18px; color: #0f5132; margin: 0 0 2px 0; }
        .meta { font-size: 12px; color: #4d6057; }
        .box { background: #f7faf8; border: 1px solid #e0e8e3; border-radius: 8px; padding: 8px 12px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center; }
        table { width: 100%; border-collapse: collapse; margin-top: 6px; margin-bottom: 16px; }
        tr { page-break-inside: avoid; }
        th, td { border: 1px solid #cdd9d2; padding: 2px 5px; text-align: left; font-size: 10px; }
        th { background: #eef3ef; color: #0f5132; text-transform: uppercase; letter-spacing: 0.05em; }
        td.desc { width: 45%; max-width: 320px; word-break: break-word; }
        tr.pendente { background: #fdeaea; }
        tr.divergente { background: #fdf3dc; }
        tr.conferido { background: #eef7f1; }
        tr.baixado { background: #edf2f7; color: #718096; }
        .badge { display: inline-block; padding: 1px 5px; border-radius: 3px; font-weight: bold; font-size: 9px; }
        .badge-pendente { background: #fdeaea; color: #9b1c1c; }
        .badge-conferido { background: #dcefe3; color: #0f5132; }
        .badge-divergente { background: #fdf3dc; color: #92610a; }
        .badge-baixado { background: #e2e8f0; color: #4a5568; }
        .signatures { margin-top: 30px; display: flex; justify-content: space-between; page-break-inside: avoid; }
        .sig-box { width: 45%; border-top: 1px solid #33443b; text-align: center; padding-top: 6px; font-size: 12px; }
        @media print {
          body { padding: 0; }
          button { display: none !important; }
        }
      </style>
    </head>
    <body>
      <div style="text-align: right; margin-bottom: 12px;">
        <button onclick="window.print()" style="background: #0f5132; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: bold; cursor: pointer;">Imprimir / Salvar PDF</button>
      </div>
      <header>
        <div>
          <h1>Relatório de Conferência Patrimonial</h1>
          <div class="meta">Sistema de Inventário Patrimonial · Gerado em ${p}</div>
        </div>
        <div style="text-align: right;">
          <strong>Setor / Sala:</strong> ${n.label}<br>
          <strong>Código:</strong> ${n.codigo??`—`} · <strong>Filial:</strong> ${n.filial??`Filial 1`}
        </div>
      </header>

      <div class="box">
        <div>
          <p><strong>Responsável pelo Setor:</strong> ${n.responsavel||`Não informado`}</p>
          <p><strong>Bens Ativos:</strong> ${l} · Conferidos: ${u} · Pendentes: ${d} ${c>0?`· Baixados: ${c}`:``}</p>
        </div>
        <div style="text-align: right; font-size: 15px;">
          <strong>Taxa de Cobertura:</strong> <span style="color: #0f5132; font-size: 18px; font-weight: bold;">${f}%</span>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th style="width: 14%;">Plaqueta</th>
            <th class="desc">Descrição do Bem</th>
            <th style="width: 15%;">Situação</th>
            <th style="width: 25%;">Observações / Baixa</th>
          </tr>
        </thead>
        <tbody>
  `;for(let e of o){let t=a?i.get(e.id):void 0,n=t?.conferido??!1,r=t?.divergente??!1,o=`pendente`,s=`PENDENTE`,c=`badge-pendente`,l=e.observacao??``;e.baixado?(o=`baixado`,s=`BAIXADO`,c=`badge-baixado`,l=e.motivoBaixa?`Baixado: ${e.motivoBaixa}`:`Baixado`):n&&(r?(o=`divergente`,s=`DIVERGENTE`,c=`badge-divergente`):(o=`conferido`,s=`CONFERIDO`,c=`badge-conferido`)),m+=`
      <tr class="${o}">
        <td style="font-family: monospace; font-weight: bold;">${e.plaqueta}</td>
        <td class="desc">${e.descricao||`Sem descrição`}</td>
        <td><span class="badge ${c}">${s}</span></td>
        <td>${l}</td>
      </tr>
    `}m+=`
        </tbody>
      </table>

      <div class="signatures">
        <div class="sig-box">
          Assinatura do Responsável do Setor<br>
          <strong>${n.responsavel||`Responsável`}</strong>
        </div>
        <div class="sig-box">
          Assinatura do Auditor / Inventariante<br>
          <strong>Equipe de Patrimônio</strong>
        </div>
      </div>
    </body>
    </html>
  `;let h=window.open(``,`_blank`);h&&(h.document.write(m),h.document.close())}function n(t){let{responsavel:n,rooms:r,assets:i,states:a,sessionId:o}=t,s=r.filter(e=>e.responsavel?.trim().toLowerCase()===n.trim().toLowerCase()),c=`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Relatório por Responsável - ${n}</title>
      <style>
        @page { size: A4; margin: 10mm 12mm; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #14211b; margin: 0; padding: 24px; font-size: 11px; line-height: 1.15; }
        header { border-bottom: 2px solid #0f5132; padding-bottom: 8px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: flex-start; }
        h1 { font-size: 18px; color: #0f5132; margin: 0 0 2px 0; }
        h2 { font-size: 13px; color: #166941; margin: 16px 0 6px 0; border-bottom: 1px solid #e0e8e3; padding-bottom: 3px; }
        .meta { font-size: 12px; color: #4d6057; }
        table { width: 100%; border-collapse: collapse; margin-top: 4px; margin-bottom: 12px; }
        tr { page-break-inside: avoid; }
        th, td { border: 1px solid #cdd9d2; padding: 2px 5px; text-align: left; font-size: 10px; }
        th { background: #eef3ef; color: #0f5132; text-transform: uppercase; letter-spacing: 0.05em; }
        td.desc { width: 45%; max-width: 320px; word-break: break-word; }
        .badge { display: inline-block; padding: 1px 5px; border-radius: 3px; font-weight: bold; font-size: 9px; }
        .badge-pendente { background: #fdeaea; color: #9b1c1c; }
        .badge-conferido { background: #dcefe3; color: #0f5132; }
        .badge-divergente { background: #fdf3dc; color: #92610a; }
        .badge-baixado { background: #e2e8f0; color: #4a5568; }
        .signatures { margin-top: 40px; display: flex; justify-content: space-between; page-break-inside: avoid; }
        .sig-box { width: 45%; border-top: 1px solid #33443b; text-align: center; padding-top: 8px; font-size: 12px; }
        @media print {
          body { padding: 0; }
          button { display: none !important; }
        }
      </style>
    </head>
    <body>
      <div style="text-align: right; margin-bottom: 12px;">
        <button onclick="window.print()" style="background: #0f5132; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: bold; cursor: pointer;">Imprimir / Salvar PDF</button>
      </div>
      <header>
        <div>
          <h1>Relatório Consolidado por Responsável</h1>
          <div class="meta">Sistema de Inventário Patrimonial · Gerado em ${e(new Date().toISOString())}</div>
        </div>
        <div style="text-align: right;">
          <strong>Responsável:</strong> ${n}<br>
          <strong>Setores Vinculados:</strong> ${s.length}
        </div>
      </header>
  `;for(let e of s){let t=i.filter(t=>!(!(e.id?t.roomId===e.id:t.localOriginal===e.label)||e.codigo&&t.plaqueta.trim()===e.codigo.trim())).sort((e,t)=>e.plaqueta.localeCompare(t.plaqueta,`pt-BR`)),n=t.filter(e=>!e.baixado),r=n.length,s=n.filter(e=>o&&a.get(e.id)?.conferido).length,l=r-s,u=r===0?0:Math.round(s/r*100);c+=`
      <h2>Setor: ${e.label} (Ativos: ${r} · Conferidos: ${s} · Pendentes: ${l} · Cobertura: ${u}%)</h2>
      <table>
        <thead>
          <tr>
            <th style="width: 14%;">Plaqueta</th>
            <th class="desc">Descrição</th>
            <th style="width: 15%;">Situação</th>
            <th style="width: 25%;">Observação</th>
          </tr>
        </thead>
        <tbody>
    `;for(let e of t){let t=o?a.get(e.id):void 0,n=t?.conferido??!1,r=t?.divergente??!1,i=`PENDENTE`,s=`badge-pendente`,l=e.observacao??``;e.baixado?(i=`BAIXADO`,s=`badge-baixado`,l=e.motivoBaixa?`Baixado: ${e.motivoBaixa}`:`Baixado`):n&&(r?(i=`DIVERGENTE`,s=`badge-divergente`):(i=`CONFERIDO`,s=`badge-conferido`)),c+=`
        <tr>
          <td style="font-family: monospace; font-weight: bold;">${e.plaqueta}</td>
          <td class="desc">${e.descricao||`Sem descrição`}</td>
          <td><span class="badge ${s}">${i}</span></td>
          <td>${l}</td>
        </tr>
      `}c+=`
        </tbody>
      </table>
    `}c+=`
      <div class="signatures">
        <div class="sig-box">
          Assinatura do Responsável<br>
          <strong>${n}</strong>
        </div>
        <div class="sig-box">
          Assinatura do Auditor / Inventariante<br>
          <strong>Equipe de Patrimônio</strong>
        </div>
      </div>
    </body>
    </html>
  `;let l=window.open(``,`_blank`);l&&(l.document.write(c),l.document.close())}function r(t){let{filial:n,rooms:r,assets:i,states:a,sessionId:o,onlyPending:s}=t,c=n===`Todas`?r:r.filter(e=>(e.filial??`Filial 1`)===n),l=e(new Date().toISOString()),u=c.map(e=>{let t=i.filter(t=>!(!(e.id?t.roomId===e.id:t.localOriginal===e.label)||e.codigo&&t.plaqueta.trim()===e.codigo.trim())).sort((e,t)=>e.plaqueta.localeCompare(t.plaqueta,`pt-BR`)).filter(e=>!e.baixado),n=t;s&&(n=t.filter(e=>!((o?a.get(e.id):void 0)?.conferido??!1)));let r=t.length,c=t.filter(e=>o&&a.get(e.id)?.conferido).length,l=r-c,u=r===0?0:Math.round(c/r*100);return{room:e,roomAssets:n,total:r,conferidos:c,pendentes:l,percentual:u}}).filter(e=>!s||e.roomAssets.length>0),d=`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Relatório por Filial - ${n}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #14211b; margin: 0; padding: 24px; font-size: 11px; line-height: 1.15; }
        header { border-bottom: 2px solid #0f5132; padding-bottom: 8px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: flex-start; }
        h1 { font-size: 18px; color: #0f5132; margin: 0 0 2px 0; }
        h2 { font-size: 13px; color: #166941; margin: 16px 0 6px 0; border-bottom: 1px solid #e0e8e3; padding-bottom: 3px; }
        .meta { font-size: 12px; color: #4d6057; }
        table { width: 100%; border-collapse: collapse; margin-top: 4px; margin-bottom: 12px; }
        tr { page-break-inside: avoid; }
        th, td { border: 1px solid #cdd9d2; padding: 2px 5px; text-align: left; font-size: 10px; }
        th { background: #eef3ef; color: #0f5132; text-transform: uppercase; letter-spacing: 0.05em; }
        td.desc { width: 45%; max-width: 320px; word-break: break-word; }
        .badge { display: inline-block; padding: 1px 5px; border-radius: 3px; font-weight: bold; font-size: 9px; }
        .badge-pendente { background: #fdeaea; color: #9b1c1c; }
        .badge-conferido { background: #dcefe3; color: #0f5132; }
        .badge-divergente { background: #fdf3dc; color: #92610a; }
        .badge-baixado { background: #e2e8f0; color: #4a5568; }
        .signatures { margin-top: 40px; display: flex; justify-content: space-between; page-break-inside: avoid; }
        .sig-box { width: 45%; border-top: 1px solid #33443b; text-align: center; padding-top: 8px; font-size: 12px; }
        @media print {
          body { padding: 0; }
          button { display: none !important; }
        }
      </style>
    </head>
    <body>
      <div style="text-align: right; margin-bottom: 12px;">
        <button onclick="window.print()" style="background: #0f5132; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: bold; cursor: pointer;">Imprimir / Salvar PDF</button>
      </div>
      <header>
        <div>
          <h1>${s?`RELATÓRIO DE PENDÊNCIAS POR FILIAL — ${n}`:`Relatório Consolidado por Filial`}</h1>
          <div class="meta">Sistema de Inventário Patrimonial · Gerado em ${l} ${s?`· Filtro: Somente itens pendentes`:``}</div>
        </div>
        <div style="text-align: right;">
          <strong>Filial:</strong> ${n}<br>
          <strong>Total de Setores:</strong> ${u.length}
        </div>
      </header>
  `;for(let e of u){let{room:t,roomAssets:n,total:r,conferidos:i,pendentes:s,percentual:c}=e;d+=`
      <h2>Setor: ${t.label} ${t.responsavel?`(Resp: ${t.responsavel})`:``} — [Ativos: ${r} | Conf: ${i} | Pend: ${s} | Cobertura: ${c}%]</h2>
      <table>
        <thead>
          <tr>
            <th style="width: 14%;">Plaqueta</th>
            <th class="desc">Descrição do Bem</th>
            <th style="width: 15%;">Situação</th>
            <th style="width: 25%;">Observação / Baixa</th>
          </tr>
        </thead>
        <tbody>
    `;for(let e of n){let t=o?a.get(e.id):void 0,n=t?.conferido??!1,r=t?.divergente??!1,i=`PENDENTE`,s=`badge-pendente`,c=e.observacao??``;e.baixado?(i=`BAIXADO`,s=`badge-baixado`,c=e.motivoBaixa?`Baixado: ${e.motivoBaixa}`:`Baixado`):n&&(r?(i=`DIVERGENTE`,s=`badge-divergente`):(i=`CONFERIDO`,s=`badge-conferido`)),d+=`
        <tr>
          <td style="font-family: monospace; font-weight: bold;">${e.plaqueta}</td>
          <td class="desc">${e.descricao||`Sem descrição`}</td>
          <td><span class="badge ${s}">${i}</span></td>
          <td>${c}</td>
        </tr>
      `}d+=`
        </tbody>
      </table>
    `}d+=`
      <div class="signatures">
        <div class="sig-box">
          Assinatura do Gestor da Filial<br>
          <strong>Gestão / Diretoria</strong>
        </div>
        <div class="sig-box">
          Assinatura do Auditor / Inventariante<br>
          <strong>Equipe de Patrimônio</strong>
        </div>
      </div>
    </body>
    </html>
  `;let f=window.open(``,`_blank`);f&&(f.document.write(d),f.document.close())}async function i(e){let{maintenance:t,asset:n,room:r,pastCount:i,totalPastSpent:a}=e,o=``;try{let e=typeof window<`u`?window.location.origin:``,t=await fetch(`${e}/logo-dores.png`);if(t.ok){let e=await t.blob();o=await new Promise(t=>{let n=new FileReader;n.onloadend=()=>t(n.result),n.readAsDataURL(e)})}}catch{}let s=t.valorBemNovo??0,c=a+t.valorOrcado,l=s>0?Math.round(c/s*100):0,u=`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Solicitação de Conserto ou Troca - ${t.numeroDocumento}</title>
      <style>
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        @page { size: A4 portrait; margin: 0; }
        body { font-family: Arial, Helvetica, sans-serif; color: #000; margin: 0; padding: 0; background-color: #fff; width: 210mm; }
        .print-page {
          width: 210mm;
          height: 296mm;
          max-height: 296mm;
          box-sizing: border-box;
          overflow: hidden;
          padding: 8mm 13mm;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        header { border-bottom: none; padding-bottom: 0; margin-bottom: 3px; display: flex; justify-content: space-between; align-items: center; }
        .logo-title { display: flex; align-items: center; gap: 14px; }
        .logo-title img { height: 62px; width: auto; object-fit: contain; }
        .title-container { text-align: center; flex: 1; }
        h1 { font-size: 18px; font-weight: bold; color: #000; margin: 0 0 2px 0; text-transform: uppercase; }
        .subtitle { font-size: 14px; font-weight: bold; color: #000; text-align: center; margin-bottom: 5px; text-transform: uppercase; text-decoration: underline; }
        .meta { font-size: 13px; font-weight: bold; color: #000; text-align: right; margin-bottom: 3px; }
        .section-title { font-size: 11px; font-weight: bold; color: #000; background-color: #e5e7eb; border: 1.5px solid #000; padding: 2.5px 7px; margin: 4px 0 2px 0; text-transform: uppercase; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 3px; }
        th, td { border: 1.5px solid #000; padding: 4.5px 9px; text-align: left; font-size: 13px; line-height: 1.2; }
        th { background-color: #e5e7eb; color: #000; width: 38%; font-weight: bold; }
        .highlight-row { background-color: #dcfce7 !important; color: #064e3b !important; font-weight: 700 !important; }
        .highlight-row td { background-color: #dcfce7 !important; color: #064e3b !important; font-weight: 700 !important; border-color: #86efac !important; }
        .inline-split { display: flex; justify-content: space-between; width: 100%; }
        .inline-split > span { width: 50%; display: inline-block; white-space: nowrap; }
        .decision-container { margin-top: 5px; page-break-inside: avoid; }
        .decision-title { font-size: 13px; font-weight: bold; color: #000; margin-bottom: 3px; text-transform: uppercase; }
        .checkbox-row { display: flex; justify-content: space-between; font-weight: bold; font-size: 13px; color: #000; }
        .signatures { margin-top: 24px; display: flex; justify-content: space-between; page-break-inside: avoid; }
        .sig-box { width: 46%; border-top: 1.5px solid #000; text-align: center; padding-top: 4px; font-size: 12.5px; font-weight: bold; color: #000; }
        @media print {
          body { padding: 0; background: #fff; }
          button { display: none !important; }
        }
      </style>
    </head>
    <body>
      <div style="text-align: right; margin-bottom: 8px;">
        <button onclick="window.print()" style="background: #0f5132; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: bold; cursor: pointer;">Imprimir / Salvar PDF</button>
      </div>

      <div class="print-page">
        <div>
          <header>
            <div class="logo-title">
              ${o?`<img src="${o}" alt="Clube Dores">`:``}
            </div>
            <div class="title-container">
              <h1>CLUBE RECREATIVO DORES</h1>
            </div>
          </header>

          <div class="subtitle">SOLICITAÇÃO DE CONSERTO OU TROCA DE EQUIPAMENTO</div>
          <div class="meta">Documento interno Nº: <strong>${t.numeroDocumento}</strong></div>

          <div style="font-size: 12.5px; margin-bottom: 5px; line-height: 1.2;">
            A/C Comissão Administrativa do Clube Recreativo Dores.<br>
            Pelo presente documento interno, venho solicitar a aprovação do orçamento em anexo, para conserto do equipamento abaixo discriminado:
          </div>

          <div class="section-title">IDENTIFICAÇÃO DO BEM</div>
          <table>
            <tr>
              <th>Equipamento</th>
              <td><strong>${n?.descricao??`Equipamento / Plaqueta `+t.plaqueta}</strong></td>
            </tr>
            <tr>
              <th>Número do patrimônio (identificação)</th>
              <td style="font-family: monospace; font-weight: bold; font-size: 13px;">${t.plaqueta}</td>
            </tr>
            <tr>
              <th>Setor a qual está alocado</th>
              <td>${r?.label??n?.localOriginal??`Não informado`}</td>
            </tr>
            <tr>
              <th>Manutenção proposta</th>
              <td>${t.manutencaoProposta}</td>
            </tr>
            <tr class="highlight-row">
              <th>Valor do Conserto</th>
              <td><strong style="font-size: 13px; white-space: nowrap;">R$ ${t.valorOrcado.toLocaleString(`pt-BR`,{minimumFractionDigits:2})}</strong> (Peças: <span style="white-space: nowrap;">R$ ${t.valorPecas.toLocaleString(`pt-BR`,{minimumFractionDigits:2})}</span> | Serviços: <span style="white-space: nowrap;">R$ ${t.valorServicos.toLocaleString(`pt-BR`,{minimumFractionDigits:2})}</span>)</td>
            </tr>
          </table>

          <div class="section-title">INFORMAÇÕES ADICIONAIS</div>
          <table>
            <tr>
              <th>Data da aquisição</th>
              <td>${n?.dataAquisicao||`Não informada`}</td>
            </tr>
            <tr>
              <th>Quantidade de consertos já realizadas</th>
              <td>${i} manutenção(ões) registrada(s)</td>
            </tr>
            <tr>
              <th>Valor já gasto em consertos</th>
              <td>
                <div class="inline-split">
                  <span>R$ ${a.toLocaleString(`pt-BR`,{minimumFractionDigits:2})}</span>
                  <span style="text-align: right;">Acumulado com atual: <strong style="white-space: nowrap;">R$ ${c.toLocaleString(`pt-BR`,{minimumFractionDigits:2})}</strong></span>
                </div>
              </td>
            </tr>
            <tr>
              <th>Valor de compra de bem equivalente novo</th>
              <td>${s>0?`<span style="white-space: nowrap;">R$ ${s.toLocaleString(`pt-BR`,{minimumFractionDigits:2})}</span> (Já gastos <strong style="color: #000;">${l}%</strong> do valor de um bem novo)`:`Não informado`}</td>
            </tr>
            <tr>
              <th>Responsável do setor</th>
              <td>${r?.responsavel||`Não informado`}</td>
            </tr>
            <tr>
              <th>Fornecedor</th>
              <td>${t.fornecedor} ${t.codigoFornecedor?`(Cód. ${t.codigoFornecedor})`:``}</td>
            </tr>
            <tr>
              <th>Ordem de compra serviços</th>
              <td>
                <div class="inline-split">
                  <span>OC: <strong>${t.ocServicos||`—`}</strong></span>
                  <span>NF Serviços: <strong>${t.nfServicos||`—`}</strong></span>
                </div>
              </td>
            </tr>
            <tr>
              <th>Ordem de compra produtos</th>
              <td>
                <div class="inline-split">
                  <span>OC: <strong>${t.ocProdutos||`—`}</strong></span>
                  <span>NF Peças: <strong>${t.nfPecas||`—`}</strong></span>
                </div>
              </td>
            </tr>
          </table>

          ${t.observacoes?`<p style="margin: 3px 0; font-size: 12.5px;"><strong>Observações:</strong> ${t.observacoes}</p>`:``}

          <div class="decision-container">
            <div class="decision-title">Decisão da comissão Administrativa</div>
            <div class="checkbox-row">
              <div>( &nbsp; &nbsp; ) Conserto conforme orçamento</div>
              <div>( &nbsp; &nbsp; ) Compra de equipamento novo</div>
              <div>( &nbsp; &nbsp; ) Reprovado</div>
            </div>
          </div>
        </div>

        <div class="signatures">
          <div class="sig-box">
            Responsável pelo setor de patrimônio
          </div>
          <div class="sig-box">
            Comissão Administrativa / Diretoria
          </div>
        </div>
      </div>
    </body>
    </html>
  `,d=window.open(``,`_blank`);d&&(d.document.write(u),d.document.close())}async function a(t,n,r){let i=``;try{let e=typeof window<`u`?window.location.origin:``,t=await fetch(`${e}/logo-dores.png`);if(t.ok){let e=await t.blob();i=await new Promise(t=>{let n=new FileReader;n.onloadend=()=>t(n.result),n.readAsDataURL(e)})}}catch{}let a=e(new Date().toISOString()),o=t.reduce((e,t)=>e+t.valorOrcado,0),s={EM_APROVACAO:`Em Aprovação`,APROVADO_CONSERTO:`Em Conserto (Aprovado)`,APROVADO_TROCA:`Aprovado Troca`,CONCLUIDO:`Concluído`,REPROVADO:`Reprovado`},c=`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>${n}</title>
      <style>
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        @page { size: A4 portrait; margin: 0; }
        body { font-family: Arial, Helvetica, sans-serif; color: #000; margin: 0; padding: 0; background-color: #fff; width: 210mm; font-size: 10.5px; }
        .print-page {
          width: 210mm;
          min-height: 296mm;
          box-sizing: border-box;
          padding: 10mm 12mm;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        header { border-bottom: 2px solid #000; padding-bottom: 6px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
        .logo-title { display: flex; align-items: center; gap: 12px; }
        .logo-title img { height: 50px; width: auto; object-fit: contain; }
        h1 { font-size: 15px; font-weight: bold; color: #000; margin: 0; text-transform: uppercase; }
        .subtitle { font-size: 13px; font-weight: bold; color: #000; text-align: center; margin-bottom: 8px; text-transform: uppercase; background: #e5e7eb; padding: 5px; border: 1px solid #000; }
        .meta { font-size: 11px; font-weight: bold; color: #333; text-align: right; margin-bottom: 6px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
        th, td { border: 1px solid #000; padding: 4px 6px; text-align: left; font-size: 9.5px; line-height: 1.15; }
        th { background-color: #e5e7eb; color: #000; font-weight: bold; text-transform: uppercase; }
        .total-row td { font-weight: bold; background-color: #f3f4f6; }
        .signatures { margin-top: 30px; display: flex; justify-content: space-between; page-break-inside: avoid; }
        .sig-box { width: 46%; border-top: 1px solid #000; text-align: center; padding-top: 6px; font-size: 11px; font-weight: bold; color: #000; }
        @media print {
          body { padding: 0; background: #fff; }
          button { display: none !important; }
        }
      </style>
    </head>
    <body>
      <div style="text-align: right; margin-bottom: 8px;">
        <button onclick="window.print()" style="background: #0f5132; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: bold; cursor: pointer;">Imprimir / Salvar PDF</button>
      </div>

      <div class="print-page">
        <div>
          <header>
            <div class="logo-title">
              ${i?`<img src="${i}" alt="Clube Dores">`:``}
              <div>
                <h1>CLUBE RECREATIVO DORES</h1>
                <div style="font-size: 11px; font-weight: bold;">CONTROLE DE PATRIMÔNIO</div>
              </div>
            </div>
            <div class="meta">Gerado em: ${a}</div>
          </header>

          <div class="subtitle">${n}</div>

          <table>
            <thead>
              <tr>
                <th style="width: 13%;">Documento</th>
                <th style="width: 9%;">Data</th>
                <th style="width: 11%;">Plaqueta</th>
                <th style="width: 22%;">Equipamento</th>
                <th style="width: 14%;">Fornecedor</th>
                <th style="width: 16%;">Serviço / Motivo</th>
                <th style="width: 9%; text-align: right;">Valor Orçado</th>
                <th style="width: 6%;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${t.length===0?`
                <tr>
                  <td colspan="8" style="text-align: center; padding: 12px;">Nenhum registro encontrado para o filtro selecionado.</td>
                </tr>
              `:t.map(e=>{let t=r.get(e.assetId??``)?.descricao||`Equipamento externo`,n=e.dataSolicitacao?e.dataSolicitacao.substring(0,10).split(`-`).reverse().join(`/`):`—`,i=s[e.status]||e.status;return`
                  <tr>
                    <td><strong>${e.numeroDocumento}</strong></td>
                    <td>${n}</td>
                    <td style="font-family: monospace; font-weight: bold;">${e.plaqueta}</td>
                    <td>${t}</td>
                    <td>${e.fornecedor}</td>
                    <td>${e.manutencaoProposta}</td>
                    <td style="text-align: right; white-space: nowrap;">R$ ${e.valorOrcado.toLocaleString(`pt-BR`,{minimumFractionDigits:2})}</td>
                    <td>${i}</td>
                  </tr>
                `}).join(``)}
            </tbody>
            ${t.length>0?`
            <tfoot>
              <tr class="total-row">
                <td colspan="6" style="text-align: right;">TOTAL (${t.length} itens):</td>
                <td style="text-align: right; white-space: nowrap;">R$ ${o.toLocaleString(`pt-BR`,{minimumFractionDigits:2})}</td>
                <td></td>
              </tr>
            </tfoot>
            `:``}
          </table>
        </div>

        <div class="signatures">
          <div class="sig-box">
            Setor de Patrimônio
          </div>
          <div class="sig-box">
            Comissão Administrativa / Diretoria
          </div>
        </div>
      </div>
    </body>
    </html>
  `,l=window.open(``,`_blank`);l&&(l.document.write(c),l.document.close())}async function o(e){let{notice:t}=e,n=``;try{let e=typeof window<`u`?window.location.origin:``,t=await fetch(`${e}/logo-dores.png`);if(t.ok){let e=await t.blob();n=await new Promise(t=>{let n=new FileReader;n.onloadend=()=>t(n.result),n.readAsDataURL(e)})}}catch{}let r=t.tipoMovimentacao,i=r===`AQUISICAO`,a=r===`TRANSFERENCIA`,o=r===`REMESSA_CONSERTO`,s=r===`BAIXA`,c=e=>e?`[ X ]`:`[ &nbsp; ]`,l=t.salaOrigem;if(!l){let e=new Set(t.itens.map(e=>e.salaOrigem).filter(Boolean));l=e.size===1?[...e][0]:e.size>1?`Diversas / Múltiplos setores`:`Setor de Patrimônio`}let u=`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Comunicado de Movimentação de Bens - CMB Nº ${t.numeroCmb}</title>
      <style>
        * { box-sizing: border-box !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        @page { size: A4 portrait; margin: 0; }
        body, .print-page { margin: 0 !important; padding: 12mm 14mm !important; width: 100% !important; max-width: 100% !important; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #14211b; font-size: 12px; }
        .print-page {
          display: flex;
          flex-direction: column;
          box-sizing: border-box;
        }
        header { border-bottom: 2px solid #0f5132; padding-bottom: 6px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
        .logo-title { display: flex; align-items: center; gap: 14px; }
        .logo-title img { height: 60px; width: auto; object-fit: contain; }
        h1 { font-size: 18px; color: #0f5132; margin: 0; }
        .cmb-number { font-size: 16px; font-weight: bold; color: #9b1c1c; border: 2px solid #9b1c1c; padding: 4px 12px; border-radius: 6px; }
        .subtitle { font-size: 14px; font-weight: bold; color: #33443b; text-align: center; margin-bottom: 10px; background: #eef3ef; padding: 4px; }
        .meta-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 10px; font-size: 11.5px; background: #f7faf8; padding: 8px; border-radius: 6px; border: 1px solid #e0e8e3; }
        .section-box { border: 1px solid #cdd9d2; padding: 6px 10px; margin-bottom: 8px; border-radius: 6px; background: #fcfdfc; page-break-inside: avoid; break-inside: avoid; }
        .section-title { font-size: 11.5px; font-weight: bold; color: #0f5132; text-transform: uppercase; margin-bottom: 4px; border-bottom: 1px solid #eef3ef; padding-bottom: 2px; }
        .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; font-size: 11px; }
        .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; font-size: 11px; }
        table { width: 100% !important; border-collapse: collapse !important; table-layout: auto !important; margin-top: 6px; margin-bottom: 6px; page-break-inside: auto; }
        thead { display: table-header-group; }
        tr { page-break-inside: avoid; break-inside: avoid; }
        th, td { border: 1px solid #cdd9d2; padding: 4px 6px; text-align: left; font-size: 10.5px; }
        th { background: #eef3ef; color: #0f5132; text-transform: uppercase; }
        .signatures { margin-top: 30px; display: flex; justify-content: space-between; page-break-inside: avoid; break-inside: avoid; }
        .sig-box { width: 31%; border-top: 1px solid #33443b; text-align: center; padding-top: 6px; font-size: 11px; }
        @media print {
          html, body, #root, .print-page {
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            overflow: visible !important;
            position: static !important;
            display: block !important;
          }
          body { padding: 0; }
          button { display: none !important; }
        }
      </style>
    </head>
    <body>
      <div style="text-align: right; margin-bottom: 8px;">
        <button onclick="window.print()" style="background: #0f5132; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: bold; cursor: pointer;">Imprimir / Salvar PDF</button>
      </div>

      <div class="print-page">
        <div>
          <header>
            <div class="logo-title">
              ${n?`<img src="${n}" alt="Clube Dores">`:``}
              <div>
                <h1>CLUBE RECREATIVO DORES</h1>
                <div style="font-size: 11px; color: #4d6057;">Setor de Patrimônio e Contabilidade</div>
              </div>
            </div>
            <div class="cmb-number">CMB Nº ${t.numeroCmb}</div>
          </header>

          <div class="subtitle">COMUNICADO DE MOVIMENTAÇÃO DE BENS - CMB</div>

          <div class="meta-grid">
            <div><strong>Data Emissão:</strong> ${t.dataEmissao}</div>
            <div><strong>Local Origem:</strong> ${t.localOrigem}</div>
            <div><strong>Prédio Origem:</strong> ${t.predioOrigem||`—`}</div>
            <div><strong>Sala / Área:</strong> ${l}</div>
          </div>

          <!-- Tipos de Movimentação -->
          <div class="section-box">
            <div class="section-title">1. Tipo de Movimentação</div>
            <div class="grid-3">
              <div>${c(i)} <strong>Aquisição</strong></div>
              <div>${c(a)} <strong>Transferência</strong></div>
              <div>${c(o)} <strong>Remessa Conserto</strong></div>
            </div>
            <div style="margin-top: 4px;">
              <div>${c(s)} <strong>Baixa Patrimonial</strong></div>
            </div>
          </div>

          ${a?`
          <div class="section-box">
            <div class="section-title">Detalhes da Transferência</div>
            <div class="grid-3">
              <div><strong>Destino:</strong> ${t.localDestino||`—`}</div>
              <div><strong>Prédio:</strong> ${t.predioDestino||`—`}</div>
              <div><strong>Sala:</strong> ${t.salaDestino||`—`}</div>
            </div>
            <div class="grid-2" style="margin-top: 4px;">
              <div><strong>Tipo:</strong> ${t.tipoTransferencia||`DEFINITIVA`}</div>
              <div><strong>Retorno Temporário:</strong> ${t.dataRetornoTemporaria||`N/A`}</div>
            </div>
          </div>
          `:``}

          ${o?`
          <div class="section-box">
            <div class="section-title">Detalhes da Remessa para Conserto</div>
            <div class="grid-3">
              <div><strong>Fornecedor:</strong> ${t.fornecedor||`—`}</div>
              <div><strong>Contato:</strong> ${t.contatoFornecedor||`—`}</div>
              <div><strong>CNPJ/CPF:</strong> ${t.cnpjCpfFornecedor||`—`}</div>
            </div>
            <div class="grid-2" style="margin-top: 4px;">
              <div><strong>Previsão Retorno:</strong> ${t.dataRetornoConserto||`—`}</div>
              <div><strong>Justificativa:</strong> ${t.justificativaConserto||`—`}</div>
            </div>
          </div>
          `:``}

          ${s?`
          <div class="section-box">
            <div class="section-title">Detalhes da Baixa Patrimonial</div>
            <div class="grid-2">
              <div><strong>Motivo:</strong> ${t.motivoBaixa||`—`}</div>
              <div><strong>Destino / Justificativa:</strong> ${t.justificativaDestinoBaixa||`—`}</div>
            </div>
          </div>
          `:``}

          <!-- Tabela de Bens -->
          <div class="section-box" style="margin-top: 6px; break-inside: auto; page-break-inside: auto;">
            <div class="section-title">2. Relação de Bens Movimentados</div>
            <table>
              <thead>
                <tr>
                  <th style="width: 6%;">Qtd</th>
                  <th style="width: 14%;">Plaqueta</th>
                  <th style="width: 28%;">Descrição do Bem</th>
                  <th style="width: 20%;">Sala / Origem</th>
                  <th style="width: 12%;">Aquisição</th>
                  <th style="width: 10%;">Valor (R$)</th>
                </tr>
              </thead>
              <tbody>
                ${t.itens.map(e=>`
                <tr>
                  <td>${e.quantidade}</td>
                  <td style="font-family: monospace; font-weight: bold;">${e.plaqueta}</td>
                  <td>${e.descricao}</td>
                  <td>${e.salaOrigem||t.salaOrigem||`Setor Padrão`}</td>
                  <td>${e.dataAquisicao||`—`}</td>
                  <td>${e.valorAquisicao?`R$ ${e.valorAquisicao.toFixed(2)}`:`—`}</td>
                </tr>
                `).join(``)}
              </tbody>
            </table>
          </div>

          <!-- Informações Fiscais -->
          ${s&&!t.naturezaOperacao&&!t.cfop&&!t.valorTotal?``:`
          <div class="section-box">
            <div class="section-title">3. Informações Fiscais (Opcional)</div>
            <div class="grid-3">
              <div><strong>Natureza Op.:</strong> ${t.naturezaOperacao||`—`}</div>
              <div><strong>CFOP:</strong> ${t.cfop||`—`}</div>
              <div><strong>Valor Total:</strong> ${t.valorTotal?`R$ ${t.valorTotal.toLocaleString(`pt-BR`,{minimumFractionDigits:2})}`:`—`}</div>
            </div>
          </div>
          `}
        </div>

        <div class="signatures">
          <div class="sig-box">
            Cedente / Emitente<br>
            <strong>${t.cedenteNome||`Emitente`}</strong>
          </div>
          <div class="sig-box">
            Receptor / Recebedor<br>
            <strong>${t.receptorNome||`Recebedor`}</strong>
          </div>
          <div class="sig-box">
            Autorizado por (Patrimônio / Diretoria)<br>
            <strong>Setor de Patrimônio — Clube Dores</strong>
          </div>
        </div>
      </div>
    </body>
    </html>
  `,d=window.open(``,`_blank`);d&&(d.document.write(u),d.document.close())}async function s(e){let t=``;try{let e=typeof window<`u`?window.location.origin:``,n=await fetch(`${e}/logo-dores.png`);if(n.ok){let e=await n.blob();t=await new Promise(t=>{let n=new FileReader;n.onloadend=()=>t(n.result),n.readAsDataURL(e)})}}catch{}let n=[...e.itens];for(;n.length<6;)n.push({id:`empty-${n.length}`,descricao:``,quantidade:0,valorUnitario:void 0});let r=e.decisao===`aprovado`,i=e.decisao===`reprovado`,[a,o,s]=e.dataSolicitacao.split(`-`),c=s&&o&&a?`${s}/${o}/${a}`:e.dataSolicitacao,l=`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Solicitação de Aprovação de Compra - ${e.numeroDocumento}</title>
      <style>
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        @page { size: A4 portrait; margin: 0; }
        body { font-family: Arial, Helvetica, sans-serif; color: #000; margin: 0; padding: 0; background-color: #fff; width: 210mm; }
        .print-page {
          width: 210mm;
          height: 296mm;
          max-height: 296mm;
          box-sizing: border-box;
          overflow: hidden;
          padding: 8mm 13mm;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        header { border-bottom: none; padding-bottom: 0; margin-bottom: 3px; display: flex; justify-content: space-between; align-items: center; }
        .logo-title { display: flex; align-items: center; gap: 14px; }
        .logo-title img { height: 62px; width: auto; object-fit: contain; }
        .title-container { text-align: center; flex: 1; }
        h1 { font-size: 18px; font-weight: bold; color: #000; margin: 0 0 2px 0; text-transform: uppercase; }
        .subtitle { font-size: 14px; font-weight: bold; color: #000; text-align: center; margin-bottom: 5px; text-transform: uppercase; text-decoration: underline; }
        .meta { font-size: 13px; font-weight: bold; color: #000; text-align: right; margin-bottom: 3px; }
        .section-title { font-size: 11px; font-weight: bold; color: #000; background-color: #e5e7eb; border: 1.5px solid #000; padding: 2.5px 7px; margin: 4px 0 2px 0; text-transform: uppercase; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 3px; }
        th, td { border: 1.5px solid #000; padding: 4.5px 9px; text-align: left; font-size: 13px; line-height: 1.2; }
        th { background-color: #e5e7eb; color: #000; font-weight: bold; text-transform: uppercase; }
        .empty-row td { height: 18px; }
        .decision-container { margin-top: 5px; page-break-inside: avoid; }
        .decision-title { font-size: 13px; font-weight: bold; color: #000; margin-bottom: 3px; text-transform: uppercase; }
        .checkbox-row { display: flex; justify-content: space-between; font-weight: bold; font-size: 13px; color: #000; }
        .signatures { margin-top: 24px; display: flex; justify-content: space-between; page-break-inside: avoid; }
        .sig-box { width: 46%; border-top: 1.5px solid #000; text-align: center; padding-top: 4px; font-size: 12.5px; font-weight: bold; color: #000; }
        @media print {
          body { padding: 0; background: #fff; }
          button { display: none !important; }
        }
      </style>
    </head>
    <body>
      <div style="text-align: right; margin-bottom: 8px;">
        <button onclick="window.print()" style="background: #0f5132; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: bold; cursor: pointer;">Imprimir / Salvar PDF</button>
      </div>

      <div class="print-page">
        <div>
          <header>
            <div class="logo-title">
              ${t?`<img src="${t}" alt="Clube Dores">`:``}
            </div>
            <div class="title-container">
              <h1>CLUBE RECREATIVO DORES</h1>
            </div>
          </header>

          <div class="subtitle">SOLICITAÇÃO DE APROVAÇÃO DE COMPRA</div>
          <div class="meta">Documento interno Nº: <strong>${e.numeroDocumento}</strong></div>

          <div style="font-size: 12.5px; margin-bottom: 5px; line-height: 1.2;">
            A/C Comissão Administrativa do Clube Recreativo Dores.<br>
            Pelo presente documento interno, venho solicitar a aprovação do orçamento em anexo, para compra do produto abaixo discriminado:
          </div>

          <div class="section-title">IDENTIFICAÇÃO DOS ITENS SOLICITADOS</div>
          <table>
            <thead>
              <tr>
                <th style="width: 82%;">IDENTIFICAÇÃO PRODUTO</th>
                <th style="width: 18%; text-align: center;">QTD</th>
              </tr>
            </thead>
            <tbody>
              ${n.map((t,n)=>{let r=n>=e.itens.length;return`
                  <tr class="${r?`empty-row`:``}">
                    <td>${r?`&nbsp;`:t.descricao}</td>
                    <td style="text-align: center;">${r||t.quantidade===0?``:t.quantidade}</td>
                  </tr>
                `}).join(``)}
            </tbody>
          </table>

          <div class="section-title">INFORMAÇÕES ADICIONAIS</div>
          <table>
            <tr>
              <th style="width: 38%;">Local de aplicação</th>
              <td>${e.localAplicacao}</td>
            </tr>
            <tr>
              <th>Filial</th>
              <td>${e.filial}</td>
            </tr>
            <tr>
              <th>Fornecedor</th>
              <td>${e.fornecedor}</td>
            </tr>
            <tr>
              <th>Valor</th>
              <td><strong style="font-size: 13px; white-space: nowrap;">R$ ${e.valorTotal.toLocaleString(`pt-BR`,{minimumFractionDigits:2})}</strong></td>
            </tr>
            <tr>
              <th>Data</th>
              <td>${c}</td>
            </tr>
            <tr>
              <th>Justificativa</th>
              <td style="height: 38px; vertical-align: top;">${e.justificativa||`—`}</td>
            </tr>
          </table>
        </div>

        <div>
          <div class="signatures">
            <div class="sig-box">
              Assinatura do responsável pelo pedido<br>
              <span style="font-weight: normal; font-size: 12px;">${e.responsavelPedido}</span>
            </div>
            <div class="sig-box">
              Comissão Administrativa / Diretoria
            </div>
          </div>

          <div class="decision-container" style="margin-top: 15px;">
            <div class="decision-title">Decisão da comissão Administrativa</div>
            <div class="checkbox-row">
              <div>( ${r?`X`:`&nbsp; &nbsp;`} ) Aprovado conforme orçamento</div>
              <div>( ${i?`X`:`&nbsp; &nbsp;`} ) Não aprovado</div>
              <div>( &nbsp; &nbsp; ) Reprovado</div>
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `,u=window.open(``,`_blank`);u&&(u.document.write(l),u.document.close())}export{s as a,o as i,a as n,n as o,i as r,t as s,r as t};