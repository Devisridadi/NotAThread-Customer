'use client';

import { Component, type ReactNode } from 'react';

interface SceneBoundaryProps {
  children: ReactNode;
  onError: () => void;
}

/** Keeps the page usable if the 3D scene or its download fails. */
export class SceneBoundary extends Component<SceneBoundaryProps, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch() {
    this.props.onError();
  }

  override render() {
    return this.state.failed ? null : this.props.children;
  }
}
