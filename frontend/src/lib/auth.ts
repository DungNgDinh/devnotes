import { jwtDecode } from 'jwt-decode';

type TokenPayload = {
  userId: string;
  role: 'admin' | 'reader';
  username: string;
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

export function getTokenUsername(token: string): string | null {
  try {
    return jwtDecode<TokenPayload>(token).username;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string): boolean {
  try {
    const { exp } = jwtDecode<TokenPayload>(token);
    return Date.now() >= exp * 1000;
  } catch {
    return true;
  }
}
