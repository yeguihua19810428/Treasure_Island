import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import {
  formatDiagnosticText,
  reportBug,
  type BugReportPayload,
} from '../utils/bugReporter';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  copied: boolean;
  lastReport: BugReportPayload | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    copied: false,
    lastReport: null,
  };

  public static getDerivedStateFromError(): Partial<State> {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    reportBug({
      source: 'auto',
      category: 'crash',
      message: error.message || '页面渲染异常',
      stack: `${error.stack || ''}\n${info.componentStack || ''}`,
    })
      .then(({ report }) => this.setState({ lastReport: report }))
      .catch(() => {});
  }

  private handleCopy = async () => {
    if (!this.state.lastReport) return;
    try {
      await navigator.clipboard.writeText(formatDiagnosticText(this.state.lastReport));
      this.setState({ copied: true });
      window.setTimeout(() => this.setState({ copied: false }), 2000);
    } catch {
      // Clipboard may be blocked in restricted WebViews
    }
  };

  public render() {
    if (!this.state.hasError) {
      return this.props.children;
    }
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F3F7F2] p-6 text-[#1D2E25]">
        <div className="w-full max-w-md rounded-2xl border border-[#D7E2D6] bg-white p-7 text-center shadow-sm">
          <h1 className="font-display text-2xl font-bold">页面遇到一个小问题</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#586B60]">
            错误原因和设备信息已自动记录，你可以刷新继续闯关（本地学习进度不会丢失）。
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {this.state.lastReport && (
              <button
                type="button"
                onClick={this.handleCopy}
                className="flex items-center gap-1.5 rounded-xl border border-[#D7E2D6] bg-white px-4 py-2.5 text-sm font-medium text-[#1D2E25] hover:bg-[#F3F7F2]"
              >
                <Copy className="h-4 w-4" />
                <span>{this.state.copied ? '已复制诊断' : '复制诊断信息'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="flex items-center gap-1.5 rounded-xl bg-[#1F8A5B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#176F48]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>重新加载</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
