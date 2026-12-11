# Student Portal (Angular 21)

Dashboard UI for the .NET **StudentApi** (`http://localhost:5123/openapi/v1.json`).

## Run

1. Start the .NET API on `http://localhost:5123`.
2. `npm install --legacy-peer-deps` (plain `npm install` hits an npm peer-resolution bug on this machine)
3. `npm start` → http://localhost:4200

In development, calls to `/api/*` are proxied to `http://localhost:5123` by `proxy.conf.json`, so the API needs no CORS setup.

## Structure

```
src/app
├── core/                 # singletons, app-wide plumbing (import once)
│   ├── config/           # APP_CONFIG injection token (from environments/)
│   ├── interceptors/     # loading + error (ProblemDetails → ApiError, toasts)
│   ├── models/           # ApiError
│   └── services/         # ApiService, LoadingService, NotificationService, ConfirmService
├── layout/               # Shell (sidebar + topbar + <router-outlet>), navigation config
├── shared/               # reusable dumb components + utils (page-header, stat-card, empty-state, toast, confirm dialog)
└── features/             # lazy-loaded feature areas
    ├── dashboard/
    ├── students/         # data-access/ · models/ · pages/{list,form,detail} · students.routes.ts
    ├── courses/          # data-access/ · models/ · pages/{list,form,detail} · courses.routes.ts
    └── not-found/
```

Conventions: standalone components, `OnPush` + signals, lazy `loadComponent`/`loadChildren`,
route params bound to inputs (`withComponentInputBinding`), functional interceptors, `inject()`.

## API coverage

| Endpoint | UI |
| --- | --- |
| `GET/POST /students`, `GET/PUT/DELETE /students/{id}` | Students list, create/edit form, detail, delete |
| `GET/POST /courses`, `GET /courses/{id}` | Courses list, create form, detail |
| `POST /courses/{courseId}/students/{studentId}` | Enroll from student detail or course detail |

## Tests

`npm test` (Vitest).
