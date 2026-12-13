# febrianthomas.github.io

[![Next.js](https://img.shields.io/badge/Next.js-16.4.5-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=000000)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-2.119.0-3FCF8E?style=for-the-badge&logo=supabase&logoColor=000000)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](LICENSE)

Personal portfolio, illustration showcase, and publishing site for Febrian Thomas, built as a statically exported Next.js App Router site backed by Supabase Auth, Postgres, and Storage. Visitors can browse bilingual content, artwork stories, and posts, while the authenticated site owner can create, edit, feature, and delete posts and toggle donation links directly from the browser.

Live site: [https://febrianthomas.github.io](https://febrianthomas.github.io)

![febrianthomas.github.io preview](public/preview.webp)

## ✨ Features

- **Home (`/`)**: Interactive hero illustration that shows a timed 2-second greeting bubble on click, followed by four scroll-revealed story sections (`who-am-i`, `what-i-do`, `what-i-like`, `what-inspires-me`) and a `HomePreview` grid displaying the top three featured/latest posts.
- **About (`/about/`)**: Creator bio, animated social links (`Instagram`, `YouTube`, `X / Twitter`, `Threads`, `Twitch`, `TikTok`), hardware and software lists, and Supabase-backed support links (`Streamlabs`, `Saweria`, `Ko-fi`, `Trakteer`) with owner-only visibility switches.
- **Posts Feed (`/post/`)**: Live post listing ordered featured-first and newest-first, client-side keyword search across title, description, tags, and TipTap/Markdown/plain body text, topic tag filter dropdown, empty and no-results states, and owner-only create, edit, and delete controls.
- **Post Reader (`/post/view/?id=<uuid>`)**: Query-parameter reader for individual posts supporting TipTap JSON, Markdown, and plain text bodies, clickable cover and inline images with a full-screen `ImageLightbox`, embedded privacy-enhanced YouTube videos (`youtube-nocookie.com`), image captions, tags, published/updated dates, and chronological previous/next post navigation.
- **Rich Post Editor (`NewPostDialog` & `PostEditor`)**: Radix UI modal form supporting title (`<= 120` chars), description (`<= 240` chars), up to 10 comma-separated tags (`<= 40` chars each), featured toggle, TipTap formatting toolbar (bold, italic, underline, strikethrough, headings, lists, blockquote, inline code, code block, horizontal rule), YouTube paste embedding, cover image drag-and-drop (`CoverImageDropzone`), and up to 20 inline images (`InlineImageDialog`).
- **Client-Side Image Optimization (`optimizePostImage`)**: Validates PNG, JPEG, WebP, and GIF files up to 5 MB; resizes static images to max 1600 px and converts them to WebP (`0.82` quality) via Canvas when smaller, preserves animated PNG/WebP frames, and compresses GIFs with `gifsicle-wasm-browser` when smaller.
- **Owner Authentication (`/login/`)**: Email/password sign-in via Supabase Auth with password visibility toggle, automatic redirect when a session is active, missing environment configuration warning, and sign-out confirmation dialog (`AuthControl`).
- **Global Shell & Ambient Controls**: Sticky header with active route state, EN/ID `LanguageToggle` persisted in `localStorage`, light/dark `ThemeToggle` persisted in `localStorage`, parallax `BackgroundShapes`, `SmoothScroll` via Lenis, `ClickSound` audio feedback, and looping `BackgroundMusic` player with browser autoplay unlock.

## 🧱 Architecture

Because `next.config.ts` sets `output: "export"`, `trailingSlash: true`, and `images: { unoptimized: true }`, there is no Next.js server runtime in production. All routes compile to static HTML/JS/CSS under `out/`, while dynamic post reads/writes, support button settings, and authentication run directly in the browser against Supabase using the publishable key and Row-Level Security (RLS).

```mermaid
flowchart LR
  Browser["Next.js Static App (out/)"] -->|Anon / Owner JWT| Auth["Supabase Auth"]
  Browser -->|Select / Insert / Update / Delete| DB["Supabase Postgres (posts, support_buttons)"]
  Browser -->|Canvas WebP / gifsicle-wasm| Optimizer["Client Image Optimizer"]
  Optimizer -->|Upload <= 5 MB| Storage["Supabase Storage (post-images bucket)"]
  Storage -->|Public URLs| Browser
```

> [!IMPORTANT]
> Write operations on `posts`, `support_buttons`, and the `post-images` storage bucket are restricted by Supabase RLS policies to the single site owner UUID (`1007e0fb-6f2f-473f-8305-067666bc643f`). Public visitors have read-only access to published posts and enabled support buttons.

> [!NOTE]
> Individual post URLs use `/post/view/?id=<uuid>` instead of dynamic Next.js `[id]` segments so any newly published post resolves immediately on static GitHub Pages hosting without rebuilding.

## 🛠️ Tech Stack

| Category | Technology | Role |
| --- | --- | --- |
| Framework | `next` (`16.4.5`) | App Router static site generation (`output: "export"`) |
| UI Runtime | `react` (`19.3.1`), `react-dom` (`19.3.1`) | Component rendering and portals |
| Language | `typescript` (`6.0.3`) | Strict static typing (`tsc --noEmit`) |
| Styling | `tailwindcss` (`4.3.5`), `@tailwindcss/postcss` (`4.3.5`) | Utility styling and custom dark variant (`@custom-variant dark`) |
| Backend & Auth | `@supabase/supabase-js` (`2.119.0`) | Postgres queries, Auth sessions, and Storage uploads |
| Rich Text | `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/markdown`, `@tiptap/extension-image`, `@tiptap/extension-youtube`, `@tiptap/pm` (`^3.33.0`) | Post authoring toolbar, Markdown/JSON parsing, YouTube and image nodes |
| Primitives & Icons | `@radix-ui/react-dialog` (`^1.3.1`), `lucide-react` (`^1.70.0`), `simple-icons` (`^16.37.0`) | Accessible modal dialogs, UI icons, and brand SVG paths |
| Motion & Scroll | `motion` (`^14.10.1`), `lenis` (`^1.3.27`) | Reduced-motion-aware transitions and smooth scrolling |
| Media & Audio | `gifsicle-wasm-browser` (`^1.5.19`), `use-sound` (`^5.0.0`) | Client-side GIF compression, background music, and click audio |
| Testing | `vitest` (`^5.1.2`), `@vitest/coverage-v8` (`^5.1.2`), `@testing-library/react` (`^16.3.3`), `jsdom` (`^31.2.0`) | Unit, hook, component, and page test suite |

## 🚀 Getting Started

### Prerequisites

- **Node.js** `>= 22.18.0` (configured in `package.json` `engines`)
- **npm**
- A Supabase project configured with the SQL migrations under `supabase/migrations/`

### Installation & Local Development

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` (based on `.env.example`) with your Supabase credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

3. Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## 📜 Scripts

```bash
# Start Next.js development server
npm run dev

# Build static production output into out/
npm run build

# Run TypeScript type checking without emitting files
npm run typecheck

# Run the Vitest suite once
npm test

# Run Vitest in interactive watch mode
npm run test:watch

# Run Vitest with V8 coverage reporting
npm run test:coverage

# Build and publish out/ to the gh-pages branch
npm run deploy
```

## 🗄️ Database

Supabase schema migrations live in `supabase/migrations/` and progressively add:

- `public.posts` table with length checks and owner-only insert, update, and delete RLS policies
- `post-images` public storage bucket (5 MB file limit, JPEG/PNG/WebP/GIF MIME allowlist) with owner upload and unused-object cleanup policies
- `body_format` (`plain`, `markdown`, `tiptap`), `tags`, `featured`, `updated_at`, `image_caption`, and `inline_image_paths` columns
- `public.support_buttons` table (`streamlabs`, `saweria`, `kofi`, `trakteer`) with public read and owner-only toggle updates

SQL policy verification scripts for RLS, inline images, post features, and support buttons are stored in `supabase/tests/`.

## 🧪 Testing

The test suite uses Vitest (`vitest.config.ts`) with `jsdom` and `@testing-library/react` across `tests/lib/`, `tests/content/`, `tests/components/`, and `tests/pages/`.

- Locale parity (`tests/content/language.test.ts`) verifies that `src/content/en.json` and `src/content/id.json` share identical nested keys, asset paths, and external URLs.
- Library tests (`tests/lib/`) cover form validation, image optimization (Canvas WebP and `gifsicle-wasm-browser`), inline image preparation/cleanup, post CRUD, search/sorting/adjacent navigation, Supabase client configuration, and YouTube URL sanitization.
- Component and page tests (`tests/components/`, `tests/pages/`) cover routing, metadata, auth state, post creation/editing/deletion, TipTap editor toolbar, lightbox, theme/language toggles, support buttons, and ambient audio/motion effects.

## 📦 Deployment

Deployment to GitHub Pages is configured in `.github/workflows/deploy-pages.yml` (`workflow_dispatch`). It verifies `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` repository secrets, runs `npm ci` and `npm run build` on Node 22, and uploads/deploys the `out/` artifact to GitHub Pages. Manual publishing is also available via `npm run deploy` (`gh-pages -d out --nojekyll`).

## 📁 Project Structure

```text
.
├── .github/workflows/
│   └── deploy-pages.yml
├── public/
│   ├── images/
│   │   ├── icons/
│   │   └── *.gif, *.png
│   ├── mp3/
│   └── preview.webp
├── src/
│   ├── app/
│   │   ├── about/page.tsx
│   │   ├── login/page.tsx
│   │   ├── post/
│   │   │   ├── page.tsx
│   │   │   └── view/page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── constants/
│   │   ├── background-shapes.ts
│   │   ├── navigation.ts
│   │   ├── post.ts
│   │   ├── site.ts
│   │   ├── socials.ts
│   │   └── ui.ts
│   ├── content/
│   │   ├── en.json
│   │   └── id.json
│   ├── hooks/
│   │   ├── use-cover-image-dropzone.ts
│   │   ├── use-login-form.ts
│   │   ├── use-post-dialog.ts
│   │   └── use-signed-in.ts
│   ├── lib/
│   │   ├── gifsicle-wasm-browser.d.ts
│   │   ├── post-content.ts
│   │   ├── post-delete.ts
│   │   ├── post-editor-extensions.ts
│   │   ├── post-form.ts
│   │   ├── post-image.ts
│   │   ├── post-inline-images.ts
│   │   ├── post-list.ts
│   │   ├── post-update.ts
│   │   ├── posts.ts
│   │   ├── socials.ts
│   │   ├── supabase.ts
│   │   └── youtube.ts
│   ├── types/
│   │   ├── i18n.ts
│   │   ├── post.ts
│   │   ├── site.ts
│   │   └── ui.ts
│   └── ui/
│       ├── components/
│       │   ├── AuthControl/
│       │   ├── BackgroundMusic/
│       │   ├── BackgroundShapes/
│       │   ├── Button/
│       │   ├── ClickSound/
│       │   ├── ConfirmDialog/
│       │   ├── CoverImageDropzone/
│       │   ├── DeletePostButton/
│       │   ├── FadeSection/
│       │   ├── Footer/
│       │   ├── Header/
│       │   ├── HeroIllustration/
│       │   ├── HomePreview/
│       │   ├── ImageLightbox/
│       │   ├── InlineImageDialog/
│       │   ├── LanguageProvider/
│       │   ├── LanguageToggle/
│       │   ├── LivePosts/
│       │   ├── LoadingIndicator/
│       │   ├── MotionLink/
│       │   ├── NewPostDialog/
│       │   ├── PageLoading/
│       │   ├── PageMotion/
│       │   ├── PostCard/
│       │   ├── PostContent/
│       │   ├── PostEditor/
│       │   ├── PostThumbnail/
│       │   ├── SignedInOnly/
│       │   ├── SmoothScroll/
│       │   ├── SocialIcon/
│       │   ├── SocialPlaceholder/
│       │   ├── SupportButtons/
│       │   └── ThemeToggle/
│       └── pages/
│           ├── AboutPage/
│           ├── HeroPage/
│           ├── LivePostPage/
│           ├── LoginPage/
│           └── PostPage/
├── supabase/
│   ├── migrations/
│   └── tests/
├── tests/
│   ├── components/
│   ├── content/
│   ├── lib/
│   ├── pages/
│   └── setup.ts
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
└── vitest.config.ts
```

## 📄 License

Licensed under the [MIT License](LICENSE).
