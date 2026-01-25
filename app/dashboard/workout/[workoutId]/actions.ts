"use server";

import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { updateWorkoutMutation } from "@/data/workouts";

const updateWorkoutSchema = z.object({
  workoutId: z.number().positive(),
  name: z.string().min(1).max(255),
  startedAt: z.coerce.date(),
});

type UpdateWorkoutParams = z.infer<typeof updateWorkoutSchema>;

export async function updateWorkout(params: UpdateWorkoutParams) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const validated = updateWorkoutSchema.parse(params);

  const workout = await updateWorkoutMutation(userId, validated.workoutId, {
    name: validated.name,
    startedAt: validated.startedAt,
  });

  if (!workout) {
    return { success: false, error: "Workout not found" };
  }

  return { success: true, workoutId: workout.id };
}
