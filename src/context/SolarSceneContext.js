import { createContext, useContext, useMemo, useState } from "react";
const SolarSceneContext = createContext({ selected: "spring", select: () => {} });
export function SolarSceneProvider({ children }) {
  const [selected, select] = useState("spring");
  const value = useMemo(() => ({ selected, select }), [selected]);
  return <SolarSceneContext.Provider value={value}>{children}</SolarSceneContext.Provider>;
}
export const useSolarScene = () => useContext(SolarSceneContext);
