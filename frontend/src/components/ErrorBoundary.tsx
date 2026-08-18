import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false });
    window.location.href = "/dashboard";
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6 font-outfit">
          <div className="max-w-md w-full card-soft text-center space-y-8 p-12 border-destructive/20 bg-destructive/5">
            <div className="w-20 h-20 bg-destructive/10 rounded-3xl flex items-center justify-center mx-auto text-destructive">
              <AlertTriangle size={40} />
            </div>

            <div className="space-y-2">
              <h2 className="text-3xl font-bold text-foreground">Something went wrong</h2>
              <p className="text-muted-foreground">
                We've encountered an unexpected error. Don't worry, your data is safe.
              </p>
            </div>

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
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
