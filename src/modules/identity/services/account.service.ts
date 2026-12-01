/** Account calls made from the browser. */
import { apiPaths, type AuthProviders, type MessageResponse } from '@nat/contracts/auth';
import type { Address, User } from '@nat/contracts/entities';
import type {
  AddressRequest,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  ProfileRequest,
  RegisterRequest,
  ResetPasswordRequest,
} from '@nat/contracts/identity/schemas';
import { apiRequest } from '@/shared/lib/api-client';

const post = <T>(path: string, body: object) => apiRequest<T>(path, { method: 'POST', body });

export const register = (body: RegisterRequest) => post<User>(apiPaths.auth.register, body);
export const login = (body: LoginRequest) => post<User>(apiPaths.auth.login, body);
export const linkGoogle = (password: string) => post<User>(apiPaths.auth.googleLink, { password });
export const getProviders = () => apiRequest<AuthProviders>(apiPaths.auth.providers);

export const forgotPassword = (body: ForgotPasswordRequest) =>
  post<MessageResponse>(apiPaths.auth.forgotPassword, body);
export const resetPassword = (body: ResetPasswordRequest) =>
  post<MessageResponse>(apiPaths.auth.resetPassword, body);
export const changePassword = (body: ChangePasswordRequest) => post<User>(apiPaths.me.password, body);

export const updateProfile = (body: ProfileRequest) =>
  apiRequest<User>(apiPaths.me.profile, { method: 'PATCH', body });

export const addAddress = (body: AddressRequest) => post<Address>(apiPaths.me.addresses, body);
export const changeAddress = (id: string, body: Partial<AddressRequest>) =>
  apiRequest<Address>(apiPaths.me.address(id), { method: 'PATCH', body });
export const removeAddress = (id: string) => apiRequest<void>(apiPaths.me.address(id), { method: 'DELETE' });

/** Where the browser goes to sign in with Google. */
export const googleStartUrl = (next: string | null) =>
  `/api/v1${apiPaths.auth.googleStart}${next ? `?${new URLSearchParams({ next })}` : ''}`;
