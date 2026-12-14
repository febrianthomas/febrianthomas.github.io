# febrianthomas.github.io

[![Next.js](https://img.shields.io/badge/Next.js-16.4.5-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.1-087EA4?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.5-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-2.119.0-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Vitest](https://img.shields.io/badge/Vitest-5.1.2-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](LICENSE)

Personal website and blog of Febrian Thomas, built as a statically exported Next.js App Router application with bilingual EN/ID content, dark/light themes, ambient audio, and a Supabase-backed publishing workflow.

**Live Demo:** [https://febrianthomas.github.io](https://febrianthomas.github.io)

![febrianthomas.github.io preview](public/preview.webp)

## ✨ Features

- **Home Page (`/`)**: Animated hero greeting cycling through assets, scroll-revealed showcase sections powered by Lenis and Motion, and a live preview of up to 3 latest/featured posts from Supabase.
- **About & Support (`/about/`)**: Displays creator bio, software and hardware gear lists, social profile links, and live donation buttons (`streamlabs`, `saweria`, `kofi`, `trakteer`) whose visibility the signed-in owner can toggle via `support_buttons` switches.
- **Post Index (`/post/`)**: Lists published posts ordered by `featured`, `created_at`, and `id`, with live keyword search, tag filtering, and owner-only create, edit, and delete controls.
- **Post Reader (`/post/view/?id=<uuid>`)**: Client-side UUID lookup supporting Tiptap JSON, Markdown, and legacy plain-text bodies, YouTube nocookie embeds, image lightbox previews, and previous/next post navigation.
- **Owner Auth & Rich Editor (`/login/`, `NewPostDialog`)**: Email/password Supabase Auth flow unlocking a Tiptap v3 editor with headings, lists, links, YouTube embeds, and drag-and-drop cover/inline image uploads (`post-images` bucket, up to 5 MB and 20 inline images per post).
- **Client Image Optimization**: Automatically resizes static JPEG/PNG/WebP images up to 1600px and converts to WebP (`0.82` quality), while optimizing non-skipped GIFs in-browser with `gifsicle-wasm-browser` and preserving animated PNG/WebP files.
- **Bilingual & Ambient UX**: Persists English/Indonesian language state and light/dark theme preferences, paired with floating background shapes, click sound effects, and toggleable background music.

## 🧱 Architecture

The application builds into static HTML, CSS, and JS assets (`output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`) served from GitHub Pages. All dynamic reads and owner mutations run directly in the browser through the singleton `getSupabase()` client, while PostgreSQL Row Level Security (RLS) and Storage policies restrict writes and image deletions to the owner's authenticated user UUID.

```mermaid
flowchart LR
  A["Static Next.js UI"] -->|"Anon / Auth Queries"| B["Supabase Client"]
  B --> C["Browser Image Optimizer"]
  B --> D[("Supabase Auth, Postgres & Storage")]

  style A fill:#eff6ff,stroke:#3b82f6,color:#1e3a8a
  style B fill:#ecfdf5,stroke:#10b981,color:#065f46
  style C fill:#fefce8,stroke:#eab308,color:#713f12
  style D fill:#f5f3ff,stroke:#8b5cf6,color:#4c1d95
```

> [!NOTE]
> `src/lib/supabase.ts` reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` at build/runtime and throws if either variable is missing when `getSupabase()` is called.

> [!IMPORTANT]
> Because the site uses Next.js static export (`out/`), there are no server-side API routes or SSR handlers; all authorization is enforced by Supabase RLS policies scoped to the single owner UUID.

## 🛠️ Tech Stack

| Category | Technology | Role |
| :--- | :--- | :--- |
| Framework | Next.js `16.4.5` | App Router static site export (`output: "export"`) |
| UI Library | React `19.3.1` | Component rendering and client state |
| Language | TypeScript `6.0.3` | Strict static typing across app, hooks, and tests |
| Styling | Tailwind CSS `4.3.5` | Utility styling via `@tailwindcss/postcss` |
| Backend | Supabase JS `2.119.0` | Auth, PostgreSQL queries, and `post-images` Storage |
| Rich Editor | Tiptap `3.33.0` | Rich text, Markdown, image, and YouTube post authoring |
| Motion & Audio | Motion `14.10.1`, Lenis `1.3.27`, use-sound `5.0.0` | Page transitions, smooth scrolling, and UI audio |
| Media & Icons | gifsicle-wasm-browser `1.5.19`, Lucide React `1.70.0`, Simple Icons `16.37.0` | In-browser GIF optimization and SVG icons |
| Testing | Vitest `5.1.2`, Testing Library `16.3.3`, jsdom `31.2.0` | Unit, component, and page test suite with V8 coverage |

## 🚀 Getting Started

### Prerequisites

- Node.js `22.18.0+`
- npm
- A Supabase project with the schema migrations applied

### Local Setup

```bash
git clone https://github.com/febrianthomas/febrianthomas.github.io.git
cd febrianthomas.github.io
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` before loading live posts or signing in.

## 📜 Scripts

```bash
npm run dev            # Start Next.js local development server
npm run build          # Create static export bundle in out/
npm run typecheck      # Run TypeScript type checking without emitting files
npm run test           # Run Vitest unit and component tests once
npm run test:watch     # Run Vitest in interactive watch mode
npm run test:coverage  # Run Vitest with V8 coverage report
npm run predeploy      # Run production build prior to gh-pages deploy
npm run deploy         # Publish out/ to gh-pages branch with .nojekyll
```

## 🗄️ Database

- **Schema (`supabase/migrations/`)**: `public.posts` stores `id`, `author_id`, `title` (1–120 chars), `description` (1–240 chars), `body` (1–20000 chars), `body_format` (`plain`, `markdown`, or `tiptap`), `image_path`, `image_alt`, `image_caption`, `tags` (up to 10 tags), `featured`, `inline_image_paths` (up to 20 paths), `created_at`, and `updated_at`; `public.support_buttons` stores `id` (`streamlabs`, `saweria`, `kofi`, `trakteer`) and `enabled` boolean flags; `storage.buckets` defines the public `post-images` bucket (`5242880` bytes max, JPEG/PNG/WebP/GIF).
- **Indexes / Policies**: RLS is enabled on `public.posts`, `public.support_buttons`, and `storage.objects`; `anon` and `authenticated` have `SELECT` access, while `INSERT`, `UPDATE`, and `DELETE` are restricted by UID policy to the site owner, unused `post-images` cleanup checks prevent deleting referenced cover or inline images, and `prepare_post_features()` updates `updated_at` via a `BEFORE UPDATE` trigger.

## 🧪 Testing

Vitest (`vitest.config.ts`) runs the test suite in a `jsdom` environment using `tests/setup.ts`:

- `tests/components/`: UI component tests covering ambient effects, auth controls, post cards, editor, dialogs, support buttons, theme/language headers, and home preview.
- `tests/content/`: Bilingual `en.json` and `id.json` translation key parity tests.
- `tests/lib/`: Unit tests for post CRUD helpers, image optimization, inline image extraction, formatting, sorting, YouTube URL parsing, and Supabase client setup.
- `tests/pages/`: Route-level tests for layouts, pages, login flow, and post viewer states.
- `supabase/tests/`: SQL verification scripts for `posts` RLS, `post_features`, `inline_images`, and `support_buttons` RLS.

## 📦 Deployment

The manual GitHub Actions workflow `.github/workflows/deploy-pages.yml` (`workflow_dispatch`) validates `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` secrets, runs `npm ci` and `npm run build` on Node.js 22 to emit the static `out/` directory, and deploys via `actions/deploy-pages@v4`. Alternatively, `npm run deploy` pushes `out/` directly to the `gh-pages` branch via `gh-pages -d out --nojekyll`.

## 📁 Project Structure

```text
febrianthomas.github.io/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml
├── public/
│   ├── images/
│   ├── mp3/
│   └── preview.webp
├── src/
│   ├── app/
│   ├── constants/
│   ├── content/
│   ├── hooks/
│   ├── lib/
│   ├── types/
│   └── ui/
├── supabase/
│   ├── migrations/
│   └── tests/
├── tests/
│   ├── components/
│   ├── content/
│   ├── lib/
│   ├── pages/
│   └── setup.ts
├── .env.example
├── LICENSE
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
└── vitest.config.ts
```

## 📄 License

Licensed under the [MIT License](LICENSE).
