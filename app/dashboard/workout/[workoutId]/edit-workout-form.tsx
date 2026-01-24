"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateWorkout } from "./actions";
import type { Workout } from "@/db/schema";

type EditWorkoutFormProps = {
  workout: Workout;
};

function formatDateTimeLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function EditWorkoutForm({ workout }: EditWorkoutFormProps) {
  const router = useRouter();

  async function handleSubmit(formData: FormData) {
    const params = {
      workoutId: workout.id,
      name: formData.get("name") as string,
      startedAt: new Date(formData.get("startedAt") as string),
    };

    const result = await updateWorkout(params);

    if (result.success) {
      router.push("/dashboard");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Update Workout</CardTitle>
        <CardDescription>Edit your workout details.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Workout Name</Label>
            <Input
              id="name"
              name="name"
              type="text"
              placeholder="e.g., Morning Push Day"
              defaultValue={workout.name ?? ""}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="startedAt">Date & Time</Label>
            <Input
              id="startedAt"
              name="startedAt"
              type="datetime-local"
              required
              defaultValue={formatDateTimeLocal(workout.startedAt)}
            />
          </div>

          <Button type="submit" className="w-full">
            Update Workout
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
