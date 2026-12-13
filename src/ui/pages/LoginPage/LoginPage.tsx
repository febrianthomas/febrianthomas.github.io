"use client";

import { Eye, EyeOff } from "lucide-react";
import { ERROR_ALERT_CLASS, ICON_BUTTON_CLASS, INPUT_FIELD_CLASS } from "@/constants/ui";
import { useLoginForm } from "@/hooks/use-login-form";
import { Button } from "@/ui/components/Button/Button";
import { useLanguage } from "@/ui/components/LanguageProvider/LanguageProvider";

const inputClass = `h-11 px-3.5 text-sm ${INPUT_FIELD_CLASS}`;

export default function LoginPage() {
  const { text } = useLanguage();
  const {
    loading,
    checkingSession,
    missingConfig,
    message,
    showPassword,
    toggleShowPassword,
    handleSubmit,
  } = useLoginForm(text.login);

  return (
    <main className="flex flex-1 flex-col px-6 sm:px-10">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12 sm:py-16">
        <div className="surface-shadow rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="mb-3 text-xs uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
            {text.login.eyebrow}
          </p>
          {checkingSession ? (
            <>
              <h1
                id="page-title"
                className="font-bagel-fat-one text-3xl tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50"
              >
                {text.login.checkingTitle}
              </h1>
              <p className="mt-3 text-base leading-7 text-zinc-600 dark:text-zinc-300" role="status">
                {text.login.checkingStatus}
              </p>
            </>
          ) : (
            <>
              <h1
                id="page-title"
                className="font-bagel-fat-one text-3xl leading-[1.1] tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50"
              >
                {text.login.title}
              </h1>
              <p className="mt-3 text-sm leading-6 text-zinc-600 sm:text-base dark:text-zinc-300">
                {text.login.description}
              </p>
              {missingConfig && (
                <p role="alert" className={`mt-4 ${ERROR_ALERT_CLASS}`}>
                  {text.login.missingConfig} <code>.env.local</code>.
                </p>
              )}
              <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-sm text-zinc-900 dark:text-zinc-100">
                    {text.login.email}
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder={text.login.emailPlaceholder}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="password" className="mb-1.5 block text-sm text-zinc-900 dark:text-zinc-100">
                    {text.login.password}
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      placeholder={text.login.passwordPlaceholder}
                      className={`${inputClass} pr-12`}
                    />
                    <button
                      type="button"
                      onClick={toggleShowPassword}
                      aria-label={showPassword ? text.login.hidePassword : text.login.showPassword}
                      aria-pressed={showPassword}
                      aria-controls="password"
                      className={`absolute right-0 top-0 ${ICON_BUTTON_CLASS} text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100`}
                    >
                      {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                    </button>
                  </div>
                </div>
                {message && (
                  <p role="alert" className={ERROR_ALERT_CLASS}>
                    {message}
                  </p>
                )}
                <Button type="submit" disabled={loading || missingConfig} className="h-11 w-full">
                  {loading ? text.login.signingIn : text.navigation.signIn}
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
