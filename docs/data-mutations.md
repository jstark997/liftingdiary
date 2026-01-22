# Data Mutations Guidelines

## Critical Rules

### 1. Server Actions Only

**ALL data mutations in this application MUST be performed via Server Actions.**

Do NOT mutate data via:
- Route handlers (`app/api/*`)
- Client-side fetch calls
- Direct database calls in components
- Any other method

```tsx
// CORRECT - Server Action for mutations
"use server";

export async function createWorkout(params: CreateWorkoutParams) {
  // Mutation logic here
}

// WRONG - Route handler for mutations
export async function POST(request: Request) {
  // DO NOT CREATE API ROUTES FOR MUTATIONS
}

// WRONG - Direct mutation in component
async function handleSubmit() {
  await db.insert(workouts).values(...); // NEVER DO THIS
}
```

### 2. Colocated `actions.ts` Files

**All server actions MUST be defined in colocated files named `actions.ts`.**

Place the `actions.ts` file in the same directory as the page or component that uses it.

```
app/
├── workouts/
│   ├── page.tsx           # Page component
│   ├── actions.ts         # Server actions for this page
│   └── new/
│       ├── page.tsx       # New workout page
│       └── actions.ts     # Server actions for new workout
├── exercises/
│   ├── page.tsx
│   └── actions.ts
```

```tsx
// app/workouts/actions.ts
"use server";

import { createWorkoutMutation } from "@/data/workouts";

export async function createWorkout(params: CreateWorkoutParams) {
  // Action implementation
}

// app/workouts/page.tsx
import { createWorkout } from "./actions";

export default function WorkoutsPage() {
  // Use the colocated action
}
```

### 3. Database Mutations via `/data` Directory

**All database mutation queries MUST be performed through helper functions located in the `/data` directory.**

Server actions should call these helper functions rather than making database calls directly.

- Create mutation functions alongside query functions in domain files (e.g., `data/workouts.ts`)
- Export async functions that perform specific mutations
- Never write database mutations directly in server actions

```tsx
// data/workouts.ts
import { db } from "@/db";
import { workouts } from "@/db/schema";
import { eq, and } from "drizzle-orm";

// Query function
export async function getWorkouts(userId: string) {
  return await db
    .select()
    .from(workouts)
    .where(eq(workouts.userId, userId));
}

// Mutation function
export async function createWorkoutMutation(
  userId: string,
  data: { name: string; startedAt: Date }
) {
  return await db
    .insert(workouts)
    .values({
      userId,
      name: data.name,
      startedAt: data.startedAt,
    })
    .returning();
}

export async function deleteWorkoutMutation(userId: string, workoutId: number) {
  return await db
    .delete(workouts)
    .where(and(eq(workouts.id, workoutId), eq(workouts.userId, userId)));
}
```

```tsx
// app/workouts/actions.ts
"use server";

import { createWorkoutMutation } from "@/data/workouts";

export async function createWorkout(params: CreateWorkoutParams) {
  // Validation happens here (see Rule 5)

  // Call the data layer helper
  return await createWorkoutMutation(params.userId, {
    name: params.name,
    startedAt: params.startedAt,
  });
}
```

### 4. Drizzle ORM Only - No Raw SQL

**All database mutations MUST use Drizzle ORM.** Do NOT write raw SQL queries.

```tsx
// CORRECT - Using Drizzle ORM
import { db } from "@/db";
import { workouts } from "@/db/schema";

export async function createWorkoutMutation(userId: string, data: WorkoutData) {
  return await db
    .insert(workouts)
    .values({ userId, ...data })
    .returning();
}

// WRONG - Raw SQL
export async function createWorkoutMutation(userId: string, data: WorkoutData) {
  return await db.execute(
    `INSERT INTO workouts (user_id, name) VALUES (${userId}, ${data.name})`
  ); // NEVER DO THIS
}
```

### 5. Typed Parameters - No FormData

**All server action parameters MUST be explicitly typed. Do NOT use the `FormData` type.**

Parse and type form data before passing to server actions.

```tsx
// CORRECT - Typed parameters
"use server";

type CreateWorkoutParams = {
  userId: string;
  name: string;
  startedAt: Date;
};

export async function createWorkout(params: CreateWorkoutParams) {
  // params is fully typed
}

// WRONG - FormData parameter
export async function createWorkout(formData: FormData) {
  const name = formData.get("name"); // DO NOT DO THIS
}
```

When using with forms, extract and type the data before calling the action:

```tsx
// Client component handling form submission
"use client";

import { createWorkout } from "./actions";

function WorkoutForm() {
  async function handleSubmit(formData: FormData) {
    // Extract and type the data BEFORE calling the action
    const params = {
      userId: formData.get("userId") as string,
      name: formData.get("name") as string,
      startedAt: new Date(formData.get("startedAt") as string),
    };

    await createWorkout(params);
  }

  return <form action={handleSubmit}>...</form>;
}
```

### 6. Zod Validation Required

**ALL server actions MUST validate their arguments using Zod.**

Validate at the beginning of every server action before any database operations.

```tsx
// app/workouts/actions.ts
"use server";

import { z } from "zod";
import { createWorkoutMutation } from "@/data/workouts";

const createWorkoutSchema = z.object({
  userId: z.string().min(1),
  name: z.string().min(1).max(100),
  startedAt: z.coerce.date(),
});

type CreateWorkoutParams = z.infer<typeof createWorkoutSchema>;

export async function createWorkout(params: CreateWorkoutParams) {
  // ALWAYS validate first
  const validated = createWorkoutSchema.parse(params);

  // Then perform the mutation
  return await createWorkoutMutation(validated.userId, {
    name: validated.name,
    startedAt: validated.startedAt,
  });
}
```

For actions that may fail validation, use `safeParse` and return appropriate errors:

```tsx
"use server";

import { z } from "zod";

const updateWorkoutSchema = z.object({
  userId: z.string().min(1),
  workoutId: z.number().positive(),
  name: z.string().min(1).max(100).optional(),
});

export async function updateWorkout(params: unknown) {
  const result = updateWorkoutSchema.safeParse(params);

  if (!result.success) {
    return {
      success: false,
      errors: result.error.flatten().fieldErrors,
    };
  }

  // Proceed with validated data
  await updateWorkoutMutation(result.data.userId, result.data.workoutId, {
    name: result.data.name,
  });

  return { success: true };
}
```

### 7. User Data Isolation - CRITICAL SECURITY REQUIREMENT

**A logged-in user MUST only be able to mutate their own data. Users MUST NOT be able to modify any other user's data.**

Every mutation function MUST:
1. Accept the authenticated user's ID as a parameter
2. Filter ALL mutations by that user ID
3. Never perform mutations without a user ID filter

```tsx
// CORRECT - Always filter by userId
export async function deleteWorkoutMutation(userId: string, workoutId: number) {
  return await db
    .delete(workouts)
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId) // ALWAYS include userId check
      )
    );
}

// WRONG - No user filtering (SECURITY VULNERABILITY)
export async function deleteWorkoutMutation(workoutId: number) {
  return await db
    .delete(workouts)
    .where(eq(workouts.id, workoutId)); // User could delete anyone's workout!
}
```

### 8. No Redirects in Server Actions

**Do NOT use `redirect()` inside server actions.** Redirects should be performed client-side after the server action resolves.

Server actions should return a result object, and the calling component should handle navigation.

```tsx
// WRONG - Redirect in server action
"use server";

import { redirect } from "next/navigation";

export async function createWorkout(params: CreateWorkoutParams) {
  await createWorkoutMutation(...);
  redirect("/dashboard"); // DO NOT DO THIS
}

// CORRECT - Return result, redirect client-side
"use server";

export async function createWorkout(params: CreateWorkoutParams) {
  const workout = await createWorkoutMutation(...);
  return { success: true, workoutId: workout.id };
}
```

```tsx
// Client component handles redirect
"use client";

import { useRouter } from "next/navigation";
import { createWorkout } from "./actions";

function WorkoutForm() {
  const router = useRouter();

  async function handleSubmit(formData: FormData) {
    const params = { ... };
    const result = await createWorkout(params);

    if (result.success) {
      router.push("/dashboard"); // Redirect client-side
    }
  }

  return <form action={handleSubmit}>...</form>;
}
```

## Summary

| Rule | Requirement |
|------|-------------|
| Mutation Method | Server Actions ONLY |
| Action Location | Colocated `actions.ts` files ONLY |
| Database Calls | `/data` directory helper functions ONLY |
| Query Method | Drizzle ORM ONLY (no raw SQL) |
| Parameters | Explicitly typed ONLY (no FormData) |
| Validation | Zod validation REQUIRED for all actions |
| Data Access | Current user's data ONLY (always filter by userId) |
| Navigation | Client-side redirects ONLY (no redirect in server actions) |
