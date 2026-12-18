import { useRef } from "react";
import { useSolarScene } from "../context/SolarSceneContext";

const wrap = degrees => ((Math.round(degrees) % 360) + 360) % 360;

export function OrbitControls() {
  const {angle, setAngle} = useSolarScene();
  const drag = useRef(null);
  const turn = delta => setAngle(current => wrap(current + delta));
  return <>
    <div className="orbit-drag" aria-hidden="true"
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { id: event.pointerId, start: event.clientX, angle };
      }}
      onPointerMove={event => {
        const start = drag.current;
        if (start?.id !== event.pointerId) return;
        setAngle(wrap(start.angle + 360 * (event.clientX - start.start) / event.currentTarget.clientWidth));
      }}
      onLostPointerCapture={() => { drag.current = null; }}
      onPointerCancel={() => { drag.current = null; }}
    />
    <div className="orbit-tools" role="group" aria-label="Rotate planets">
      <button type="button" aria-label="Rotate planets left" onClick={() => turn(-15)}>←</button>
      <label>Rotate
        <input type="range" min="0" max="359" value={angle} aria-label="Rotate planets" aria-valuetext={angle + " degrees"}
          onChange={event => setAngle(Number(event.target.value))} />
      </label>
      <button type="button" aria-label="Rotate planets right" onClick={() => turn(15)}>→</button>
      <button type="button" onClick={() => setAngle(0)}>Reset</button>
    </div>
  </>;
}
