import { Component } from 'react';
import { Link } from 'react-router-dom';

export default class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center bg-neutral-light">
          <div className="max-w-md bg-white border border-gray-200 rounded-2xl p-8 shadow-lg space-y-4">
            <h2 className="text-2xl font-black text-primary">Unable to Load Page</h2>
            <p className="text-sm text-neutral-muted leading-relaxed">
              A network error or browser extension blocked loading this section. Please reload the page or return home.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="bg-primary hover:bg-primary-light text-white font-bold px-5 py-2.5 rounded-lg text-xs cursor-pointer transition-colors"
              >
                Reload Page
              </button>
              <Link
                to="/"
                onClick={() => this.setState({ hasError: false })}
                className="bg-accent hover:bg-accent-hover text-primary font-bold px-5 py-2.5 rounded-lg text-xs transition-colors"
              >
                Go Home
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
