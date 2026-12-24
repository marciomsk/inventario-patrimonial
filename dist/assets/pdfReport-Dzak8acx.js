import{n as e}from"./format-CPM7wwbh.js";function t(t){let{room:n,assets:r,states:i,sessionId:a}=t,o=r.filter(e=>!(!(n.id?e.roomId===n.id:e.localOriginal===n.label)||n.codigo&&e.plaqueta.trim()===n.codigo.trim())).sort((e,t)=>e.plaqueta.localeCompare(t.plaqueta,`pt-BR`)),s=o.filter(e=>!e.baixado),c=o.filter(e=>e.baixado).length,l=s.length,u=s.filter(e=>a&&i.get(e.id)?.conferido).length,d=l-u,f=l===0?0:Math.round(u/l*100),p=e(new Date().toISOString()),m=`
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
  `;for(let e of o){let t=a?i.get(e.id):void 0,n=t?.conferido??!1,r=t?.divergente??!1,o=`pendente`,s=`PENDENTE`,c=`badge-pendente`,l=e.observacao??``;e.baixado?(o=`baixado`,s=`BAIXADO`,c=`badge-baixado`,l=e.motivoBaixa?`Baixado: ${e.motivoBaixa}`:`Baixado`):n&&(r?(o=`divergente`,s=`DIVERGENTE`,c=`badge-divergente`,l=`Encontrado em ${t?.ultimoEvento?.localBipagem??`outro local`}`):(o=`conferido`,s=`CONFERIDO`,c=`badge-conferido`)),m+=`
      <tr class="${o}">
        <td style="font-family: monospace; font-weight: bold;">${e.plaqueta}</td>
        <td class="desc">${e.descricao}</td>
        <td><span class="badge ${c}">${s}</span></td>
        <td>${l}</td>
      </tr>
    `}m+=`
        </tbody>
      </table>

      <div class="signatures">
        <div class="sig-box">
          Assinatura do Responsável pelo Setor
        </div>
        <div class="sig-box">
          Assinatura da Gestão de Patrimônio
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
  `,l=window.open(``,`_blank`);l&&(l.document.write(c),l.document.close())}async function o(e){let{notice:t}=e,n=``;try{let e=typeof window<`u`?window.location.origin:``,t=await fetch(`${e}/logo-dores.png`);if(t.ok){let e=await t.blob();n=await new Promise(t=>{let n=new FileReader;n.onloadend=()=>t(n.result),n.readAsDataURL(e)})}}catch{}let r=t.tipoMovimentacao,i=r===`AQUISICAO`,a=r===`TRANSFERENCIA`,o=r===`REMESSA_CONSERTO`,s=r===`BAIXA`,c=`MOVIMENTAÇÃO DE BENS`;i?c=`COMUNICAÇÃO DE AQUISIÇÃO DE BENS`:a?c=`COMUNICAÇÃO DE TRANSFERÊNCIA DE BENS`:o?c=`REMESSA DE EQUIPAMENTO PARA CONSERTO`:s&&(c=`BAIXA PATRIMONIAL DE BENS`);let l=`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>CMB Nº ${t.numeroCmb}</title>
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
        header { border-bottom: none; padding-bottom: 0; margin-bottom: 4px; display: flex; justify-content: space-between; align-items: center; }
        .logo-title { display: flex; align-items: center; gap: 14px; }
        .logo-title img { height: 60px; width: auto; object-fit: contain; }
        .title-container { text-align: center; flex: 1; }
        h1 { font-size: 17px; font-weight: bold; color: #000; margin: 0 0 2px 0; text-transform: uppercase; }
        .subtitle { font-size: 13px; font-weight: bold; color: #000; text-align: center; margin-bottom: 6px; text-transform: uppercase; text-decoration: underline; }
        .meta { font-size: 12.5px; font-weight: bold; color: #000; text-align: right; margin-bottom: 4px; }
        .section-title { font-size: 10.5px; font-weight: bold; color: #000; background-color: #e5e7eb; border: 1.5px solid #000; padding: 2px 6px; margin: 4px 0 2px 0; text-transform: uppercase; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 4px; }
        th, td { border: 1.5px solid #000; padding: 4px 8px; text-align: left; font-size: 11.5px; line-height: 1.2; }
        th { background-color: #e5e7eb; color: #000; font-weight: bold; }
        .signatures { margin-top: 15px; display: flex; justify-content: space-between; page-break-inside: avoid; }
        .sig-box { width: 46%; border-top: 1.5px solid #000; text-align: center; padding-top: 4px; font-size: 11.5px; font-weight: bold; color: #000; }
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
              ${n?`<img src="${n}" alt="Clube Dores">`:``}
            </div>
            <div class="title-container">
              <h1>CLUBE RECREATIVO DORES</h1>
            </div>
          </header>

          <div class="subtitle">${c}</div>
          <div class="meta">Comunicação de Movimentação (CMB) Nº: <strong>${t.numeroCmb}</strong> &nbsp;|&nbsp; Data: <strong>${t.dataEmissao}</strong></div>

          <div class="section-title">ORIGEM E DESTINO</div>
          <table>
            <tr>
              <th style="width: 25%;">Local de Origem</th>
              <td>${t.localOrigem} ${t.salaOrigem?`(${t.salaOrigem})`:``}</td>
            </tr>
            ${a?`
            <tr>
              <th>Local de Destino</th>
              <td>${t.localDestino??`—`} ${t.salaDestino?`(${t.salaDestino})`:``} (${t.tipoTransferencia??`Definitiva`})</td>
            </tr>
            `:``}
            ${o?`
            <tr>
              <th>Fornecedor / Oficina</th>
              <td>${t.fornecedor??`—`} ${t.cnpjCpfFornecedor?`(CNPJ/CPF: ${t.cnpjCpfFornecedor})`:``}</td>
            </tr>
            <tr>
              <th>Justificativa / Defeito</th>
              <td>${t.justificativaConserto??`—`}</td>
            </tr>
            `:``}
            ${s?`
            <tr>
              <th>Motivo da Baixa</th>
              <td>${t.motivoBaixa??`—`} ${t.justificativaDestinoBaixa?`- ${t.justificativaDestinoBaixa}`:``}</td>
            </tr>
            `:``}
          </table>

          <div class="section-title">RELAÇÃO DE BENS MOVIMENTADOS</div>
          <table>
            <thead>
              <tr>
                <th style="width: 15%;">Plaqueta</th>
                <th style="width: 10%;">Qtd</th>
                <th>Descrição do Equipamento / Bem</th>
                <th style="width: 18%;">Valor (R$)</th>
              </tr>
            </thead>
            <tbody>
              ${t.itens&&t.itens.length>0?t.itens.map(e=>`
                <tr>
                  <td style="font-family: monospace; font-weight: bold;">${e.plaqueta}</td>
                  <td style="text-align: center;">${e.quantidade}</td>
                  <td>${e.descricao}</td>
                  <td style="text-align: right;">${e.valorAquisicao?`R$ ${e.valorAquisicao.toLocaleString(`pt-BR`,{minimumFractionDigits:2})}`:`—`}</td>
                </tr>
              `).join(``):`<tr><td colspan="4" style="text-align: center;">Nenhum item listado.</td></tr>`}
            </tbody>
          </table>

          ${t.naturezaOperacao||t.cfop?`
          <div class="section-title">INFORMAÇÕES FISCAIS</div>
          <table>
            <tr>
              <th style="width: 25%;">Natureza da Operação</th>
              <td>${t.naturezaOperacao??`—`} (CFOP: ${t.cfop??`—`})</td>
            </tr>
            <tr>
              <th>Valor Total / ICMS</th>
              <td>Total: R$ ${(t.valorTotal??0).toLocaleString(`pt-BR`,{minimumFractionDigits:2})} &nbsp;|&nbsp; Base ICMS: R$ ${(t.baseCalculo??0).toLocaleString(`pt-BR`,{minimumFractionDigits:2})} &nbsp;|&nbsp; ICMS: R$ ${(t.valorIcms??0).toLocaleString(`pt-BR`,{minimumFractionDigits:2})}</td>
            </tr>
          </table>
          `:``}
        </div>

        <div class="signatures">
          <div class="sig-box">
            ${t.cedenteNome||`Responsável pela Origem / Cedente`}
          </div>
          <div class="sig-box">
            ${t.receptorNome||`Responsável pelo Destino / Receptor`}
          </div>
        </div>
      </div>
    </body>
    </html>
  `,u=window.open(``,`_blank`);u&&(u.document.write(l),u.document.close())}async function s(e){let t=``;try{let e=typeof window<`u`?window.location.origin:``,n=await fetch(`${e}/logo-dores.png`);if(n.ok){let e=await n.blob();t=await new Promise(t=>{let n=new FileReader;n.onloadend=()=>t(n.result),n.readAsDataURL(e)})}}catch{}let n=e.decisao===`aprovado`,r=e.decisao===`reprovado`,i=e.dataSolicitacao?e.dataSolicitacao.substring(0,10).split(`-`).reverse().join(`/`):e.dataSolicitacao,a=`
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
        th { background-color: #e5e7eb; color: #000; width: 38%; font-weight: bold; }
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
          <div class="meta">Documento Nº: <strong>${e.numeroDocumento}</strong> &nbsp;|&nbsp; Data: <strong>${i}</strong></div>

          <div style="font-size: 12.5px; margin-bottom: 5px; line-height: 1.2;">
            A/C Comissão Administrativa / Diretoria do Clube Recreativo Dores.<br>
            Solicito a aprovação de compra/orçamento para atendimento ao setor/filial abaixo discriminado:
          </div>

          <div class="section-title">DADOS DO PEDIDO DE COMPRA</div>
          <table>
            <tr>
              <th>Local / Aplicação</th>
              <td><strong>${e.localAplicacao}</strong> (Responsável: ${e.responsavelPedido})</td>
            </tr>
            <tr>
              <th>Filial</th>
              <td>${e.filial}</td>
            </tr>
            <tr>
              <th>Fornecedor Proposto</th>
              <td>${e.fornecedor}</td>
            </tr>
            <tr>
              <th>Descrição do Item / Material</th>
              <td>${e.itens.map(e=>`${e.quantidade}x ${e.descricao}`).join(`; `)}</td>
            </tr>
            <tr>
              <th>Valor Total Estimado</th>
              <td><strong style="font-size: 13.5px;">R$ ${e.valorTotal.toLocaleString(`pt-BR`,{minimumFractionDigits:2})}</strong></td>
            </tr>
            <tr>
              <th>Justificativa da Compra</th>
              <td>${e.justificativa}</td>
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
              <div>( ${n?`X`:`&nbsp; &nbsp;`} ) Aprovado conforme orçamento</div>
              <div>( ${r?`X`:`&nbsp; &nbsp;`} ) Não aprovado</div>
              <div>( &nbsp; &nbsp; ) Reprovado</div>
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `,o=window.open(``,`_blank`);o&&(o.document.write(a),o.document.close())}async function c(e){let t=``;try{let e=typeof window<`u`?window.location.origin:``,n=await fetch(`${e}/logo-dores.png`);if(n.ok){let e=await n.blob();t=await new Promise(t=>{let n=new FileReader;n.onloadend=()=>t(n.result),n.readAsDataURL(e)})}}catch{}let n=e.tipoDoacao===`INTERNA`,r=!n&&e.beneficiarioNome&&e.beneficiarioNome.trim()&&e.beneficiarioNome.trim().toLowerCase()!==e.declarantesNome.trim().toLowerCase(),i=n||!r?`Eu, <strong>${e.declarantesNome||`—`}</strong>, portador(a) do CPF: <strong>${e.declaranteCpf||`—`}</strong> e Código/Matrícula: <strong>${e.declaranteCodigo||`—`}</strong>, declaro para os devidos fins de direito e controle patrimonial ter recebido em doação do <strong>Clube Recreativo Dores</strong> os bens abaixo descritos, assumindo a inteira responsabilidade pela guarda, conservação e destinação dos itens relacionados.`:`Eu, <strong>${e.declarantesNome||`—`}</strong>, portador(a) do CPF: <strong>${e.declaranteCpf||`—`}</strong> e Código/Matrícula: <strong>${e.declaranteCodigo||`—`}</strong>, declaro para os devidos fins de direito e controle patrimonial ter recebido os bens abaixo descritos, doados pelo <strong>Clube Recreativo Dores</strong> para o(a) beneficiário(a) <strong>${e.beneficiarioNome}</strong> (CNPJ/CPF: ${e.beneficiarioCnpjCpf||`—`}), assumindo a inteira responsabilidade pela guarda, conservação e destinação dos itens relacionados.`,a=`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Declaração de Recebimento de Doação — Clube Recreativo Dores</title>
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
          padding: 10mm 15mm;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        header { border-bottom: none; padding-bottom: 0; margin-bottom: 6px; display: flex; justify-content: space-between; align-items: center; }
        .logo-title { display: flex; align-items: center; gap: 14px; }
        .logo-title img { height: 60px; width: auto; object-fit: contain; }
        .title-container { text-align: center; flex: 1; }
        h1 { font-size: 16px; font-weight: bold; color: #000; margin: 0 0 2px 0; text-transform: uppercase; }
        .subtitle { font-size: 13px; font-weight: bold; color: #000; text-align: center; margin-bottom: 8px; text-transform: uppercase; text-decoration: underline; }
        .type-options { display: flex; justify-content: center; gap: 24px; font-size: 13px; font-weight: bold; margin-bottom: 8px; }
        .legal-text { font-size: 12px; line-height: 1.4; text-align: justify; margin-bottom: 8px; }
        .section-title { font-size: 11px; font-weight: bold; color: #000; background-color: #e5e7eb; border: 1.5px solid #000; padding: 2.5px 7px; margin: 6px 0 3px 0; text-transform: uppercase; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
        th, td { border: 1.5px solid #000; padding: 4px 8px; text-align: left; font-size: 11.5px; line-height: 1.2; }
        th { background-color: #e5e7eb; color: #000; font-weight: bold; }
        .date-location { font-size: 12.5px; font-weight: bold; text-align: right; margin: 10px 0; }
        .signatures-grid { margin-top: 15px; display: flex; flex-direction: column; gap: 22px; page-break-inside: avoid; }
        .sig-row { display: flex; justify-content: space-between; gap: 20px; }
        .sig-box { flex: 1; border-top: 1.5px solid #000; text-align: center; padding-top: 4px; font-size: 11.5px; font-weight: bold; color: #000; line-height: 1.2; }
        .sig-box small { font-weight: normal; font-size: 10.5px; display: block; color: #333; margin-top: 1px; }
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

          <div class="subtitle">DECLARAÇÃO DE RECEBIMENTO DE DOAÇÃO</div>

          <div class="type-options">
            <div>${n?`[ X ]`:`[ &nbsp; ]`} <strong>Interna</strong></div>
            <div>${n?`[ &nbsp; ]`:`[ X ]`} <strong>Externa</strong></div>
          </div>

          <div class="legal-text">
            ${i}
          </div>

          <div class="section-title">RELAÇÃO DE BENS DOADOS</div>
          <table>
            <thead>
              <tr>
                <th style="width: 25%;">Plaqueta / ID</th>
                <th>Descrição do Equipamento / Bem</th>
              </tr>
            </thead>
            <tbody>
              ${e.itens&&e.itens.length>0?e.itens.map(e=>`
                    <tr>
                      <td style="font-family: monospace; font-weight: bold;">${e.plaqueta||`—`}</td>
                      <td>${e.descricao||`—`}</td>
                    </tr>
                  `).join(``):`<tr><td colspan="2" style="text-align: center; color: #666;">Nenhum bem informado nesta declaração.</td></tr>`}
            </tbody>
          </table>

          <div class="date-location">
            ${e.dataEmissao}
          </div>
        </div>

        <div class="signatures-grid">
          <div class="sig-box">
            ${e.patrimonio.nome}<br>
            <small>Cargo: ${e.patrimonio.cargo}</small>
            <strong style="display: block; margin-top: 3px; font-size: 11px;">Responsável pelo Patrimônio</strong>
          </div>
          <div class="sig-row">
            <div class="sig-box">
              ${e.entrega.nome}<br>
              <small>Cargo: ${e.entrega.cargo}</small>
              <strong style="display: block; margin-top: 3px; font-size: 11px;">Responsável pela Entrega</strong>
            </div>
            <div class="sig-box">
              ${e.recebimento.nome}<br>
              <small>Cargo: ${e.recebimento.cargo}</small>
              <strong style="display: block; margin-top: 3px; font-size: 11px;">Responsável pelo Recebimento</strong>
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `,o=window.open(``,`_blank`);o&&(o.document.write(a),o.document.close())}export{o as a,t as c,i,r as n,s as o,a as r,n as s,c as t};