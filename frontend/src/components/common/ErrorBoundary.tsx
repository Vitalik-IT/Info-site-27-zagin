import { Component } from 'react';
import type { ReactNode, ErrorInfo } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
          <div className="bg-bg-card border border-border-card rounded-xl p-8 max-w-md w-full text-center">
            <div className="text-4xl mb-4">&#9888;</div>
            <h2 className="text-xl font-bold text-text-primary mb-2">Щось пішло не так</h2>
            <p className="text-text-secondary text-sm mb-6">
              Виникла непередбачена помилка. Спробуйте перезавантажити сторінку.
            </p>
            <button
              onClick={this.handleRetry}
              className="px-6 py-2.5 bg-accent-green text-bg-primary font-semibold rounded-lg hover:bg-accent-green/90 transition-colors"
            >
              Спробувати знову
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
