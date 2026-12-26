import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { GitHubFileItem, PlayerProgress, UnitData } from '../types';
import { DEFAULT_GITHUB_REPO, REPO_TEXTBOOK_REFS } from '../data';
import { parseTextbookContent } from '../utils/repoParser';
import { exportProgressJson, sanitizeProgress } from '../utils/storage';

interface GitHubSyncModalProps {
  open: boolean;
  progress: PlayerProgress;
  onClose: () => void;
  onImportUnits: (units: UnitData[], repoUrl: string, label: string) => void;
  onRestoreProgress: (restored: PlayerProgress) => void;
  onClearCustomUnits: () => void;
}

export function GitHubSyncModal({
  open,
  progress,
  onClose,
  onImportUnits,
  onRestoreProgress,
  onClearCustomUnits,
}: GitHubSyncModalProps) {
  const [repoUrl, setRepoUrl] = useState(progress.lastRepoUrl || DEFAULT_GITHUB_REPO);
  const [branch, setBranch] = useState('');
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [repoMeta, setRepoMeta] = useState<{ owner: string; repo: string; branch: string } | null>(null);
  const [files, setFiles] = useState<GitHubFileItem[]>([]);
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, open]);

  if (!open) return null;

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setNotice('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<PlayerProgress>;
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        Array.isArray(parsed) ||
        typeof parsed.coins !== 'number' ||
        !Number.isFinite(parsed.coins) ||
        parsed.coins < 0
      ) {
        setError('备份文件格式不正确，请选择本应用导出的进度 JSON 文件。');
        return;
      }
      onRestoreProgress(sanitizeProgress(parsed));
      setNotice('已成功恢复存档进度与错题记录。');
    } catch {
      setError('读取备份文件失败，请确认文件未损坏且为 JSON 格式。');
    }
  };

  const fetchTree = async () => {
    setLoading(true);
    setError('');
    setNotice('');
    setFiles([]);
    setSelectedPaths(new Set());
    try {
      const qs = new URLSearchParams({ repo: repoUrl.trim() });
      if (branch.trim()) qs.set('branch', branch.trim());
      const res = await fetch(`/api/github/tree?${qs.toString()}`);
      const data = (await res.json()) as {
        error?: string;
        owner?: string;
        repo?: string;
        branch?: string;
        files?: GitHubFileItem[];
      };
      if (!res.ok || !data.files) {
        setError(data.error || '读取仓库目录失败');
        return;
      }
      const englishFiles = data.files.filter(
        (f) =>
          f.kind === 'data' ||
          /英语|english|unit|word|vocab|初中|pep/i.test(f.path)
      );
      const displayFiles = englishFiles.length > 0 ? englishFiles : data.files.slice(0, 40);
      setRepoMeta({ owner: data.owner || '', repo: data.repo || '', branch: data.branch || 'main' });
      setFiles(displayFiles);
      const autoSelect = new Set(displayFiles.filter((f) => f.kind === 'data').slice(0, 8).map((f) => f.path));
      setSelectedPaths(autoSelect);
      if (displayFiles.length === 0) {
        setNotice('该仓库暂未检测到可识别的英语词表或 PDF 文件。');
      } else if (autoSelect.size === 0) {
        setNotice('已定位仓库中的人教版英语 PDF 教材目录；全部 5 册（七上、七下、八上、八下、九上）共 42 个单元均已按原书校对升级为完整版（含波次词库、句型对话、阅读闯关、语法与听音拼读）。你也可以随时接入包含 JSON / CSV / MD / TXT 词表的仓库。');
      }
    } catch {
      setError('请求仓库失败，请检查网络连接后重试。');
    } finally {
      setLoading(false);
    }
  };

  const importSelected = async () => {
    if (!repoMeta || selectedPaths.size === 0) return;
    setImporting(true);
    setError('');
    setNotice('');
    try {
      const imported: UnitData[] = [];
      for (const filePath of selectedPaths) {
        const qs = new URLSearchParams({
          repo: `${repoMeta.owner}/${repoMeta.repo}`,
          branch: repoMeta.branch,
          path: filePath,
        });
        const res = await fetch(`/api/github/file?${qs.toString()}`);
        if (!res.ok) continue;
        const data = (await res.json()) as { content?: string };
        if (data.content) {
          imported.push(...parseTextbookContent(filePath, data.content));
        }
      }
      if (imported.length === 0) {
        setError('所选文件中未识别出有效词条（需包含英文单词与中文释义列）。');
        return;
      }
      onImportUnits(imported, repoUrl.trim(), `${repoMeta.owner}/${repoMeta.repo}`);
      const wordTotal = imported.reduce((sum, u) => sum + u.words.length, 0);
      setNotice(`已成功导入 ${imported.length} 个单元、共 ${wordTotal} 个词条并保存在浏览器本地。`);
    } catch {
      setError('导入词表时出错，请重试。');
    } finally {
      setImporting(false);
    }
  };

  const toggleFile = (p: string) => {
    setSelectedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D2E25]/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="教材同步与存档"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-pop-in flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#D7E2D6] bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#ECF1EB] px-6 py-4">
          <div className="flex items-center gap-2">
            <FolderGit2 className="h-5 w-5 text-[#1F8A5B]" />
            <h2 className="font-display text-lg font-bold text-[#1D2E25]">
              教材库与 GitHub 同步
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            className="rounded-lg p-1.5 text-[#586B60] hover:bg-[#F3F7F2] hover:text-[#1D2E25]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto px-6 py-5">
          {/* Built-in status */}
          <div className="rounded-xl border border-[#C6E5D0] bg-[#EDF7E8] p-4">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1F8A5B]" />
              <div className="text-sm text-[#1D2E25]">
                <p className="font-semibold">已内置清晰校对的 2024 新版人教版初中英语词库</p>
                <p className="mt-1 text-xs leading-relaxed text-[#425B4B]">
                  已对齐你仓库中的全部 5 册修订版目录（七上 10 单元、七下 8 单元、八上 8 单元、八下 8 单元、九上 8 单元），共 42 个单元已全部升级为完整版（全单元词条/短语/缩略词、语音拼读与听音闯关、语法讲解与闯关、情境对话与 Section B 阅读闯关）。
                </p>
              </div>
            </div>
          </div>

          {/* Direct PDF textbook references from user's GitHub repo */}
          <div className="mt-5">
            <h3 className="font-display text-sm font-bold text-[#1D2E25]">
              参考原书（来自 yeguihua19810428/China-Textbook-New）
            </h3>
            <div className="mt-2.5 divide-y divide-[#ECF1EB] rounded-xl border border-[#D7E2D6]">
              {REPO_TEXTBOOK_REFS.map((book) => (
                <div key={book.gradeLabel} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#9A6512]" />
                    <span className="font-semibold text-[#1D2E25]">{book.gradeLabel}</span>
                    <span className="text-[#586B60] tabular-nums">
                      {book.pages} 页 · {book.sizeLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <a
                      href={book.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#1F8A5B] hover:underline"
                    >
                      <span>GitHub PDF</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <a
                      href={book.kebiaoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#586B60] hover:text-[#1D2E25] hover:underline"
                    >
                      <span>课标对照</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live GitHub Repo Scanner */}
          <div className="mt-6">
            <h3 className="font-display text-sm font-bold text-[#1D2E25]">
              读取其他公开 GitHub 词表仓库（支持 JSON / CSV / TSV / MD / TXT）
            </h3>
            <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
              <input
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/owner/repo"
                className="flex-1 rounded-xl border border-[#D7E2D6] px-3.5 py-2.5 text-sm text-[#1D2E25] outline-none focus:border-[#1F8A5B]"
              />
              <input
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="分支（可留空）"
                className="w-full rounded-xl border border-[#D7E2D6] px-3 py-2.5 text-sm text-[#1D2E25] outline-none focus:border-[#1F8A5B] sm:w-32"
              />
              <button
                type="button"
                disabled={loading || !repoUrl.trim()}
                onClick={fetchTree}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#1F8A5B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#176F48] disabled:bg-[#C6D3C5] whitespace-nowrap shrink-0"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                <span>读取目录</span>
              </button>
            </div>

            {error && (
              <p className="mt-3 rounded-lg border border-[#C94A38] bg-[#FCEAE7] px-3.5 py-2 text-xs text-[#9A2F20]">
                {error}
              </p>
            )}
            {notice && (
              <p className="mt-3 rounded-lg border border-[#E6C58E] bg-[#FDF6E7] px-3.5 py-2 text-xs leading-relaxed text-[#7E5A1E]">
                {notice}
              </p>
            )}

            {files.length > 0 && (
              <div className="mt-3">
                <div className="max-h-48 overflow-y-auto divide-y divide-[#ECF1EB] rounded-xl border border-[#D7E2D6]">
                  {files.map((f) => {
                    const isData = f.kind === 'data' || f.kind === 'markdown';
                    return (
                      <div key={f.path} className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs">
                        <label className="flex min-w-0 flex-1 items-center gap-2">
                          {isData ? (
                            <input
                              type="checkbox"
                              checked={selectedPaths.has(f.path)}
                              onChange={() => toggleFile(f.path)}
                              className="h-4 w-4 accent-[#1F8A5B]"
                            />
                          ) : (
                            <FileText className="h-4 w-4 shrink-0 text-[#9A6512]" />
                          )}
                          <span className="truncate text-[#1D2E25]">{f.path}</span>
                        </label>
                        {isData ? (
                          <span className="shrink-0 text-[#586B60]">可导入</span>
                        ) : (
                          <a
                            href={f.htmlUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="shrink-0 text-[#1F8A5B] hover:underline"
                          >
                            打开 PDF
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>

                {selectedPaths.size > 0 && (
                  <button
                    type="button"
                    disabled={importing}
                    onClick={importSelected}
                    className="mt-3 flex items-center gap-1.5 rounded-xl bg-[#D98218] px-4 py-2 text-xs font-semibold text-white hover:bg-[#BD6E10] disabled:bg-[#C6D3C5]"
                  >
                    {importing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>导入所选 {selectedPaths.size} 个词表文件</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Local progress backup */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECF1EB] pt-4">
            <div className="text-xs text-[#586B60]">
              {progress.customUnits.length > 0
                ? `当前已额外同步 ${progress.customUnits.length} 个仓库单元（${progress.syncedRepoLabel}）`
                : '当前使用内置 42 单元纯净词库，进度保存在本机浏览器'}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {progress.customUnits.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCustomUnits}
                  className="flex items-center gap-1 rounded-lg border border-[#D7E2D6] px-3 py-1.5 text-xs font-medium text-[#9A2F20] hover:bg-[#FCEAE7]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>清空同步</span>
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleRestoreFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1 rounded-lg border border-[#D7E2D6] px-3 py-1.5 text-xs font-medium text-[#1D2E25] hover:bg-[#F3F7F2]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>导入备份</span>
              </button>
              <button
                type="button"
                onClick={() => exportProgressJson(progress)}
                className="flex items-center gap-1 rounded-lg border border-[#D7E2D6] px-3 py-1.5 text-xs font-medium text-[#1D2E25] hover:bg-[#F3F7F2]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>导出进度备份</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
