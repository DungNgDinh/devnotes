import { jwtDecode } from 'jwt-decode';

type TokenPayload = {
  userId: string;
  role: 'admin' | 'reader';
  exp: number;
};

export function getTokenRole(token: string): TokenPayload['role'] | null {
  try {
    return jwtDecode<TokenPayload>(token).role;
  } catch {
    return null;
  }
}

export function getTokenUserId(token: string): string | null {
  try {
    return jwtDecode<TokenPayload>(token).userId;
  } catch {
    return null;
  }
}
