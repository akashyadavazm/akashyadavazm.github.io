import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected runtime error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Uncaught app error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            background: '#0a0a0a',
            color: '#f0f0f0',
            fontFamily: "'Inter', sans-serif",
            textAlign: 'center',
          }}
        >
          <div
            style={{
              maxWidth: '520px',
              padding: '2rem',
              borderRadius: '16px',
              border: '1px solid rgba(255,255,255,0.12)',
              background: 'rgba(20,20,20,0.9)',
            }}
          >
            <h2 style={{ marginBottom: '0.75rem', color: '#0077ff' }}>
              Something went wrong
            </h2>
            <p style={{ marginBottom: '1.5rem', color: '#a0a0a0', wordBreak: 'break-word' }}>
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                padding: '0.75rem 1.75rem',
                borderRadius: '999px',
                border: 'none',
                background: '#0077ff',
                color: '#fff',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
