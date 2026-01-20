# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Important: Documentation First

**ALWAYS refer to the relevant documentation files in the `/docs` directory before generating any code.** The docs directory contains project-specific guidelines, patterns, and conventions that must be followed. Check for relevant docs files first to ensure generated code aligns with established project standards.

## Commands

- `npm run dev` - Start development server at localhost:3000
- `npm run build` - Build for production
- `npm run lint` - Run ESLint (uses flat config format)

## Architecture

This is a Next.js 16 project using the App Router pattern with:
- React 19
- TypeScript with strict mode
- Tailwind CSS 4 (uses `@import "tailwindcss"` syntax and `@theme` directive)
- ESLint 9 flat config (`eslint.config.mjs`)
- Clerk authentication (`@clerk/nextjs`)

### Project Structure

- `app/` - App Router pages and layouts
  - `layout.tsx` - Root layout with ClerkProvider and Geist font configuration
  - `page.tsx` - Home page
  - `globals.css` - Global styles with Tailwind and CSS custom properties for theming
- `proxy.ts` - Clerk middleware using `clerkMiddleware()` from `@clerk/nextjs/server`
- `@/*` path alias maps to the project root

### Authentication

Clerk handles authentication. Use `auth()` from `@clerk/nextjs/server` (async) for server-side auth checks. Components like `<SignedIn>`, `<SignedOut>`, `<UserButton>` are available from `@clerk/nextjs`.
