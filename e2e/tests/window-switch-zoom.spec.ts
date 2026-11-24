import { test, expect, type Page } from "@playwright/test";
import { createDrawing, deleteDrawing } from "./helpers/api";

const zoom = (page: Page) =>
  page.evaluate(
    () =>
      (window as any).__EXCALIDASH_EXCALIDRAW_API__.getAppState().zoom
        .value as number,
  );

test("cmd+shift+` on a German layout does not zoom, cmd++ still does", async ({
  page,
  request,
}) => {
  test.skip(process.platform !== "darwin", "Excalidraw only reads cmd on macOS");
  const drawing = await createDrawing(request, {
    name: `Window switch zoom ${Date.now()}`,
  });
  try {
    await page.goto(`/editor/${drawing.id}`);
    const canvas = page.locator(".excalidraw canvas").first();
    await expect(canvas).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() =>
          Boolean((window as any).__EXCALIDASH_EXCALIDRAW_API__),
        ),
      )
      .toBe(true);
    const before = await zoom(page);

    for (const key of ["`", "Dead"]) {
      await canvas.dispatchEvent("keydown", {
        key,
        code: "Equal",
        metaKey: true,
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      });
    }
    await page.waitForTimeout(300);
    expect(await zoom(page)).toBe(before);

    await canvas.dispatchEvent("keydown", {
      key: "+",
      code: "Equal",
      metaKey: true,
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    });
    await expect.poll(() => zoom(page)).toBeGreaterThan(before);
  } finally {
    await deleteDrawing(request, drawing.id);
  }
});
