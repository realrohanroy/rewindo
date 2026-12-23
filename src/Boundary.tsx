import { Component, type ReactNode } from 'react';
import { clearSave } from './save';

type Props = { children: ReactNode; fallback: ReactNode };

/** Shows `fallback` if anything inside throws, instead of taking the whole page down. */
export class Boundary extends Component<Props, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  render() {
    return this.state.broken ? this.props.fallback : this.props.children;
  }
}

/** The last resort. Decisions are saved as they are made, so reloading brings the player back. */
export function Crashed() {
  return (
    <main className="crashed" role="alert">
      <div className="brand">Rewindo</div>
      <h1>Something broke. Your progress is saved.</h1>
      <p>Reload the page and choose Resume to carry on from where you were.</p>
      <div className="actions">
        <button className="primary" onClick={() => window.location.reload()}>
          Reload
        </button>
        <button
          className="ghost"
          onClick={() => {
            clearSave();
            window.location.reload();
          }}
        >
          Start fresh
        </button>
      </div>
    </main>
  );
}
