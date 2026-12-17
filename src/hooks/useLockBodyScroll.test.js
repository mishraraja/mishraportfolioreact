import { renderHook } from "@testing-library/react";
import { useLockBodyScroll, useScrollLocked } from "./useLockBodyScroll";

test("closing overlapping tools out of order restores the original scroll setting once", () => {
  document.body.style.overflow = "auto";
  const state = renderHook(useScrollLocked);
  const menu = renderHook(() => useLockBodyScroll(true));
  const dialog = renderHook(() => useLockBodyScroll(true));
  menu.unmount();
  expect(state.result.current).toBe(true);
  expect(document.body.style.overflow).toBe("hidden");
  dialog.unmount();
  expect(state.result.current).toBe(false);
  expect(document.body.style.overflow).toBe("auto");
  document.body.style.overflow = "";
});
