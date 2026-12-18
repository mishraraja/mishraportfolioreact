import { NavLink } from "react-router-dom";
import tools from "./tools.json";
import "./Study.css";

export function StudyNav() {
  return <nav className="study-nav" aria-label="Study workspace">
    <NavLink to="/learning" end>My plan</NavLink>
    {tools.map(tool => <NavLink key={tool.slug} to={"/learning/" + tool.slug}>{tool.title}</NavLink>)}
  </nav>;
}

export function Metrics({ values }) {
  return <dl className="study-metrics">{values.map(([label, value]) =>
    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

export function Choices({ label, options, value, onChange }) {
  return <div className="study-options" role="group" aria-label={label}>
    {options.map(([id, name]) => <button key={id} type="button" aria-pressed={id === value}
      onClick={() => onChange(id)}>{name}</button>)}
  </div>;
}
