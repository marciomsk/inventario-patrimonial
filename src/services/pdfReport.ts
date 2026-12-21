import type { Asset, AssetSessionState, InventoryEvent, Maintenance, MovementNotice, PurchaseRequest, Room } from '../domain/types';
import { formatDateTime } from '../domain/format';

export interface RoomReportData {
  room: Room;
  assets: Asset[];
  states: Map<string, AssetSessionState>;
  events: InventoryEvent[];
  sessionId: string | null;
}

export function generateRoomPdfReport(data: RoomReportData) {
  const { room, assets, states, sessionId } = data;
  
  const roomAssets = assets.filter((a) => {
    const inRoom = room.id ? a.roomId === room.id : a.localOriginal === room.label;
    if (!inRoom) return false;
    if (room.codigo && a.plaqueta.trim() === room.codigo.trim()) return false;
    return true;
  }).sort((a, b) => a.plaqueta.localeCompare(b.plaqueta, 'pt-BR'));

  const activeAssets = roomAssets.filter((a) => !a.baixado);
  const baixadosCount = roomAssets.filter((a) => a.baixado).length;
  const total = activeAssets.length;
  const conferidos = activeAssets.filter((a) => sessionId && states.get(a.id)?.conferido).length;
  const pendentes = total - conferidos;
  const percentual = total === 0 ? 0 : Math.round((conferidos / total) * 100);

  const now = formatDateTime(new Date().toISOString());

  let html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Laudo de Inventário - ${room.label}</title>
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
          <div class="meta">Sistema de Inventário Patrimonial · Gerado em ${now}</div>
        </div>
        <div style="text-align: right;">
          <strong>Setor / Sala:</strong> ${room.label}<br>
          <strong>Código:</strong> ${room.codigo ?? '—'} · <strong>Filial:</strong> ${room.filial ?? 'Filial 1'}
        </div>
      </header>

      <div class="box">
        <div>
          <p><strong>Responsável pelo Setor:</strong> ${room.responsavel || 'Não informado'}</p>
          <p><strong>Bens Ativos:</strong> ${total} · Conferidos: ${conferidos} · Pendentes: ${pendentes} ${baixadosCount > 0 ? `· Baixados: ${baixadosCount}` : ''}</p>
        </div>
        <div style="text-align: right; font-size: 15px;">
          <strong>Taxa de Cobertura:</strong> <span style="color: #0f5132; font-size: 18px; font-weight: bold;">${percentual}%</span>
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
  `;

  for (const asset of roomAssets) {
    const state = sessionId ? states.get(asset.id) : undefined;
    const conferido = state?.conferido ?? false;
    const divergente = state?.divergente ?? false;
    let statusClass = 'pendente';
    let badgeText = 'PENDENTE';
    let badgeClass = 'badge-pendente';
    let obsText = asset.observacao ?? '';

    if (asset.baixado) {
      statusClass = 'baixado';
      badgeText = 'BAIXADO';
      badgeClass = 'badge-baixado';
      obsText = asset.motivoBaixa ? `Baixado: ${asset.motivoBaixa}` : 'Baixado';
    } else if (conferido) {
      if (divergente) {
        statusClass = 'divergente';
        badgeText = 'DIVERGENTE';
        badgeClass = 'badge-divergente';
      } else {
        statusClass = 'conferido';
        badgeText = 'CONFERIDO';
        badgeClass = 'badge-conferido';
      }
    }

    html += `
      <tr class="${statusClass}">
        <td style="font-family: monospace; font-weight: bold;">${asset.plaqueta}</td>
        <td class="desc">${asset.descricao || 'Sem descrição'}</td>
        <td><span class="badge ${badgeClass}">${badgeText}</span></td>
        <td>${obsText}</td>
      </tr>
    `;
  }

  html += `
        </tbody>
      </table>

      <div class="signatures">
        <div class="sig-box">
          Assinatura do Responsável do Setor<br>
          <strong>${room.responsavel || 'Responsável'}</strong>
        </div>
        <div class="sig-box">
          Assinatura do Auditor / Inventariante<br>
          <strong>Equipe de Patrimônio</strong>
        </div>
      </div>
    </body>
    </html>
  `;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

export interface ResponsibleReportData {
  responsavel: string;
  rooms: Room[];
  assets: Asset[];
  states: Map<string, AssetSessionState>;
  events: InventoryEvent[];
  sessionId: string | null;
}

export function generateResponsiblePdfReport(data: ResponsibleReportData) {
  const { responsavel, rooms, assets, states, sessionId } = data;
  const assignedRooms = rooms.filter((r) => r.responsavel?.trim().toLowerCase() === responsavel.trim().toLowerCase());
  const now = formatDateTime(new Date().toISOString());

  let html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Relatório por Responsável - ${responsavel}</title>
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
          <div class="meta">Sistema de Inventário Patrimonial · Gerado em ${now}</div>
        </div>
        <div style="text-align: right;">
          <strong>Responsável:</strong> ${responsavel}<br>
          <strong>Setores Vinculados:</strong> ${assignedRooms.length}
        </div>
      </header>
  `;

  for (const room of assignedRooms) {
    const roomAssets = assets.filter((a) => {
      const inRoom = room.id ? a.roomId === room.id : a.localOriginal === room.label;
      if (!inRoom) return false;
      if (room.codigo && a.plaqueta.trim() === room.codigo.trim()) return false;
      return true;
    }).sort((a, b) => a.plaqueta.localeCompare(b.plaqueta, 'pt-BR'));

    const activeRoomAssets = roomAssets.filter((a) => !a.baixado);
    const total = activeRoomAssets.length;
    const conferidos = activeRoomAssets.filter((a) => sessionId && states.get(a.id)?.conferido).length;
    const pendentes = total - conferidos;
    const percentual = total === 0 ? 0 : Math.round((conferidos / total) * 100);

    html += `
      <h2>Setor: ${room.label} (Ativos: ${total} · Conferidos: ${conferidos} · Pendentes: ${pendentes} · Cobertura: ${percentual}%)</h2>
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
    `;

    for (const asset of roomAssets) {
      const state = sessionId ? states.get(asset.id) : undefined;
      const conferido = state?.conferido ?? false;
      const divergente = state?.divergente ?? false;
      let badgeText = 'PENDENTE';
      let badgeClass = 'badge-pendente';
      let obsText = asset.observacao ?? '';

      if (asset.baixado) {
        badgeText = 'BAIXADO';
        badgeClass = 'badge-baixado';
        obsText = asset.motivoBaixa ? `Baixado: ${asset.motivoBaixa}` : 'Baixado';
      } else if (conferido) {
        if (divergente) {
          badgeText = 'DIVERGENTE';
          badgeClass = 'badge-divergente';
        } else {
          badgeText = 'CONFERIDO';
          badgeClass = 'badge-conferido';
        }
      }

      html += `
        <tr>
          <td style="font-family: monospace; font-weight: bold;">${asset.plaqueta}</td>
          <td class="desc">${asset.descricao || 'Sem descrição'}</td>
          <td><span class="badge ${badgeClass}">${badgeText}</span></td>
          <td>${obsText}</td>
        </tr>
      `;
    }

    html += `
        </tbody>
      </table>
    `;
  }

  html += `
      <div class="signatures">
        <div class="sig-box">
          Assinatura do Responsável<br>
          <strong>${responsavel}</strong>
        </div>
        <div class="sig-box">
          Assinatura do Auditor / Inventariante<br>
          <strong>Equipe de Patrimônio</strong>
        </div>
      </div>
    </body>
    </html>
  `;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

export interface FilialReportData {
  filial: string;
  rooms: Room[];
  assets: Asset[];
  states: Map<string, AssetSessionState>;
  events: InventoryEvent[];
  sessionId: string | null;
  onlyPending?: boolean;
}

export function generateFilialPdfReport(data: FilialReportData) {
  const { filial, rooms, assets, states, sessionId, onlyPending } = data;
  const targetRooms = filial === 'Todas'
    ? rooms
    : rooms.filter((r) => (r.filial ?? 'Filial 1') === filial);

  const now = formatDateTime(new Date().toISOString());

  // Filter and prepare room data
  const processedRooms = targetRooms.map((room) => {
    const roomAssets = assets.filter((a) => {
      const inRoom = room.id ? a.roomId === room.id : a.localOriginal === room.label;
      if (!inRoom) return false;
      if (room.codigo && a.plaqueta.trim() === room.codigo.trim()) return false;
      return true;
    }).sort((a, b) => a.plaqueta.localeCompare(b.plaqueta, 'pt-BR'));

    const activeRoomAssets = roomAssets.filter((a) => !a.baixado);
    
    let filteredAssets = activeRoomAssets;
    if (onlyPending) {
      filteredAssets = activeRoomAssets.filter((a) => {
        const state = sessionId ? states.get(a.id) : undefined;
        const conferido = state?.conferido ?? false;
        return !conferido;
      });
    }

    const total = activeRoomAssets.length;
    const conferidos = activeRoomAssets.filter((a) => sessionId && states.get(a.id)?.conferido).length;
    const pendentes = total - conferidos;
    const percentual = total === 0 ? 0 : Math.round((conferidos / total) * 100);

    return {
      room,
      roomAssets: filteredAssets,
      total,
      conferidos,
      pendentes,
      percentual,
    };
  }).filter((item) => {
    if (onlyPending) {
      return item.roomAssets.length > 0;
    }
    return true;
  });

  const titleText = onlyPending
    ? `RELATÓRIO DE PENDÊNCIAS POR FILIAL — ${filial}`
    : `Relatório Consolidado por Filial`;

  let html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Relatório por Filial - ${filial}</title>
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
          <h1>${titleText}</h1>
          <div class="meta">Sistema de Inventário Patrimonial · Gerado em ${now} ${onlyPending ? '· Filtro: Somente itens pendentes' : ''}</div>
        </div>
        <div style="text-align: right;">
          <strong>Filial:</strong> ${filial}<br>
          <strong>Total de Setores:</strong> ${processedRooms.length}
        </div>
      </header>
  `;

  for (const item of processedRooms) {
    const { room, roomAssets, total, conferidos, pendentes, percentual } = item;

    html += `
      <h2>Setor: ${room.label} ${room.responsavel ? `(Resp: ${room.responsavel})` : ''} — [Ativos: ${total} | Conf: ${conferidos} | Pend: ${pendentes} | Cobertura: ${percentual}%]</h2>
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
    `;

    for (const asset of roomAssets) {
      const state = sessionId ? states.get(asset.id) : undefined;
      const conferido = state?.conferido ?? false;
      const divergente = state?.divergente ?? false;
      let badgeText = 'PENDENTE';
      let badgeClass = 'badge-pendente';
      let obsText = asset.observacao ?? '';

      if (asset.baixado) {
        badgeText = 'BAIXADO';
        badgeClass = 'badge-baixado';
        obsText = asset.motivoBaixa ? `Baixado: ${asset.motivoBaixa}` : 'Baixado';
      } else if (conferido) {
        if (divergente) {
          badgeText = 'DIVERGENTE';
          badgeClass = 'badge-divergente';
        } else {
          badgeText = 'CONFERIDO';
          badgeClass = 'badge-conferido';
        }
      }

      html += `
        <tr>
          <td style="font-family: monospace; font-weight: bold;">${asset.plaqueta}</td>
          <td class="desc">${asset.descricao || 'Sem descrição'}</td>
          <td><span class="badge ${badgeClass}">${badgeText}</span></td>
          <td>${obsText}</td>
        </tr>
      `;
    }

    html += `
        </tbody>
      </table>
    `;
  }

  html += `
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
  `;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

export interface MaintenanceReportData {
  maintenance: Maintenance;
  asset?: Asset | null;
  room?: Room | null;
  pastCount: number;
  totalPastSpent: number;
}

export async function generateMaintenancePdfReport(data: MaintenanceReportData) {
  const { maintenance, asset, room, pastCount, totalPastSpent } = data;

  let logoBase64 = '';
  try {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const res = await fetch(`${origin}/logo-dores.png`);
    if (res.ok) {
      const blob = await res.blob();
      logoBase64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
    }
  } catch {
    // Fallback silencioso
  }

  const valorBemNovo = maintenance.valorBemNovo ?? 0;
  const gastoAcumuladoTotal = totalPastSpent + maintenance.valorOrcado;
  const inviabilidadePercentual = valorBemNovo > 0 ? Math.round((gastoAcumuladoTotal / valorBemNovo) * 100) : 0;

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Solicitação de Conserto ou Troca - ${maintenance.numeroDocumento}</title>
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
              ${logoBase64 ? `<img src="${logoBase64}" alt="Clube Dores">` : ''}
            </div>
            <div class="title-container">
              <h1>CLUBE RECREATIVO DORES</h1>
            </div>
          </header>

          <div class="subtitle">SOLICITAÇÃO DE CONSERTO OU TROCA DE EQUIPAMENTO</div>
          <div class="meta">Documento interno Nº: <strong>${maintenance.numeroDocumento}</strong></div>

          <div style="font-size: 12.5px; margin-bottom: 5px; line-height: 1.2;">
            A/C Comissão Administrativa do Clube Recreativo Dores.<br>
            Pelo presente documento interno, venho solicitar a aprovação do orçamento em anexo, para conserto do equipamento abaixo discriminado:
          </div>

          <div class="section-title">IDENTIFICAÇÃO DO BEM</div>
          <table>
            <tr>
              <th>Equipamento</th>
              <td><strong>${asset?.descricao ?? 'Equipamento / Plaqueta ' + maintenance.plaqueta}</strong></td>
            </tr>
            <tr>
              <th>Número do patrimônio (identificação)</th>
              <td style="font-family: monospace; font-weight: bold; font-size: 13px;">${maintenance.plaqueta}</td>
            </tr>
            <tr>
              <th>Setor a qual está alocado</th>
              <td>${room?.label ?? asset?.localOriginal ?? 'Não informado'}</td>
            </tr>
            <tr>
              <th>Manutenção proposta</th>
              <td>${maintenance.manutencaoProposta}</td>
            </tr>
            <tr class="highlight-row">
              <th>Valor do Conserto</th>
              <td><strong style="font-size: 13px; white-space: nowrap;">R$ ${maintenance.valorOrcado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong> (Peças: <span style="white-space: nowrap;">R$ ${maintenance.valorPecas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span> | Serviços: <span style="white-space: nowrap;">R$ ${maintenance.valorServicos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>)</td>
            </tr>
          </table>

          <div class="section-title">INFORMAÇÕES ADICIONAIS</div>
          <table>
            <tr>
              <th>Data da aquisição</th>
              <td>${asset?.dataAquisicao || 'Não informada'}</td>
            </tr>
            <tr>
              <th>Quantidade de consertos já realizadas</th>
              <td>${pastCount} manutenção(ões) registrada(s)</td>
            </tr>
            <tr>
              <th>Valor já gasto em consertos</th>
              <td>
                <div class="inline-split">
                  <span>R$ ${totalPastSpent.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  <span style="text-align: right;">Acumulado com atual: <strong style="white-space: nowrap;">R$ ${gastoAcumuladoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></span>
                </div>
              </td>
            </tr>
            <tr>
              <th>Valor de compra de bem equivalente novo</th>
              <td>${valorBemNovo > 0 ? `<span style="white-space: nowrap;">R$ ${valorBemNovo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span> (Já gastos <strong style="color: #000;">${inviabilidadePercentual}%</strong> do valor de um bem novo)` : 'Não informado'}</td>
            </tr>
            <tr>
              <th>Responsável do setor</th>
              <td>${room?.responsavel || 'Não informado'}</td>
            </tr>
            <tr>
              <th>Fornecedor</th>
              <td>${maintenance.fornecedor} ${maintenance.codigoFornecedor ? `(Cód. ${maintenance.codigoFornecedor})` : ''}</td>
            </tr>
            <tr>
              <th>Ordem de compra serviços</th>
              <td>
                <div class="inline-split">
                  <span>OC: <strong>${maintenance.ocServicos || '—'}</strong></span>
                  <span>NF Serviços: <strong>${maintenance.nfServicos || '—'}</strong></span>
                </div>
              </td>
            </tr>
            <tr>
              <th>Ordem de compra produtos</th>
              <td>
                <div class="inline-split">
                  <span>OC: <strong>${maintenance.ocProdutos || '—'}</strong></span>
                  <span>NF Peças: <strong>${maintenance.nfPecas || '—'}</strong></span>
                </div>
              </td>
            </tr>
          </table>

          ${maintenance.observacoes ? `<p style="margin: 3px 0; font-size: 12.5px;"><strong>Observações:</strong> ${maintenance.observacoes}</p>` : ''}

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
  `;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

export async function generateMaintenanceListPdfReport(
  items: Maintenance[],
  filterTitle: string,
  assetsById: Map<string, Asset>
) {
  let logoBase64 = '';
  try {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const res = await fetch(`${origin}/logo-dores.png`);
    if (res.ok) {
      const blob = await res.blob();
      logoBase64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
    }
  } catch {
    // Fallback silencioso
  }

  const now = formatDateTime(new Date().toISOString());
  const totalOrcadoSum = items.reduce((sum, item) => sum + item.valorOrcado, 0);

  const statusDisplayLabels: Record<string, string> = {
    EM_APROVACAO: 'Em Aprovação',
    APROVADO_CONSERTO: 'Em Conserto (Aprovado)',
    APROVADO_TROCA: 'Aprovado Troca',
    CONCLUIDO: 'Concluído',
    REPROVADO: 'Reprovado',
  };

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>${filterTitle}</title>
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
              ${logoBase64 ? `<img src="${logoBase64}" alt="Clube Dores">` : ''}
              <div>
                <h1>CLUBE RECREATIVO DORES</h1>
                <div style="font-size: 11px; font-weight: bold;">CONTROLE DE PATRIMÔNIO</div>
              </div>
            </div>
            <div class="meta">Gerado em: ${now}</div>
          </header>

          <div class="subtitle">${filterTitle}</div>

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
              ${items.length === 0 ? `
                <tr>
                  <td colspan="8" style="text-align: center; padding: 12px;">Nenhum registro encontrado para o filtro selecionado.</td>
                </tr>
              ` : items.map((item) => {
                const asset = assetsById.get(item.assetId ?? '');
                const desc = asset?.descricao || 'Equipamento externo';
                const dateOnly = item.dataSolicitacao ? item.dataSolicitacao.substring(0, 10).split('-').reverse().join('/') : '—';
                const statusText = statusDisplayLabels[item.status] || item.status;
                return `
                  <tr>
                    <td><strong>${item.numeroDocumento}</strong></td>
                    <td>${dateOnly}</td>
                    <td style="font-family: monospace; font-weight: bold;">${item.plaqueta}</td>
                    <td>${desc}</td>
                    <td>${item.fornecedor}</td>
                    <td>${item.manutencaoProposta}</td>
                    <td style="text-align: right; white-space: nowrap;">R$ ${item.valorOrcado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    <td>${statusText}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
            ${items.length > 0 ? `
            <tfoot>
              <tr class="total-row">
                <td colspan="6" style="text-align: right;">TOTAL (${items.length} itens):</td>
                <td style="text-align: right; white-space: nowrap;">R$ ${totalOrcadoSum.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                <td></td>
              </tr>
            </tfoot>
            ` : ''}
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
  `;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

export interface MovementReportData {
  notice: MovementNotice;
}

export async function generateMovementPdfReport(data: MovementReportData) {
  const { notice } = data;

  let logoBase64 = '';
  try {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const res = await fetch(`${origin}/logo-dores.png`);
    if (res.ok) {
      const blob = await res.blob();
      logoBase64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
    }
  } catch {
    // Fallback
  }

  const tipo = notice.tipoMovimentacao;
  const isAquisicao = tipo === 'AQUISICAO';
  const isTransferencia = tipo === 'TRANSFERENCIA';
  const isConserto = tipo === 'REMESSA_CONSERTO';
  const isBaixa = tipo === 'BAIXA';

  const check = (cond: boolean) => (cond ? '[ X ]' : '[ &nbsp; ]');

  let salaOrigemDisplay = notice.salaOrigem;
  if (!salaOrigemDisplay) {
    const salasSet = new Set(notice.itens.map((i) => i.salaOrigem).filter(Boolean));
    if (salasSet.size === 1) {
      salaOrigemDisplay = [...salasSet][0]!;
    } else if (salasSet.size > 1) {
      salaOrigemDisplay = 'Diversas / Múltiplos setores';
    } else {
      salaOrigemDisplay = 'Setor de Patrimônio';
    }
  }

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Comunicado de Movimentação de Bens - CMB Nº ${notice.numeroCmb}</title>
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
              ${logoBase64 ? `<img src="${logoBase64}" alt="Clube Dores">` : ''}
              <div>
                <h1>CLUBE RECREATIVO DORES</h1>
                <div style="font-size: 11px; color: #4d6057;">Setor de Patrimônio e Contabilidade</div>
              </div>
            </div>
            <div class="cmb-number">CMB Nº ${notice.numeroCmb}</div>
          </header>

          <div class="subtitle">COMUNICADO DE MOVIMENTAÇÃO DE BENS - CMB</div>

          <div class="meta-grid">
            <div><strong>Data Emissão:</strong> ${notice.dataEmissao}</div>
            <div><strong>Local Origem:</strong> ${notice.localOrigem}</div>
            <div><strong>Prédio Origem:</strong> ${notice.predioOrigem || '—'}</div>
            <div><strong>Sala / Área:</strong> ${salaOrigemDisplay}</div>
          </div>

          <!-- Tipos de Movimentação -->
          <div class="section-box">
            <div class="section-title">1. Tipo de Movimentação</div>
            <div class="grid-3">
              <div>${check(isAquisicao)} <strong>Aquisição</strong></div>
              <div>${check(isTransferencia)} <strong>Transferência</strong></div>
              <div>${check(isConserto)} <strong>Remessa Conserto</strong></div>
            </div>
            <div style="margin-top: 4px;">
              <div>${check(isBaixa)} <strong>Baixa Patrimonial</strong></div>
            </div>
          </div>

          ${isTransferencia ? `
          <div class="section-box">
            <div class="section-title">Detalhes da Transferência</div>
            <div class="grid-3">
              <div><strong>Destino:</strong> ${notice.localDestino || '—'}</div>
              <div><strong>Prédio:</strong> ${notice.predioDestino || '—'}</div>
              <div><strong>Sala:</strong> ${notice.salaDestino || '—'}</div>
            </div>
            <div class="grid-2" style="margin-top: 4px;">
              <div><strong>Tipo:</strong> ${notice.tipoTransferencia || 'DEFINITIVA'}</div>
              <div><strong>Retorno Temporário:</strong> ${notice.dataRetornoTemporaria || 'N/A'}</div>
            </div>
          </div>
          ` : ''}

          ${isConserto ? `
          <div class="section-box">
            <div class="section-title">Detalhes da Remessa para Conserto</div>
            <div class="grid-3">
              <div><strong>Fornecedor:</strong> ${notice.fornecedor || '—'}</div>
              <div><strong>Contato:</strong> ${notice.contatoFornecedor || '—'}</div>
              <div><strong>CNPJ/CPF:</strong> ${notice.cnpjCpfFornecedor || '—'}</div>
            </div>
            <div class="grid-2" style="margin-top: 4px;">
              <div><strong>Previsão Retorno:</strong> ${notice.dataRetornoConserto || '—'}</div>
              <div><strong>Justificativa:</strong> ${notice.justificativaConserto || '—'}</div>
            </div>
          </div>
          ` : ''}

          ${isBaixa ? `
          <div class="section-box">
            <div class="section-title">Detalhes da Baixa Patrimonial</div>
            <div class="grid-2">
              <div><strong>Motivo:</strong> ${notice.motivoBaixa || '—'}</div>
              <div><strong>Destino / Justificativa:</strong> ${notice.justificativaDestinoBaixa || '—'}</div>
            </div>
          </div>
          ` : ''}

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
                ${notice.itens.map((i) => `
                <tr>
                  <td>${i.quantidade}</td>
                  <td style="font-family: monospace; font-weight: bold;">${i.plaqueta}</td>
                  <td>${i.descricao}</td>
                  <td>${i.salaOrigem || notice.salaOrigem || 'Setor Padrão'}</td>
                  <td>${i.dataAquisicao || '—'}</td>
                  <td>${i.valorAquisicao ? `R$ ${i.valorAquisicao.toFixed(2)}` : '—'}</td>
                </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <!-- Informações Fiscais -->
          ${(isBaixa && (!notice.naturezaOperacao && !notice.cfop && !notice.valorTotal)) ? '' : `
          <div class="section-box">
            <div class="section-title">3. Informações Fiscais (Opcional)</div>
            <div class="grid-3">
              <div><strong>Natureza Op.:</strong> ${notice.naturezaOperacao || '—'}</div>
              <div><strong>CFOP:</strong> ${notice.cfop || '—'}</div>
              <div><strong>Valor Total:</strong> ${notice.valorTotal ? `R$ ${notice.valorTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '—'}</div>
            </div>
          </div>
          `}
        </div>

        <div class="signatures">
          <div class="sig-box">
            Cedente / Emitente<br>
            <strong>${notice.cedenteNome || 'Emitente'}</strong>
          </div>
          <div class="sig-box">
            Receptor / Recebedor<br>
            <strong>${notice.receptorNome || 'Recebedor'}</strong>
          </div>
          <div class="sig-box">
            Autorizado por (Patrimônio / Diretoria)<br>
            <strong>Setor de Patrimônio — Clube Dores</strong>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

export interface PurchaseRequestReportData {
  request: PurchaseRequest;
}

export async function generatePurchaseRequestPdfReport(request: PurchaseRequest) {
  let logoBase64 = '';
  try {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const res = await fetch(`${origin}/logo-dores.png`);
    if (res.ok) {
      const blob = await res.blob();
      logoBase64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
    }
  } catch {
    // Fallback silencioso
  }

  const minRows = 6;
  const items = [...request.itens];
  while (items.length < minRows) {
    items.push({
      id: `empty-${items.length}`,
      descricao: '',
      quantidade: 0,
      valorUnitario: undefined,
    });
  }

  const isAprovado = request.decisao === 'aprovado';
  const isReprovado = request.decisao === 'reprovado';

  const [yearPart, monthPart, dayPart] = request.dataSolicitacao.split('-');
  const dataFormatada = dayPart && monthPart && yearPart ? `${dayPart}/${monthPart}/${yearPart}` : request.dataSolicitacao;

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Solicitação de Aprovação de Compra - ${request.numeroDocumento}</title>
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
              ${logoBase64 ? `<img src="${logoBase64}" alt="Clube Dores">` : ''}
            </div>
            <div class="title-container">
              <h1>CLUBE RECREATIVO DORES</h1>
            </div>
          </header>

          <div class="subtitle">SOLICITAÇÃO DE APROVAÇÃO DE COMPRA</div>
          <div class="meta">Documento interno Nº: <strong>${request.numeroDocumento}</strong></div>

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
              ${items.map((item, idx) => {
                const isEmpty = idx >= request.itens.length;
                return `
                  <tr class="${isEmpty ? 'empty-row' : ''}">
                    <td>${isEmpty ? '&nbsp;' : item.descricao}</td>
                    <td style="text-align: center;">${isEmpty || item.quantidade === 0 ? '' : item.quantidade}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>

          <div class="section-title">INFORMAÇÕES ADICIONAIS</div>
          <table>
            <tr>
              <th style="width: 38%;">Local de aplicação</th>
              <td>${request.localAplicacao}</td>
            </tr>
            <tr>
              <th>Filial</th>
              <td>${request.filial}</td>
            </tr>
            <tr>
              <th>Fornecedor</th>
              <td>${request.fornecedor}</td>
            </tr>
            <tr>
              <th>Valor</th>
              <td><strong style="font-size: 13px; white-space: nowrap;">R$ ${request.valorTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></td>
            </tr>
            <tr>
              <th>Data</th>
              <td>${dataFormatada}</td>
            </tr>
            <tr>
              <th>Justificativa</th>
              <td style="height: 38px; vertical-align: top;">${request.justificativa || '—'}</td>
            </tr>
          </table>
        </div>

        <div>
          <div class="signatures">
            <div class="sig-box">
              Assinatura do responsável pelo pedido<br>
              <span style="font-weight: normal; font-size: 12px;">${request.responsavelPedido}</span>
            </div>
            <div class="sig-box">
              Comissão Administrativa / Diretoria
            </div>
          </div>

          <div class="decision-container" style="margin-top: 15px;">
            <div class="decision-title">Decisão da comissão Administrativa</div>
            <div class="checkbox-row">
              <div>( ${isAprovado ? 'X' : '&nbsp; &nbsp;'} ) Aprovado conforme orçamento</div>
              <div>( ${isReprovado ? 'X' : '&nbsp; &nbsp;'} ) Não aprovado</div>
              <div>( &nbsp; &nbsp; ) Reprovado</div>
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}
