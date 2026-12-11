import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { Course, CoursePayload } from '../models/course.model';

@Injectable({ providedIn: 'root' })
export class CourseService {
  private readonly api = inject(ApiService);
  private readonly resource = 'courses';

  getAll(): Observable<Course[]> {
    return this.api.get<Course[]>(this.resource);
  }

  getById(id: number): Observable<Course> {
    return this.api.get<Course>(`${this.resource}/${id}`);
  }

  create(payload: CoursePayload): Observable<Course> {
    return this.api.post<Course>(this.resource, payload);
  }

  /** POST /courses/{courseId}/students/{studentId} */
  enrollStudent(courseId: number, studentId: number): Observable<void> {
    return this.api.post<void>(`${this.resource}/${courseId}/students/${studentId}`);
  }
}
