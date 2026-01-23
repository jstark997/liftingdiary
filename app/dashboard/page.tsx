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

      <div className="space-y-6">
        {workouts.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No workouts logged for this date.
            </CardContent>
          </Card>
        ) : (
          workouts.map((workout) => (
            <Card key={workout.id}>
              <CardHeader>
                <CardTitle>{workout.name}</CardTitle>
                <CardDescription>
                  {workout.exercises.length}{" "}
                  {workout.exercises.length === 1 ? "exercise" : "exercises"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {workout.exercises.map((exercise) => (
                  <div key={exercise.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">{exercise.name}</h3>
                      <span className="text-sm text-muted-foreground">
                        {exercise.sets.length}{" "}
                        {exercise.sets.length === 1 ? "set" : "sets"}
                      </span>
                    </div>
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
                  </div>
                ))}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
