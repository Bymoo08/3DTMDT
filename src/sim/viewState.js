/** Shared view state (which floor is focused) — imported with the SAME URL everywhere. */
export const viewState = { focusFloor: 'all' };

export function isFloorVisible(floorF) {
  if (viewState.focusFloor === 'all') return true;
  return floorF <= viewState.focusFloor + 0.35;
}
