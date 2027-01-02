import { Plane } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import "./flight-divider.css";

export function FlightDivider() {
  const ref = useRef<SVGSVGElement>(null);
  const [{ width, height }, resize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const svg = ref.current!;
    const update = () =>
      resize({ width: svg.clientWidth, height: svg.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  // Keep the aircraft at a constant size while the route follows the panel.
  const horizontal = width > height;
  const point = (along: number, across: number) =>
    horizontal
      ? `${along * width} ${across * height}`
      : `${across * width} ${(1 - along) * height}`;
  const route = `M ${point(0, 0.55)}
    C ${point(0.18, 1.05)} ${point(0.25, 0.08)} ${point(0.46, 0.36)}
    S ${point(0.75, 0.97)} ${point(1, 0.37)}`;
  return (
    <svg className="flight-divider" ref={ref} aria-hidden="true">
      <path
        fill="white"
        d={`${route} L ${point(1, 1.1)} L ${point(0, 1.1)} Z`}
      />
      <g transform={horizontal ? "translate(0 -16)" : "translate(-21 0)"}>
        <path
          id="divider-route"
          d={route}
          fill="none"
          stroke="white"
          strokeOpacity=".78"
          strokeWidth="1.5"
          strokeDasharray="3 7"
          strokeLinecap="round"
        />
        <g className="divider-aircraft">
          <Plane
            x="-13"
            y="-13"
            size={26}
            transform="rotate(45)"
            fill="white"
            stroke="white"
            strokeWidth={1}
          />
        </g>
      </g>
    </svg>
  );
}
