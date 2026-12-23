'use client';

import React, { useEffect, useRef, useState } from 'react';

// ─── Touch input state (read by the flight loop every frame) ──────────────────

export interface TouchInput {
  /** Stick deflection, -1..1. +x turns right, +y points the nose up. */
  x: number;
  y: number;
  boost: boolean;
  brake: boolean;
  /** Station the autopilot is flying to, or null for manual flight. */
  autopilot: string | null;
}

export const createTouchInput = (): TouchInput => ({ x: 0, y: 0, boost: false, brake: false, autopilot: null });

type InputRef = React.RefObject<TouchInput>;

// ─── Flight stick ─────────────────────────────────────────────────────────────

const STICK_TRAVEL = 40; // px the knob can move from centre
const DEAD_ZONE = 0.12;

const applyDeadZone = (v: number) =>
  Math.abs(v) < DEAD_ZONE ? 0 : (v - Math.sign(v) * DEAD_ZONE) / (1 - DEAD_ZONE);

function FlightStick({ inputRef }: { inputRef: InputRef }) {
  const pointerId = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== pointerId.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    let dx = (e.clientX - rect.left - rect.width / 2) / STICK_TRAVEL;
    let dy = (e.clientY - rect.top - rect.height / 2) / STICK_TRAVEL;
    const len = Math.hypot(dx, dy);
    if (len > 1) { dx /= len; dy /= len; }
    setKnob({ x: dx, y: dy });
    inputRef.current.x = applyDeadZone(dx);
    inputRef.current.y = applyDeadZone(-dy);
  };

  const release = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== pointerId.current) return;
    pointerId.current = null;
    setKnob({ x: 0, y: 0 });
    inputRef.current.x = 0;
    inputRef.current.y = 0;
  };

  return (
    <div
      data-testid="flight-stick"
      aria-hidden
      className="relative w-32 h-32 rounded-full border border-emerald-500/40 bg-black/50 pointer-events-auto touch-none"
      onPointerDown={e => {
        if (pointerId.current !== null) return;
        pointerId.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
    >
      <div className="absolute top-1/2 left-3 right-3 h-px bg-emerald-500/20" />
      <div className="absolute left-1/2 top-3 bottom-3 w-px bg-emerald-500/20" />
      <div
        className="absolute left-1/2 top-1/2 w-12 h-12 -ml-6 -mt-6 rounded-full border border-emerald-500 bg-emerald-500/20"
        style={{ transform: `translate(${knob.x * STICK_TRAVEL}px, ${knob.y * STICK_TRAVEL}px)` }}
      />
    </div>
  );
}

// ─── Hold-to-activate button ──────────────────────────────────────────────────

function HoldButton({ label, icon, color, onHold }: {
  label: string;
  icon: string;
  color: string;
  onHold: (held: boolean) => void;
}) {
  const [held, setHeld] = useState(false);
  const set = (next: boolean) => {
    setHeld(next);
    onHold(next);
  };

  return (
    <button
      type="button"
      className="w-16 h-16 border rounded-sm flex flex-col items-center justify-center gap-1 text-[10px] tracking-widest pointer-events-auto touch-none"
      style={{ color, borderColor: color + (held ? '' : '66'), background: held ? color + '40' : '#00000099' }}
      onPointerDown={e => {
        e.currentTarget.setPointerCapture(e.pointerId);
        set(true);
      }}
      onPointerUp={() => set(false)}
      onPointerCancel={() => set(false)}
      onLostPointerCapture={() => set(false)}
    >
      <span className="text-base leading-none" aria-hidden>{icon}</span>
      {label}
    </button>
  );
}

// ─── Touch control deck ───────────────────────────────────────────────────────

export function TouchControls({ inputRef }: { inputRef: InputRef }) {
  // Never leave a control stuck on if the deck goes away mid-press
  useEffect(() => {
    const input = inputRef.current;
    return () => { Object.assign(input, createTouchInput()); };
  }, [inputRef]);

  return (
    <div
      className="absolute inset-x-6 bottom-6 flex items-end justify-between"
      onContextMenu={e => e.preventDefault()}
    >
      <FlightStick inputRef={inputRef} />
      <div className="flex gap-2">
        <HoldButton label="BRAKE" icon="◼" color="#ff6644" onHold={held => { inputRef.current.brake = held; }} />
        <HoldButton label="BOOST" icon="▲" color="#ffcc00" onHold={held => { inputRef.current.boost = held; }} />
      </div>
    </div>
  );
}
