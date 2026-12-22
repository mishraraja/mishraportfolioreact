import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import * as firebaseAuth from "firebase/auth";

jest.mock("firebase/app", () => ({ getApps: () => [], initializeApp: jest.fn(() => ({})) }));
jest.mock("firebase/auth", () => ({
  initializeAuth: jest.fn(), onAuthStateChanged: jest.fn(), browserPopupRedirectResolver: "popup",
  browserLocalPersistence: "local", GoogleAuthProvider: jest.fn(),
  signInWithPopup: jest.fn(), signOut: jest.fn(), deleteUser: jest.fn(),
  reauthenticateWithPopup: jest.fn(),
}));
jest.mock("./cloudProgress", () => ({ cloudProgressService: jest.fn(async () => ({ remove: jest.fn(async () => {}) })) }));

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
const visitor = { uid: "visitor", displayName: "Test visitor", email: "visitor@example.com", photoURL: "https://lh3.googleusercontent.com/test-photo", metadata: { creationTime: "Tue, 01 Dec 2026 00:00:00 GMT" } };

beforeEach(() => {
  instance.currentUser = null;
  observers.clear();
  firebaseAuth.initializeAuth.mockReturnValue(instance);
  firebaseAuth.onAuthStateChanged.mockImplementation((auth, callback) => { observers.add(callback); callback(instance.currentUser); return () => observers.delete(callback); });
  firebaseAuth.GoogleAuthProvider.mockImplementation(() => ({ setCustomParameters }));
  firebaseAuth.signInWithPopup.mockImplementation(async () => {
    instance.currentUser = visitor;
    emitUser();
  });
  firebaseAuth.signOut.mockImplementation(async () => { instance.currentUser = null; emitUser(); });
});

test("Google login survives reopening the browser and sign-out keeps guest progress separate", async () => {
  localStorage.setItem("rm.dsa.progress.v1", "saved-progress");
  render(<GoogleAccount />);
  const button = screen.getByRole("button", { name: "Sign in with Google" });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
  await screen.findByRole("heading", { name: "Test visitor" });
  expect(screen.getByText("visitor@example.com")).toBeInTheDocument();
  expect(screen.queryByText(/Sign-in is optional|Google and Firebase|browser tab/)).not.toBeInTheDocument();
  expect(firebaseAuth.initializeAuth).toHaveBeenCalledWith(expect.anything(), { persistence: "local" });
  expect(firebaseAuth.signInWithPopup).toHaveBeenCalledWith(instance, expect.anything(), "popup");
  expect(setCustomParameters).toHaveBeenCalledWith({ prompt: "select_account" });
  fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
  await screen.findByRole("button", { name: "Sign in with Google" });
  expect(localStorage.getItem("rm.dsa.progress.v1")).toBe("saved-progress");
});

test("a cancelled popup leaves the visitor able to continue", async () => {
  firebaseAuth.signInWithPopup.mockRejectedValue({ code: "auth/popup-closed-by-user" });
  render(<GoogleAccount />);
  const button = screen.getByRole("button", { name: "Sign in with Google" });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
  await waitFor(() => expect(firebaseAuth.signInWithPopup).toHaveBeenCalled());
  await waitFor(() => expect(button).toBeEnabled());
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});

test("account deletion explains when fresh authentication is required", async () => {
  instance.currentUser = visitor;
  firebaseAuth.reauthenticateWithPopup.mockRejectedValue({ code: "auth/requires-recent-login" });
  render(<GoogleAccount />);
  await screen.findByRole("heading", { name: "Test visitor" });
  fireEvent.click(screen.getByText("Delete account"));
  fireEvent.click(screen.getByRole("button", { name: "Confirm account deletion" }));
  await screen.findByText("Sign in again before deleting your account.");
});

test("header and learning account stay in sync after login and logout", async () => {
  render(<><AccountEntry /><GoogleAccount /></>);
  const login = screen.getByRole("button", { name: "Sign in", exact: true });
  await waitFor(() => expect(login).toBeEnabled());
  fireEvent.click(login);
  const profile = await screen.findByRole("button", { name: "Profile", exact: true });
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  fireEvent.click(profile);
  const dialog = screen.getByRole("dialog", { name: "Profile" });
  await waitFor(() => expect(screen.getAllByRole("heading", { name: "Test visitor" })).toHaveLength(2));
  expect(document.querySelectorAll(`img[src="${visitor.photoURL}"]`)).toHaveLength(3);
  expect(within(dialog).getByText("Member since")).toBeInTheDocument();
  const close = within(dialog).getByRole("button", { name: "Close profile" });
  close.focus();
  fireEvent.keyDown(close, { key: "Tab", shiftKey: true });
  expect(within(dialog).getByText("Delete account")).toHaveFocus();
  fireEvent.keyDown(document.activeElement, { key: "Escape" });
  expect(profile).toHaveFocus();
  fireEvent.click(profile);
  fireEvent.click(within(screen.getByRole("dialog", { name: "Profile" })).getByRole("button", { name: "Sign out" }));
  await screen.findByRole("button", { name: "Sign in", exact: true });
  await waitFor(() => expect(screen.queryByRole("heading", { name: "Test visitor" })).not.toBeInTheDocument());
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("restored accounts display their Google photo, with an initial when it cannot load", async () => {
  instance.currentUser = visitor;
  render(<AccountEntry />);
  const profile = await screen.findByRole("button", { name: "Profile", exact: true });
  const photo = profile.querySelector("img");
  expect(photo).toHaveAttribute("src", visitor.photoURL);
  expect(photo).toHaveAttribute("referrerpolicy", "no-referrer");
  fireEvent.error(photo);
  expect(photo).not.toBeVisible();
  expect(within(profile).getByText("T")).toBeVisible();
});

test("blocked sign-in reports a short actionable error without an introductory dialog", async () => {
  firebaseAuth.signInWithPopup.mockRejectedValue({ code: "auth/popup-blocked" });
  render(<AccountEntry />);
  const button = screen.getByRole("button", { name: "Sign in", exact: true });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
  expect(await screen.findByRole("status")).toHaveTextContent("Allow popups to sign in with Google.");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(button).toBeEnabled();
});
