import { render, screen } from "@testing-library/react";
import RecoveryBoundary from "./RecoveryBoundary";

test("a failed lesson offers a reload and a safe way home without exposing error details", () => {
  const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
  function Broken() { throw new Error("Private detail"); }
  try {
    render(<RecoveryBoundary><Broken /></RecoveryBoundary>);
    expect(screen.getByRole("button", { name: "Reload page" })).toBeVisible();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/");
    expect(screen.queryByText(/Private detail/)).toBeNull();
  } finally {
    consoleError.mockRestore();
  }
});
