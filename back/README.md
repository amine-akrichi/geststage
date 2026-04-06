# GestionStage Backend

Express + MySQL API with JWT access/refresh auth.

## Setup

1. Create a MySQL database (e.g., `gestionstage`).
2. Copy `.env.example` to `.env` and fill values.
3. Install deps:

```
npm install
```

4. Run migration:

```
npm run migrate
```

5. Start server:

```
npm run dev
```

## Auth

- `POST /api/auth/register` creates a user.
- `POST /api/auth/login` returns access + refresh tokens.
- `POST /api/auth/refresh` rotates tokens.
- `POST /api/auth/logout` revokes refresh token.
- `GET /api/auth/me` returns current user.

## API Base

- `/api/companies`
- `/api/students`
- `/api/projects`
- `/api/meetings`

All routes except login/register/refresh require `Authorization: Bearer <accessToken>`.

## Notes

- Projects reference students and companies by id.
- Meeting references student and project by id.
- `rapport_path` is stored as a string; file upload is not implemented.
