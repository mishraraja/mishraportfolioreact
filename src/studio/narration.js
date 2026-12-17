import { useEffect, useEffectEvent, useRef } from "react";

export function narrationSource(scene, index, alternate) {
  const shared = index < scene.steps.length;
  const path = shared ? "steps" : alternate ? "alternate" : "normal";
  const position = shared ? index : index - scene.steps.length;
  return `/narration/mary/${scene.id}-${path}-${position + 1}.mp3`;
}

export function useStepPlayback({ source, running, voice, rate, description, onAdvance, onFailure }) {
  const audio = useRef(null);
  const advance = useEffectEvent(onAdvance);
  const fail = useEffectEvent(onFailure);

  // Reuse the same media element across steps. Only Play requests audio.
  useEffect(() => {
    const player = audio.current;
    player.defaultPlaybackRate = rate;
    player.playbackRate = rate;
    player.preservesPitch = true;
  }, [rate]);

  useEffect(() => {
    if (!running || voice) return;
    const duration = Math.max(5500, description.split(" ").length * 360);
    const timer = setTimeout(() => advance(), duration / rate);
    return () => clearTimeout(timer);
  }, [running, voice, source, description, rate]);

  useEffect(() => {
    if (!running || !voice) return;
    const player = audio.current;
    let cancelled = false;
    let timer;
    const unavailable = () => { if (!cancelled) fail(); };
    const ended = () => { timer = setTimeout(() => advance(), 450); };
    if (player.getAttribute("src") !== source || player.error) player.src = source;
    player.addEventListener("ended", ended);
    player.addEventListener("error", unavailable);
    if (player.ended) ended();
    else player.play().catch(unavailable);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      player.removeEventListener("ended", ended);
      player.removeEventListener("error", unavailable);
      player.pause();
    };
  }, [running, voice, source]);

  return audio;
}
