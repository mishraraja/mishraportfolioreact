export default function SearchEntry() {
  return <button type="button" className="nav__search" aria-label="Search this site" title="Search · Ctrl / ⌘ K" onPointerEnter={()=>{loadContentSearch().catch(()=>{});}} onClick={event=>{event.currentTarget.focus({preventScroll:true});window.dispatchEvent(new Event("portfolio:search"));}}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></button>;
}
import { loadContentSearch } from "../search/loadSearch";
