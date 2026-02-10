"use client";

import { useAccount, useSignMessage } from "wagmi";
import { useState, useEffect, useCallback } from "react";

interface AuthState {
  isLoggedIn: boolean;
  isLoading: boolean;
  address?: string;
}

export function useAuth() {
  const { address, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const [authState, setAuthState] = useState<AuthState>({
    isLoggedIn: false,
    isLoading: true,
  });

  // Check existing session
  const checkSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session");
      const data = await res.json();
      setAuthState({
        isLoggedIn: data.isLoggedIn,
        isLoading: false,
        address: data.address,
      });
    } catch {
      setAuthState({ isLoggedIn: false, isLoading: false });
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  // Auto-login when wallet connects
  const login = useCallback(async () => {
    if (!address) return;

    try {
      setAuthState((prev) => ({ ...prev, isLoading: true }));

      // 1. Get nonce
      const nonceRes = await fetch("/api/auth/nonce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
      });
      const { message } = await nonceRes.json();

      // 2. Sign message
      const signature = await signMessageAsync({ message });

      // 3. Verify signature
      const verifyRes = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, signature }),
      });
      const result = await verifyRes.json();

      if (result.success) {
        setAuthState({
          isLoggedIn: true,
          isLoading: false,
          address: result.address,
        });
      } else {
        setAuthState({ isLoggedIn: false, isLoading: false });
      }
    } catch (error) {
      console.error("Login error:", error);
      setAuthState({ isLoggedIn: false, isLoading: false });
    }
  }, [address, signMessageAsync]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    setAuthState({ isLoggedIn: false, isLoading: false });
  }, []);

  return {
    ...authState,
    isConnected,
    walletAddress: address,
    login,
    logout,
    checkSession,
  };
}
