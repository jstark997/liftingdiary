# Authentication

This app uses [Clerk](https://clerk.com) for authentication.

## Package

```
@clerk/nextjs
```

## Environment Variables

Required environment variables (set in `.env.local`):

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...
```

## Middleware

The middleware is configured in `proxy.ts` at the project root:

```typescript
import { clerkMiddleware } from "@clerk/nextjs/server";

export default clerkMiddleware();

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
```

## Server-Side Authentication

Use `auth()` from `@clerk/nextjs/server` for server-side auth checks. This is an async function.

```typescript
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function ProtectedPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  // User is authenticated, userId is available
}
```

## Client-Side Components

Import UI components from `@clerk/nextjs`:

```typescript
import {
  ClerkProvider,
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
```

### ClerkProvider

Wrap your app with `ClerkProvider` in the root layout:

```typescript
export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}
```

### Conditional Rendering

Use `<SignedIn>` and `<SignedOut>` to conditionally render content:

```typescript
<SignedOut>
  <SignInButton mode="modal" />
  <SignUpButton mode="modal" />
</SignedOut>
<SignedIn>
  <UserButton />
</SignedIn>
```

### SignInButton / SignUpButton

Use `mode="modal"` for modal-based authentication (no redirect).

### UserButton

Displays the user's avatar with a dropdown menu for account management and sign out.

## Protected Routes Pattern

For protected pages, check authentication at the top of the server component:

```typescript
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  // Fetch user-specific data using userId
  const data = await getUserData(userId);

  return <div>...</div>;
}
```

## Key Points

- Always use `await auth()` - it's async in Next.js 15+
- `userId` is `null` when not authenticated
- Use `redirect()` from `next/navigation` for server-side redirects
- Pass `userId` to data fetching functions to scope queries to the current user
