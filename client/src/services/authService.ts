import { apiRequest } from "./apiClient";
import { User, UserRole } from "@/types/user";

interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export const authService = {
  login(email: string, password: string) {
    return apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },
  emailLogin(email: string, role: Exclude<UserRole, "ADMIN"> = "SEEKER") {
    return apiRequest<AuthResponse>("/auth/email-login", {
      method: "POST",
      body: JSON.stringify({ email, role }),
    });
  },
  register(fullName: string, email: string, password: string, role: Exclude<UserRole, "ADMIN">) {
    return apiRequest<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ fullName, email, password, role }),
    });
  },
};
