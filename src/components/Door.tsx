import type { DoorData } from '../data/profile';

type DoorProps = {
  door: DoorData;
  opening: boolean;
  onSelect: (door: DoorData) => void;
};

export function Door({ door, opening, onSelect }: DoorProps) {
  return (
    <button className={`door door--${door.id}${opening ? ' is-opening' : ''}`} type="button" onClick={() => onSelect(door)} aria-label={`Enter ${door.title}`}>
      <span className="door-architecture" aria-hidden="true">
        <span className="door-shadow" />
        <span className="door-leaf">
          <span className={`door-ornament door-ornament--${door.ornament}`}><span /></span>
          <span className="door-lines" /><span className="door-handle" />
        </span>
        <span className="door-frame" />
        <span className="door-step" />
      </span>
      <span className="door-name"><span className="door-number">{door.number}</span><strong>{door.title}</strong><span className="door-arrow" aria-hidden="true">&#8599;</span></span>
      <span className="door-subtitle">{door.subtitle}</span>
    </button>
  );
}