import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import en from "@/content/en.json";

const onAuthStateChangeMock = vi.fn();
const signOutMock = vi.fn();
const getSupabaseMock = vi.fn();
const deletePostMock = vi.fn();

vi.mock("@/lib/supabase", () => ({
  getSupabase: () => getSupabaseMock(),
}));

vi.mock("@/lib/post-delete", () => ({
  deletePost: (...args: unknown[]) => deletePostMock(...args),
  PostImageDeleteError: class PostImageDeleteError extends Error {},
}));

vi.mock("next/link", () => ({
  default: React.forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>(
    ({ href, children, ...props }, ref) => (
      <a ref={ref} href={href} {...props}>
        {children}
      </a>
    ),
  ),
}));

import { AuthControl } from "@/ui/components/AuthControl/AuthControl";
import { DeletePostButton } from "@/ui/components/DeletePostButton/DeletePostButton";
import { LanguageProvider } from "@/ui/components/LanguageProvider/LanguageProvider";
import { SignedInOnly } from "@/ui/components/SignedInOnly/SignedInOnly";

describe("useSignedIn, AuthControl, SignedInOnly, and DeletePostButton", () => {
  beforeEach(() => {
    onAuthStateChangeMock.mockReset();
    signOutMock.mockReset();
    getSupabaseMock.mockReset();
    deletePostMock.mockReset();

    getSupabaseMock.mockReturnValue({
      auth: {
        onAuthStateChange: onAuthStateChangeMock,
        signOut: signOutMock,
      },
    });
  });

  it("subscribes to auth state changes, unsubscribes on unmount, and handles missing Supabase config", () => {
    const unsubscribe = vi.fn();
    let emitAuth!: (event: string, session: unknown) => void;
    onAuthStateChangeMock.mockImplementation((cb: (event: string, session: unknown) => void) => {
      emitAuth = cb;
      return { data: { subscription: { unsubscribe } } };
    });

    const { unmount } = render(
      <SignedInOnly fallback={<span>Guest</span>}>
        <span>Owner</span>
      </SignedInOnly>,
    );

    expect(screen.queryByText("Guest")).not.toBeInTheDocument();
    expect(screen.queryByText("Owner")).not.toBeInTheDocument();

    act(() => {
      emitAuth("SIGNED_IN", { user: { id: "1" } });
    });
    expect(screen.getByText("Owner")).toBeInTheDocument();

    act(() => {
      emitAuth("SIGNED_OUT", null);
    });
    expect(screen.getByText("Guest")).toBeInTheDocument();

    unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);

    getSupabaseMock.mockImplementation(() => {
      throw new Error("missing env");
    });
    render(
      <SignedInOnly fallback={<span>Guest</span>}>
        <span>Owner</span>
      </SignedInOnly>,
    );
    expect(screen.getByText("Guest")).toBeInTheDocument();
  });

  it("shows sign-in link when signed out and confirms/handles errors on sign-out", async () => {
    onAuthStateChangeMock.mockImplementation((cb: (event: string, session: unknown) => void) => {
      cb("INITIAL_SESSION", null);
      return { data: { subscription: { unsubscribe: vi.fn() } } };
    });

    const { unmount } = render(
      <LanguageProvider>
        <AuthControl />
      </LanguageProvider>,
    );
    expect(screen.getByRole("link", { name: en.navigation.signIn })).toHaveAttribute("href", "/login/");
    unmount();

    onAuthStateChangeMock.mockImplementation((cb: (event: string, session: unknown) => void) => {
      cb("INITIAL_SESSION", { user: { id: "owner" } });
      return { data: { subscription: { unsubscribe: vi.fn() } } };
    });

    const user = userEvent.setup();
    render(
      <LanguageProvider>
        <AuthControl />
      </LanguageProvider>,
    );

    await user.click(screen.getByRole("button", { name: en.navigation.signOut }));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: en.login.cancel }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: en.navigation.signOut }));
    signOutMock.mockResolvedValueOnce({ error: new Error("signout fail") });
    await user.click(screen.getByRole("button", { name: en.navigation.signOut }));
    expect(await screen.findByRole("alert")).toHaveTextContent(en.login.signOutError);

    let resolveSignOut!: (value: { error: null }) => void;
    signOutMock.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveSignOut = resolve;
      }),
    );
    await user.click(screen.getByRole("button", { name: en.navigation.signOut }));
    expect(screen.getByText(en.login.signingOut)).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();

    resolveSignOut({ error: null });
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
  });

  it("surfaces image-specific and generic delete errors in DeletePostButton", async () => {
    const { PostImageDeleteError } = await import("@/lib/post-delete");
    const user = userEvent.setup();

    render(
      <LanguageProvider>
        <DeletePostButton
          post={{ id: "p1", title: "Sketch", image_path: "a.webp", inline_image_paths: [] }}
          onDeleted={vi.fn()}
        />
      </LanguageProvider>,
    );

    deletePostMock.mockRejectedValueOnce(new PostImageDeleteError("storage"));
    await user.click(screen.getByRole("button", { name: `${en.post.deletePost}: Sketch` }));
    await user.click(screen.getByRole("button", { name: en.post.deletePost }));
    expect(await screen.findByRole("alert")).toHaveTextContent(en.post.deleteImageError);

    deletePostMock.mockRejectedValueOnce(new Error("db"));
    await user.click(screen.getByRole("button", { name: en.post.deletePost }));
    expect(await screen.findByRole("alert")).toHaveTextContent(en.post.deleteError);
  });
});
