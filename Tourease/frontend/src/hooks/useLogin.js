import toast from "react-hot-toast";
import { useAuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const useLogin = () => {
  const { setAuthUser } = useAuthContext();
  const navigate = useNavigate();

  const login = async ({ email, password }) => {
    const success = handleInputErrors({ email, password });
    if (!success) return false;

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.status !== 200) {
        throw new Error(data.error || "Login failed");
      }

      // Save user data to local storage and update AuthContext
      localStorage.setItem("users", JSON.stringify(data));
      setAuthUser(data);

      toast.success("Login successful!");
      
      // We return 'data' so the login page can see the user's role
      return data; 
    } catch (error) {
      toast.error(error.message || "An unexpected error occurred.");
      return false;
    }
  }; // This closing brace was likely missing or misplaced

  return { login };
};

export default useLogin;

function handleInputErrors({ email, password }) {
  if (!email || !password) {
    toast.error("Please fill in all fields");
    return false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    toast.error("Please enter a valid email address");
    return false;
  }

  return true;
}