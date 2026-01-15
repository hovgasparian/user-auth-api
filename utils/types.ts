import { User } from "../models/User";

export interface AuthResult {
  user: User;
  accessToken: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  fullName: string;
  birthDate: Date;
}

export interface LoginDto {
  email: string;
  password: string;
}
