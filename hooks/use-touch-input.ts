import { useSyncExternalStore } from 'react';

const COARSE_POINTER = '(pointer: coarse)';

// Set once a finger is used, so laptops with a touchscreen also get touch UI.
let touchSeen = false;

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(COARSE_POINTER);
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== 'touch' || touchSeen) return;
    touchSeen = true;
    onChange();
  };
  mql.addEventListener('change', onChange);
  window.addEventListener('pointerdown', onPointerDown);
  return () => {
    mql.removeEventListener('change', onChange);
    window.removeEventListener('pointerdown', onPointerDown);
  };
}

const getSnapshot = () => touchSeen || window.matchMedia(COARSE_POINTER).matches;
const getServerSnapshot = () => false;

/** True when the visitor's main pointer is a finger, or once they touch the screen. */
export function useTouchInput() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
