# febrianthomas.github.io

[![Next.js](https://img.shields.io/badge/Next.js-16.4.5-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.1-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.5-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-2.119.0-1C1C1C?style=for-the-badge&logo=supabase&logoColor=3ECF8E)](https://supabase.com/)
[![Vitest](https://img.shields.io/badge/Vitest-5.1.2-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](LICENSE)

Personal website and blog of Febrian Thomas, a self-taught illustrator and 2D animator. Built as a statically exported Next.js App Router site (`output: "export"`) that connects directly from the browser to Supabase for live posts, owner authentication, support button toggles, and image storage without rebuilding.

![febrianthomas.github.io preview](public/preview.webp)

## ✨ Features

- **Home (`/`)**: Interactive `HeroIllustration` greeting toggle (2-second speech bubble), scroll-revealed story sections (`Who Am I?`, `What I Do.`, `What I Like.`, `What Inspires Me.`), and `HomePreview` showing up to 3 featured/recent posts.
- **Posts Feed (`/post/`)**: Browser-loaded feed sorted featured-first then newest-first, multi-word search across title, description, tags, and post body text, topic dropdown filtering, and inline owner edit/delete triggers.
- **Post Detail (`/post/view/?id=<uuid>`)**: Query-parameter routing guarded by `isValidUuid`, rendering Tiptap JSON, legacy Markdown (`@tiptap/markdown` inside read-only `PostContent`), or plain text, with `ImageLightbox` zoom and chronological previous/next links.
- **Owner CMS & Rich-Text Editor (`/login/`, `NewPostDialog`, `PostDialogForm`, `DeletePostButton`)**: Supabase email/password sign-in enables Radix UI create, edit, and delete dialogs with field limits (title 120 chars, description 240 chars, up to 10 tags of 40 chars each, body 20,000 chars), Tiptap formatting (bold, italic, underline, strike, H2/H3, lists, blockquote, inline code, code block, divider, external links), pasted YouTube embeds (`youtube-nocookie.com`), up to 20 inline images, and drag-and-drop cover images (PNG, JPEG, WebP, GIF up to 5 MiB) with automatic unlinked image cleanup.
- **About & Support Links (`/about/`)**: Introduction, social profile links (`SocialIcon`, `SocialPlaceholder`), hardware/software gear lists, and Supabase-backed support links (`Streamlabs`, `Saweria`, `Ko-fi`, `Trakteer`) with owner-only visibility switches (`support_buttons`).
- **Global UX, Bilingual Copy & Audio**: Instant English (`en`) and Indonesian (`id`) switching (`LanguageProvider`), light-default theme toggle persisted in `localStorage`, Lenis smooth scrolling, `motion` animations respecting `prefers-reduced-motion`, background music toggle (`public/mp3/bg.mp3`), and global UI click SFX (`public/mp3/click.wav`).

## 🧱 Architecture

`next build` exports static HTML, CSS, and client JavaScript to `out/` (`trailingSlash: true`, `images.unoptimized: true`), while runtime queries, owner mutations, and image optimization run directly in the browser against Supabase under PostgreSQL Row Level Security.

```mermaid
flowchart LR
  Browser["Browser (Static Next.js Export)"] -->|"Anon / Auth JWT"| SupaDB["Supabase Postgres (posts, support_buttons)"]
  Browser -->|"Email / Password"| SupaAuth["Supabase Auth"]
  Browser -->|"Canvas WebP + Gifsicle WASM"| ImgOpt["Client Image Optimizer (<= 1600px, <= 5 MiB)"]
  ImgOpt -->|"Upload / Cleanup"| SupaStorage["Supabase Storage (post-images bucket)"]
  SupaDB -->|"RLS Owner Policy (auth.uid)"| SupaStorage
```

> [!NOTE]
> Post detail views use `/post/view/?id=<uuid>` query parameters instead of dynamic path segments so newly published posts resolve immediately on static GitHub Pages without triggering a new build.

> [!IMPORTANT]
> `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are compiled into the public client bundle. Never place a Supabase `service_role` or secret key in `.env.local` or GitHub Actions secrets.

## 🛠️ Tech Stack

| Category | Technology | Role |
| --- | --- | --- |
| Framework | Next.js (`16.4.5`), React (`19.3.1`) | App Router routes and static export (`output: "export"`) |
| Language | TypeScript (`6.0.3`) | Strict static typechecking (`tsc --noEmit`) |
| Styling | Tailwind CSS (`4.3.5`), `@tailwindcss/postcss` (`4.3.5`) | Utility-first styling with class-based dark mode (`@custom-variant dark`) |
| Backend & Storage | `@supabase/supabase-js` (`2.119.0`) | Browser Auth, PostgreSQL RLS queries, and `post-images` Storage |
| Rich Text | Tiptap (`3.33.0`) | WYSIWYG editor, YouTube/image nodes, and Markdown parsing (`@tiptap/markdown`) |
| UI & Icons | `@radix-ui/react-dialog` (`^1.3.1`), `lucide-react` (`^1.70.0`), `simple-icons` (`^16.37.0`) | Accessible modal/alert dialogs and UI/brand icons |
| Motion & Audio | `motion` (`^14.10.1`), `lenis` (`^1.3.27`), `use-sound` (`^5.0.0`) | Reduced-motion-aware animations, smooth scroll, and audio feedback |
| Media Processing | `gifsicle-wasm-browser` (`^1.5.19`) | Client-side GIF compression alongside Canvas static-image WebP conversion |
| Testing & Deploy | Vitest (`^5.1.2`), React Testing Library (`^16.3.3`), `jsdom` (`^31.2.0`), `gh-pages` (`6.3.0`) | Unit, API, and UI tests (`tests/**/*.test.{ts,tsx}`) and `gh-pages` publishing |

## 🚀 Getting Started

Install Node.js `22.18.0` or newer, then install dependencies:

```bash
npm install
```

Copy `.env.example` to `.env.local` and provide your Supabase project URL and publishable key:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Start the local development server and open `http://localhost:3000`:

```bash
npm run dev
```

Restart the dev server after editing `.env.local`. Static builds succeed without credentials, while live posts, support switches, and `/login/` require a configured Supabase project.

## 📜 Scripts

```bash
npm run dev           # Start the Next.js development server
npm run build         # Export the static site to out/
npm run typecheck     # Run TypeScript typechecking (tsc --noEmit)
npm test              # Run all Vitest unit, API, and UI tests
npm run test:watch    # Run Vitest in interactive watch mode
npm run test:coverage # Run Vitest with V8 code coverage report
npm run predeploy     # Runs npm run build before deploy
npm run deploy        # Publish out/ to the gh-pages branch (--nojekyll)
```

## 🗄️ Supabase

Apply the SQL migrations in `supabase/migrations/` in chronological order, enable Email/Password authentication, and create the owner account in Supabase Auth:

1. `20261109000000_create_posts.sql` through `20261109000007_inline_images.sql` create `public.posts`, `post-images` Storage bucket policies, `body_format` (`plain`, `markdown`, `tiptap`), `tags`, `featured`, `updated_at`, `image_caption`, and `inline_image_paths`.
2. `20261109000009_support_buttons.sql` creates `public.support_buttons` (`streamlabs`, `saweria`, `kofi`, `trakteer`) with public read access and owner-only updates.

> [!NOTE]
> Owner RLS policies in `supabase/migrations/` reference a specific `auth.uid()` UUID. Replace that UUID with your own Supabase Auth user ID if deploying under a different account.

## 🧪 Testing

The Vitest suite in `tests/` (23 test files, 83 tests) is organized into `tests/components/`, `tests/content/`, `tests/lib/`, and `tests/pages/` (with shared environment setup in `tests/setup.ts`), covering localization parity (`en.json` vs `id.json`), post form validation, client image optimization and inline image cleanup, update/delete safety, search/sorting, YouTube URL sanitization, Supabase configuration, hooks, dialogs, rich-text editor, ambient audio/motion components, and page routes:

```bash
npm test
npm run test:coverage
```

Transactional PostgreSQL RLS and schema checks live in `supabase/tests/` (`posts_rls.sql`, `post_features.sql`, `inline_images.sql`, `support_buttons_rls.sql`) and roll back all test rows at the end of each run.

## 📦 Deployment

GitHub Pages deployment is configured in `.github/workflows/deploy-pages.yml` as a manual `workflow_dispatch` workflow using Node.js 22:

1. Set the repository's GitHub Pages source to **GitHub Actions**.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` under **Settings -> Secrets and variables -> Actions**.
3. Trigger the workflow manually from the **Actions** tab or with GitHub CLI:

```bash
gh workflow run deploy-pages.yml --ref main
```

Alternatively, build and publish `out/` to the `gh-pages` branch locally with `npm run deploy`.

## 📁 Project Structure

```text
.
├── .github/workflows/
│   └── deploy-pages.yml                 # Manual GitHub Pages build & deploy workflow
├── public/
│   ├── images/                          # Illustrations, animated GIFs, and gear icons
│   ├── mp3/                             # Background music (bg.mp3) and click SFX (click.wav)
│   └── preview.webp                     # Open Graph / Twitter Card preview image
├── src/
│   ├── app/                             # App Router routes (/, /about/, /login/, /post/, /post/view/)
│   ├── constants/                       # Navigation, socials, post limits, background shapes, UI classes
│   ├── content/                         # Synced EN/ID localization JSON (en.json, id.json)
│   ├── hooks/                           # Client hooks (use-signed-in, use-post-dialog)
│   ├── lib/                             # Supabase client, post CRUD/image/YouTube/form helpers
│   └── ui/
│       ├── components/                  # Reusable UI components (NewPostDialog, PostDialogForm, LivePosts, etc.)
│       └── pages/                       # Page-level client views (Hero, About, Login, Post, LivePost)
├── supabase/
│   ├── migrations/                      # Ordered SQL migrations for posts, storage, and support_buttons
│   └── tests/                           # Transactional SQL RLS and schema verification scripts
├── tests/
│   ├── components/                      # React component, dialog, editor, and ambient effect tests
│   ├── content/                         # Localization key parity tests
│   ├── lib/                             # Post API, form, image, cleanup, list, Supabase, and YouTube tests
│   ├── pages/                           # Page view and App Router entrypoint tests
│   └── setup.ts                         # JSDOM globals and Testing Library cleanup
├── .env.example                         # Required NEXT_PUBLIC_* environment variable template
├── next.config.ts                       # Static export configuration (output: "export")
├── package.json                         # Dependencies and npm scripts
└── vitest.config.ts                     # Vitest + React Testing Library + jsdom configuration
```

## 📄 License

Licensed under the [MIT License](LICENSE).
