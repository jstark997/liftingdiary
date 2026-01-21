import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getWorkoutsByDate } from "@/data/workouts";
import { DatePicker } from "./date-picker";

interface DashboardPageProps {
  searchParams: Promise<{ date?: string }>;
}

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const params = await searchParams;
  const selectedDate = params.date
    ? new Date(params.date + "T00:00:00")
    : new Date();

  const workouts = await getWorkoutsByDate(userId, selectedDate);

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Workout Log</h1>

      <div className="mb-8">
        <DatePicker selectedDate={selectedDate} />
      </div>

      <div className="space-y-4">
        {workouts.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No workouts logged for this date.
            </CardContent>
          </Card>
        ) : (
          workouts.flatMap((workout) =>
            workout.exercises.map((exercise) => (
              <Card key={`${workout.id}-${exercise.id}`}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">{exercise.name}</CardTitle>
                  <CardDescription>
                    {exercise.sets.length}{" "}
                    {exercise.sets.length === 1 ? "set" : "sets"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1">
                    {exercise.sets.map((set) => (
                      <div
                        key={set.setNumber}
                        className="flex items-center justify-between text-sm py-1 border-b last:border-b-0"
                      >
                        <span className="text-muted-foreground">
                          Set {set.setNumber}
                        </span>
                        <span>
                          {set.weight ? `${set.weight} lbs` : "—"} ×{" "}
                          {set.reps ?? "—"} reps
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))
          )
        )}
      </div>
    </div>
  );
}
