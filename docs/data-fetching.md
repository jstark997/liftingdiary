# Data Fetching Guidelines

## Critical Rules

### 1. Server Components Only

**ALL data fetching in this application MUST be done via Server Components.**

Do NOT fetch data via:
- Route handlers (`app/api/*`)
- Client components (using `useEffect`, `fetch`, React Query, SWR, etc.)
- Server actions (for fetching - they are for mutations only)
- Any other method

```tsx
// CORRECT - Server Component fetching data
async function DashboardPage() {
  const workouts = await getWorkouts();
  return <WorkoutList workouts={workouts} />;
}

// WRONG - Client component fetching
"use client";
function DashboardPage() {
  const [workouts, setWorkouts] = useState([]);
  useEffect(() => {
    fetch("/api/workouts").then(...); // DO NOT DO THIS
  }, []);
}

// WRONG - Route handler
export async function GET() {
  // DO NOT CREATE API ROUTES FOR DATA FETCHING
}
```

### 2. Database Queries via `/data` Directory

All database queries MUST be performed through helper functions located in the `/data` directory.

- Create dedicated files for each domain (e.g., `data/workouts.ts`, `data/exercises.ts`)
- Export async functions that perform specific queries
- Never write database queries directly in components

```tsx
// data/workouts.ts
export async function getWorkouts(userId: string) {
  // Query logic here
}

// app/dashboard/page.tsx
import { getWorkouts } from "@/data/workouts";

async function DashboardPage() {
  const workouts = await getWorkouts(userId);
  // ...
}
```

### 3. Drizzle ORM Only - No Raw SQL

**All database queries MUST use Drizzle ORM.** Do NOT write raw SQL queries.

```tsx
// CORRECT - Using Drizzle ORM
import { db } from "@/db";
import { workouts } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function getWorkouts(userId: string) {
  return await db
    .select()
    .from(workouts)
    .where(eq(workouts.userId, userId));
}

// WRONG - Raw SQL
export async function getWorkouts(userId: string) {
  return await db.execute(`SELECT * FROM workouts WHERE user_id = ${userId}`); // NEVER DO THIS
}
```

### 4. User Data Isolation - CRITICAL SECURITY REQUIREMENT

**A logged-in user MUST only be able to access their own data. Users MUST NOT be able to access any other user's data.**

Every data fetching function MUST:
1. Accept the authenticated user's ID as a parameter
2. Filter ALL queries by that user ID
3. Never expose data without a user ID filter

```tsx
// CORRECT - Always filter by userId
export async function getWorkouts(userId: string) {
  return await db
    .select()
    .from(workouts)
    .where(eq(workouts.userId, userId)); // ALWAYS filter by userId
}

export async function getWorkoutById(userId: string, workoutId: string) {
  return await db
    .select()
    .from(workouts)
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId) // ALWAYS include userId check
      )
    );
}

// WRONG - No user filtering (SECURITY VULNERABILITY)
export async function getWorkouts() {
  return await db.select().from(workouts); // NEVER DO THIS
}

// WRONG - Only filtering by resource ID (SECURITY VULNERABILITY)
export async function getWorkoutById(workoutId: string) {
  return await db
    .select()
    .from(workouts)
    .where(eq(workouts.id, workoutId)); // User could access anyone's workout!
}
```

## Summary

| Rule | Requirement |
|------|-------------|
| Data Fetching Location | Server Components ONLY |
| Query Location | `/data` directory helper functions ONLY |
| Query Method | Drizzle ORM ONLY (no raw SQL) |
| Data Access | Current user's data ONLY (always filter by userId) |
