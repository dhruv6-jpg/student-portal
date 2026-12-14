/** Mirrors `LoginDto`. */
export interface LoginRequest {
  email: string;
  password: string;
}

/** Mirrors `RegisterDto` (email pattern, password min 8). */
export interface RegisterRequest {
  email: string;
  password: string;
}

/** Mirrors `LoginResponse`. */
export interface LoginResponse {
  accessToken: string;
}

/** Mirrors `UserResponse` returned by POST /auth/register. */
export interface UserResponse {
  id: number;
  email: string;
  createdAt: string;
}

/** Signed-in user, read from the JWT claims (`sub`, `email`, `exp`). */
export interface AuthUser {
  id: string;
  email: string;
  /** Token expiry, epoch milliseconds. */
  expiresAt: number;
}

export const PASSWORD_MIN_LENGTH = 8;
