import { describe, expect, it, vi } from "vitest";
import { attachWindowSwitchZoomGuard } from "../src/pages/editor/windowSwitchZoomGuard";

type Listener = (event: KeyboardEvent) => void;

const fakeTarget = () => {
  const listeners: Listener[] = [];
  return {
    target: {
      addEventListener: (_type: string, listener: Listener) =>
        listeners.push(listener),
      removeEventListener: (_type: string, listener: Listener) =>
        listeners.splice(listeners.indexOf(listener), 1),
    } as unknown as HTMLElement,
    listeners,
  };
};

const press = (
  listeners: Listener[],
  init: { key: string; code: string; metaKey?: boolean; shiftKey?: boolean },
) => {
  const event = { metaKey: false, shiftKey: false, ...init, stopPropagation: vi.fn() };
  listeners.forEach((listener) => listener(event as unknown as KeyboardEvent));
  return event.stopPropagation;
};

describe("attachWindowSwitchZoomGuard", () => {
  it("stops cmd+shift+` on a German layout from reaching the zoom shortcut", () => {
    const { target, listeners } = fakeTarget();
    attachWindowSwitchZoomGuard(target);
    expect(
      press(listeners, { key: "`", code: "Equal", metaKey: true, shiftKey: true }),
    ).toHaveBeenCalled();
    expect(
      press(listeners, { key: "Dead", code: "Equal", metaKey: true, shiftKey: true }),
    ).toHaveBeenCalled();
  });

  it("keeps cmd+= and cmd+shift+= zooming on a US layout", () => {
    const { target, listeners } = fakeTarget();
    attachWindowSwitchZoomGuard(target);
    expect(press(listeners, { key: "=", code: "Equal", metaKey: true })).not.toHaveBeenCalled();
    expect(
      press(listeners, { key: "+", code: "Equal", metaKey: true, shiftKey: true }),
    ).not.toHaveBeenCalled();
  });

  it("ignores the Equal key without cmd and other keys with cmd", () => {
    const { target, listeners } = fakeTarget();
    attachWindowSwitchZoomGuard(target);
    expect(press(listeners, { key: "`", code: "Equal", shiftKey: true })).not.toHaveBeenCalled();
    expect(press(listeners, { key: "`", code: "Backquote", metaKey: true })).not.toHaveBeenCalled();
  });

  it("detaches on cleanup", () => {
    const { target, listeners } = fakeTarget();
    attachWindowSwitchZoomGuard(target)();
    expect(listeners).toHaveLength(0);
  });
});
