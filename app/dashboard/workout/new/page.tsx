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
import { createWorkout } from "./actions";

export default function NewWorkoutPage() {
  const router = useRouter();

  async function handleSubmit(formData: FormData) {
    const params = {
      name: (formData.get("name") as string) || undefined,
      startedAt: new Date(formData.get("startedAt") as string),
    };

    const result = await createWorkout(params);

    if (result.success) {
      router.push("/dashboard");
    }
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">New Workout</h1>

      <Card>
        <CardHeader>
          <CardTitle>Create Workout</CardTitle>
          <CardDescription>Start a new workout session.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Workout Name (optional)</Label>
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="e.g., Morning Push Day"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="startedAt">Date & Time</Label>
              <Input
                id="startedAt"
                name="startedAt"
                type="datetime-local"
                required
                defaultValue={new Date().toISOString().slice(0, 16)}
              />
            </div>

            <Button type="submit" className="w-full">
              Create Workout
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
