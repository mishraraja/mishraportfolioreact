import { Component } from "react";

import { reportError } from "../lib/reportError";

export default class RecoveryBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() { reportError("render"); }

  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="container section">
      <h1>This page couldn’t load</h1>
      <p>Check your connection, then reload the page to try again.</p>
      <button type="button" className="hub__btn" onClick={() => window.location.reload()}>Reload page</button>
      <p><a href="/">Return to the portfolio</a></p>
    </main>;
  }
}
