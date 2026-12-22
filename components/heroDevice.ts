// Choose once on mount. Rotating the phone must not restart the orbit.
export function prefersLightweightRendering() {
  return window.matchMedia("(max-width: 1024px), (pointer: coarse), (hover: none)").matches;
}
