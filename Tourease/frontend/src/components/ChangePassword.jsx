import React, { useState } from "react";
import { useAuthContext } from "../context/AuthContext";
import toast from "react-hot-toast";

const ChangePassword = () => {
  const { authUser } = useAuthContext();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false); // Loading state for the submit button
  const [errorMessage, setErrorMessage] = useState(""); // State to store general error messages

  // Function to validate password strength
  const validatePassword = (password) => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChars = /[!@#$%^&*]/.test(password);

    if (password.length < minLength) {
      return "Password must be at least 8 characters long.";
    }
    if (!hasUpperCase) {
      return "Password must contain at least one uppercase letter.";
    }
    if (!hasLowerCase) {
      return "Password must contain at least one lowercase letter.";
    }
    if (!hasNumbers) {
      return "Password must contain at least one number.";
    }
    if (!hasSpecialChars) {
      return "Password must contain at least one special character.";
    }
    return null; // Valid password
  };

  // Function to handle form submission
  const handleChangePassword = async (e) => {
    e.preventDefault();

    // Clear previous error messages
    setErrorMessage("");

    // Validation: Check if any field is empty
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all fields.");
      return;
    }

    // Validation: Check if new password matches confirm password
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    // Validation: Check if new password is the same as the current password
    if (newPassword === currentPassword) {
      setErrorMessage("New password cannot be the same as the current password.");
      return;
    }

    // Validate password strength
    const passwordValidationError = validatePassword(newPassword);
    if (passwordValidationError) {
      setErrorMessage(passwordValidationError);
      return;
    }

    setIsLoading(true); // Enable loading state

    try {
      const response = await fetch("http://localhost:5000/api/auth/change-password", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: authUser.email, // Send the user's email
          currentPassword, // Send the current password for validation
          newPassword, // Send the new password
        }),
      });

      const data = await response.json(); // Parse the response

      if (response.ok) {
        toast.success("Password changed successfully.");
        // Clear form fields after successful password change
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        // Handle specific error messages from the server
        let errorMessage = data.error || "Failed to change password. Please try again.";
        if (response.status === 400) {
          errorMessage = "Incorrect current password.";
        }
        toast.error(errorMessage);
      }
    } catch (error) {
      if (error instanceof TypeError) {
        toast.error("Network error or CORS issue. Please check your connection.");
      } else {
        toast.error("An unexpected error occurred. Please try again.");
      }
      console.error("Error details:", error); // Log error details for debugging
    } finally {
      setIsLoading(false); // Disable loading state
    }
  };

  return (
    <form onSubmit={handleChangePassword} className="space-y-4">
      {/* Current Password */}
      <div>
        <label htmlFor="currentPassword" className="block font-medium text-gray-700">
          Current Password
        </label>
        <input
          type="password"
          id="currentPassword"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
          aria-label="Current Password"
          disabled={isLoading}
          className="border border-gray-300 p-2 w-full rounded-md focus:outline-none focus:border-teal-500"
        />
      </div>

      {/* New Password */}
      <div>
        <label htmlFor="newPassword" className="block font-medium text-gray-700">
          New Password
        </label>
        <input
          type="password"
          id="newPassword"
          value={newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value);
            setErrorMessage(""); // Clear error message on input change
          }}
          required
          aria-label="New Password"
          disabled={isLoading}
          className="border border-gray-300 p-2 w-full rounded-md focus:outline-none focus:border-teal-500"
        />
        {errorMessage && (
          <p className="text-red-500 text-sm mt-1">{errorMessage}</p>
        )}
      </div>

      {/* Confirm Password */}
      <div>
        <label htmlFor="confirmPassword" className="block font-medium text-gray-700">
          Confirm New Password
        </label>
        <input
          type="password"
          id="confirmPassword"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          aria-label="Confirm New Password"
          disabled={isLoading}
          className="border border-gray-300 p-2 w-full rounded-md focus:outline-none focus:border-teal-500"
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading} // Disable button while loading
        aria-disabled={isLoading}
        className={`bg-teal-600 text-white px-4 py-2 rounded-md transition w-full ${
          isLoading ? "opacity-50 cursor-not-allowed" : "hover:bg-teal-700"
        }`}
      >
        {isLoading ? "Changing Password..." : "Change Password"}
      </button>
    </form>
  );
};

export default ChangePassword;