import { createContext, useContext, useMemo, useState } from "react";
const SolarSceneContext = createContext({ angle: 0, setAngle: () => {}, selected: "spring", select: () => {} });
export function SolarSceneProvider({ children }) {
  const [selected, select] = useState("spring");
  const [angle, setAngle] = useState(0);
  const value = useMemo(() => ({ selected, select, angle, setAngle }), [selected, angle]);
  return <SolarSceneContext.Provider value={value}>{children}</SolarSceneContext.Provider>;
}
export const useSolarScene = () => useContext(SolarSceneContext);
