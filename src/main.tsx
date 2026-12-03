import { Component, StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import { App } from './app/App';

interface RootErrorState {
  errorMessage: string | null;
}

class RootErrorBoundary extends Component<{ children: ReactNode }, RootErrorState> {
  state: RootErrorState = { errorMessage: null };

  static getDerivedStateFromError(error: unknown): RootErrorState {
    const msg = error instanceof Error ? error.message : String(error);
    return { errorMessage: msg };
  }

  render() {
    if (this.state.errorMessage) {
      return (
        <div
          role="alert"
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            backgroundColor: '#05060A',
            color: '#E8ECF5',
            fontFamily: 'system-ui, sans-serif',
            textAlign: 'center',
          }}
        >
          <p style={{ color: '#E0182D', letterSpacing: '0.2em', fontSize: '12px' }}>
            RUNTIME RECOVERY
          </p>
          <h1 style={{ margin: '10px 0 8px', fontSize: '24px' }}>
            SPIDERVERSE encountered a rendering error
          </h1>
          <p style={{ maxWidth: '520px', fontSize: '13px', opacity: 0.8 }}>
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              marginTop: '16px',
              padding: '8px 18px',
              borderRadius: '4px',
              border: '1px solid #19E6FF',
              backgroundColor: 'rgba(25, 230, 255, 0.14)',
              color: '#E8ECF5',
              cursor: 'pointer',
            }}
          >
            RELOAD REEL
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  </StrictMode>
);
