import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./context";
import { ApiError, currentUserRequest, loginRequest, logoutRequest } from "./api";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    currentUserRequest()
      .then((response) => {
        if (active) {
          setUser(response.user);
        }
      })
      .catch((requestError) => {
        if (!active) {
          return;
        }

        setUser(null);
        if (!(requestError instanceof ApiError && requestError.status === 401)) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to connect to the Starbooks server.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    setError("");
    try {
      const response = await loginRequest(email, password);
      setUser(response.user);
      return response.user;
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to sign in.",
      );
      throw requestError;
    }
  }, []);

  const logout = useCallback(async () => {
    setError("");
    try {
      await logoutRequest();
      setUser(null);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to sign out.",
      );
      throw requestError;
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
