import { db } from "@/db";
import { workouts, type NewWorkout } from "@/db/schema";
import { eq, and, gte, lt } from "drizzle-orm";

export async function createWorkoutMutation(
  userId: string,
  data: { name?: string; startedAt: Date }
) {
  const workoutData: NewWorkout = {
    userId,
    name: data.name ?? null,
    startedAt: data.startedAt,
  };

  const [workout] = await db.insert(workouts).values(workoutData).returning();
  return workout;
}

export type WorkoutWithExercises = {
  id: number;
  name: string | null;
  startedAt: Date;
  exercises: {
    id: number;
    name: string;
    order: number;
    sets: {
      setNumber: number;
      reps: number | null;
      weight: string | null;
    }[];
  }[];
};

export async function getWorkoutsByDate(
  userId: string,
  date: Date
): Promise<WorkoutWithExercises[]> {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const result = await db.query.workouts.findMany({
    where: and(
      eq(workouts.userId, userId),
      gte(workouts.startedAt, startOfDay),
      lt(workouts.startedAt, endOfDay)
    ),
    with: {
      workoutExercises: {
        with: {
          exercise: true,
          sets: {
            orderBy: (sets, { asc }) => [asc(sets.setNumber)],
          },
        },
        orderBy: (workoutExercises, { asc }) => [asc(workoutExercises.order)],
      },
    },
    orderBy: (workouts, { asc }) => [asc(workouts.startedAt)],
  });

  return result.map((workout) => ({
    id: workout.id,
    name: workout.name,
    startedAt: workout.startedAt,
    exercises: workout.workoutExercises.map((we) => ({
      id: we.exercise.id,
      name: we.exercise.name,
      order: we.order,
      sets: we.sets.map((s) => ({
        setNumber: s.setNumber,
        reps: s.reps,
        weight: s.weight,
      })),
    })),
  }));
}
