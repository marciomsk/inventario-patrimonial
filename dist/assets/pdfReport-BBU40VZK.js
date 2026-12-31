import{v as C}from"./index-DuoSRE14.js";function k(o){var v;const{room:t,assets:l,states:g,sessionId:x}=o,b=l.filter(s=>!(!(t.id?s.roomId===t.id:s.localOriginal===t.label)||t.codigo&&s.plaqueta.trim()===t.codigo.trim())).sort((s,e)=>s.plaqueta.localeCompare(e.plaqueta,"pt-BR")),p=b.filter(s=>!s.baixado),m=b.filter(s=>s.baixado).length,r=p.length,a=p.filter(s=>{var e;return x&&((e=g.get(s.id))==null?void 0:e.conferido)}).length,d=r-a,i=r===0?0:Math.round(a/r*100),u=C(new Date().toISOString());let n=`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Laudo de Inventário - ${t.label}</title>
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
          <div class="meta">Sistema de Inventário Patrimonial · Gerado em ${u}</div>
        </div>
        <div style="text-align: right;">
          <strong>Setor / Sala:</strong> ${t.label}<br>
          <strong>Código:</strong> ${t.codigo??"—"} · <strong>Filial:</strong> ${t.filial??"Filial 1"}
        </div>
      </header>

      <div class="box">
        <div>
          <p><strong>Responsável pelo Setor:</strong> ${t.responsavel||"Não informado"}</p>
          <p><strong>Bens Ativos:</strong> ${r} · Conferidos: ${a} · Pendentes: ${d} ${m>0?`· Baixados: ${m}`:""}</p>
        </div>
        <div style="text-align: right; font-size: 15px;">
          <strong>Taxa de Cobertura:</strong> <span style="color: #0f5132; font-size: 18px; font-weight: bold;">${i}%</span>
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
  `;for(const s of b){const e=x?g.get(s.id):void 0,h=(e==null?void 0:e.conferido)??!1,R=(e==null?void 0:e.divergente)??!1;let y="pendente",c="PENDENTE",f="badge-pendente",$=s.observacao??"";s.baixado?(y="baixado",c="BAIXADO",f="badge-baixado",$=s.motivoBaixa?`Baixado: ${s.motivoBaixa}`:"Baixado"):h&&(R?(y="divergente",c="DIVERGENTE",f="badge-divergente",$=`Encontrado em ${((v=e==null?void 0:e.ultimoEvento)==null?void 0:v.localBipagem)??"outro local"}`):(y="conferido",c="CONFERIDO",f="badge-conferido")),n+=`
      <tr class="${y}">
        <td style="font-family: monospace; font-weight: bold;">${s.plaqueta}</td>
        <td class="desc">${s.descricao}</td>
        <td><span class="badge ${f}">${c}</span></td>
        <td>${$}</td>
      </tr>
    `}n+=`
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
  `;const w=window.open("","_blank");w&&(w.document.write(n),w.document.close())}function S(o){const{responsavel:t,rooms:l,assets:g,states:x,sessionId:b}=o,p=l.filter(d=>{var i;return((i=d.responsavel)==null?void 0:i.trim().toLowerCase())===t.trim().toLowerCase()}),m=C(new Date().toISOString());let r=`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Relatório por Responsável - ${t}</title>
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
          <div class="meta">Sistema de Inventário Patrimonial · Gerado em ${m}</div>
        </div>
        <div style="text-align: right;">
          <strong>Responsável:</strong> ${t}<br>
          <strong>Setores Vinculados:</strong> ${p.length}
        </div>
      </header>
  `;for(const d of p){const i=g.filter(e=>!(!(d.id?e.roomId===d.id:e.localOriginal===d.label)||d.codigo&&e.plaqueta.trim()===d.codigo.trim())).sort((e,h)=>e.plaqueta.localeCompare(h.plaqueta,"pt-BR")),u=i.filter(e=>!e.baixado),n=u.length,w=u.filter(e=>{var h;return b&&((h=x.get(e.id))==null?void 0:h.conferido)}).length,v=n-w,s=n===0?0:Math.round(w/n*100);r+=`
      <h2>Setor: ${d.label} (Ativos: ${n} · Conferidos: ${w} · Pendentes: ${v} · Cobertura: ${s}%)</h2>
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
    `;for(const e of i){const h=b?x.get(e.id):void 0,R=(h==null?void 0:h.conferido)??!1,y=(h==null?void 0:h.divergente)??!1;let c="PENDENTE",f="badge-pendente",$=e.observacao??"";e.baixado?(c="BAIXADO",f="badge-baixado",$=e.motivoBaixa?`Baixado: ${e.motivoBaixa}`:"Baixado"):R&&(y?(c="DIVERGENTE",f="badge-divergente"):(c="CONFERIDO",f="badge-conferido")),r+=`
        <tr>
          <td style="font-family: monospace; font-weight: bold;">${e.plaqueta}</td>
          <td class="desc">${e.descricao||"Sem descrição"}</td>
          <td><span class="badge ${f}">${c}</span></td>
          <td>${$}</td>
        </tr>
      `}r+=`
        </tbody>
      </table>
    `}r+=`
      <div class="signatures">
        <div class="sig-box">
          Assinatura do Responsável<br>
          <strong>${t}</strong>
        </div>
        <div class="sig-box">
          Assinatura do Auditor / Inventariante<br>
          <strong>Equipe de Patrimônio</strong>
        </div>
      </div>
    </body>
    </html>
  `;const a=window.open("","_blank");a&&(a.document.write(r),a.document.close())}function I(o){const{filial:t,rooms:l,assets:g,states:x,sessionId:b,onlyPending:p}=o,m=t==="Todas"?l:l.filter(n=>(n.filial??"Filial 1")===t),r=C(new Date().toISOString()),a=m.map(n=>{const v=g.filter(c=>!(!(n.id?c.roomId===n.id:c.localOriginal===n.label)||n.codigo&&c.plaqueta.trim()===n.codigo.trim())).sort((c,f)=>c.plaqueta.localeCompare(f.plaqueta,"pt-BR")).filter(c=>!c.baixado);let s=v;p&&(s=v.filter(c=>{const f=b?x.get(c.id):void 0;return!((f==null?void 0:f.conferido)??!1)}));const e=v.length,h=v.filter(c=>{var f;return b&&((f=x.get(c.id))==null?void 0:f.conferido)}).length,R=e-h,y=e===0?0:Math.round(h/e*100);return{room:n,roomAssets:s,total:e,conferidos:h,pendentes:R,percentual:y}}).filter(n=>p?n.roomAssets.length>0:!0),d=p?`RELATÓRIO DE PENDÊNCIAS POR FILIAL — ${t}`:"Relatório Consolidado por Filial";let i=`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Relatório por Filial - ${t}</title>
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
          <h1>${d}</h1>
          <div class="meta">Sistema de Inventário Patrimonial · Gerado em ${r} ${p?"· Filtro: Somente itens pendentes":""}</div>
        </div>
        <div style="text-align: right;">
          <strong>Filial:</strong> ${t}<br>
          <strong>Total de Setores:</strong> ${a.length}
        </div>
      </header>
  `;for(const n of a){const{room:w,roomAssets:v,total:s,conferidos:e,pendentes:h,percentual:R}=n;i+=`
      <h2>Setor: ${w.label} ${w.responsavel?`(Resp: ${w.responsavel})`:""} — [Ativos: ${s} | Conf: ${e} | Pend: ${h} | Cobertura: ${R}%]</h2>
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
    `;for(const y of v){const c=b?x.get(y.id):void 0,f=(c==null?void 0:c.conferido)??!1,$=(c==null?void 0:c.divergente)??!1;let D="PENDENTE",A="badge-pendente",E=y.observacao??"";y.baixado?(D="BAIXADO",A="badge-baixado",E=y.motivoBaixa?`Baixado: ${y.motivoBaixa}`:"Baixado"):f&&($?(D="DIVERGENTE",A="badge-divergente"):(D="CONFERIDO",A="badge-conferido")),i+=`
        <tr>
          <td style="font-family: monospace; font-weight: bold;">${y.plaqueta}</td>
          <td class="desc">${y.descricao||"Sem descrição"}</td>
          <td><span class="badge ${A}">${D}</span></td>
          <td>${E}</td>
        </tr>
      `}i+=`
        </tbody>
      </table>
    `}i+=`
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
  `;const u=window.open("","_blank");u&&(u.document.write(i),u.document.close())}async function P(o){const{maintenance:t,asset:l,room:g,pastCount:x,totalPastSpent:b}=o;let p="";try{const u=typeof window<"u"?window.location.origin:"",n=await fetch(`${u}/logo-dores.png`);if(n.ok){const w=await n.blob();p=await new Promise(v=>{const s=new FileReader;s.onloadend=()=>v(s.result),s.readAsDataURL(w)})}}catch{}const m=t.valorBemNovo??0,r=b+t.valorOrcado,a=m>0?Math.round(r/m*100):0,d=`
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
              ${p?`<img src="${p}" alt="Clube Dores">`:""}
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
              <td><strong>${(l==null?void 0:l.descricao)??"Equipamento / Plaqueta "+t.plaqueta}</strong></td>
            </tr>
            <tr>
              <th>Número do patrimônio (identificação)</th>
              <td style="font-family: monospace; font-weight: bold; font-size: 13px;">${t.plaqueta}</td>
            </tr>
            <tr>
              <th>Setor a qual está alocado</th>
              <td>${(g==null?void 0:g.label)??(l==null?void 0:l.localOriginal)??"Não informado"}</td>
            </tr>
            <tr>
              <th>Manutenção proposta</th>
              <td>${t.manutencaoProposta}</td>
            </tr>
            <tr class="highlight-row">
              <th>Valor do Conserto</th>
              <td><strong style="font-size: 13px; white-space: nowrap;">R$ ${t.valorOrcado.toLocaleString("pt-BR",{minimumFractionDigits:2})}</strong> (Peças: <span style="white-space: nowrap;">R$ ${t.valorPecas.toLocaleString("pt-BR",{minimumFractionDigits:2})}</span> | Serviços: <span style="white-space: nowrap;">R$ ${t.valorServicos.toLocaleString("pt-BR",{minimumFractionDigits:2})}</span>)</td>
            </tr>
          </table>

          <div class="section-title">INFORMAÇÕES ADICIONAIS</div>
          <table>
            <tr>
              <th>Data da aquisição</th>
              <td>${(l==null?void 0:l.dataAquisicao)||"Não informada"}</td>
            </tr>
            <tr>
              <th>Quantidade de consertos já realizadas</th>
              <td>${x} manutenção(ões) registrada(s)</td>
            </tr>
            <tr>
              <th>Valor já gasto em consertos</th>
              <td>
                <div class="inline-split">
                  <span>R$ ${b.toLocaleString("pt-BR",{minimumFractionDigits:2})}</span>
                  <span style="text-align: right;">Acumulado com atual: <strong style="white-space: nowrap;">R$ ${r.toLocaleString("pt-BR",{minimumFractionDigits:2})}</strong></span>
                </div>
              </td>
            </tr>
            <tr>
              <th>Valor de compra de bem equivalente novo</th>
              <td>${m>0?`<span style="white-space: nowrap;">R$ ${m.toLocaleString("pt-BR",{minimumFractionDigits:2})}</span> (Já gastos <strong style="color: #000;">${a}%</strong> do valor de um bem novo)`:"Não informado"}</td>
            </tr>
            <tr>
              <th>Responsável do setor</th>
              <td>${(g==null?void 0:g.responsavel)||"Não informado"}</td>
            </tr>
            <tr>
              <th>Fornecedor</th>
              <td>${t.fornecedor} ${t.codigoFornecedor?`(Cód. ${t.codigoFornecedor})`:""}</td>
            </tr>
            <tr>
              <th>Ordem de compra serviços</th>
              <td>
                <div class="inline-split">
                  <span>OC: <strong>${t.ocServicos||"—"}</strong></span>
                  <span>NF Serviços: <strong>${t.nfServicos||"—"}</strong></span>
                </div>
              </td>
            </tr>
            <tr>
              <th>Ordem de compra produtos</th>
              <td>
                <div class="inline-split">
                  <span>OC: <strong>${t.ocProdutos||"—"}</strong></span>
                  <span>NF Peças: <strong>${t.nfPecas||"—"}</strong></span>
                </div>
              </td>
            </tr>
          </table>

          ${t.observacoes?`<p style="margin: 3px 0; font-size: 12.5px;"><strong>Observações:</strong> ${t.observacoes}</p>`:""}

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
  `,i=window.open("","_blank");i&&(i.document.write(d),i.document.close())}async function z(o,t,l){let g="";try{const a=typeof window<"u"?window.location.origin:"",d=await fetch(`${a}/logo-dores.png`);if(d.ok){const i=await d.blob();g=await new Promise(u=>{const n=new FileReader;n.onloadend=()=>u(n.result),n.readAsDataURL(i)})}}catch{}const x=C(new Date().toISOString()),b=o.reduce((a,d)=>a+d.valorOrcado,0),p={EM_APROVACAO:"Em Aprovação",APROVADO_CONSERTO:"Em Conserto (Aprovado)",APROVADO_TROCA:"Aprovado Troca",CONCLUIDO:"Concluído",REPROVADO:"Reprovado"},m=`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>${t}</title>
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
              ${g?`<img src="${g}" alt="Clube Dores">`:""}
              <div>
                <h1>CLUBE RECREATIVO DORES</h1>
                <div style="font-size: 11px; font-weight: bold;">CONTROLE DE PATRIMÔNIO</div>
              </div>
            </div>
            <div class="meta">Gerado em: ${x}</div>
          </header>

          <div class="subtitle">${t}</div>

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
              ${o.length===0?`
                <tr>
                  <td colspan="8" style="text-align: center; padding: 12px;">Nenhum registro encontrado para o filtro selecionado.</td>
                </tr>
              `:o.map(a=>{const d=l.get(a.assetId??""),i=(d==null?void 0:d.descricao)||"Equipamento externo",u=a.dataSolicitacao?a.dataSolicitacao.substring(0,10).split("-").reverse().join("/"):"—",n=p[a.status]||a.status;return`
                  <tr>
                    <td><strong>${a.numeroDocumento}</strong></td>
                    <td>${u}</td>
                    <td style="font-family: monospace; font-weight: bold;">${a.plaqueta}</td>
                    <td>${i}</td>
                    <td>${a.fornecedor}</td>
                    <td>${a.manutencaoProposta}</td>
                    <td style="text-align: right; white-space: nowrap;">R$ ${a.valorOrcado.toLocaleString("pt-BR",{minimumFractionDigits:2})}</td>
                    <td>${n}</td>
                  </tr>
                `}).join("")}
            </tbody>
            ${o.length>0?`
            <tfoot>
              <tr class="total-row">
                <td colspan="6" style="text-align: right;">TOTAL (${o.length} itens):</td>
                <td style="text-align: right; white-space: nowrap;">R$ ${b.toLocaleString("pt-BR",{minimumFractionDigits:2})}</td>
                <td></td>
              </tr>
            </tfoot>
            `:""}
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
  `,r=window.open("","_blank");r&&(r.document.write(m),r.document.close())}async function B(o){const{notice:t}=o;let l="";try{const i=typeof window<"u"?window.location.origin:"",u=await fetch(`${i}/logo-dores.png`);if(u.ok){const n=await u.blob();l=await new Promise(w=>{const v=new FileReader;v.onloadend=()=>w(v.result),v.readAsDataURL(n)})}}catch{}const g=t.tipoMovimentacao,x=g==="AQUISICAO",b=g==="TRANSFERENCIA",p=g==="REMESSA_CONSERTO",m=g==="BAIXA";let r="MOVIMENTAÇÃO DE BENS";x?r="COMUNICAÇÃO DE AQUISIÇÃO DE BENS":b?r="COMUNICAÇÃO DE TRANSFERÊNCIA DE BENS":p?r="REMESSA DE EQUIPAMENTO PARA CONSERTO":m&&(r="BAIXA PATRIMONIAL DE BENS");const a=`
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
              ${l?`<img src="${l}" alt="Clube Dores">`:""}
            </div>
            <div class="title-container">
              <h1>CLUBE RECREATIVO DORES</h1>
            </div>
          </header>

          <div class="subtitle">${r}</div>
          <div class="meta">Comunicação de Movimentação (CMB) Nº: <strong>${t.numeroCmb}</strong> &nbsp;|&nbsp; Data: <strong>${t.dataEmissao}</strong></div>

          <div class="section-title">ORIGEM E DESTINO</div>
          <table>
            <tr>
              <th style="width: 25%;">Local de Origem</th>
              <td>${t.localOrigem} ${t.salaOrigem?`(${t.salaOrigem})`:""}</td>
            </tr>
            ${b?`
            <tr>
              <th>Local de Destino</th>
              <td>${t.localDestino??"—"} ${t.salaDestino?`(${t.salaDestino})`:""} (${t.tipoTransferencia??"Definitiva"})</td>
            </tr>
            `:""}
            ${p?`
            <tr>
              <th>Fornecedor / Oficina</th>
              <td>${t.fornecedor??"—"} ${t.cnpjCpfFornecedor?`(CNPJ/CPF: ${t.cnpjCpfFornecedor})`:""}</td>
            </tr>
            <tr>
              <th>Justificativa / Defeito</th>
              <td>${t.justificativaConserto??"—"}</td>
            </tr>
            `:""}
            ${m?`
            <tr>
              <th>Motivo da Baixa</th>
              <td>${t.motivoBaixa??"—"} ${t.justificativaDestinoBaixa?`- ${t.justificativaDestinoBaixa}`:""}</td>
            </tr>
            `:""}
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
              ${t.itens&&t.itens.length>0?t.itens.map(i=>`
                <tr>
                  <td style="font-family: monospace; font-weight: bold;">${i.plaqueta}</td>
                  <td style="text-align: center;">${i.quantidade}</td>
                  <td>${i.descricao}</td>
                  <td style="text-align: right;">${i.valorAquisicao?`R$ ${i.valorAquisicao.toLocaleString("pt-BR",{minimumFractionDigits:2})}`:"—"}</td>
                </tr>
              `).join(""):'<tr><td colspan="4" style="text-align: center;">Nenhum item listado.</td></tr>'}
            </tbody>
          </table>

          ${t.naturezaOperacao||t.cfop?`
          <div class="section-title">INFORMAÇÕES FISCAIS</div>
          <table>
            <tr>
              <th style="width: 25%;">Natureza da Operação</th>
              <td>${t.naturezaOperacao??"—"} (CFOP: ${t.cfop??"—"})</td>
            </tr>
            <tr>
              <th>Valor Total / ICMS</th>
              <td>Total: R$ ${(t.valorTotal??0).toLocaleString("pt-BR",{minimumFractionDigits:2})} &nbsp;|&nbsp; Base ICMS: R$ ${(t.baseCalculo??0).toLocaleString("pt-BR",{minimumFractionDigits:2})} &nbsp;|&nbsp; ICMS: R$ ${(t.valorIcms??0).toLocaleString("pt-BR",{minimumFractionDigits:2})}</td>
            </tr>
          </table>
          `:""}
        </div>

        <div class="signatures">
          <div class="sig-box">
            ${t.cedenteNome||"Responsável pela Origem / Cedente"}
          </div>
          <div class="sig-box">
            ${t.receptorNome||"Responsável pelo Destino / Receptor"}
          </div>
        </div>
      </div>
    </body>
    </html>
  `,d=window.open("","_blank");d&&(d.document.write(a),d.document.close())}async function T(o){let t="";try{const m=typeof window<"u"?window.location.origin:"",r=await fetch(`${m}/logo-dores.png`);if(r.ok){const a=await r.blob();t=await new Promise(d=>{const i=new FileReader;i.onloadend=()=>d(i.result),i.readAsDataURL(a)})}}catch{}const l=o.decisao==="aprovado",g=o.decisao==="reprovado",x=o.dataSolicitacao?o.dataSolicitacao.substring(0,10).split("-").reverse().join("/"):o.dataSolicitacao,b=`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Solicitação de Aprovação de Compra - ${o.numeroDocumento}</title>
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
              ${t?`<img src="${t}" alt="Clube Dores">`:""}
            </div>
            <div class="title-container">
              <h1>CLUBE RECREATIVO DORES</h1>
            </div>
          </header>

          <div class="subtitle">SOLICITAÇÃO DE APROVAÇÃO DE COMPRA</div>
          <div class="meta">Documento Nº: <strong>${o.numeroDocumento}</strong> &nbsp;|&nbsp; Data: <strong>${x}</strong></div>

          <div style="font-size: 12.5px; margin-bottom: 5px; line-height: 1.2;">
            A/C Comissão Administrativa / Diretoria do Clube Recreativo Dores.<br>
            Solicito a aprovação de compra/orçamento para atendimento ao setor/filial abaixo discriminado:
          </div>

          <div class="section-title">DADOS DO PEDIDO DE COMPRA</div>
          <table>
            <tr>
              <th>Local / Aplicação</th>
              <td><strong>${o.localAplicacao}</strong> (Responsável: ${o.responsavelPedido})</td>
            </tr>
            <tr>
              <th>Filial</th>
              <td>${o.filial}</td>
            </tr>
            <tr>
              <th>Fornecedor Proposto</th>
              <td>${o.fornecedor}</td>
            </tr>
            <tr>
              <th>Descrição do Item / Material</th>
              <td>${o.itens.map(m=>`${m.quantidade}x ${m.descricao}`).join("; ")}</td>
            </tr>
            <tr>
              <th>Valor Total Estimado</th>
              <td><strong style="font-size: 13.5px;">R$ ${o.valorTotal.toLocaleString("pt-BR",{minimumFractionDigits:2})}</strong></td>
            </tr>
            <tr>
              <th>Justificativa da Compra</th>
              <td>${o.justificativa}</td>
            </tr>
          </table>
        </div>

        <div>
          <div class="signatures">
            <div class="sig-box">
              Assinatura do responsável pelo pedido<br>
              <span style="font-weight: normal; font-size: 12px;">${o.responsavelPedido}</span>
            </div>
            <div class="sig-box">
              Comissão Administrativa / Diretoria
            </div>
          </div>

          <div class="decision-container" style="margin-top: 15px;">
            <div class="decision-title">Decisão da comissão Administrativa</div>
            <div class="checkbox-row">
              <div>( ${l?"X":"&nbsp; &nbsp;"} ) Aprovado conforme orçamento</div>
              <div>( ${g?"X":"&nbsp; &nbsp;"} ) Não aprovado</div>
              <div>( &nbsp; &nbsp; ) Reprovado</div>
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `,p=window.open("","_blank");p&&(p.document.write(b),p.document.close())}async function N(o){let t="";try{const m=typeof window<"u"?window.location.origin:"",r=await fetch(`${m}/logo-dores.png`);if(r.ok){const a=await r.blob();t=await new Promise(d=>{const i=new FileReader;i.onloadend=()=>d(i.result),i.readAsDataURL(a)})}}catch{}const l=o.tipoDoacao==="INTERNA",g=!l&&o.beneficiarioNome&&o.beneficiarioNome.trim()&&o.beneficiarioNome.trim().toLowerCase()!==o.declarantesNome.trim().toLowerCase(),x=l||!g?`Eu, <strong>${o.declarantesNome||"—"}</strong>, portador(a) do CPF: <strong>${o.declaranteCpf||"—"}</strong> e Código/Matrícula: <strong>${o.declaranteCodigo||"—"}</strong>, declaro para os devidos fins de direito e controle patrimonial ter recebido em doação do <strong>Clube Recreativo Dores</strong> os bens abaixo descritos, assumindo a inteira responsabilidade pela guarda, conservação e destinação dos itens relacionados.`:`Eu, <strong>${o.declarantesNome||"—"}</strong>, portador(a) do CPF: <strong>${o.declaranteCpf||"—"}</strong> e Código/Matrícula: <strong>${o.declaranteCodigo||"—"}</strong>, declaro para os devidos fins de direito e controle patrimonial ter recebido os bens abaixo descritos, doados pelo <strong>Clube Recreativo Dores</strong> para o(a) beneficiário(a) <strong>${o.beneficiarioNome}</strong> (CNPJ/CPF: ${o.beneficiarioCnpjCpf||"—"}), assumindo a inteira responsabilidade pela guarda, conservação e destinação dos itens relacionados.`,b=`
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
              ${t?`<img src="${t}" alt="Clube Dores">`:""}
            </div>
            <div class="title-container">
              <h1>CLUBE RECREATIVO DORES</h1>
            </div>
          </header>

          <div class="subtitle">DECLARAÇÃO DE RECEBIMENTO DE DOAÇÃO</div>

          <div class="type-options">
            <div>${l?"[ X ]":"[ &nbsp; ]"} <strong>Interna</strong></div>
            <div>${l?"[ &nbsp; ]":"[ X ]"} <strong>Externa</strong></div>
          </div>

          <div class="legal-text">
            ${x}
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
              ${o.itens&&o.itens.length>0?o.itens.map(m=>`
                    <tr>
                      <td style="font-family: monospace; font-weight: bold;">${m.plaqueta||"—"}</td>
                      <td>${m.descricao||"—"}</td>
                    </tr>
                  `).join(""):'<tr><td colspan="2" style="text-align: center; color: #666;">Nenhum bem informado nesta declaração.</td></tr>'}
            </tbody>
          </table>

          <div class="date-location">
            ${o.dataEmissao}
          </div>
        </div>

        <div class="signatures-grid">
          <div class="sig-box">
            ${o.patrimonio.nome}<br>
            <small>Cargo: ${o.patrimonio.cargo}</small>
            <strong style="display: block; margin-top: 3px; font-size: 11px;">Responsável pelo Patrimônio</strong>
          </div>
          <div class="sig-row">
            <div class="sig-box">
              ${o.entrega.nome}<br>
              <small>Cargo: ${o.entrega.cargo}</small>
              <strong style="display: block; margin-top: 3px; font-size: 11px;">Responsável pela Entrega</strong>
            </div>
            <div class="sig-box">
              ${o.recebimento.nome}<br>
              <small>Cargo: ${o.recebimento.cargo}</small>
              <strong style="display: block; margin-top: 3px; font-size: 11px;">Responsável pelo Recebimento</strong>
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `,p=window.open("","_blank");p&&(p.document.write(b),p.document.close())}export{I as a,S as b,z as c,P as d,B as e,N as f,k as g,T as h};
