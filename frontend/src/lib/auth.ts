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
