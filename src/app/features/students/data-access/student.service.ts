import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { Student, StudentListItem, StudentPayload } from '../models/student.model';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly api = inject(ApiService);
  private readonly resource = 'students';

  getAll(): Observable<StudentListItem[]> {
    return this.api.get<StudentListItem[]>(this.resource);
  }

  getById(id: number): Observable<Student> {
    return this.api.get<Student>(`${this.resource}/${id}`);
  }

  create(payload: StudentPayload): Observable<Student> {
    return this.api.post<Student>(this.resource, payload);
  }

  update(id: number, payload: StudentPayload): Observable<Student> {
    return this.api.put<Student>(`${this.resource}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.api.delete(`${this.resource}/${id}`);
  }
}
