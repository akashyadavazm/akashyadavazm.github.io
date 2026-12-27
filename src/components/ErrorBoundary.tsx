import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  name: string;
  message: string;
  stack: string;
  componentStack: string;
  copied: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      name: '',
      message: '',
      stack: '',
      componentStack: '',
      copied: false,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      name: error?.name || 'Error',
      message: error?.message || 'An unexpected runtime error occurred.',
      stack: error?.stack || '',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Uncaught app error:', error, info);
    this.setState({
      componentStack: info?.componentStack || '',
    });
  }

  handleCopyDetails = async () => {
    const { name, message, stack, componentStack } = this.state;
    const details = [
      `${name}: ${message}`,
      stack ? `\nStack:\n${stack}` : '',
      componentStack ? `\nComponent Stack:${componentStack}` : '',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(details);
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 2000);
    } catch {
      // Clipboard may be unavailable
    }
  };

  render() {
    if (this.state.hasError) {
      const { name, message, stack, componentStack, copied } = this.state;
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            background: '#070a10',
            color: '#f2f5fa',
            fontFamily: "'Fira Code', monospace",
            textAlign: 'left',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '720px',
              padding: '2rem',
              borderRadius: '18px',
              border: '1px solid rgba(255,255,255,0.14)',
              background: 'rgba(12,16,26,0.92)',
              boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
            }}
          >
            <h2 style={{ marginBottom: '0.5rem', color: '#0077ff', fontSize: '1.35rem' }}>
              Something went wrong
            </h2>
            <p
              style={{
                marginBottom: '1rem',
                color: '#ff6b8b',
                wordBreak: 'break-word',
                fontSize: '0.95rem',
                fontWeight: 600,
              }}
            >
              {name ? `${name}: ` : ''}
              {message}
            </p>

            {(stack || componentStack) && (
              <details open style={{ marginBottom: '1.25rem' }}>
                <summary
                  style={{
                    cursor: 'pointer',
                    color: '#a3afc2',
                    fontSize: '0.84rem',
                    marginBottom: '0.5rem',
                  }}
                >
                  Stack trace
                </summary>
                <pre
                  style={{
                    maxHeight: '260px',
                    overflow: 'auto',
                    padding: '0.9rem',
                    borderRadius: '10px',
                    background: 'rgba(0,0,0,0.45)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: '#d4dce8',
                    fontSize: '0.78rem',
                    lineHeight: 1.5,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  {stack}
                  {componentStack ? `\n\nComponent Stack:${componentStack}` : ''}
                </pre>
              </details>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => window.location.reload()}
                style={{
                  padding: '0.72rem 1.5rem',
                  borderRadius: '999px',
                  border: 'none',
                  background: '#0077ff',
                  color: '#fff',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                Reload Page
              </button>
              <button
                type="button"
                onClick={() => void this.handleCopyDetails()}
                style={{
                  padding: '0.72rem 1.5rem',
                  borderRadius: '999px',
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: 'transparent',
                  color: '#f2f5fa',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {copied ? 'Copied Details!' : 'Copy Error Details'}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
