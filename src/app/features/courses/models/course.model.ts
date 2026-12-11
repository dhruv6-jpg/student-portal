/** Mirrors StudentApi `CourseResponse`. */
export interface Course {
  id: number;
  title: string;
  students: CourseStudent[];
}

/** Mirrors `CourseStudentResponse`. */
export interface CourseStudent {
  id: number;
  name: string;
  email: string | null;
}

/** Mirrors `CreateCourseDto` (title 2–100 chars). */
export interface CoursePayload {
  title: string;
}

export const COURSE_RULES = { titleMin: 2, titleMax: 100 } as const;
