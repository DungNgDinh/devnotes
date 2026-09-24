'use client';

import { useEffect, useState } from 'react';
import { API_ENDPOINTS } from '@/src/config/api';
import { getTokenRole, getTokenUsername, isTokenExpired } from './auth';

type AuthState = {
  isLoggedIn: boolean;
  username: string | null;
  role: 'admin' | 'reader' | null;
};

const LOGGED_OUT: AuthState = { isLoggedIn: false, username: null, role: null };

export function useAuthToken() {
  const [state, setState] = useState<AuthState>(LOGGED_OUT);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token || isTokenExpired(token)) {
      if (token) localStorage.removeItem('token');
      return;
    }

    setState({ isLoggedIn: true, username: getTokenUsername(token), role: getTokenRole(token) });
  }, []);

  const logout = async () => {
    const token = localStorage.getItem('token');
    try {
      await fetch(API_ENDPOINTS.AUTH.LOGOUT, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // best-effort — log out locally regardless of the API result
    }
    localStorage.removeItem('token');
    setState(LOGGED_OUT);
  };

  return { ...state, logout };
}
