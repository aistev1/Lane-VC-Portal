import React, { useMemo, useState, useEffect } from "react";
import AdminLayout from "../../components/admin/Layout.jsx";
import { ProfileSkeleton } from "../../components/Skeletons";
import { profilesAPI } from "../../services/api.js";

// Helper to get backend base URL
const getBackendBaseUrl = () => {
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  return apiUrl.replace("/api", "");
};

const initialProfile = {
  fullName: "John Doe",
  email: "john.doe@example.com",
  phone: "+1234567890",
  profilePicture: "",
  lastLogin: "2025-10-01 14:23:00",
  totalInvestment: 50000,
  currentROI: 12.5,
  activeInvestments: [
    { company: "Einride", amount: 20000 },
    { company: "Serial 1", amount: 30000 },
  ],
  activityLog: [
    { date: "2025-10-01", action: "Logged in" },
    { date: "2025-09-30", action: "Changed password" },
  ],
  isAdmin: false,
  assignedCompanies: ["Einride"],
  userPermissions: [
    { user: "Investor1", role: "Investor" },
    { user: "Admin2", role: "Admin" },
  ],
  mfaEnabled: false,
  securityAlerts: true,
  dataPrivacy: "Private",
};

// Safe reader for localStorage
const read = (key, fallback = "") => {
  if (typeof window === "undefined") return fallback;
  const v = localStorage.getItem(key);
  return v == null || v === "undefined" ? fallback : v;
};

export default function ProfileAdmin() {
  // Prime initial state from stored admin identity so first paint is correct
  const initialState = useMemo(
    () => ({
      ...initialProfile,
      fullName: read("adminName", read("userName", "Charlene")),
      email: read("adminEmail", read("userEmail", "charlene@example.com")),
      profilePicture: read(
        "adminAvatar",
        read("userAvatar", "https://i.pravatar.cc/150?u=charlene")
      ),
      lastLogin: read("lastLogin", initialProfile.lastLogin),
      isAdmin: true,
      isInvestor: read("adminIsInvestor", "false") === "true",
    }),
    []
  );

  const [profile, setProfile] = useState(initialState);
  const [edit, setEdit] = useState(false);
  const [passwords, setPasswords] = useState({ old: "", new: "", confirm: "" });
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showMFA, setShowMFA] = useState(false);
  const [errors, setErrors] = useState({});
  const [tempProfile, setTempProfile] = useState(initialState);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // Fetch profile data from API on component mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await profilesAPI.getCurrent();
        const profileData = {
          ...initialProfile,
          fullName: response.name || read("adminName", read("userName", "Charlene")),
          email: response.email || read("adminEmail", read("userEmail", "charlene@example.com")),
          phone: initialProfile.phone, // Phone not stored in profiles table
          profilePicture:
            response.avatar_url ||
            read("adminAvatar", read("userAvatar", "https://i.pravatar.cc/150?u=charlene")),
          lastLogin: read("lastLogin", initialProfile.lastLogin),
          isAdmin: true,
          isInvestor: read("adminIsInvestor", "false") === "true",
        };
        setProfile(profileData);
        setTempProfile(profileData);
      } catch (error) {
        console.error("Error fetching profile:", error);
        // Fall back to localStorage if API fails
        const fallbackProfile = {
          ...initialProfile,
          fullName: read("adminName", read("userName", "Charlene")),
          email: read("adminEmail", read("userEmail", "charlene@example.com")),
          profilePicture: read(
            "adminAvatar",
            read("userAvatar", "https://i.pravatar.cc/150?u=charlene")
          ),
          lastLogin: read("lastLogin", initialProfile.lastLogin),
          isAdmin: true,
          isInvestor: read("adminIsInvestor", "false") === "true",
        };
        setProfile(fallbackProfile);
        setTempProfile(fallbackProfile);
      }
    };

    fetchProfile();
  }, []);

  // If storage changes during the session (e.g., re-login elsewhere), refresh profile
  useEffect(() => {
    const handleStorage = () => {
      const refreshed = {
        ...initialProfile,
        fullName: read("adminName", read("userName", "Charlene")),
        email: read("adminEmail", read("userEmail", "charlene@example.com")),
        profilePicture: read(
          "adminAvatar",
          read("userAvatar", "https://i.pravatar.cc/150?u=charlene")
        ),
        lastLogin: read("lastLogin", initialProfile.lastLogin),
        isAdmin: true,
      };
      setProfile((p) => ({ ...p, ...refreshed }));
      setTempProfile((tp) => ({ ...tp, ...refreshed }));
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const handleChange = (e) => {
    setTempProfile({ ...tempProfile, [e.target.name]: e.target.value });
  };

  const handleEdit = () => {
    setTempProfile(profile);
    setEdit(true);
    setErrors({});
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file");
        return;
      }
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        return;
      }
      setSelectedFile(file);
      // Preview the selected image
      const reader = new FileReader();
      reader.onload = (e) => {
        setTempProfile({ ...tempProfile, profilePicture: e.target.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileSelect = () => {
    document.getElementById("profile-picture-input").click();
  };

  const handleCancel = () => {
    setTempProfile(profile);
    setEdit(false);
    setErrors({});
  };

  const validateProfile = () => {
    const newErrors = {};

    if (!tempProfile.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(tempProfile.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    if (!phoneRegex.test(tempProfile.phone.replace(/[\s-()]/g, ""))) {
      newErrors.phone = "Please enter a valid phone number";
    }

    return newErrors;
  };

  const handleSave = async () => {
    const newErrors = validateProfile();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("name", tempProfile.fullName); // Database field is 'name'
      formData.append("email", tempProfile.email);
      // Note: phone is not stored in profiles table

      if (selectedFile) {
        formData.append("profilePicture", selectedFile);
      }

      const response = await profilesAPI.updateCurrent(formData);

      // Refetch profile data to ensure we have the latest data
      try {
        const freshProfile = await profilesAPI.getCurrent();
        const updatedProfile = {
          ...tempProfile,
          fullName: freshProfile.name || tempProfile.fullName,
          email: freshProfile.email || tempProfile.email,
          profilePicture: freshProfile.avatar_url || tempProfile.profilePicture,
        };

        setProfile(updatedProfile);
        localStorage.setItem("adminName", updatedProfile.fullName);
        localStorage.setItem("adminEmail", updatedProfile.email);
        localStorage.setItem("adminAvatar", updatedProfile.profilePicture);
      } catch (fetchError) {
        console.error("Error refetching profile:", fetchError);
        // Fallback to using response data
        const updatedProfile = {
          ...tempProfile,
          profilePicture:
            response.profile?.avatar_url || tempProfile.profilePicture,
        };

        setProfile(updatedProfile);
        localStorage.setItem("adminName", updatedProfile.fullName);
        localStorage.setItem("adminEmail", updatedProfile.email);
        localStorage.setItem("adminAvatar", updatedProfile.profilePicture);
      }

      // Check if email was changed
      const emailChanged = tempProfile.email !== profile.email;

      setEdit(false);
      setErrors({});
      setSelectedFile(null);

      if (emailChanged) {
        alert("Profile updated successfully! Since you changed your email, please log out and log back in with your new email address.");
      } else {
        alert("Profile updated successfully!");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      alert(`Failed to update profile: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  const validatePassword = () => {
    const newErrors = {};

    if (!passwords.old) newErrors.old = "Current password is required";
    if (!passwords.new) {
      newErrors.new = "New password is required";
    } else if (passwords.new.length < 8) {
      newErrors.new = "Password must be at least 8 characters";
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(passwords.new)) {
      newErrors.new = "Password must contain uppercase, lowercase, and number";
    }
    if (!passwords.confirm) {
      newErrors.confirm = "Please confirm your new password";
    } else if (passwords.new !== passwords.confirm) {
      newErrors.confirm = "Passwords do not match";
    }
    if (passwords.old && passwords.new && passwords.old === passwords.new) {
      newErrors.new = "New password must be different from current password";
    }
    return newErrors;
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    const newErrors = validatePassword();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setShowPasswordForm(false);
    setPasswords({ old: "", new: "", confirm: "" });
    setErrors({});
    alert("Password changed successfully!");
  };

  const handleCancelPassword = () => {
    setShowPasswordForm(false);
    setPasswords({ old: "", new: "", confirm: "" });
    setErrors({});
  };

  const toggleMFA = () => {
    const confirmMsg = profile.mfaEnabled
      ? "Are you sure you want to disable Two-Factor Authentication? This will make your account less secure."
      : "Enable Two-Factor Authentication for enhanced security?";
    if (window.confirm(confirmMsg)) {
      setProfile((p) => ({ ...p, mfaEnabled: !p.mfaEnabled }));
      alert(
        `Two-Factor Authentication ${
          !profile.mfaEnabled ? "enabled" : "disabled"
        } successfully!`
      );
    }
  };

  const toggleSecurityAlerts = () => {
    setProfile((p) => ({ ...p, securityAlerts: !p.securityAlerts }));
    alert(
      `Security alerts ${!profile.securityAlerts ? "enabled" : "disabled"}!`
    );
  };

  const handleDataPrivacyChange = (e) => {
    setProfile({ ...profile, dataPrivacy: e.target.value });
    alert(`Data privacy updated to ${e.target.value}!`);
  };

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto bg-[#FAFAFA] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white p-4 sm:p-6 md:p-8 rounded-3xl shadow-lg mt-4 sm:mt-6 md:mt-8 mb-4 sm:mb-6 md:mb-8 overflow-x-hidden w-full">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#BD984D] mb-4 sm:mb-6 md:mb-8">
          Profile Settings
        </h2>

        {/* Profile Header */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start mb-6 sm:mb-8 pb-4 sm:pb-6 border-b border-gray-700 gap-4">
          <div className="relative">
            <img
              src={
                profile.profilePicture &&
                profile.profilePicture.startsWith("/uploads")
                  ? `${getBackendBaseUrl()}${profile.profilePicture}`
                  : profile.profilePicture || "/dp.JPG"
              }
              alt="Profile"
              className="w-20 h-20 sm:w-24 md:w-28 sm:h-24 md:h-28 rounded-full object-cover border-4 border-[#BD984D]"
            />
            {edit && (
              <button
                onClick={triggerFileSelect}
                className="absolute bottom-0 right-0 sm:right-0 bg-[#BD984D] text-black rounded-full p-2 hover:bg-[#a8844a] transition"
                title="Change profile picture"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 sm:h-5 sm:w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
              </button>
            )}
            <input
              id="profile-picture-input"
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
          <div className="flex-1 text-center sm:text-left w-full sm:w-auto">
            {edit ? (
              <div>
                <input
                  className={`bg-gray-50 dark:bg-black text-gray-900 dark:text-white border-b-2 ${
                    errors.fullName ? "border-red-500" : "border-[#BD984D]"
                  } text-lg sm:text-xl font-semibold mb-1 w-full p-2 rounded focus:outline-none focus:ring-2 focus:ring-[#BD984D]`}
                  name="fullName"
                  value={tempProfile.fullName}
                  onChange={handleChange}
                  placeholder="Full Name"
                />
                {errors.fullName && (
                  <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>
                )}
              </div>
            ) : (
              <div className="text-xl sm:text-2xl font-semibold mb-2">
                {profile.fullName}
              </div>
            )}
            <div className="text-gray-400 text-xs sm:text-sm flex items-center justify-center sm:justify-start gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-3 w-3 sm:h-4 sm:w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="break-all">Last login: {profile.lastLogin}</span>
            </div>
          </div>
        </div>

        {/* Personal Information Section */}
        <div className="bg-gray-50 dark:bg-black rounded-2xl p-6 mb-6 border border-gray-300 dark:border-gray-700">
          <h3 className="text-xl font-semibold text-[#BD984D] mb-4">
            Personal Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[#BD984D] mb-2 font-medium">
                Email Address
              </label>
              {edit ? (
                <div>
                  <input
                    className={`bg-[#F0F0F0] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white border ${
                      errors.email
                        ? "border-red-500"
                        : "border-gray-300 dark:border-gray-600"
                    } w-full p-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]`}
                    name="email"
                    type="email"
                    value={tempProfile.email}
                    onChange={handleChange}
                    placeholder="email@example.com"
                  />
                  {errors.email && (
                    <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                  )}
                </div>
              ) : (
                <div className="text-[#2C2C2C] dark:text-white bg-[#F0F0F0] dark:bg-[#1a1a1a] p-3 rounded-lg border border-gray-300 dark:border-gray-600">
                  {profile.email}
                </div>
              )}
            </div>

            <div>
              <label className="block text-[#BD984D] mb-2 font-medium">
                Phone Number
              </label>
              {edit ? (
                <div>
                  <input
                    className={`bg-[#F0F0F0] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white border ${
                      errors.phone
                        ? "border-red-500"
                        : "border-gray-300 dark:border-gray-600"
                    } w-full p-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]`}
                    name="phone"
                    type="tel"
                    value={tempProfile.phone}
                    onChange={handleChange}
                    placeholder="+1234567890"
                  />
                  {errors.phone && (
                    <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                  )}
                </div>
              ) : (
                <div className="text-[#2C2C2C] dark:text-white bg-[#F0F0F0] dark:bg-[#1a1a1a] p-3 rounded-lg border border-gray-300 dark:border-gray-600">
                  {profile.phone}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-4 sm:mt-6 w-full sm:w-auto">
            {edit ? (
              <>
                <button
                  className="bg-[#BD984D] text-black px-6 py-3 rounded-lg font-semibold hover:bg-[#a8844a] transition-all hover:scale-105 w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={handleSave}
                  disabled={isUploading}
                >
                  {isUploading ? "Uploading..." : "Save Changes"}
                </button>
                <button
                  className="bg-transparent border-2 border-[#BD984D] text-[#BD984D] px-6 py-3 rounded-lg font-semibold hover:bg-[#BD984D] hover:text-black transition-all w-full sm:w-auto"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                className="bg-[#BD984D] text-black px-6 py-3 rounded-lg font-semibold hover:bg-[#a8844a] transition-all hover:scale-105 w-full sm:w-auto"
                onClick={handleEdit}
              >
                Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* Account Settings Section */}
        <div className="bg-gray-50 dark:bg-black rounded-2xl p-4 sm:p-6 mb-4 sm:mb-6 border border-gray-300 dark:border-gray-700">
          <h3 className="text-lg sm:text-xl font-semibold text-[#BD984D] mb-3 sm:mb-4">
            Account Settings
          </h3>

          <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-3">
            <button
              className="bg-transparent border-2 border-[#BD984D] text-[#BD984D] px-4 sm:px-5 py-3 rounded-lg font-semibold hover:bg-[#BD984D] hover:text-black transition-all flex items-center justify-center gap-2 w-full sm:w-auto"
              onClick={() => setShowPasswordForm(true)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                />
              </svg>
              <span className="text-sm sm:text-base">Change Password</span>
            </button>
            <button
              className="bg-transparent border-2 border-[#BD984D] text-[#BD984D] px-4 sm:px-5 py-3 rounded-lg font-semibold hover:bg-[#BD984D] hover:text-black transition-all flex items-center justify-center gap-2 w-full sm:w-auto"
              onClick={() => setShowMFA(true)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
              <span className="text-sm sm:text-base">2FA Settings</span>
            </button>
          </div>
        </div>

        {/* Password Change Form */}
        {showPasswordForm && (
          <div className="bg-gray-50 dark:bg-black rounded-2xl p-4 sm:p-6 mb-4 sm:mb-6 border-2 border-[#BD984D]">
            <h3 className="text-lg sm:text-xl font-semibold text-[#BD984D] mb-3 sm:mb-4">
              Change Password
            </h3>
            <form onSubmit={handlePasswordSubmit}>
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-[#BD984D] mb-2 font-medium text-sm sm:text-base">
                    Current Password
                  </label>
                  <input
                    type="password"
                    name="old"
                    value={passwords.old}
                    onChange={handlePasswordChange}
                    className={`bg-[#F0F0F0] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white border ${
                      errors.old
                        ? "border-red-500"
                        : "border-gray-300 dark:border-gray-600"
                    } w-full p-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D] text-sm sm:text-base`}
                    placeholder="Enter current password"
                  />
                  {errors.old && (
                    <p className="text-red-500 text-xs sm:text-sm mt-1">
                      {errors.old}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-[#BD984D] mb-2 font-medium text-sm sm:text-base">
                    New Password
                  </label>
                  <input
                    type="password"
                    name="new"
                    value={passwords.new}
                    onChange={handlePasswordChange}
                    className={`bg-[#F0F0F0] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white border ${
                      errors.new
                        ? "border-red-500"
                        : "border-gray-300 dark:border-gray-600"
                    } w-full p-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D] text-sm sm:text-base`}
                    placeholder="Enter new password"
                  />
                  {errors.new && (
                    <p className="text-red-500 text-xs sm:text-sm mt-1">
                      {errors.new}
                    </p>
                  )}
                  <p className="text-gray-400 text-xs mt-1">
                    Must be at least 8 characters with uppercase, lowercase, and
                    number
                  </p>
                </div>

                <div>
                  <label className="block text-[#BD984D] mb-2 font-medium text-sm sm:text-base">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    name="confirm"
                    value={passwords.confirm}
                    onChange={handlePasswordChange}
                    className={`bg-[#F0F0F0] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white border ${
                      errors.confirm
                        ? "border-red-500"
                        : "border-gray-300 dark:border-gray-600"
                    } w-full p-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D] text-sm sm:text-base`}
                    placeholder="Confirm new password"
                  />
                  {errors.confirm && (
                    <p className="text-red-500 text-xs sm:text-sm mt-1">
                      {errors.confirm}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mt-4 sm:mt-6">
                <button
                  type="submit"
                  className="bg-[#BD984D] text-black px-6 py-3 rounded-lg font-semibold hover:bg-[#a8844a] transition-all hover:scale-105 w-full sm:w-auto"
                >
                  Update Password
                </button>
                <button
                  type="button"
                  className="bg-transparent border-2 border-[#BD984D] text-[#BD984D] px-6 py-3 rounded-lg font-semibold hover:bg-[#BD984D] hover:text-black transition-all w-full sm:w-auto"
                  onClick={handleCancelPassword}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* MFA Settings */}
        {showMFA && (
          <div className="bg-gray-50 dark:bg-black rounded-2xl p-4 sm:p-6 mb-4 sm:mb-6 border-2 border-[#BD984D]">
            <h3 className="text-lg sm:text-xl font-semibold text-[#BD984D] mb-3 sm:mb-4">
              Two-Factor Authentication
            </h3>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="text-gray-900 dark:text-white mb-1">
                  Status:{" "}
                  <span
                    className={`font-semibold ${
                      profile.mfaEnabled ? "text-green-500" : "text-gray-400"
                    }`}
                  >
                    {profile.mfaEnabled ? "Enabled" : "Disabled"}
                  </span>
                </p>
                <p className="text-gray-400 text-xs sm:text-sm">
                  Add an extra layer of security to your account
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <button
                  className={`${
                    profile.mfaEnabled
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-green-600 hover:bg-green-700"
                  } text-white px-6 py-3 rounded-lg font-semibold transition-all hover:scale-105 w-full sm:w-auto`}
                  onClick={toggleMFA}
                >
                  {profile.mfaEnabled ? "Disable" : "Enable"}
                </button>
                <button
                  className="bg-transparent border-2 border-[#BD984D] text-[#BD984D] px-6 py-3 rounded-lg font-semibold hover:bg-[#BD984D] hover:text-black transition-all w-full sm:w-auto"
                  onClick={() => setShowMFA(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Investment Overview & Security */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">
          {/* Show investment overview only if this admin is also an investor */}
          {profile.isInvestor ? (
            <div className="bg-gray-50 dark:bg-black rounded-2xl p-6 border border-gray-300 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-[#BD984D] mb-4 flex items-center gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Investment Overview
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-[#F0F0F0] dark:bg-[#1a1a1a] border border-[#E0E0E0] dark:border-gray-800 rounded-lg">
                  <span className="text-[#666666] dark:text-gray-400">
                    Total Investment
                  </span>
                  <span className="text-[#2C2C2C] dark:text-white font-semibold text-lg">
                    ${profile.totalInvestment.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center p-4 bg-[#F8F8F8] dark:bg-[#1a1a1a] border border-[#E0E0E0] dark:border-gray-800 rounded-lg shadow-sm">
                  <span className="text-[#666666] dark:text-gray-400">
                    Current ROI
                  </span>
                  <span className="text-green-500 font-semibold text-lg">
                    {profile.currentROI}%
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-[#BD984D] font-medium mb-2">
                    Active Investments:
                  </p>
                  <ul className="space-y-2">
                    {profile.activeInvestments.map((inv, i) => (
                      <li
                        key={i}
                        className="flex justify-between items-center p-2 bg-[#F8F8F8] dark:bg-[#1a1a1a] border border-[#E0E0E0] dark:border-gray-800 rounded"
                      >
                        <span className="text-[#2C2C2C] dark:text-white">
                          {inv.company}
                        </span>
                        <span className="text-[#2C2C2C] dark:text-white font-medium">
                          ${inv.amount.toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 dark:bg-black rounded-2xl p-6 border border-gray-300 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-[#BD984D] mb-2">
                Investor Portfolio
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                This administrator is not an investor. Portfolio widgets are
                hidden.
              </p>
              <div className="mt-4 p-3 rounded-lg bg-[#F0F0F0] dark:bg-[#1a1a1a] border border-gray-300 dark:border-gray-700">
                <p className="text-sm text-gray-500">
                  To enable investor features for this admin, go to Settings →
                  Account and toggle “Also an investor”.
                </p>
              </div>
            </div>
          )}

          <div className="bg-gray-50 dark:bg-black rounded-2xl p-6 border border-gray-300 dark:border-gray-700">
            <h3 className="text-xl font-semibold text-[#BD984D] mb-4 flex items-center gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              Security & Privacy
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-[#F0F0F0] dark:bg-[#1a1a1a] rounded-lg">
                <div>
                  <p className="text-gray-900 dark:text-white font-medium">
                    Security Alerts
                  </p>
                  <p className="text-gray-400 text-sm">
                    Email notifications for account changes
                  </p>
                </div>
                <button
                  onClick={toggleSecurityAlerts}
                  className={`px-4 py-1 rounded-full text-sm font-semibold transition-all hover:scale-105 cursor-pointer ${
                    profile.securityAlerts
                      ? "bg-green-600 text-white hover:bg-green-700"
                      : "bg-gray-600 text-gray-300 hover:bg-gray-500"
                  }`}
                >
                  {profile.securityAlerts ? "ON" : "OFF"}
                </button>
              </div>
              <div className="flex justify-between items-center p-3 bg-[#F0F0F0] dark:bg-[#1a1a1a] rounded-lg">
                <div>
                  <p className="text-gray-900 dark:text-white font-medium">
                    Data Privacy
                  </p>
                  <p className="text-gray-400 text-sm">
                    Control who sees your information
                  </p>
                </div>
                <select
                  value={profile.dataPrivacy}
                  onChange={handleDataPrivacyChange}
                  className="bg-gray-50 dark:bg-black border-2 border-[#BD984D] text-[#BD984D] px-4 py-1 rounded-lg font-semibold cursor-pointer hover:bg-[#BD984D] hover:text-black transition-all focus:outline-none focus:ring-2 focus:ring-[#BD984D]"
                >
                  <option
                    value="Private"
                    className="bg-gray-50 dark:bg-black text-gray-900 dark:text-white"
                  >
                    Private
                  </option>
                  <option
                    value="Public"
                    className="bg-gray-50 dark:bg-black text-gray-900 dark:text-white"
                  >
                    Public
                  </option>
                  <option
                    value="Friends Only"
                    className="bg-gray-50 dark:bg-black text-gray-900 dark:text-white"
                  >
                    Friends Only
                  </option>
                  <option
                    value="Investors Only"
                    className="bg-gray-50 dark:bg-black text-gray-900 dark:text-white"
                  >
                    Investors Only
                  </option>
                </select>
              </div>
              <div className="flex justify-between items-center p-3 bg-[#F0F0F0] dark:bg-[#1a1a1a] rounded-lg">
                <div>
                  <p className="text-gray-900 dark:text-white font-medium">
                    Two-Factor Auth
                  </p>
                  <p className="text-gray-400 text-sm">
                    Enhanced account security
                  </p>
                </div>
                <button
                  className={`px-4 py-1 rounded-full text-sm font-semibold ${
                    profile.mfaEnabled
                      ? "bg-green-600 text-white"
                      : "bg-gray-600 text-gray-300"
                  }`}
                >
                  {profile.mfaEnabled ? "ENABLED" : "DISABLED"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Account Activity */}
        <div className="bg-gray-50 dark:bg-black rounded-2xl p-6 mb-6 border border-gray-300 dark:border-gray-700">
          <h3 className="text-xl font-semibold text-[#BD984D] mb-4 flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            Account Activity
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-[#F0F0F0] dark:bg-[#1a1a1a] rounded-lg">
              <span className="text-gray-400">Last Login</span>
              <span className="text-[#2C2C2C] dark:text-white">
                {profile.lastLogin}
              </span>
            </div>
            <div>
              <p className="text-[#BD984D] font-medium mb-2">
                Recent Activity:
              </p>
              <div className="space-y-2">
                {profile.activityLog.map((log, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 bg-[#F0F0F0] dark:bg-[#1a1a1a] rounded-lg"
                  >
                    <span className="text-[#2C2C2C] dark:text-white">
                      {log.action}
                    </span>
                    <span className="text-gray-400 text-sm">{log.date}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Admin Panel (if admin) */}
        {profile.isAdmin && (
          <div className="bg-gray-50 dark:bg-black rounded-2xl p-6 mb-6 border-2 border-[#BD984D]">
            <h3 className="text-xl font-semibold text-[#BD984D] mb-4 flex items-center gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              Admin Panel
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-[#BD984D] font-medium mb-2">
                  Assigned Companies:
                </p>
                <ul className="space-y-2">
                  {profile.assignedCompanies.map((c, i) => (
                    <li
                      key={i}
                      className="p-2 bg-[#F0F0F0] dark:bg-[#1a1a1a] rounded"
                    >
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[#BD984D] font-medium mb-2">
                  User Permissions:
                </p>
                <ul className="space-y-2">
                  {profile.userPermissions.map((u, i) => (
                    <li
                      key={i}
                      className="flex justify-between items-center p-2 bg-[#F0F0F0] dark:bg-[#1a1a1a] rounded"
                    >
                      <span className="text-[#2C2C2C] dark:text-white">
                        {u.user}
                      </span>
                      <span className="text-gray-400 text-sm">{u.role}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
