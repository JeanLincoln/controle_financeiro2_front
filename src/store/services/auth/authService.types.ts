export interface AuthSessionParams {
  email: string;
  password: string;
}

export interface AuthSessionResponse {
  id: number;
  permissions: string[];
  firstName?: string;
  lastName?: string;
  email?: string;
  birthDate?: string | null;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface RegisterUserParams {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  birthDate?: Date;
}
