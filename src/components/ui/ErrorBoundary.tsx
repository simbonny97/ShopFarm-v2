import { Component, type ErrorInfo, type ReactNode } from "react";
import { Link } from "react-router";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ShopFarm error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-[60vh] place-items-center px-4 text-center">
          <div>
            <p className="text-4xl font-extrabold text-red-500">!</p>
            <h1 className="mt-4 text-xl font-bold text-brand-950">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-stone-600">
              An unexpected error occurred. Please try again.
            </p>
            <Link
              to="/"
              className="mt-6 inline-block rounded-xl bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
            >
              Back to home
            </Link>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
