/**
 * Excalidraw zooms in on cmd plus the physical "Equal" key (`event.code`),
 * whatever character that key produces. On German, Swiss, Nordic and similar
 * layouts that key types ´ and `, so the macOS window switcher (cmd+shift+`)
 * also zooms the canvas. Real zoom-in on those layouts still works: it arrives
 * as key "+" or on the numpad.
 */
const ZOOM_KEYS = new Set(["=", "+"]);

export const attachWindowSwitchZoomGuard = (
  target: Document | HTMLElement | null,
): (() => void) => {
  if (!target) return () => {};
  const handleKeyDown = (event: KeyboardEvent) => {
    if (!event.metaKey || event.code !== "Equal") return;
    if (ZOOM_KEYS.has(event.key)) return;
    event.stopPropagation();
  };
  target.addEventListener("keydown", handleKeyDown as EventListener, true);
  return () =>
    target.removeEventListener("keydown", handleKeyDown as EventListener, true);
};
