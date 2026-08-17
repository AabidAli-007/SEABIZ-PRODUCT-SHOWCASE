"use client";

import { useEffect, useState } from "react";

type LegacyMediaQueryList = MediaQueryList & {
  addListener?: (listener: (this: MediaQueryList, ev: MediaQueryListEvent) => void) => void;
  removeListener?: (listener: (this: MediaQueryList, ev: MediaQueryListEvent) => void) => void;
};

function subscribe(query: string, onChange: (matches: boolean) => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mql = window.matchMedia(query);
  const handler = () => onChange(mql.matches);
  const legacy = mql as LegacyMediaQueryList;
  if (mql.addEventListener) {
    mql.addEventListener("change", handler);
  } else if (legacy.addListener) {
    legacy.addListener(handler);
  }
  return () => {
    if (mql.removeEventListener) {
      mql.removeEventListener("change", handler);
    } else if (legacy.removeListener) {
      legacy.removeListener(handler);
    }
  };
}

/**
 * Reports whether the current input is a fine pointer with hover support
 * (i.e. a mouse/trackpad, not a touch screen). Use this to gate cursor-based
 * interactions like 3D tilt and magnetic buttons so touch devices stay simple.
 */
function readMatch(query: string): boolean {
  try {
    return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(query).matches;
  } catch {
    return false;
  }
}

const POINTER_FINE_QUERY = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function usePointerFine(): boolean {
  const [isFine, setIsFine] = useState(() => readMatch(POINTER_FINE_QUERY));

  useEffect(() => {
    try {
      return subscribe(POINTER_FINE_QUERY, setIsFine);
    } catch {
      return undefined;
    }
  }, []);

  return isFine;
}

/**
 * Reports whether the user has requested reduced motion at the OS level.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => readMatch(REDUCED_MOTION_QUERY));

  useEffect(() => {
    try {
      return subscribe(REDUCED_MOTION_QUERY, setReduced);
    } catch {
      return undefined;
    }
  }, []);

  return reduced;
}

/**
 * Combines pointer-fine + reduced-motion checks into a single flag for
 * whether cursor-driven micro-interactions (tilt, magnetic pull) should run.
 */
export function useCursorInteractions(): boolean {
  const isFine = usePointerFine();
  const reduced = useReducedMotion();
  return isFine && !reduced;
}
