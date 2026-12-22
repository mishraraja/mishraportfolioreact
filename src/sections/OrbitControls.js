import { useRef } from "react";
import { useSolarScene } from "../context/SolarSceneContext";

const wrap = degrees => ((Math.round(degrees) % 360) + 360) % 360;

// Match against the actual moving SVG in screen coordinates, including zoom.
function planetAt(x,y) {
  let closest, best=Infinity;
  document.querySelectorAll(".cosmos--home [data-technology]").forEach(node=>{
    const dot=node.querySelector(".cosmos-solar__selection").getBoundingClientRect();
    const distance=Math.hypot(x-dot.left-dot.width/2,y-dot.top-dot.height/2);
    const label=node.querySelector(".cosmos-solar__label");
    const box=label.getBoundingClientRect();
    const onLabel=x>=box.left && x<=box.right && y>=box.top && y<=box.bottom && Number(getComputedStyle(label).opacity)>.5;
    if (distance<=Math.max(22,dot.width/2) && distance<best) {
      closest=node.dataset.technology;
      best=distance;
    } else if (!closest && onLabel) closest=node.dataset.technology;
  });
  return closest;
}

export function OrbitControls({onPlanet, browsing=false}) {
  const {angle, setAngle} = useSolarScene();
  const drag = useRef(null);
  function handleKey(event) {
    const keys = {
      ArrowLeft: angle - 1, ArrowDown: angle - 1,
      ArrowRight: angle + 1, ArrowUp: angle + 1,
      PageDown: angle - 15, PageUp: angle + 15,
      Home: 0, End: 359,
    };
    if (!Object.hasOwn(keys, event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    setAngle(wrap(keys[event.key]));
  }

  return (
    <div className="orbit-drag" role="slider" tabIndex={0} aria-label={browsing?"Rotate technology view":"Rotate planets"}
      aria-valuemin={0} aria-valuemax={359} aria-valuenow={angle} aria-valuetext={angle + " degrees"}
      onKeyDown={handleKey}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { id: event.pointerId, start: event.clientX, top:event.clientY, planet:planetAt(event.clientX,event.clientY), angle, moved: false };
      }}
      onPointerMove={event => {
        const start = drag.current;
        if (start?.id !== event.pointerId) return;
        const distance = event.clientX - start.start;
        if (!start.moved && Math.abs(distance) < 4) return;
        start.moved = true;
        setAngle(wrap(start.angle + 360 * distance / event.currentTarget.clientWidth));
      }}
      onPointerUp={event => {
        const start = drag.current;
        if (start?.id !== event.pointerId) return;
        drag.current = null;
        if (start.moved || Math.abs(event.clientY-start.top)>8) return;
        if (start.planet) {
          onPlanet(start.planet);
          return;
        }
        const { left, width } = event.currentTarget.getBoundingClientRect();
        setAngle(wrap(start.angle + (event.clientX < left + width / 2 ? -15 : 15)));
      }}
      onLostPointerCapture={() => { drag.current = null; }}
      onPointerCancel={() => { drag.current = null; }}
    />
  );
}
