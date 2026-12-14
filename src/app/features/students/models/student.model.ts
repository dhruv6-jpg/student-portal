/**
 * Mirrors StudentApi `Student` returned by GET/POST/PUT /students/{id}.
 * The API does not include enrollments here; use `StudentListItem.courses` for those.
 */
export interface Student {
  id: number;
  name: string;
  age: number;
  email: string | null;
}

/** Mirrors `EnrolledCourse`: one row of the Enrollments join table, seen from the student. */
export interface EnrolledCourse {
  courseId: number;
  title: string;
  /** ISO date-time (UTC). */
  enrolledAt: string;
  grade: number | null;
}

/** Mirrors `StudentResponse` returned by GET /students. */
export interface StudentListItem {
  id: number;
  name: string;
  age: number;
  email: string | null;
  courses: EnrolledCourse[];
}

/** Mirrors `CreateStudentDto` / `UpdateStudentDto` (name 2–50 chars, age 5–100). */
export interface StudentPayload {
  name: string;
  age: number | null;
  email: string | null;
}

export const STUDENT_RULES = {
  nameMin: 2,
  nameMax: 50,
  ageMin: 5,
  ageMax: 100,
} as const;
