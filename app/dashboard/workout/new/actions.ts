"use server";

import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { createWorkoutMutation } from "@/data/workouts";

const createWorkoutSchema = z.object({
  name: z.string().max(255).optional(),
  startedAt: z.coerce.date(),
});

type CreateWorkoutParams = z.infer<typeof createWorkoutSchema>;

export async function createWorkout(params: CreateWorkoutParams) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const validated = createWorkoutSchema.parse(params);

  const workout = await createWorkoutMutation(userId, {
    name: validated.name,
    startedAt: validated.startedAt,
  });

  return { success: true, workoutId: workout.id };
}
