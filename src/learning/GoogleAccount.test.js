import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import * as firebaseAuth from "firebase/auth";

jest.mock("firebase/app", () => ({ getApps: () => [], initializeApp: jest.fn(() => ({})) }));
jest.mock("firebase/auth", () => ({
  getAuth: jest.fn(), onAuthStateChanged: jest.fn(), setPersistence: jest.fn(),
  browserSessionPersistence: "session", GoogleAuthProvider: jest.fn(),
  signInWithPopup: jest.fn(), signOut: jest.fn(), deleteUser: jest.fn(),
}));

// Load the component after injecting public test configuration. No network or
// real Firebase account is used by this test.
process.env.REACT_APP_FIREBASE_API_KEY = "test-public-key";
process.env.REACT_APP_FIREBASE_AUTH_DOMAIN = "test.firebaseapp.com";
process.env.REACT_APP_FIREBASE_PROJECT_ID = "test";
process.env.REACT_APP_FIREBASE_APP_ID = "test-app";
const GoogleAccount = require("./GoogleAccount").default;
const AccountEntry = require("../components/AccountEntry").default;
const instance = { currentUser: null };
const setCustomParameters = jest.fn();
const observers = new Set();
function emitUser() { observers.forEach((callback) => callback(instance.currentUser)); }

beforeEach(() => {
  instance.currentUser = null;
  observers.clear();
  firebaseAuth.getAuth.mockReturnValue(instance);
  firebaseAuth.onAuthStateChanged.mockImplementation((auth, callback) => { observers.add(callback); callback(instance.currentUser); return () => observers.delete(callback); });
  firebaseAuth.GoogleAuthProvider.mockImplementation(() => ({ setCustomParameters }));
  firebaseAuth.setPersistence.mockResolvedValue();
  firebaseAuth.signInWithPopup.mockImplementation(async () => {
    instance.currentUser = { displayName: "Test visitor" };
    emitUser();
  });
  firebaseAuth.signOut.mockImplementation(async () => { instance.currentUser = null; emitUser(); });
});

test("Google login uses session persistence and sign-out keeps learning data", async () => {
  localStorage.setItem("rm.dsa.progress.v1", "saved-progress");
  render(<GoogleAccount />);
  const button = screen.getByRole("button", { name: "Sign in with Google" });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
  await screen.findByText("Signed in as Test visitor.");
  expect(firebaseAuth.setPersistence).toHaveBeenCalledWith(instance, "session");
  expect(setCustomParameters).toHaveBeenCalledWith({ prompt: "select_account" });
  fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
  await screen.findByText(/Signed out\./);
  expect(localStorage.getItem("rm.dsa.progress.v1")).toBe("saved-progress");
});

test("a cancelled popup leaves the visitor able to continue", async () => {
  firebaseAuth.signInWithPopup.mockRejectedValue({ code: "auth/popup-closed-by-user" });
  render(<GoogleAccount />);
  const button = screen.getByRole("button", { name: "Sign in with Google" });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
  await screen.findByText("Sign-in cancelled. You can continue without an account.");
  expect(button).toBeEnabled();
});

test("account deletion explains when fresh authentication is required", async () => {
  instance.currentUser = { displayName: "Test visitor" };
  firebaseAuth.deleteUser.mockRejectedValue({ code: "auth/requires-recent-login" });
  render(<GoogleAccount />);
  await screen.findByText("Signed in as Test visitor.");
  fireEvent.click(screen.getByText("Delete sign-in account"));
  fireEvent.click(screen.getByRole("button", { name: "Confirm account deletion" }));
  await screen.findByText("Sign out, sign in again, then retry deleting your account.");
});

test("header and learning account stay in sync after login and logout", async () => {
  render(<><AccountEntry /><GoogleAccount /></>);
  fireEvent.click(screen.getByRole("button", { name: "Sign in", exact: true }));
  const dialog = screen.getByRole("dialog", { name: "Your account" });
  const login = within(dialog).getByRole("button", { name: "Sign in with Google" });
  await waitFor(() => expect(login).toBeEnabled());
  fireEvent.click(login);
  await screen.findByRole("button", { name: "Account", exact: true });
  expect(await screen.findAllByText("Signed in as Test visitor.")).toHaveLength(2);
  const close = within(dialog).getByRole("button", { name: "Close account" });
  close.focus();
  fireEvent.keyDown(close, { key: "Tab", shiftKey: true });
  expect(within(dialog).getByText("Delete sign-in account")).toHaveFocus();
  fireEvent.click(within(dialog).getByRole("button", { name: "Sign out" }));
  await screen.findByRole("button", { name: "Sign in", exact: true });
  await waitFor(() => expect(screen.queryByText("Signed in as Test visitor.")).not.toBeInTheDocument());
});
