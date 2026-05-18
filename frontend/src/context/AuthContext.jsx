import { createContext, useState, useEffect, useCallback } from "react";
import axios from "axios";
import { toast } from "react-toastify";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);

  // Check if user is logged in on mount
  useEffect(() => {
    getCurrentUser();
  }, []);

  const getCurrentUser = async () => {
    try {
      const response = await axios.get("/api/auth/current-user", {
        withCredentials: true,
      });
      setUser(response.data.user);
      setIsLoggedIn(response.data.isLoggedIn);
    } catch (err) {
      setIsLoggedIn(false);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = useCallback(async (email, password) => {
    setErrors([]);
    try {
      const response = await axios.post(
        "/api/auth/login",
        {
          email,
          password,
        },
        {
          withCredentials: true,
        },
      );

      setUser(response.data.user);
      setIsLoggedIn(true);
      return { success: true, message: response.data.message };
    } catch (err) {
      const errorMessages = err.response?.data?.errors || ["An error occurred"];
      setErrors(errorMessages);
      return { success: false, errors: errorMessages };
    }
  }, []);

  const signup = useCallback(async (userData) => {
    setErrors([]);
    try {
      const response = await axios.post("/api/auth/signup", userData, {
        withCredentials: true,
      });

      return {
        success: true,
        user: response.data.user,
        message: response.data.message,
      };
    } catch (err) {
      const errorMessages = err.response?.data?.errors || ["An error occurred"];
      setErrors(errorMessages);
      return { success: false, errors: errorMessages };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await axios.post(
        "/api/auth/logout",
        {},
        {
          withCredentials: true,
        },
      );

      setUser(null);
      setIsLoggedIn(false);
      setErrors([]);
      localStorage.removeItem("name");
      toast.info("Logout Successful");
      return { success: true };
    } catch (err) {
      return { success: false };
    }
  }, []);

  const value = {
    user,
    getCurrentUser,
    isLoggedIn,
    loading,
    errors,
    login,
    signup,
    logout,
    setUser,
    setIsLoggedIn,
    setErrors,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
