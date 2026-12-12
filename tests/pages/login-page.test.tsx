import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import en from "@/content/en.json";

const replaceMock = vi.fn();
const onAuthStateChangeMock = vi.fn();
const signInWithPasswordMock = vi.fn();
const getSupabaseMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock, push: vi.fn() }),
}));

vi.mock("@/lib/supabase", () => ({
  getSupabase: () => getSupabaseMock(),
}));

import { LanguageProvider } from "@/ui/components/LanguageProvider/LanguageProvider";
import LoginPage from "@/ui/pages/LoginPage/LoginPage";

describe("LoginPage", () => {
  beforeEach(() => {
    replaceMock.mockReset();
    onAuthStateChangeMock.mockReset();
    signInWithPasswordMock.mockReset();
    getSupabaseMock.mockReset();

    getSupabaseMock.mockReturnValue({
      auth: {
        onAuthStateChange: onAuthStateChangeMock,
        signInWithPassword: signInWithPasswordMock,
      },
    });
  });

  it("redirects immediately when a session already exists", () => {
    onAuthStateChangeMock.mockImplementation((callback: (event: string, session: unknown) => void) => {
      callback("INITIAL_SESSION", { user: { id: "owner" } });
      return { data: { subscription: { unsubscribe: vi.fn() } } };
    });

    render(
      <LanguageProvider>
        <LoginPage />
      </LanguageProvider>,
    );

    expect(replaceMock).toHaveBeenCalledWith("/");
  });

  it("shows configuration warning when Supabase env vars are missing", () => {
    getSupabaseMock.mockImplementation(() => {
      throw new Error("missing env");
    });

    render(
      <LanguageProvider>
        <LoginPage />
      </LanguageProvider>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(en.login.missingConfig);
    expect(screen.getByRole("button", { name: en.navigation.signIn })).toBeDisabled();
  });

  it("toggles password visibility, shows invalid credential error, and redirects on valid sign-in", async () => {
    onAuthStateChangeMock.mockImplementation((callback: (event: string, session: unknown) => void) => {
      callback("INITIAL_SESSION", null);
      return { data: { subscription: { unsubscribe: vi.fn() } } };
    });
    const user = userEvent.setup();

    render(
      <LanguageProvider>
        <LoginPage />
      </LanguageProvider>,
    );

    const passwordInput = await screen.findByLabelText(en.login.password);
    expect(passwordInput).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: en.login.showPassword }));
    expect(passwordInput).toHaveAttribute("type", "text");

    signInWithPasswordMock.mockResolvedValueOnce({ error: new Error("Invalid login") });
    await user.type(screen.getByLabelText(en.login.email), "owner@example.com");
    await user.type(passwordInput, "wrongpass");
    await user.click(screen.getByRole("button", { name: en.navigation.signIn }));

    expect(await screen.findByRole("alert")).toHaveTextContent(en.login.invalidCredentials);

    signInWithPasswordMock.mockResolvedValueOnce({ error: null });
    await user.click(screen.getByRole("button", { name: en.navigation.signIn }));

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith("/");
    });
  });
});
