import { useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { Badge, Card, CardHeader, EmptyState } from '../../components/Card';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { Icon } from '../../components/Icon';
import { useToast } from '../../app/ToastContext';
import { db } from '../../db/database';
import { downloadBackup, clearAllData } from '../../services/backup';
import {
  inspectLegacyWorkbook,
  isLegacyWorkbookFile,
  type LegacyImportPreview,
} from '../../services/import/legacyImport';
import { applyLegacyImport, type ImportProgress } from '../../services/import/applyLegacyImport';
import {
  parseSeniorMaintenanceCsv,
  applySeniorMaintenanceImport,
  type SeniorImportPreview,
} from '../../services/import/seniorMaintenanceImport';
import {
  downloadMaintenanceTemplate,
  parseMaintenanceTemplateCsv,
  applyMaintenanceTemplateImport,
  type MaintenanceImportPreview,
} from '../../services/import/maintenanceTemplateImport';
import {
  downloadNewAssetsTemplate,
  parseNewAssetsCsv,
  applyNewAssetsCsvImport,
  type NewAssetsCsvPreview,
} from '../../services/import/newAssetsImport';
import {
  parseJsonBackupString,
  restoreJsonBackup,
  type JsonBackupPreview,
  type RestoreMode,
} from '../../services/import/jsonBackupImport';
import {
  parseCollectorReadingsCsv,
  applyCollectorReadingsImport,
  type CollectorReadingsImportPreview,
  type CollectorImportResult,
} from '../../services/import/collectorReadingsImport';
import { useApp } from '../../app/AppContext';
import { roomLabel } from '../../domain/plaqueta';
import { formatDateTime, formatFileSize, formatNumber } from '../../domain/format';

const ISSUE_LABELS: Record<string, string> = {
  asset_sem_plaqueta: 'Bem sem plaqueta (ignorado)',
  evento_sem_data: 'Leitura sem data (ignorada)',
  evento_sem_local: 'Leitura sem sala (ignorada)',
  evento_sem_plaqueta: 'Leitura sem plaqueta (ignorada)',
  plaqueta_duplicada: 'Plaqueta duplicada no cadastro',
  leitura_nao_cadastrada: 'Leitura sem bem correspondente',
};

export function ImportPage() {
  const { session } = useApp();
  const { push } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [preview, setPreview] = useState<LegacyImportPreview | null>(null);
  const [inspecting, setInspecting] = useState(false);
  const [applying, setApplying] = useState(false);
  const [progress, setProgress] = useState<ImportProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ assets: number; events: number } | null>(null);
  const [clearOpen, setClearOpen] = useState(false);
  const [clearConfirm, setClearConfirm] = useState('');

  const seniorInputRef = useRef<HTMLInputElement>(null);
  const [seniorFileName, setSeniorFileName] = useState<string | null>(null);
  const [seniorPreview, setSeniorPreview] = useState<SeniorImportPreview | null>(null);
  const [inspectingSenior, setInspectingSenior] = useState(false);
  const [applyingSenior, setApplyingSenior] = useState(false);
  const [seniorDone, setSeniorDone] = useState<number | null>(null);

  const maintenanceTemplateInputRef = useRef<HTMLInputElement>(null);
  const [maintenanceTemplateFileName, setMaintenanceTemplateFileName] = useState<string | null>(null);
  const [maintenanceTemplatePreview, setMaintenanceTemplatePreview] = useState<MaintenanceImportPreview | null>(null);
  const [inspectingMaintenanceTemplate, setInspectingMaintenanceTemplate] = useState(false);
  const [applyingMaintenanceTemplate, setApplyingMaintenanceTemplate] = useState(false);
  const [maintenanceTemplateDone, setMaintenanceTemplateDone] = useState<number | null>(null);

  const newAssetsInputRef = useRef<HTMLInputElement>(null);
  const [newAssetsFileName, setNewAssetsFileName] = useState<string | null>(null);
  const [newAssetsPreview, setNewAssetsPreview] = useState<NewAssetsCsvPreview | null>(null);
  const [inspectingNewAssets, setInspectingNewAssets] = useState(false);
  const [applyingNewAssets, setApplyingNewAssets] = useState(false);
  const [newAssetsDone, setNewAssetsDone] = useState<{ inserted: number; updated: number } | null>(null);

  // Collector Readings Import states
  const collectorInputRef = useRef<HTMLInputElement>(null);
  const [collectorFileName, setCollectorFileName] = useState<string | null>(null);
  const [collectorPreview, setCollectorPreview] = useState<CollectorReadingsImportPreview | null>(null);
  const [inspectingCollector, setInspectingCollector] = useState(false);
  const [applyingCollector, setApplyingCollector] = useState(false);
  const [collectorDone, setCollectorDone] = useState<CollectorImportResult | null>(null);

  // Restore JSON Backup states
  const jsonBackupInputRef = useRef<HTMLInputElement>(null);
  const [jsonBackupFileName, setJsonBackupFileName] = useState<string | null>(null);
  const [jsonBackupPreview, setJsonBackupPreview] = useState<JsonBackupPreview | null>(null);
  const [inspectingJsonBackup, setInspectingJsonBackup] = useState(false);
  const [restoreMode, setRestoreMode] = useState<RestoreMode>('replace');
  const [confirmReplaceOpen, setConfirmReplaceOpen] = useState(false);
  const [replaceConfirmText, setReplaceConfirmText] = useState('');
  const [restoringJson, setRestoringJson] = useState(false);
  const [restoreProgress, setRestoreProgress] = useState<{ step: string; current: number; total: number; percentage: number } | null>(null);
  const [jsonRestoreResult, setJsonRestoreResult] = useState<string | null>(null);

  async function handleJsonBackupFile(file: File | undefined) {
    if (!file) return;
    setJsonBackupFileName(file.name);
    setInspectingJsonBackup(true);
    setJsonRestoreResult(null);
    setJsonBackupPreview(null);
    try {
      const text = await file.text();
      const result = parseJsonBackupString(text);
      setJsonBackupPreview(result);
      if (!result.valid) {
        push(result.errorMessage ?? 'Arquivo JSON inválido.', 'error');
      } else {
        push('Prévia do backup JSON gerada com sucesso.', 'success');
      }
    } catch (caught) {
      push(caught instanceof Error ? caught.message : 'Falha ao ler o arquivo JSON.', 'error');
    } finally {
      setInspectingJsonBackup(false);
      if (jsonBackupInputRef.current) jsonBackupInputRef.current.value = '';
    }
  }

  async function executeRestore(mode: RestoreMode) {
    if (!jsonBackupPreview || !jsonBackupPreview.rawBackup) return;
    setRestoringJson(true);
    setRestoreProgress({ step: 'Iniciando restauração...', current: 0, total: 100, percentage: 0 });
    try {
      const res = await restoreJsonBackup(
        jsonBackupPreview.rawBackup,
        mode,
        (prog) => setRestoreProgress(prog)
      );
      if (res.success) {
        setJsonRestoreResult(res.message);
        setJsonBackupPreview(null);
        setJsonBackupFileName(null);
        push(res.message, 'success');
      } else {
        push(res.message, 'error');
        setError(res.message);
      }
    } catch (caught) {
      const msg = caught instanceof Error ? caught.message : 'Erro ao restaurar backup.';
      push(msg, 'error');
      setError(msg);
    } finally {
      setRestoringJson(false);
      setRestoreProgress(null);
    }
  }

  async function handleNewAssetsFile(file: File | undefined) {
    if (!file) return;
    setNewAssetsFileName(file.name);
    setInspectingNewAssets(true);
    setNewAssetsDone(null);
    try {
      const buffer = await file.arrayBuffer();
      const result = await parseNewAssetsCsv(buffer, file.name);
      setNewAssetsPreview(result);
      push('Prévia da importação incremental gerada com sucesso.', 'success');
    } catch (caught) {
      push(caught instanceof Error ? caught.message : 'Falha ao ler o arquivo CSV de novos bens.', 'error');
    } finally {
      setInspectingNewAssets(false);
      if (newAssetsInputRef.current) newAssetsInputRef.current.value = '';
    }
  }

  async function applyNewAssets() {
    if (!newAssetsPreview) return;
    setApplyingNewAssets(true);
    try {
      const result = await applyNewAssetsCsvImport(newAssetsPreview);
      setNewAssetsDone(result);
      setNewAssetsPreview(null);
      push(`${result.inserted} bens novos inseridos e ${result.updated} atualizados com sucesso.`, 'success');
    } catch (caught) {
      push(caught instanceof Error ? caught.message : 'Falha ao aplicar importação incremental.', 'error');
    } finally {
      setApplyingNewAssets(false);
    }
  }

  async function handleCollectorFile(file: File | undefined) {
    if (!file) return;
    setCollectorFileName(file.name);
    setInspectingCollector(true);
    setCollectorDone(null);
    try {
      const buffer = await file.arrayBuffer();
      const result = await parseCollectorReadingsCsv(buffer, file.name);
      setCollectorPreview(result);
      push('Prévia de leituras do coletor gerada com sucesso.', 'success');
    } catch (caught) {
      push(caught instanceof Error ? caught.message : 'Falha ao ler o arquivo CSV de leituras do coletor.', 'error');
    } finally {
      setInspectingCollector(false);
      if (collectorInputRef.current) collectorInputRef.current.value = '';
    }
  }

  async function applyCollectorImport() {
    if (!collectorPreview) return;
    const sessionId = session?.id;
    if (!sessionId) {
      push('Nenhuma sessão ativa encontrada para importar as leituras.', 'error');
      return;
    }
    setApplyingCollector(true);
    try {
      const result = await applyCollectorReadingsImport(collectorPreview, sessionId, 'collector-pc');
      setCollectorDone(result);
      setCollectorPreview(null);
      push(`Importação concluída: ${result.importedReadings} novas leituras, ${result.duplicateIgnored} duplicadas ignoradas, ${result.assetsUpdated + result.newAssetsCreated} bens atualizados.`, 'success');
    } catch (caught) {
      push(caught instanceof Error ? caught.message : 'Falha ao aplicar importação de leituras do coletor.', 'error');
    } finally {
      setApplyingCollector(false);
    }
  }

  async function handleSeniorFile(file: File | undefined) {
    if (!file) return;
    setSeniorFileName(file.name);
    setInspectingSenior(true);
    setSeniorDone(null);
    try {
      const buffer = await file.arrayBuffer();
      const result = await parseSeniorMaintenanceCsv(buffer, file.name);
      setSeniorPreview(result);
      push('Prévia de manutenções gerada com sucesso.', 'success');
    } catch (caught) {
      push(caught instanceof Error ? caught.message : 'Falha ao ler o arquivo CSV da Senior.', 'error');
    } finally {
      setInspectingSenior(false);
      if (seniorInputRef.current) seniorInputRef.current.value = '';
    }
  }

  async function applySenior() {
    if (!seniorPreview) return;
    setApplyingSenior(true);
    try {
      const count = await applySeniorMaintenanceImport(seniorPreview);
      setSeniorDone(count);
      setSeniorPreview(null);
      push(`${count} manutenções importadas com sucesso.`, 'success');
    } catch (caught) {
      push(caught instanceof Error ? caught.message : 'Falha ao aplicar importação de manutenções.', 'error');
    } finally {
      setApplyingSenior(false);
    }
  }

  async function handleMaintenanceTemplateFile(file: File | undefined) {
    if (!file) return;
    setMaintenanceTemplateFileName(file.name);
    setInspectingMaintenanceTemplate(true);
    setMaintenanceTemplateDone(null);
    try {
      const buffer = await file.arrayBuffer();
      const result = await parseMaintenanceTemplateCsv(buffer, file.name);
      setMaintenanceTemplatePreview(result);
      push('Prévia da planilha modelo de manutenções gerada com sucesso.', 'success');
    } catch (caught) {
      push(caught instanceof Error ? caught.message : 'Falha ao ler o arquivo CSV de manutenções.', 'error');
    } finally {
      setInspectingMaintenanceTemplate(false);
      if (maintenanceTemplateInputRef.current) maintenanceTemplateInputRef.current.value = '';
    }
  }

  async function applyMaintenanceTemplate() {
    if (!maintenanceTemplatePreview) return;
    setApplyingMaintenanceTemplate(true);
    try {
      const count = await applyMaintenanceTemplateImport(maintenanceTemplatePreview);
      setMaintenanceTemplateDone(count);
      setMaintenanceTemplatePreview(null);
      push(`${count} manutenções anexadas com sucesso.`, 'success');
    } catch (caught) {
      push(caught instanceof Error ? caught.message : 'Falha ao aplicar manutenções.', 'error');
    } finally {
      setApplyingMaintenanceTemplate(false);
    }
  }
  const stored = useLiveQuery(
    async () => ({
      assets: await db.assets.count(),
      events: await db.events.count(),
    }),
    [],
  );
  const hasData = (stored?.assets ?? 0) > 0 || (stored?.events ?? 0) > 0;

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setDone(null);
    setPreview(null);
    if (!isLegacyWorkbookFile(file)) {
      setError('Selecione um arquivo .xlsx ou .xls.');
      return;
    }
    setFileName(file.name);
    setInspecting(true);
    try {
      const result = await inspectLegacyWorkbook(file);
      setPreview(result);
      push('Prévia gerada. Revise os números antes de aplicar.', 'info');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Falha ao ler a planilha.');
    } finally {
      setInspecting(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  async function apply() {
    if (!preview) return;
    setApplying(true);
    setError(null);
    try {
      const result = await applyLegacyImport(preview, setProgress);
      setDone({ assets: result.assets, events: result.events });
      setPreview(null);
      push('Importação concluída com sucesso.', 'success');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Falha ao aplicar a importação.');
    } finally {
      setApplying(false);
      setProgress(null);
    }
  }

  const summary = preview?.summary;

  return (
    <div className="page">
      <PageHeader
        eyebrow="Dados"
        title="Importar"
        subtitle="Leitura somente leitura da planilha. O arquivo original nunca é alterado."
      />

      <div className="import-grid">
        <Card className="import-grid__main">
          <CardHeader title="1. Selecionar planilha" icon="upload" />
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xls,.xlsm"
            className="sr-only"
            onChange={(event) => void handleFile(event.target.files?.[0])}
          />
          <button
            type="button"
            className="dropzone"
            onClick={() => inputRef.current?.click()}
            disabled={inspecting || applying}
          >
            <span className="dropzone__icon">
              <Icon name="file" size={28} />
            </span>
            <strong>{fileName ?? 'Escolher arquivo XLSX'}</strong>
            <span>
              {fileName
                ? 'Clique para escolher outro arquivo'
                : 'Abas esperadas: Patrimonio, Conferencia e Config'}
            </span>
          </button>

          {inspecting ? (
            <div className="inline-status">
              <span className="spinner" /> Lendo a planilha e calculando a prévia...
            </div>
          ) : null}

          {error ? (
            <div className="alert alert--danger" role="alert">
              <Icon name="alert" size={18} />
              <span>{error}</span>
            </div>
          ) : null}

          {done ? (
            <div className="alert alert--success" role="status">
              <Icon name="check" size={18} />
              <div>
                <strong>Importação concluída</strong>
                <span>
                  {formatNumber(done.assets)} bens e {formatNumber(done.events)} leituras foram
                  gravados neste dispositivo.
                </span>
                <Link to="/" className="text-link">
                  Ir para o painel <Icon name="arrowRight" size={14} />
                </Link>
              </div>
            </div>
          ) : null}

          {summary ? (
            <>
              <section className="preview-summary">
                <div>
                  <span>Bens</span>
                  <strong>{formatNumber(summary.assetsToImport)}</strong>
                </div>
                <div>
                  <span>Leituras</span>
                  <strong>{formatNumber(summary.eventsToImport)}</strong>
                </div>
                <div>
                  <span>Ignorados</span>
                  <strong>{formatNumber(summary.ignored)}</strong>
                </div>
                <div>
                  <span>Duplicidades</span>
                  <strong>{formatNumber(summary.duplicateGroups)}</strong>
                </div>
                <div>
                  <span>Salas consolidadas</span>
                  <strong>{formatNumber(summary.roomsToCreate)}</strong>
                </div>
                <div>
                  <span>Grafias unificadas</span>
                  <strong>{formatNumber(summary.mergedRoomLabels)}</strong>
                </div>
                <div>
                  <span>Placas de sala</span>
                  <strong>{formatNumber(summary.roomLikeAssets)}</strong>
                </div>
                <div>
                  <span>Não cadastrados</span>
                  <strong>{formatNumber(summary.notInCadastro)}</strong>
                </div>
                <div>
                  <span>Divergências</span>
                  <strong>{formatNumber(summary.divergenceEvents)}</strong>
                </div>
                <div>
                  <span>Datas futuras</span>
                  <strong>{formatNumber(summary.futureEvents)}</strong>
                </div>
              </section>

              <div className="preview-meta">
                <span>
                  <Icon name="file" size={14} /> {preview.fileName}
                </span>
                <span>
                  <Icon name="save" size={14} /> {formatFileSize(preview.fileSize)}
                </span>
                <span>
                  <Icon name="mapPin" size={14} /> Sala atual:{' '}
                  {preview.configSalaAtual ? roomLabel(preview.configSalaAtual) : 'não informada'}
                </span>
              </div>

              <section className="preview-warnings">
                <h3>Alertas da prévia</h3>
                <div className="tag-row">
                  <Badge tone="warning">
                    {formatNumber(summary.assetsWithoutDescription)} sem descrição
                  </Badge>
                  <Badge tone="warning">{formatNumber(summary.assetsWithoutLocal)} sem local</Badge>
                  <Badge tone="info">
                    {formatNumber(summary.atypicalPlaquetas)} plaquetas atípicas
                  </Badge>
                  <Badge tone="neutral">
                    {formatNumber(summary.eventDuplicateIds)} IDs de leitura repetidos
                  </Badge>
                  <Badge tone="neutral">
                    {formatNumber(summary.eventsMissingDate)} leituras sem data
                  </Badge>
                  <Badge tone="neutral">
                    {formatNumber(summary.eventsMissingLocal)} leituras sem sala
                  </Badge>
                  <Badge tone="info">
                    {formatNumber(summary.repeatedReadRows)} leituras repetidas preservadas
                  </Badge>
                </div>
              </section>

              {preview.issues.length > 0 ? (
                <details className="issues">
                  <summary>Ver amostra de ocorrências ({preview.issues.length})</summary>
                  <ul>
                    {preview.issues.slice(0, 60).map((issue, index) => (
                      <li key={`${issue.tipo}-${issue.linha ?? index}-${index}`}>
                        <Badge tone="neutral">{ISSUE_LABELS[issue.tipo] ?? issue.tipo}</Badge>
                        <span>
                          {issue.linha ? `Linha ${issue.linha}` : ''}
                          {issue.plaqueta ? ` · ${issue.plaqueta}` : ''} — {issue.mensagem}
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </>
          ) : null}
        </Card>

        {/* RESTAURAR BACKUP COMPLETO (.json) */}
        <div style={{ marginTop: '20px' }}>
          <Card className="import-grid__main">
            <CardHeader title="Restaurar Backup Completo (.json)" icon="save" />
            <p className="muted" style={{ marginBottom: '16px' }}>
              Restaure um backup completo exportado anteriormente pelo sistema (.json). Perfeito para clonar a base atual para coletores de dados ou transferir dados entre dispositivos.
            </p>

            <input
              ref={jsonBackupInputRef}
              type="file"
              accept=".json"
              className="sr-only"
              onChange={(e) => void handleJsonBackupFile(e.target.files?.[0])}
            />
            <button
              type="button"
              className="dropzone"
              onClick={() => jsonBackupInputRef.current?.click()}
              disabled={inspectingJsonBackup || restoringJson}
            >
              <span className="dropzone__icon">
                <Icon name="file" size={28} />
              </span>
              <span className="dropzone__title">
                {jsonBackupFileName ?? 'Clique para selecionar o arquivo .json de backup'}
              </span>
              <span className="dropzone__subtitle">
                Contém bens, leituras, salas, manutenções, CMBs e configurações
              </span>
            </button>

            {inspectingJsonBackup ? (
              <div className="inline-status" style={{ marginTop: '12px' }}>
                <span className="spinner" /> Analisando o arquivo de backup...
              </div>
            ) : null}

            {jsonRestoreResult ? (
              <div className="alert alert--success" style={{ marginTop: '16px' }}>
                <Icon name="check" size={18} />
                <div>
                  <strong>Restauração concluída</strong>
                  <span>{jsonRestoreResult}</span>
                </div>
              </div>
            ) : null}

            {jsonBackupPreview && jsonBackupPreview.valid ? (
              <div style={{ marginTop: '20px' }} className="form-stack">
                <div className="box" style={{ background: '#f7faf8', padding: '16px', borderRadius: '8px', border: '1px solid #d1e7dd' }}>
                  <h4 style={{ margin: '0 0 10px 0', color: '#0f5132' }}>Resumo do Backup Encontrado</h4>
                  {jsonBackupPreview.exportedAt ? (
                    <p style={{ margin: '4px 0', fontSize: '13px' }}>
                      <strong>Data do Backup:</strong> {formatDateTime(jsonBackupPreview.exportedAt)}
                    </p>
                  ) : null}
                  {jsonBackupPreview.appVersion ? (
                    <p style={{ margin: '4px 0', fontSize: '13px' }}>
                      <strong>Versão do App:</strong> {jsonBackupPreview.appVersion}
                    </p>
                  ) : null}

                  <div className="preview-summary" style={{ marginTop: '12px', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))' }}>
                    <div>
                      <span>Bens</span>
                      <strong>{formatNumber(jsonBackupPreview.counts.assets)}</strong>
                    </div>
                    <div>
                      <span>Leituras</span>
                      <strong>{formatNumber(jsonBackupPreview.counts.events)}</strong>
                    </div>
                    <div>
                      <span>Salas</span>
                      <strong>{formatNumber(jsonBackupPreview.counts.rooms)}</strong>
                    </div>
                    <div>
                      <span>Manutenções</span>
                      <strong>{formatNumber(jsonBackupPreview.counts.maintenances)}</strong>
                    </div>
                    <div>
                      <span>CMBs</span>
                      <strong>{formatNumber(jsonBackupPreview.counts.movementNotices)}</strong>
                    </div>
                    <div>
                      <span>Compras</span>
                      <strong>{formatNumber(jsonBackupPreview.counts.purchaseRequests)}</strong>
                    </div>
                    <div>
                      <span>Transferências</span>
                      <strong>{formatNumber(jsonBackupPreview.counts.transferRequests)}</strong>
                    </div>
                    <div>
                      <span>Sessões</span>
                      <strong>{formatNumber(jsonBackupPreview.counts.sessions)}</strong>
                    </div>
                  </div>
                </div>

                <div className="form-stack" style={{ marginTop: '12px' }}>
                  <label className="field">
                    <span>Modo de restauração</span>
                    <select
                      value={restoreMode}
                      onChange={(e) => setRestoreMode(e.target.value as RestoreMode)}
                    >
                      <option value="replace">Substituir toda a base local (Limpa dados atuais e grava o backup)</option>
                      <option value="merge">Mesclar com a base atual (Atualiza/Adiciona registros sem apagar os locais)</option>
                    </select>
                  </label>

                  {restoreMode === 'replace' ? (
                    <div className="alert alert--warning" style={{ margin: '0' }}>
                      <Icon name="alert" size={16} />
                      <span>Atenção: O modo "Substituir" apagará todos os dados atuais gravados neste dispositivo antes de inserir os dados do backup.</span>
                    </div>
                  ) : (
                    <div className="alert alert--info" style={{ margin: '0' }}>
                      <Icon name="info" size={16} />
                      <span>O modo "Mesclar" preserva os dados existentes no dispositivo e insere ou atualiza os registros contidos no arquivo JSON.</span>
                    </div>
                  )}

                  <Button
                    variant={restoreMode === 'replace' ? 'danger' : 'primary'}
                    size="lg"
                    icon="upload"
                    disabled={restoringJson}
                    onClick={() => {
                      if (restoreMode === 'replace') {
                        setConfirmReplaceOpen(true);
                        setReplaceConfirmText('');
                      } else {
                        void executeRestore('merge');
                      }
                    }}
                  >
                    {restoringJson ? 'Restaurando...' : restoreMode === 'replace' ? 'Substituir base atual com backup' : 'Mesclar backup com base atual'}
                  </Button>
                </div>
              </div>
            ) : null}
          </Card>
        </div>

        <div style={{ marginTop: '20px' }}>
          <Card className="import-grid__main">
            <CardHeader title="Importar Leituras do Coletor (.csv)" icon="upload" />
            <p className="muted" style={{ marginBottom: '16px' }}>
              Suba o CSV exportado do coletor de dados. O sistema deduplica as leituras, insere os novos eventos na sessão ativa do PC e atualiza o status/sala dos bens correspondentes sem apagar a base.
            </p>
            <input
              ref={collectorInputRef}
              type="file"
              accept=".csv"
              className="sr-only"
              onChange={(e) => void handleCollectorFile(e.target.files?.[0])}
            />
            <button
              type="button"
              className="dropzone"
              onClick={() => collectorInputRef.current?.click()}
              disabled={inspectingCollector || applyingCollector}
            >
              <span className="dropzone__icon">
                <Icon name="file" size={28} />
              </span>
              <span className="dropzone__title">
                {collectorFileName ?? 'Clique para selecionar o CSV de leituras do coletor'}
              </span>
              <span className="dropzone__subtitle">
                UTF-8 com BOM, separador ; ou ,
              </span>
            </button>

            {inspectingCollector ? (
              <div className="inline-status" style={{ marginTop: '12px' }}>
                <span className="spinner" /> Analisando prévia das leituras...
              </div>
            ) : null}

            {collectorDone !== null ? (
              <div className="alert alert--success" style={{ marginTop: '16px' }}>
                <Icon name="check" size={18} />
                <div>
                  <strong>Importação de leituras do coletor concluída</strong>
                  <ul style={{ margin: '8px 0 0 16px', padding: 0, fontSize: '13px' }}>
                    <li><strong>Novas leituras importadas:</strong> {formatNumber(collectorDone.importedReadings)}</li>
                    <li><strong>Duplicadas ignoradas:</strong> {formatNumber(collectorDone.duplicateIgnored)}</li>
                    <li><strong>Bens atualizados/criados:</strong> {formatNumber(collectorDone.assetsUpdated + collectorDone.newAssetsCreated)}</li>
                  </ul>
                </div>
              </div>
            ) : null}

            {collectorPreview ? (
              <div style={{ marginTop: '16px' }} className="form-stack">
                <div className="box" style={{ background: '#f7faf8', padding: '16px', borderRadius: '8px' }}>
                  <h4 style={{ margin: '0 0 10px 0', color: '#0f5132' }}>Prévia do Coletor</h4>
                  <p style={{ margin: '4px 0', fontSize: '13px' }}><strong>Arquivo:</strong> {collectorPreview.fileName} ({formatFileSize(collectorPreview.fileSize)})</p>
                  <p style={{ margin: '4px 0', fontSize: '13px' }}><strong>Total de linhas válidas:</strong> {formatNumber(collectorPreview.validRows)}</p>
                  
                  <div className="preview-summary" style={{ marginTop: '12px', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))' }}>
                    <div>
                      <span>Novas Leituras</span>
                      <strong>{formatNumber(collectorPreview.newReadingsCount)}</strong>
                    </div>
                    <div>
                      <span>Duplicadas Ignoradas</span>
                      <strong>{formatNumber(collectorPreview.duplicateReadingsCount)}</strong>
                    </div>
                    <div>
                      <span>Linhas Ignoradas</span>
                      <strong>{formatNumber(collectorPreview.ignoredRows)}</strong>
                    </div>
                  </div>
                </div>

                {!session ? (
                  <div className="alert alert--warning">
                    <Icon name="alert" size={16} />
                    <span>Atenção: Não há nenhuma sessão ativa no PC. Crie ou ative uma sessão antes de aplicar.</span>
                  </div>
                ) : null}

                <Button
                  variant="primary"
                  size="lg"
                  icon="upload"
                  disabled={applyingCollector || collectorPreview.newReadingsCount === 0 || !session}
                  onClick={applyCollectorImport}
                >
                  {applyingCollector ? 'Aplicando...' : 'Aplicar importação de leituras'}
                </Button>
              </div>
            ) : null}
          </Card>
        </div>

        <div style={{ marginTop: '20px' }}>
          <Card className="import-grid__main">
            <CardHeader title="Anexar Novos Bens (Planilha Modelo CSV - Sem Apagar Base)" icon="upload" />
            <div style={{ marginBottom: '16px' }}>
              <Button
                variant="secondary"
                icon="download"
                onClick={() => {
                  downloadNewAssetsTemplate();
                  push('Baixando planilha modelo de aquisições (.csv)...', 'info');
                }}
              >
                Baixar Planilha Modelo (.csv)
              </Button>
            </div>
            <input
              ref={newAssetsInputRef}
              type="file"
              accept=".csv"
              className="sr-only"
              onChange={(e) => void handleNewAssetsFile(e.target.files?.[0])}
            />
            <button
              type="button"
              className="dropzone"
              onClick={() => newAssetsInputRef.current?.click()}
              disabled={inspectingNewAssets || applyingNewAssets}
            >
              <span className="dropzone__icon">
                <Icon name="file" size={28} />
              </span>
              <span className="dropzone__title">
                {newAssetsFileName ?? 'Clique para selecionar o CSV de novos bens'}
              </span>
              <span className="dropzone__subtitle">
                UTF-8 com BOM ou UTF-8, separador ; ou ,
              </span>
            </button>

            {newAssetsDone !== null ? (
              <div className="alert alert--success" style={{ marginTop: '16px' }}>
                <Icon name="check" size={18} />
                <div>
                  <strong>Importação incremental concluída</strong>
                  <span>
                    {formatNumber(newAssetsDone.inserted)} bens novos inseridos e {formatNumber(newAssetsDone.updated)} bens atualizados.
                  </span>
                </div>
              </div>
            ) : null}

            {newAssetsPreview ? (
              <div style={{ marginTop: '16px' }} className="form-stack">
                <div className="box" style={{ background: '#f7faf8', padding: '12px', borderRadius: '8px' }}>
                  <p><strong>Arquivo:</strong> {newAssetsPreview.fileName} ({formatFileSize(newAssetsPreview.fileSize)})</p>
                  <p><strong>Linhas válidas:</strong> {formatNumber(newAssetsPreview.validRows)} (Ignoradas: {formatNumber(newAssetsPreview.ignoredRows)})</p>
                  <p><strong>Bens novos inseridos:</strong> {formatNumber(newAssetsPreview.newAssetsCount)}</p>
                  <p><strong>Bens atualizados:</strong> {formatNumber(newAssetsPreview.updatedAssetsCount)}</p>
                  <p><strong>Bens sem alterações:</strong> {formatNumber(newAssetsPreview.unchangedCount)}</p>
                </div>
                <Button
                  variant="primary"
                  icon="upload"
                  disabled={applyingNewAssets || (newAssetsPreview.newAssetsCount === 0 && newAssetsPreview.updatedAssetsCount === 0)}
                  onClick={applyNewAssets}
                >
                  {applyingNewAssets ? 'Aplicando...' : 'Aplicar importação incremental'}
                </Button>
              </div>
            ) : null}
          </Card>
        </div>

        <div style={{ marginTop: '20px' }}>
          <Card className="import-grid__main">
            <CardHeader title="Importar Histórico de Manutenções (VMME110.CSV — Senior)" icon="upload" />
            <input
              ref={seniorInputRef}
              type="file"
              accept=".csv"
              className="sr-only"
              onChange={(e) => void handleSeniorFile(e.target.files?.[0])}
            />
            <button
              type="button"
              className="dropzone"
              onClick={() => seniorInputRef.current?.click()}
              disabled={inspectingSenior || applyingSenior}
            >
              <span className="dropzone__icon">
                <Icon name="file" size={28} />
              </span>
              <span className="dropzone__title">
                {seniorFileName ?? 'Clique para selecionar o relatório VMME110.CSV'}
              </span>
              <span className="dropzone__subtitle">
                Encoding Windows-1252 nativo com detecção e concatenação de linhas quebradas
              </span>
            </button>

            {seniorDone !== null ? (
              <div className="alert alert--success" style={{ marginTop: '16px' }}>
                <Icon name="check" size={18} />
                <div>
                  <strong>Importação de manutenções concluída</strong>
                  <span>{formatNumber(seniorDone)} registros importados com sucesso para a base local.</span>
                </div>
              </div>
            ) : null}

            {seniorPreview ? (
              <div style={{ marginTop: '16px' }} className="form-stack">
                <div className="box" style={{ background: '#f7faf8', padding: '12px', borderRadius: '8px' }}>
                  <p><strong>Arquivo:</strong> {seniorPreview.fileName} ({formatFileSize(seniorPreview.fileSize)})</p>
                  <p><strong>Linhas lidas:</strong> {formatNumber(seniorPreview.summary.totalRows)}</p>
                  <p><strong>Novas manutenções para importar:</strong> {formatNumber(seniorPreview.summary.imported)}</p>
                  <p><strong>Duplicidades ignoradas:</strong> {formatNumber(seniorPreview.summary.duplicates)}</p>
                </div>
                <Button
                  variant="primary"
                  icon="upload"
                  disabled={applyingSenior || seniorPreview.summary.imported === 0}
                  onClick={applySenior}
                >
                  {applyingSenior ? 'Importando...' : 'Confirmar importação de manutenções'}
                </Button>
              </div>
            ) : null}
          </Card>
        </div>

        <div style={{ marginTop: '20px' }}>
          <Card className="import-grid__main">
            <CardHeader title="Anexar Manutenções via Planilha Modelo (.csv)" icon="upload" />
            <div style={{ marginBottom: '16px' }}>
              <Button
                variant="secondary"
                icon="download"
                onClick={() => {
                  downloadMaintenanceTemplate();
                  push('Baixando planilha modelo de manutenções (.csv)...', 'info');
                }}
              >
                Baixar Planilha Modelo de Manutenções (.csv)
              </Button>
            </div>
            <input
              ref={maintenanceTemplateInputRef}
              type="file"
              accept=".csv"
              className="sr-only"
              onChange={(e) => void handleMaintenanceTemplateFile(e.target.files?.[0])}
            />
            <button
              type="button"
              className="dropzone"
              onClick={() => maintenanceTemplateInputRef.current?.click()}
              disabled={inspectingMaintenanceTemplate || applyingMaintenanceTemplate}
            >
              <span className="dropzone__icon">
                <Icon name="file" size={28} />
              </span>
              <span className="dropzone__title">
                {maintenanceTemplateFileName ?? 'Clique para selecionar o CSV de manutenções'}
              </span>
              <span className="dropzone__subtitle">
                UTF-8 com BOM ou UTF-8, separador ; ou ,
              </span>
            </button>

            {maintenanceTemplateDone !== null ? (
              <div className="alert alert--success" style={{ marginTop: '16px' }}>
                <Icon name="check" size={18} />
                <div>
                  <strong>Anexo de manutenções concluído</strong>
                  <span>{formatNumber(maintenanceTemplateDone)} manutenções novas anexadas com sucesso.</span>
                </div>
              </div>
            ) : null}

            {maintenanceTemplatePreview ? (
              <div style={{ marginTop: '16px' }} className="form-stack">
                <div className="box" style={{ background: '#f7faf8', padding: '12px', borderRadius: '8px' }}>
                  <p><strong>Arquivo:</strong> {maintenanceTemplatePreview.fileName} ({formatFileSize(maintenanceTemplatePreview.fileSize)})</p>
                  <p><strong>Linhas válidas:</strong> {formatNumber(maintenanceTemplatePreview.validRows)} (Linhas inválidas / ignoradas: {formatNumber(maintenanceTemplatePreview.ignoredRows)})</p>
                  <p><strong>Manutenções novas anexadas:</strong> {formatNumber(maintenanceTemplatePreview.newMaintenancesCount)}</p>
                  <p><strong>Duplicadas ignoradas:</strong> {formatNumber(maintenanceTemplatePreview.duplicateCount)}</p>
                </div>
                <Button
                  variant="primary"
                  icon="upload"
                  disabled={applyingMaintenanceTemplate || maintenanceTemplatePreview.newMaintenancesCount === 0}
                  onClick={applyMaintenanceTemplate}
                >
                  {applyingMaintenanceTemplate ? 'Anexando...' : 'Aplicar anexo de manutenções'}
                </Button>
              </div>
            ) : null}
          </Card>
        </div>

        <aside className="import-grid__side">
          <Card>
            <CardHeader title="2. Aplicar" icon="save" />
            {hasData ? (
              <>
                <div className="alert alert--warning">
                  <Icon name="alert" size={18} />
                  <div>
                    <strong>Já existem dados neste dispositivo</strong>
                    <span>
                      A importação inicial exige um backup exportado e a limpeza da base. A
                      atualização incremental será implementada em etapa futura.
                    </span>
                  </div>
                </div>
                <div className="form-stack">
                  <Button
                    icon="download"
                    block
                    onClick={async () => {
                      const name = await downloadBackup();
                      push(`Backup ${name} gerado.`, 'success');
                    }}
                  >
                    Baixar backup completo
                  </Button>
                  <Button
                    variant="danger"
                    icon="trash"
                    block
                    onClick={() => setClearOpen(true)}
                  >
                    Limpar base local
                  </Button>
                </div>
              </>
            ) : (
              <div className="form-stack">
                <p className="muted">
                  A importação cria uma sessão ativa “Inventário importado” com as leituras da
                  planilha. Nada é enviado para a internet.
                </p>
                <Button
                  variant="primary"
                  size="lg"
                  icon="upload"
                  block
                  disabled={!preview || applying}
                  onClick={apply}
                >
                  {applying ? 'Aplicando...' : 'Aplicar importação'}
                </Button>
              </div>
            )}

            {progress ? (
              <div className="import-progress">
                <div className="import-progress__head">
                  <span>
                    {progress.phase === 'assets'
                      ? 'Gravando bens'
                      : progress.phase === 'events'
                        ? 'Gravando leituras'
                        : 'Finalizando'}
                  </span>
                  <strong>
                    {formatNumber(progress.done)} / {formatNumber(progress.total)}
                  </strong>
                </div>
                <div className="progress">
                  <span
                    style={{
                      width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            ) : null}
          </Card>

          <Card>
            <CardHeader title="O que acontece na importação" icon="info" />
            <ul className="bullet-list">
              <li>Plaquetas são lidas como texto, preservando zeros à esquerda.</li>
              <li>Duplicidades de cadastro ficam marcadas para revisão manual.</li>
              <li>Leituras sem data ou sala são ignoradas e contabilizadas.</li>
              <li>Divergências são recalculadas pela sala, não pela coluna legada.</li>
              <li>A planilha original não é alterada e nada é gravado no Senior.</li>
            </ul>
          </Card>
        </aside>
      </div>

      <Card>
        <EmptyState
          icon="file"
          title="Formato esperado"
          description="Patrimonio: Plaqueta, Descricao, Local_Original, Status, Ultima_Conferencia. Conferencia: ID, Plaqueta, Data_Hora, Local_Bipagem. Config: Sala_Atual."
        />
      </Card>

      {/* MODAL CONFIRMAÇÃO LIMPAR BASE */}
      <Modal
        open={clearOpen}
        onClose={() => {
          setClearOpen(false);
          setClearConfirm('');
        }}
        title="Limpar base local"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setClearOpen(false);
                setClearConfirm('');
              }}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              icon="trash"
              disabled={clearConfirm.trim().toLocaleUpperCase('pt-BR') !== 'APAGAR'}
              onClick={async () => {
                await clearAllData();
                setClearOpen(false);
                setClearConfirm('');
                push('Base local limpa. Você já pode importar novamente.', 'success');
              }}
            >
              Apagar dados
            </Button>
          </>
        }
      >
        <div className="form-stack">
          <p>
            Esta ação apaga bens, leituras, sessões e configurações <strong>deste dispositivo</strong>.
            A planilha original não é afetada.
          </p>
          <Button
            icon="download"
            onClick={async () => {
              const name = await downloadBackup();
              push(`Backup ${name} gerado.`, 'success');
            }}
          >
            Baixar backup antes de apagar
          </Button>
          <label className="field">
            <span>Digite APAGAR para confirmar</span>
            <input value={clearConfirm} onChange={(event) => setClearConfirm(event.target.value)} />
          </label>
        </div>
      </Modal>

      {/* MODAL CONFIRMAÇÃO SUBSTITUIR BACKUP JSON */}
      <Modal
        open={confirmReplaceOpen}
        onClose={() => {
          setConfirmReplaceOpen(false);
          setReplaceConfirmText('');
        }}
        title="Confirmar Substituição da Base"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setConfirmReplaceOpen(false);
                setReplaceConfirmText('');
              }}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              icon="upload"
              disabled={replaceConfirmText.trim().toLocaleUpperCase('pt-BR') !== 'SUBSTITUIR'}
              onClick={async () => {
                setConfirmReplaceOpen(false);
                setReplaceConfirmText('');
                await executeRestore('replace');
              }}
            >
              Substituir base atual
            </Button>
          </>
        }
      >
        <div className="form-stack">
          <div className="alert alert--danger">
            <Icon name="alert" size={18} />
            <span>Atenção: Todos os dados atuais deste dispositivo serão apagados e substituídos pelos dados do arquivo de backup JSON.</span>
          </div>
          <p>
            Para prosseguir com a substituição e clonagem da base, digite <strong>SUBSTITUIR</strong> abaixo:
          </p>
          <label className="field">
            <span>Digite SUBSTITUIR para confirmar</span>
            <input
              value={replaceConfirmText}
              onChange={(e) => setReplaceConfirmText(e.target.value)}
              placeholder="SUBSTITUIR"
            />
          </label>
        </div>
      </Modal>

      {/* MODAL PROGRESSO RESTAURAÇÃO */}
      <Modal
        open={restoringJson}
        onClose={() => {}}
        title="Restaurando Backup Completo..."
      >
        <div className="form-stack" style={{ textAlign: 'center', padding: '20px 0' }}>
          <span className="spinner" style={{ width: '36px', height: '36px', margin: '0 auto 16px auto' }} />
          <p style={{ fontWeight: 'bold', fontSize: '15px' }}>
            {restoreProgress?.step ?? 'Processando registros...'}
          </p>
          <p className="muted" style={{ fontSize: '13px' }}>
            Gravando dados em lotes para otimizar memória no dispositivo.
          </p>
        </div>
      </Modal>
    </div>
  );
}
