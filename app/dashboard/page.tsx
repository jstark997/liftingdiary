"use client";

import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Mock workout data for UI demonstration
const mockWorkouts = [
  {
    id: "1",
    name: "Bench Press",
    sets: [
      { weight: 135, reps: 10 },
      { weight: 155, reps: 8 },
      { weight: 175, reps: 6 },
    ],
  },
  {
    id: "2",
    name: "Squat",
    sets: [
      { weight: 185, reps: 8 },
      { weight: 205, reps: 6 },
      { weight: 225, reps: 4 },
    ],
  },
  {
    id: "3",
    name: "Deadlift",
    sets: [
      { weight: 225, reps: 5 },
      { weight: 275, reps: 3 },
      { weight: 315, reps: 1 },
    ],
  },
];

export default function DashboardPage() {
  const [date, setDate] = useState<Date>(new Date());

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Workout Log</h1>

      <div className="mb-8">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full justify-start text-left font-normal">
              <CalendarIcon className="mr-2 h-4 w-4" />
              {format(date, "do MMM yyyy")}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={date}
              onSelect={(newDate) => newDate && setDate(newDate)}
              autoFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="space-y-4">
        {mockWorkouts.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No workouts logged for this date.
            </CardContent>
          </Card>
        ) : (
          mockWorkouts.map((workout) => (
            <Card key={workout.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">{workout.name}</CardTitle>
                <CardDescription>
                  {workout.sets.length} {workout.sets.length === 1 ? "set" : "sets"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  {workout.sets.map((set, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between text-sm py-1 border-b last:border-b-0"
                    >
                      <span className="text-muted-foreground">Set {index + 1}</span>
                      <span>
                        {set.weight} lbs × {set.reps} reps
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
