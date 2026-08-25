"use client";

import { Component, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/** Top-level fallback so a render error doesn't blank the whole app. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("Unhandled render error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center">
          <AlertTriangle className="size-8 text-destructive" />
          <h1 className="text-lg font-semibold">문제가 발생했어요</h1>
          <p className="text-sm text-muted-foreground">
            페이지를 새로고침해서 다시 시도해주세요.
          </p>
          <Button size="sm" onClick={() => window.location.reload()}>
            새로고침
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}
