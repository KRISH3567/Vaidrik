import React from "react";
import { Button } from "@/components/ui/button";

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || "Unexpected interface error" };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-lg rounded-2xl border border-[var(--status-flagged-border)] bg-[var(--status-flagged-bg)] p-6">
          <h2 className="font-display text-xl font-medium text-[var(--status-flagged)]">
            Something went wrong while loading this view
          </h2>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">{this.state.message}</p>
          <Button className="mt-4" onClick={() => window.location.reload()}>
            Reload Vaidrik
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}
