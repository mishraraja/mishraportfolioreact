import { createContext, useContext, useMemo, useState } from "react";
const SolarSceneContext = createContext({ selected: "Earth", select: () => {} });
export function SolarSceneProvider({ children }) {
  const [selected, select] = useState("Earth");
  const value = useMemo(() => ({ selected, select }), [selected]);
  return <SolarSceneContext.Provider value={value}>{children}</SolarSceneContext.Provider>;
}
export const useSolarScene = () => useContext(SolarSceneContext);
