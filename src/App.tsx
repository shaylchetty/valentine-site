import "./App.css";
import { useState, useRef, useEffect } from "react";

export default function App() {
  const [saidYes, setSaidYes] = useState(false);
  const [noPos, setNoPos] = useState<{ x: number; y: number } | null>(null);
  const noRef = useRef<HTMLButtonElement>(null);
  const clamp = (n: number, min: number, max: number) =>
    Math.max(min, Math.min(max, n));

  const moveNo = () => {
    const btn = noRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const padding = 8;
    const maxX = Math.max(0, window.innerWidth - rect.width - padding);
    const maxY = Math.max(0, window.innerHeight - rect.height - padding);

    const startX = noPos?.x ?? rect.left;
    const startY = noPos?.y ?? rect.top;
    const jumpRadius = 80; // max pixels from current position for first jump
    const offsetX = (Math.random() * 2 - 1) * jumpRadius;
    const offsetY = (Math.random() * 2 - 1) * jumpRadius;
    const x = clamp(startX + offsetX, padding, maxX);
    const y = clamp(startY + offsetY, padding, maxY);
    setNoPos({ x, y });
  };

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const btn = noRef.current;
      if (!btn) return;

      // If it hasn't escaped yet, don't chase (keeps it on the card initially)
      if (noPos === null) return;

      const rect = btn.getBoundingClientRect();

      // cursor position
      const mx = e.clientX;
      const my = e.clientY;

      // button center
      const bx = rect.left + rect.width / 2;
      const by = rect.top + rect.height / 2;

      const dx = bx - mx;
      const dy = by - my;

      const dist = Math.hypot(dx, dy);

      // how close before it starts fleeing
      const fleeRadius = 140;

      if (dist < fleeRadius) {
        // Move away in the opposite direction of the cursor.
        // If cursor is exactly centered, pick a random direction.
        const nx = dist === 0 ? Math.random() - 0.5 : dx / dist;
        const ny = dist === 0 ? Math.random() - 0.5 : dy / dist;

        const step = 10; // how far it jumps each "flee"

        const padding = 8;
        const maxX = window.innerWidth - rect.width - padding;
        const maxY = window.innerHeight - rect.height - padding;

        const newX = clamp((noPos?.x ?? rect.left) + nx * step, padding, maxX);
        const newY = clamp((noPos?.y ?? rect.top) + ny * step, padding, maxY);

        setNoPos({ x: newX, y: newY });
      }
    };

    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [noPos]);

  return (
    <div className="page">
      <div className="valentine-stack">
        <div className="photo-frame">
          <img
            src="/valentine.jpg"
            alt="Us together"
          />
        </div>
        <div className="card">
        {!saidYes ? (
          <>
            <h1>Will you be my Valentine? 💘</h1>
            <div
              className={`buttons ${noPos != null ? "buttons--no-escaped" : ""}`}
            >
              <button
                className={`btn yes ${noPos != null ? "yes--full" : ""}`}
                onClick={() => setSaidYes(true)}
              >
                Yes
              </button>
              <button
                ref={noRef}
                className="btn no"
                onClick={moveNo}
                onMouseEnter={moveNo}
                onTouchStart={moveNo}
                style={{
                  position: noPos ? "fixed" : "static",
                  left: noPos != null ? `${noPos.x}px` : undefined,
                  top: noPos != null ? `${noPos.y}px` : undefined,
                  transition: noPos
                    ? "left 140ms ease, top 140ms ease"
                    : undefined,
                }}
              >
                No
              </button>
            </div>
          </>
        ) : (
          <>
            <h1>Okay, thanks 😘</h1>
            <p>see you soon bby ❤️</p>
          </>
        )}
        </div>
      </div>
    </div>
  );
}
