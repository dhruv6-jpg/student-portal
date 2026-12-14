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
│   ├── auth/             # AuthService (signals), JWT decode, token storage, authGuard / guestGuard
│   ├── config/           # APP_CONFIG injection token (from environments/)
│   ├── http/             # HttpContext tokens (PUBLIC_ENDPOINT, SKIP_ERROR_TOAST)
│   ├── interceptors/     # auth (Bearer + 401 sign-out), loading, error (ProblemDetails → ApiError, toasts)
│   ├── models/           # ApiError
│   └── services/         # ApiService, LoadingService, NotificationService, ConfirmService
├── layout/               # Shell (sidebar + topbar + <router-outlet>), AuthLayout (login/register), navigation
├── shared/               # reusable dumb components + utils (page-header, stat-card, empty-state, toast, confirm dialog)
└── features/             # lazy-loaded feature areas
    ├── auth/             # pages/{login,register} · auth.routes.ts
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
| `POST /auth/login`, `POST /auth/register` | Sign-in, create account (auto sign-in after register) |
| `GET/POST /students`, `GET/PUT/DELETE /students/{id}` | Students list, create/edit form, detail, delete |
| `GET/POST /courses`, `GET /courses/{id}` | Courses list, create form, detail |
| `POST /courses/{courseId}/students/{studentId}` | Enroll from student detail or course detail |

## Authentication

- JWT from `POST /auth/login` is kept in localStorage (`TokenStorage`) and attached as `Authorization: Bearer …` to API calls.
- Everything under the shell is protected by `authGuard`; `/auth/*` uses `guestGuard`. Unauthenticated users are sent to `/auth/login?returnUrl=…`.
- A 401 from the API, or the token reaching `exp`, signs the user out and returns them to login.

## Tests

`npm test` (Vitest).
