import { useEffect } from "react";

import { attachKeyboardLayoutFix } from "./keyboardLayoutFix";
import { attachWindowSwitchZoomGuard } from "./windowSwitchZoomGuard";

/**
 * Keeps Excalidraw's single-key shortcuts working under non-Latin keyboard
 * layouts. Attached to the document rather than the editor container so that
 * this app's own window-level shortcuts (ctrl/cmd+s) are covered too.
 */
export const useKeyboardLayoutFix = (): void => {
  useEffect(() => {
    const detachLayoutFix = attachKeyboardLayoutFix(document);
    const detachZoomGuard = attachWindowSwitchZoomGuard(document);
    return () => {
      detachLayoutFix();
      detachZoomGuard();
    };
  }, []);
};
