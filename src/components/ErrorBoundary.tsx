import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

type Props = {
  children: ReactNode;
  resetKey?: string;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
};

type State = { hasError: boolean };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[v0] Error boundary caught a render error:', error, info.componentStack);
  }

  componentDidUpdate(previous: Props) {
    if (this.state.hasError && previous.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  private retry = () => this.setState({ hasError: false });

  render() {
    if (!this.state.hasError) return this.props.children;
    const {
      title = 'Something went sideways',
      description = 'This panel hit an unexpected error. Your other panels and saved charts are untouched.',
      actionLabel = 'Reset to blank chart',
      onAction,
    } = this.props;
    return (
      <div className="boundary-fallback" role="alert">
        <span className="boundary-icon">
          <AlertTriangle size={20} />
        </span>
        <h3>{title}</h3>
        <p>{description}</p>
        <div className="boundary-actions">
          <button type="button" className="button button-outline button-small" onClick={this.retry}>
            <RotateCcw size={14} /> Try again
          </button>
          {onAction && (
            <button
              type="button"
              className="button button-primary button-small"
              onClick={() => {
                this.retry();
                onAction();
              }}
            >
              {actionLabel}
            </button>
          )}
        </div>
      </div>
    );
  }
}
