import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  MessageSquareWarning,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {
  clearLocalBugReports,
  createDiagnosticSnapshot,
  exportBugReportsJson,
  formatDiagnosticText,
  getEnvironmentSnapshot,
  loadLocalBugReports,
  reportBug,
  type BugCategory,
  type BugReportPayload,
} from '../utils/bugReporter';

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORIES: Array<{ id: BugCategory; label: string }> = [
  { id: 'ui', label: '界面错位/遮挡' },
  { id: 'audio', label: '发音/音效无声' },
  { id: 'content', label: '单词/判定有误' },
  { id: 'runtime', label: '卡顿/报错' },
  { id: 'other', label: '其他建议' },
];

export function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  const [tab, setTab] = useState<'submit' | 'logs'>('submit');
  const [category, setCategory] = useState<BugCategory>('ui');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [doneText, setDoneText] = useState('');
  const [copied, setCopied] = useState(false);
  const [lastSubmitted, setLastSubmitted] = useState<BugReportPayload | null>(null);
  const [logs, setLogs] = useState<BugReportPayload[]>([]);

  useEffect(() => {
    if (!open) return;
    setLogs(loadLocalBugReports());
    setDoneText('');
    setCopied(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, open]);

  if (!open) return null;

  const env = getEnvironmentSnapshot();

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setDoneText('');
    try {
      const result = await reportBug({
        source: 'manual',
        category,
        message: message.trim() || `玩家反馈：${CATEGORIES.find((c) => c.id === category)?.label || '问题'}`,
      });
      setLastSubmitted(result.report);
      setLogs(loadLocalBugReports());
      setMessage('');
      setDoneText(
        result.sentToServer
          ? '已自动提交并保存，感谢帮忙试玩！'
          : '已保存在本机记录（当前为纯静态模式，可点下方「复制诊断信息」发给作者）。'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async (target?: BugReportPayload) => {
    const sample = target ?? lastSubmitted ?? createDiagnosticSnapshot(category, message);
    try {
      await navigator.clipboard.writeText(formatDiagnosticText(sample));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setDoneText('当前浏览器限制了剪贴板，请点「最近记录」导出 JSON。');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D2E25]/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="试玩问题反馈"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-pop-in flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#D7E2D6] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#ECF1EB] px-5 py-4">
          <div className="flex items-center gap-2">
            <MessageSquareWarning className="h-5 w-5 text-[#1F8A5B]" />
            <h2 className="font-display text-lg font-bold text-[#1D2E25]">试玩问题反馈</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            className="rounded-lg p-1.5 text-[#586B60] hover:bg-[#F3F7F2]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-1 border-b border-[#ECF1EB] bg-[#F8FAF7] px-5 py-2">
          <button
            type="button"
            onClick={() => setTab('submit')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'submit'
                ? 'bg-white text-[#1D2E25] shadow-xs'
                : 'text-[#586B60] hover:text-[#1D2E25]'
            }`}
          >
            提交问题
          </button>
          <button
            type="button"
            onClick={() => {
              setLogs(loadLocalBugReports());
              setTab('logs');
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors tabular-nums ${
              tab === 'logs'
                ? 'bg-white text-[#1D2E25] shadow-xs'
                : 'text-[#586B60] hover:text-[#1D2E25]'
            }`}
          >
            最近记录 ({logs.length})
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4">
          {tab === 'submit' ? (
            <>
              <p className="text-xs leading-relaxed text-[#586B60]">
                仅采集页面报错、关卡状态与浏览器兼容信息，不收集姓名、手机号或账号，仅用于修复 Bug。
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      category === c.id
                        ? 'border-[#1F8A5B] bg-[#EDF7E8] text-[#176442]'
                        : 'border-[#D7E2D6] bg-white text-[#586B60] hover:text-[#1D2E25]'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                maxLength={500}
                placeholder="简单说说刚才遇到了什么（选填，例如：点击发音没声音 / 某个按钮点不动）"
                className="mt-3 w-full rounded-xl border border-[#D7E2D6] p-3 text-sm text-[#1D2E25] outline-none focus:border-[#1F8A5B]"
              />

              <div className="mt-3 rounded-xl bg-[#F8FAF7] px-3.5 py-2.5 text-xs text-[#586B60]">
                当前环境：{env.isDouyin ? '抖音内置浏览器' : env.isMobile ? '手机浏览器' : '桌面浏览器'} ·{' '}
                {env.viewport} · 语音朗读{env.hasSpeech ? '可用' : '不可用'} · 音效
                {env.hasAudioCtx ? '可用' : '不可用'}
              </div>

              {doneText && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#C6E5D0] bg-[#EDF7E8] px-3.5 py-2.5 text-xs font-medium text-[#176442]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{doneText}</span>
                </div>
              )}

              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy()}
                  className="flex items-center gap-1.5 rounded-xl border border-[#D7E2D6] bg-white px-4 py-2 text-xs font-semibold text-[#1D2E25] hover:bg-[#F3F7F2]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{copied ? '已复制诊断' : '复制诊断信息'}</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmit}
                  className="flex items-center gap-1.5 rounded-xl bg-[#1F8A5B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#176F48] disabled:bg-[#C6D3C5]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{submitting ? '提交中...' : '提交反馈'}</span>
                </button>
              </div>
            </>
          ) : (
            <div>
              {logs.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#586B60]">暂时没有捕获到报错或反馈记录。</p>
              ) : (
                <>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-xs text-[#586B60]">本机最近 {logs.length} 条记录</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => exportBugReportsJson(logs)}
                        className="flex items-center gap-1 rounded-lg border border-[#D7E2D6] px-2.5 py-1.5 text-xs font-medium text-[#1D2E25] hover:bg-[#F3F7F2]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>导出 JSON</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          clearLocalBugReports();
                          setLogs([]);
                        }}
                        className="flex items-center gap-1 rounded-lg border border-[#D7E2D6] px-2.5 py-1.5 text-xs font-medium text-[#9A2F20] hover:bg-[#FCEAE7]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>清空</span>
                      </button>
                    </div>
                  </div>
                  <div className="divide-y divide-[#ECF1EB] rounded-xl border border-[#D7E2D6]">
                    {logs.map((item) => (
                      <div key={item.id} className="px-3.5 py-3 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#1D2E25]">
                            {item.source === 'auto' ? '自动捕获' : '手动反馈'} · {item.category} · {item.screen}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(item)}
                            className="text-[#1F8A5B] hover:underline whitespace-nowrap shrink-0"
                          >
                            复制
                          </button>
                        </div>
                        <p className="mt-1 text-[#4D5F53]">{item.message}</p>
                        <p className="mt-0.5 text-[11px] text-[#7B8E82] tabular-nums">{item.createdAt}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
