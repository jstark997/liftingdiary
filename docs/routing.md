# Routing

## Overview

All application routes are accessed via `/dashboard`. The `/dashboard` page and all sub-pages are protected routes that require user authentication.

## Route Protection

### Middleware-Based Protection

Route protection is implemented via Next.js middleware using Clerk's `clerkMiddleware`. The middleware is configured in `proxy.ts` at the project root.

**All `/dashboard/*` routes MUST be protected via middleware.** Do not rely solely on component-level auth checks for route protection.

### How to Configure Protected Routes

Use Clerk's `createRouteMatcher` to define protected routes, then call `auth().protect()` for those routes:

```typescript
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isProtectedRoute = createRouteMatcher(["/dashboard(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
```

## Route Structure

All user-facing routes live under `/dashboard`:

| Route | Description |
|-------|-------------|
| `/dashboard` | Main dashboard page |
| `/dashboard/workout/new` | Create new workout |
| `/dashboard/workout/[workoutId]` | View/edit specific workout |

### Adding New Routes

When adding new routes:

1. **Always place under `/dashboard`** - All authenticated user routes must be nested under `/dashboard`
2. **Middleware handles auth** - The middleware protects all `/dashboard(.*)` routes automatically
3. **Component-level auth for userId** - Use `auth()` in server components to get the `userId` for data fetching

```typescript
// app/dashboard/some-feature/page.tsx
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function SomeFeaturePage() {
  const { userId } = await auth();

  if (!userId) {
    // Fallback redirect - middleware should handle this,
    // but this provides defense in depth
    redirect("/sign-in");
  }

  // Fetch user-specific data using userId
  const data = await getData(userId);

  return <div>...</div>;
}
```

## Public vs Protected Routes

| Route Type | Location | Auth Required |
|------------|----------|---------------|
| Public | `/` (root) | No |
| Public | `/sign-in`, `/sign-up` | No |
| Protected | `/dashboard/*` | Yes |

## Key Points

- All app functionality routes MUST be under `/dashboard`
- Middleware (`proxy.ts`) is the primary route protection mechanism
- Use `createRouteMatcher` with the pattern `/dashboard(.*)` to protect all dashboard routes
- Component-level `auth()` checks provide defense in depth and access to `userId`
- Always redirect unauthenticated users to `/sign-in`
