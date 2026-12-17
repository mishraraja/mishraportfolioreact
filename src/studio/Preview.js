import { useRef } from "react";
import { Link } from "react-router-dom";
import { useInView } from "framer-motion";
import { useScrollLocked } from "../hooks/useLockBodyScroll";
import Diagram from "./Diagram";
import scenes from "./scenes.json";
import "./Studio.css";

export default function Preview(){
  const ref=useRef(null);
  const visible=useInView(ref);
  const locked=useScrollLocked();
  return <Link ref={ref} className="orbit-preview" to="/studio/agent">
    <div className="orbit-preview-copy">
      <span className="orbit-tag">Systems studio · AI agents</span>
      <h3>How does an AI assistant find your order?</h3>
      <p>Follow a parcel lookup from a chat message to the order store. Deny access halfway through and see what the assistant can still say.</p>
      <strong>Play the walkthrough ↗</strong>
    </div>
    <div className="orbit-preview-art" aria-hidden="true"><Diagram scene={scenes[0]} step={scenes[0].steps[3]} visible={visible&&!locked}/></div>
  </Link>;
}
