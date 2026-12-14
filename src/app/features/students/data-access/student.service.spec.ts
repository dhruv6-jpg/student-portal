import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { StudentService } from './student.service';

describe('StudentService', () => {
  let service: StudentService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(StudentService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('GETs /api/students', () => {
    service.getAll().subscribe((list) => expect(list.length).toBe(1));
    const req = http.expectOne('/api/students');
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 1, name: 'A', age: 20, email: null, courseId: null, course: null }]);
  });

  it('PUTs /api/students/:id with the payload', () => {
    const payload = { name: 'Bob', age: 21, email: 'b@x.io' };
    service.update(5, payload).subscribe();
    const req = http.expectOne('/api/students/5');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(payload);
    req.flush({});
  });
});
