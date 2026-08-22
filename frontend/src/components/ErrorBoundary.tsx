import React, { Component, ErrorInfo, ReactNode } from "react";
<<<<<<< HEAD
import { AlertTriangle, RefreshCw, Home, ChevronDown, ChevronUp } from "lucide-react";
=======
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
<<<<<<< HEAD
  errorInfo?: ErrorInfo;
  showDetails: boolean;
=======
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
<<<<<<< HEAD
    hasError: false,
    showDetails: false,
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
=======
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
<<<<<<< HEAD
    console.error("Uncaught runtime error caught by ErrorBoundary:", error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
=======
    console.error("Uncaught error:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false });
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
    window.location.href = "/dashboard";
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6 font-outfit">
<<<<<<< HEAD
          <div className="max-w-lg w-full card-soft text-center space-y-6 p-8 sm:p-10 border-destructive/20 bg-destructive/5 rounded-3xl shadow-xl">
            <div className="w-16 h-16 bg-destructive/10 rounded-2xl flex items-center justify-center mx-auto text-destructive">
              <AlertTriangle size={36} />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-foreground">Something went wrong</h2>
              <p className="text-sm text-muted-foreground">
=======
          <div className="max-w-md w-full card-soft text-center space-y-8 p-12 border-destructive/20 bg-destructive/5">
            <div className="w-20 h-20 bg-destructive/10 rounded-3xl flex items-center justify-center mx-auto text-destructive">
              <AlertTriangle size={40} />
            </div>

            <div className="space-y-2">
              <h2 className="text-3xl font-bold text-foreground">Something went wrong</h2>
              <p className="text-muted-foreground">
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
                We've encountered an unexpected error. Don't worry, your data is safe.
              </p>
            </div>

<<<<<<< HEAD
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={this.handleReset}
                className="flex-1 py-3.5 bg-primary text-primary-foreground rounded-xl font-bold text-sm shadow-md flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors cursor-pointer"
              >
                <RefreshCw size={16} /> Go to Dashboard
              </button>
              <button
                onClick={() => (window.location.href = "/")}
                className="flex-1 py-3.5 bg-muted text-foreground rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-muted/80 transition-colors cursor-pointer"
              >
                <Home size={16} /> Go to Welcome
              </button>
            </div>

            {/* Error Diagnostics Toggle */}
            <div className="pt-2 text-left">
              <button
                onClick={() => this.setState((prev) => ({ showDetails: !prev.showDetails }))}
                className="text-xs font-semibold text-muted-foreground hover:text-foreground flex items-center gap-1 mx-auto cursor-pointer"
              >
                {this.state.showDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                {this.state.showDetails ? "Hide Error Details" : "View Technical Diagnostics"}
              </button>

              {this.state.showDetails && (
                <div className="mt-3 p-3 bg-black/40 text-rose-300 rounded-xl text-left overflow-auto max-h-48 text-[11px] font-mono border border-border space-y-1">
                  <p className="font-bold text-rose-400">Error: {this.state.error?.message || "Unknown error"}</p>
                  {this.state.error?.stack && (
                    <pre className="text-[10px] text-muted-foreground whitespace-pre-wrap">
                      {this.state.error.stack}
                    </pre>
                  )}
                </div>
              )}
            </div>
=======
            <div className="flex flex-col gap-3">
              <button
                onClick={this.handleReset}
                className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold shadow-lg flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors"
              >
                <RefreshCw size={18} /> Restart Application
              </button>
              <button
                onClick={() => window.location.href = "/"}
                className="w-full py-4 bg-muted text-foreground rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-muted/80 transition-colors"
              >
                <Home size={18} /> Go to Welcome Page
              </button>
            </div>

            {process.env.NODE_ENV === "development" && (
              <div className="mt-8 p-4 bg-black/5 rounded-xl text-left overflow-auto max-h-32">
                <p className="text-[10px] font-mono text-muted-foreground uppercase mb-1">Error Trace</p>
                <p className="text-xs font-mono text-destructive">{this.state.error?.message}</p>
              </div>
            )}
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
