import { useRef, useState } from "react";
import { loadEntries } from "./loadEntries";
import "./Chat.css";

export default function ChatLauncher() {
  const [Panel, setPanel] = useState(null);
  const [entries, setEntries] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const button = useRef(null);
  async function launch() {
    setError("");
    if (Panel) { setOpen(true); return; }
    setLoading(true);
    try {
      const [module, data] = await Promise.all([import("./SiteChat"), loadEntries()]);
      setEntries(data);
      setPanel(() => module.default);
      setOpen(true);
    }
    catch { setError("Chat could not load. Check your connection and retry."); }
    finally { setLoading(false); }
  }
  return <>
    <button
      type="button"
      ref={button}
      className="site-chat-launch"
      onClick={launch}
      disabled={loading}
      aria-label={loading ? "Loading chat" : "Ask about this site"}
      aria-haspopup="dialog"
      aria-expanded={open}
    >
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" aria-hidden="true">
        <path d="M21 11.5a9 9 0 0 1-9 9 10 10 0 0 1-4.3-1L3 21l1.4-4.7A9 9 0 1 1 21 11.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        {[8, 12, 16].map(x => <circle key={x} cx={x} cy="11.5" r="1.1" fill="currentColor" />)}
      </svg>
      <span className="site-chat-launch-hint" role="tooltip">{loading ? "Opening chat..." : "Ask about this site"}</span>
    </button>
    {error && <p className="site-chat-load-error" role="status">{error}</p>}
    {open && Panel && <Panel entries={entries} onClose={() => { setOpen(false); button.current?.focus(); }} />}
  </>;
}
