import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useIdle } from "../../hooks/useIdle";
import { useExperience } from "../../context/ExperienceContext";

// Keep the reading achievement without interrupting the reader.
export function IdleNudge() {
  const { unlock, hasUnlocked } = useExperience();
  const { pathname } = useLocation();
  const idle = useIdle(50000, pathname === "/" && !hasUnlocked("persistent"));
  useEffect(() => {
    if (idle) unlock("persistent");
  }, [idle, unlock]);
  return null;
}
