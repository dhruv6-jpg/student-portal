/** Mirrors StudentApi `Student` / `Student2` schemas. */
export interface Student {
  id: number;
  name: string;
  age: number;
  email: string | null;
  courseId: number | null;
  course: StudentCourse | null;
}

export interface StudentCourse {
  id: number;
  title: string;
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

/** Mirrors `StudentResponse` returned by GET /students (list view: flattened course title). */
export interface StudentListItem {
  id: number;
  name: string;
  age: number;
  email: string | null;
  courseTitle: string | null;
}
