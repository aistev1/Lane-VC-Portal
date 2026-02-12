import React, { useEffect, useState, useCallback, useRef } from "react";
import { useLocation } from "react-router-dom";
import Layout from "../components/Layout";
import AdminLayout from "../components/admin/Layout.jsx";
import { ProfileSkeleton } from "../components/Skeletons";

// Countries array with regions
const COUNTRIES = [
  {
    code: "US",
    name: "United States",
    regions: [
      "AL",
      "AK",
      "AZ",
      "AR",
      "CA",
      "CO",
      "CT",
      "DE",
      "FL",
      "GA",
      "HI",
      "ID",
      "IL",
      "IN",
      "IA",
      "KS",
      "KY",
      "LA",
      "ME",
      "MD",
      "MA",
      "MI",
      "MN",
      "MS",
      "MO",
      "MT",
      "NE",
      "NV",
      "NH",
      "NJ",
      "NM",
      "NY",
      "NC",
      "ND",
      "OH",
      "OK",
      "OR",
      "PA",
      "RI",
      "SC",
      "SD",
      "TN",
      "TX",
      "UT",
      "VT",
      "VA",
      "WA",
      "WV",
      "WI",
      "WY",
      "DC",
    ],
  },
  {
    code: "UG",
    name: "Uganda",
    regions: ["Central", "Eastern", "Northern", "Western"],
  },
  {
    code: "KE",
    name: "Kenya",
    regions: ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret"],
  },
  {
    code: "TZ",
    name: "Tanzania",
    regions: ["Dar es Salaam", "Dodoma", "Mwanza", "Arusha", "Mbeya"],
  },
  {
    code: "RW",
    name: "Rwanda",
    regions: ["Kigali", "Eastern", "Northern", "Western", "Southern"],
  },
  {
    code: "GB",
    name: "United Kingdom",
    regions: ["England", "Scotland", "Wales", "Northern Ireland"],
  },
  {
    code: "CA",
    name: "Canada",
    regions: [
      "Alberta",
      "British Columbia",
      "Manitoba",
      "New Brunswick",
      "Newfoundland and Labrador",
      "Nova Scotia",
      "Ontario",
      "Prince Edward Island",
      "Quebec",
      "Saskatchewan",
      "Northwest Territories",
      "Nunavut",
      "Yukon",
    ],
  },
  {
    code: "AU",
    name: "Australia",
    regions: [
      "New South Wales",
      "Queensland",
      "South Australia",
      "Tasmania",
      "Victoria",
      "Western Australia",
      "Australian Capital Territory",
      "Northern Territory",
    ],
  },
  {
    code: "IN",
    name: "India",
    regions: [
      "Delhi",
      "Mumbai",
      "Bangalore",
      "Hyderabad",
      "Chennai",
      "Kolkata",
    ],
  },
  {
    code: "NG",
    name: "Nigeria",
    regions: ["Lagos", "Abuja", "Kano", "Rivers", "Kaduna"],
  },
  {
    code: "ZA",
    name: "South Africa",
    regions: [
      "Gauteng",
      "Western Cape",
      "KwaZulu-Natal",
      "Eastern Cape",
      "Free State",
    ],
  },
  {
    code: "GH",
    name: "Ghana",
    regions: ["Greater Accra", "Ashanti", "Western", "Central", "Eastern"],
  },
];

// US States with full names
const US_STATES = [
  { code: "AL", name: "Alabama" },
  { code: "AK", name: "Alaska" },
  { code: "AZ", name: "Arizona" },
  { code: "AR", name: "Arkansas" },
  { code: "CA", name: "California" },
  { code: "CO", name: "Colorado" },
  { code: "CT", name: "Connecticut" },
  { code: "DE", name: "Delaware" },
  { code: "FL", name: "Florida" },
  { code: "GA", name: "Georgia" },
  { code: "HI", name: "Hawaii" },
  { code: "ID", name: "Idaho" },
  { code: "IL", name: "Illinois" },
  { code: "IN", name: "Indiana" },
  { code: "IA", name: "Iowa" },
  { code: "KS", name: "Kansas" },
  { code: "KY", name: "Kentucky" },
  { code: "LA", name: "Louisiana" },
  { code: "ME", name: "Maine" },
  { code: "MD", name: "Maryland" },
  { code: "MA", name: "Massachusetts" },
  { code: "MI", name: "Michigan" },
  { code: "MN", name: "Minnesota" },
  { code: "MS", name: "Mississippi" },
  { code: "MO", name: "Missouri" },
  { code: "MT", name: "Montana" },
  { code: "NE", name: "Nebraska" },
  { code: "NV", name: "Nevada" },
  { code: "NH", name: "New Hampshire" },
  { code: "NJ", name: "New Jersey" },
  { code: "NM", name: "New Mexico" },
  { code: "NY", name: "New York" },
  { code: "NC", name: "North Carolina" },
  { code: "ND", name: "North Dakota" },
  { code: "OH", name: "Ohio" },
  { code: "OK", name: "Oklahoma" },
  { code: "OR", name: "Oregon" },
  { code: "PA", name: "Pennsylvania" },
  { code: "RI", name: "Rhode Island" },
  { code: "SC", name: "South Carolina" },
  { code: "SD", name: "South Dakota" },
  { code: "TN", name: "Tennessee" },
  { code: "TX", name: "Texas" },
  { code: "UT", name: "Utah" },
  { code: "VT", name: "Vermont" },
  { code: "VA", name: "Virginia" },
  { code: "WA", name: "Washington" },
  { code: "WV", name: "West Virginia" },
  { code: "WI", name: "Wisconsin" },
  { code: "WY", name: "Wyoming" },
  { code: "DC", name: "District of Columbia" },
];

// Common cities by country for validation
const COMMON_CITIES = {
  US: [
    "New York",
    "Los Angeles",
    "Chicago",
    "Houston",
    "Phoenix",
    "Philadelphia",
    "San Antonio",
    "San Diego",
    "Dallas",
    "San Jose",
  ],
  UG: [
    "Kampala",
    "Entebbe",
    "Jinja",
    "Mbale",
    "Gulu",
    "Mbarara",
    "Masaka",
    "Lira",
    "Fort Portal",
    "Soroti",
    "Wakiso",
  ],
  GB: [
    "London",
    "Manchester",
    "Birmingham",
    "Liverpool",
    "Bristol",
    "Glasgow",
    "Edinburgh",
    "Leeds",
    "Sheffield",
    "Cardiff",
  ],
  CA: [
    "Toronto",
    "Vancouver",
    "Montreal",
    "Calgary",
    "Edmonton",
    "Ottawa",
    "Winnipeg",
    "Quebec City",
    "Hamilton",
    "Halifax",
  ],
  AU: [
    "Sydney",
    "Melbourne",
    "Brisbane",
    "Perth",
    "Adelaide",
    "Canberra",
    "Hobart",
    "Darwin",
    "Gold Coast",
    "Newcastle",
  ],
  KE: [
    "Nairobi",
    "Mombasa",
    "Kisumu",
    "Nakuru",
    "Eldoret",
    "Thika",
    "Malindi",
    "Kitale",
    "Garissa",
    "Kakamega",
  ],
};

const initialProfile = {
  fullName: "John Doe",
  email: "john.doe@example.com",
  phone: "+1234567890",
  profilePicture: "",
  lastLogin: new Date()
    .toLocaleString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    })
    .replace(/(\d+)\/(\d+)\/(\d+),?/, "$3-$1-$2"),
  totalInvestment: 50000,
  currentROI: 12.5,
  activeInvestments: [
    { company: "Einride", amount: 20000 },
    { company: "Serial 1", amount: 30000 },
  ],
  activityLog: [
    { date: new Date().toLocaleDateString(), action: "Logged in" },
    {
      date: new Date(Date.now() - 86400000).toLocaleDateString(),
      action: "Changed password",
    },
  ],
  isAdmin: false,
  assignedCompanies: ["Einride"],
  userPermissions: [
    { user: "Investor1", role: "Investor" },
    { user: "Admin2", role: "Admin" },
  ],
  mfaEnabled: false,
  securityAlerts: true,
  // Address fields
  street: "123 Main Street",
  city: "New York",
  region: "NY",
  postalCode: "10001",
  country: "US",
};

const read = (key, fallback = "") => {
  if (typeof window === "undefined") return fallback;
  const v = localStorage.getItem(key);
  return v == null || v === "undefined" ? fallback : v;
};

export default function Profile() {
  const location = useLocation();
  const role =
    (typeof window !== "undefined" && localStorage.getItem("role")) || "";
  const isAdminRoute = location?.pathname?.includes("admin");
  const isAdmin = role === "admin" || isAdminRoute;

  const initialState = React.useMemo(() => {
    if (!isAdmin) return initialProfile;
    const hydrated = {
      ...initialProfile,
      fullName: read("adminName", "Charlene"),
      email: read("adminEmail", "charlene@example.com"),
      profilePicture: read(
        "adminAvatar",
        "https://i.pravatar.cc/150?u=charlene",
      ),
      lastLogin: read("lastLogin", initialProfile.lastLogin),
      street: read("adminStreet", initialProfile.street || ""),
      city: read("adminCity", initialProfile.city || ""),
      region: read("adminRegion", initialProfile.region || ""),
      postalCode: read("adminPostalCode", initialProfile.postalCode || ""),
      country: read("adminCountry", initialProfile.country || "US"),
      isAdmin: true,
    };
    return hydrated;
  }, [isAdmin]);

  const [profile, setProfile] = useState(initialState);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState(false);
  const [tempProfile, setTempProfile] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  // Password state and visibility toggles
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [isUpdating, setIsUpdating] = useState(false);

  // Memory leak fix for image previews
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Get current country regions
  const getCurrentCountryRegions = () => {
    const country = COUNTRIES.find((c) => c.code === tempProfile.country);
    return country ? country.regions : [];
  };

  // Validate city belongs to country (basic validation)
  const validateCityForCountry = (city, countryCode) => {
    if (!city || !countryCode) return true;
    const commonCities = COMMON_CITIES[countryCode];
    if (!commonCities) return true;
    const normalizedCity = city.toLowerCase().trim();
    return commonCities.some(
      (commonCity) =>
        commonCity.toLowerCase().includes(normalizedCity) ||
        normalizedCity.includes(commonCity.toLowerCase()),
    );
  };

  // Validate region belongs to country
  const validateRegionForCountry = (region, countryCode) => {
    if (!region || !countryCode) return true;
    const country = COUNTRIES.find((c) => c.code === countryCode);
    if (!country || !country.regions) return true;
    const normalizedRegion = region.toLowerCase().trim();
    return country.regions.some(
      (r) =>
        r.toLowerCase().includes(normalizedRegion) ||
        normalizedRegion.includes(r.toLowerCase()),
    );
  };

  // Get postal code label based on country
  const getPostalCodeLabel = (countryCode) => {
    switch (countryCode) {
      case "US":
        return "ZIP Code";
      case "CA":
        return "Postal Code";
      case "GB":
        return "Postcode";
      case "AU":
        return "Postcode";
      case "IN":
        return "PIN Code";
      default:
        return "Postal Code";
    }
  };

  // Get postal code placeholder based on country
  const getPostalCodePlaceholder = (countryCode) => {
    switch (countryCode) {
      case "US":
        return "10001 or 10001-1234";
      case "CA":
        return "A1A 1A1";
      case "GB":
        return "SW1A 1AA";
      case "AU":
        return "2000";
      case "IN":
        return "110001";
      default:
        return "Postal code";
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isAdmin) {
      const hydrated = {
        ...initialProfile,
        fullName: read("adminName", "Charlene"),
        email: read("adminEmail", "charlene@example.com"),
        profilePicture: read(
          "adminAvatar",
          "https://i.pravatar.cc/150?u=charlene",
        ),
        lastLogin: read("lastLogin", initialProfile.lastLogin),
        street: read("adminStreet", initialProfile.street || ""),
        city: read("adminCity", initialProfile.city || ""),
        region: read("adminRegion", initialProfile.region || ""),
        postalCode: read("adminPostalCode", initialProfile.postalCode || ""),
        country: read("adminCountry", initialProfile.country || "US"),
        isAdmin: true,
      };
      setProfile((p) => ({ ...p, ...hydrated }));
      setTempProfile((tp) => ({ ...tp, ...hydrated }));
    } else {
      // CRITICAL FIX: Properly hydrate email/phone from localStorage
      const hydratedUser = {
        ...initialProfile,
        fullName: read("userName", initialProfile.fullName),
        email: read("userEmail", initialProfile.email),
        phone: read("userPhone", initialProfile.phone),
        profilePicture: read("userAvatar", initialProfile.profilePicture),
        lastLogin: read("lastLogin", initialProfile.lastLogin),
        street: read("userStreet", ""),
        city: read("userCity", ""),
        region: read("userRegion", ""),
        postalCode: read("userPostalCode", ""),
        country: read("userCountry", "US"),
      };
      setProfile(hydratedUser);
      setTempProfile(hydratedUser);
    }
  }, [isAdmin]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updatedProfile = { ...tempProfile, [name]: value };
    if (name === "country") {
      updatedProfile.region = "";
      updatedProfile.city = "";
    }
    setTempProfile(updatedProfile);
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          profilePicture: "File size must be less than 5MB",
        }));
        return;
      }
      if (!file.type.startsWith("image/")) {
        setErrors((prev) => ({
          ...prev,
          profilePicture: "Only image files are allowed",
        }));
        return;
      }
      setSelectedFile(file);
      const newUrl = URL.createObjectURL(file);
      setPreviewUrl(newUrl);
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.profilePicture;
        return newErrors;
      });
    }
  };

  const handleEdit = () => {
    setTempProfile(profile);
    setEdit(true);
    setErrors({});
    setSelectedFile(null);
    setPreviewUrl(null);
    // Reset password fields when entering edit mode
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setShowPassword({ current: false, new: false, confirm: false });
    setPasswordErrors({});
  };

  const handleCancel = () => {
    setTempProfile(profile);
    setEdit(false);
    setErrors({});
    setSelectedFile(null);
    setPreviewUrl(null);
    // Reset password fields on cancel
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setShowPassword({ current: false, new: false, confirm: false });
    setPasswordErrors({});
  };

  const validateProfile = () => {
    const newErrors = {};
    if (!tempProfile.fullName?.trim()) {
      newErrors.fullName = "Full name is required";
    }
    // ENHANCED EMAIL VALIDATION
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!tempProfile.email?.trim()) {
      newErrors.email = "Email address is required";
    } else if (!emailRegex.test(tempProfile.email.trim())) {
      newErrors.email =
        "Please enter a valid email address (e.g., name@domain.com)";
    }
    if (
      tempProfile.phone &&
      !/^\+?[1-9]\d{1,14}$/.test(tempProfile.phone.replace(/[\s-()]/g, ""))
    ) {
      newErrors.phone = "Please enter a valid phone number";
    }
    // Validate country-state-city consistency
    if (tempProfile.region && tempProfile.country) {
      if (!validateRegionForCountry(tempProfile.region, tempProfile.country)) {
        const countryName =
          COUNTRIES.find((c) => c.code === tempProfile.country)?.name ||
          tempProfile.country;
        newErrors.region = `This region doesn't appear to be in ${countryName}. Please check.`;
      }
    }
    if (tempProfile.city && tempProfile.country) {
      if (!validateCityForCountry(tempProfile.city, tempProfile.country)) {
        const countryName =
          COUNTRIES.find((c) => c.code === tempProfile.country)?.name ||
          tempProfile.country;
        const commonCities = COMMON_CITIES[tempProfile.country] || [];
        newErrors.city = `This city doesn't appear to be in ${countryName}. ${
          commonCities.length > 0
            ? `Common cities include: ${commonCities.slice(0, 3).join(", ")}`
            : ""
        }`;
      }
    }
    // Validate postal code if provided
    if (tempProfile.postalCode && tempProfile.country) {
      switch (tempProfile.country) {
        case "US":
          if (!/^\d{5}(?:[-\s]\d{4})?$/.test(tempProfile.postalCode)) {
            newErrors.postalCode =
              "Please enter a valid US ZIP code (5 or 9 digits)";
          }
          break;
        case "CA":
          if (
            !/^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/i.test(
              tempProfile.postalCode,
            )
          ) {
            newErrors.postalCode =
              "Please enter a valid Canadian postal code (A1A 1A1)";
          }
          break;
        case "GB":
          if (
            !/^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i.test(tempProfile.postalCode)
          ) {
            newErrors.postalCode = "Please enter a valid UK postcode";
          }
          break;
        case "AU":
          if (!/^\d{4}$/.test(tempProfile.postalCode)) {
            newErrors.postalCode =
              "Please enter a valid Australian postcode (4 digits)";
          }
          break;
        case "UG":
          if (!/^\d{5}$/.test(tempProfile.postalCode)) {
            newErrors.postalCode = "Please enter a valid 5-digit postal code";
          }
          break;
        default:
          if (
            tempProfile.postalCode.length < 3 ||
            tempProfile.postalCode.length > 10
          ) {
            newErrors.postalCode =
              "Postal code should be between 3 and 10 characters";
          }
      }
    }
    return newErrors;
  };

  // PASSWORD VALIDATION (5-character requirement)
  const validatePasswordChange = useCallback(() => {
    const errors = {};
    const { currentPassword, newPassword, confirmPassword } = passwordData;
    // Only validate if user is attempting to change password
    if (newPassword || confirmPassword || currentPassword) {
      if (!currentPassword.trim()) {
        errors.currentPassword = "Current password is required to make changes";
      }
      if (newPassword) {
        if (newPassword.length < 5) {
          errors.newPassword = "Password must be at least 5 characters";
        }
      }
      if (newPassword || confirmPassword) {
        if (newPassword !== confirmPassword) {
          errors.confirmPassword = "Passwords do not match";
        } else if (!newPassword && confirmPassword) {
          errors.confirmPassword = "Enter new password first";
        }
      }
    }
    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  }, [passwordData]);

  const handlePasswordInput = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
    // Clear specific error when user types
    if (passwordErrors[name]) {
      setPasswordErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    // Auto-validate on input for better UX
    if (
      name === "confirmPassword" ||
      (name === "newPassword" && passwordData.confirmPassword)
    ) {
      validatePasswordChange();
    }
  };

  // Toggle password visibility
  const togglePasswordVisibility = (field) => {
    setShowPassword((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  // Unified save handler for profile AND password - FIXED VERSION
  const handleSave = async () => {
    // Validate profile fields first
    const profileErrors = validateProfile();
    if (Object.keys(profileErrors).length > 0) {
      setErrors(profileErrors);
      // Scroll to first error field
      Object.keys(profileErrors).some((field) => {
        const element = document.querySelector(`[name="${field}"]`);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "center" });
          element.focus();
          return true;
        }
        return false;
      });
      return;
    }

    // Validate password fields if any are filled
    if (
      passwordData.newPassword ||
      passwordData.confirmPassword ||
      passwordData.currentPassword
    ) {
      if (!validatePasswordChange()) {
        // Scroll to password section
        const passwordSection = document.getElementById("password-section");
        if (passwordSection) {
          passwordSection.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
        return;
      }
    }

    setIsUpdating(true);

    try {
      // Create updated profile
      const updatedProfile = { ...tempProfile };
      if (previewUrl) {
        updatedProfile.profilePicture = previewUrl;
      }

      // Update last login timestamp
      updatedProfile.lastLogin = new Date()
        .toLocaleString("en-US", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
        .replace(/(\d+)\/(\d+)\/(\d+),?/, "$3-$1-$2");

      // Update state
      setProfile(updatedProfile);
      setEdit(false);
      setErrors({});
      setSelectedFile(null);
      setPreviewUrl(null);

      // Save to localStorage
      try {
        if (isAdmin) {
          localStorage.setItem("adminName", updatedProfile.fullName);
          localStorage.setItem("adminEmail", updatedProfile.email.trim());
          localStorage.setItem(
            "adminPhone",
            updatedProfile.phone?.trim() || "",
          );
          localStorage.setItem("adminStreet", updatedProfile.street || "");
          localStorage.setItem("adminCity", updatedProfile.city || "");
          localStorage.setItem("adminRegion", updatedProfile.region || "");
          localStorage.setItem(
            "adminPostalCode",
            updatedProfile.postalCode || "",
          );
          localStorage.setItem("adminCountry", updatedProfile.country || "US");
          if (previewUrl) localStorage.setItem("adminAvatar", previewUrl);
        } else {
          localStorage.setItem("userName", updatedProfile.fullName);
          localStorage.setItem("userEmail", updatedProfile.email.trim());
          localStorage.setItem("userPhone", updatedProfile.phone?.trim() || "");
          localStorage.setItem("userStreet", updatedProfile.street || "");
          localStorage.setItem("userCity", updatedProfile.city || "");
          localStorage.setItem("userRegion", updatedProfile.region || "");
          localStorage.setItem(
            "userPostalCode",
            updatedProfile.postalCode || "",
          );
          localStorage.setItem("userCountry", updatedProfile.country || "US");
          if (previewUrl) localStorage.setItem("userAvatar", previewUrl);
        }
        localStorage.setItem("lastLogin", updatedProfile.lastLogin);
      } catch (error) {
        console.error("Error saving to localStorage:", error);
      }

      // Reset password fields after successful save
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setPasswordErrors({});

      alert("Account updated successfully!");
    } catch (error) {
      console.error("Update error:", error);
      alert(
        `⚠️ ${error.message || "Failed to update account. Please try again."}`,
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const Wrapper = isAdmin ? AdminLayout : Layout;

  if (loading) {
    return (
      <Wrapper>
        <ProfileSkeleton />
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <div className="max-w-4xl mx-auto bg-[#FAFAFA] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white p-4 sm:p-6 md:p-8 rounded-3xl shadow-lg mt-4 sm:mt-6 md:mt-8 mb-4 sm:mb-6 md:mb-8 overflow-x-hidden w-full">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#BD984D] mb-4 sm:mb-6 md:mb-8">
          Profile Settings
        </h2>

        {/* Profile Header */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start mb-6 sm:mb-8 pb-4 sm:pb-6 border-b border-gray-700 gap-4">
          <div className="relative">
            <img
              src={previewUrl || profile.profilePicture || "/dp.JPG"}
              alt="Profile"
              className="w-20 h-20 sm:w-24 md:w-28 sm:h-24 md:h-28 rounded-full object-cover border-4 border-[#BD984D]"
            />
            {edit && (
              <>
                <input
                  type="file"
                  id="profilePictureInput"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  ref={fileInputRef}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current.click()}
                  className="absolute bottom-0 right-0 bg-[#BD984D] text-black rounded-full p-2 hover:bg-[#a8844a] transition cursor-pointer"
                  aria-label="Change profile picture"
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
              </>
            )}
          </div>
          <div className="flex-1 text-center sm:text-left w-full sm:w-auto">
            {edit ? (
              <div>
                <input
                  className={`bg-gray-50 dark:bg-black text-gray-900 dark:text-white border-b-2 ${errors.fullName ? "border-red-500" : "border-[#BD984D]"} text-lg sm:text-xl font-semibold mb-1 w-full p-2 rounded focus:outline-none focus:ring-2 focus:ring-[#BD984D]`}
                  name="fullName"
                  value={tempProfile.fullName || ""}
                  onChange={handleChange}
                  placeholder="Full Name"
                  aria-invalid={!!errors.fullName}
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
            {errors.profilePicture && (
              <p className="text-red-500 text-sm mt-1">
                {errors.profilePicture}
              </p>
            )}
            <div className="text-gray-400 text-xs sm:text-sm flex items-center justify-center sm:justify-start gap-2 mt-1">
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
                    className={`bg-[#F0F0F0] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white border ${errors.email ? "border-red-500" : "border-gray-300 dark:border-gray-600"} w-full p-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]`}
                    name="email"
                    type="email"
                    value={tempProfile.email || ""}
                    onChange={handleChange}
                    placeholder="email@example.com"
                    aria-invalid={!!errors.email}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                  )}
                </div>
              ) : (
                <div className="text-[#2C2C2C] dark:text-white bg-[#F0F0F0] dark:bg-[#1a1a1a] p-3 rounded-lg border border-gray-300 dark:border-gray-600 break-all">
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
                    className={`bg-[#F0F0F0] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white border ${errors.phone ? "border-red-500" : "border-gray-300 dark:border-gray-600"} w-full p-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]`}
                    name="phone"
                    type="tel"
                    value={tempProfile.phone || ""}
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

      {/* INTEGRATED PASSWORD SECTION - ONLY VISIBLE IN EDIT MODE */}
{edit && (
  <div
    id="password-section"
    className="mt-6 p-5 bg-gray-100 dark:bg-[#0f0f0f] rounded-xl border border-gray-300 dark:border-gray-700"
  >
    <h3 className="text-lg font-bold text-[#BD984D] mb-3 flex items-center">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-4 w-4 mr-2"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 15v2m-6 4h12a2 2 0 002-2v-5a2 2 0 00-2-2h-1V9a5 5 0 10-10 0v3H6a2 2 0 00-2 2v5a2 2 0 002 2z"
        />
      </svg>
      Account Security
    </h3>

    <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
      To change your email or password, enter your current password below.
      Password must be at least 5 characters.
    </p>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {["current", "new", "confirm"].map((type) => {
        const labels = {
          current: "Current Password",
          new: "New Password",
          confirm: "Confirm Password",
        };

        const fieldNames = {
          current: "currentPassword",
          new: "newPassword",
          confirm: "confirmPassword",
        };

        return (
          <div key={type}>
            <label className="block text-[#BD984D] text-sm mb-1 font-medium">
              {labels[type]}
            </label>

            <div className="relative">
              <input
                type={showPassword[type] ? "text" : "password"}
                name={fieldNames[type]}
                value={passwordData[fieldNames[type]]}
                onChange={handlePasswordInput}
                placeholder="••••••••"
                aria-invalid={!!passwordErrors[fieldNames[type]]}
                className={`w-full h-12 px-3 pr-12 rounded-lg bg-gray-200 dark:bg-[#1a1a1a] border ${
                  passwordErrors[fieldNames[type]]
                    ? "border-red-500"
                    : "border-gray-300 dark:border-gray-600"
                } focus:ring-2 focus:ring-[#BD984D] focus:border-[#BD984D] outline-none transition`}
              />

              <button
                type="button"
                onClick={() => togglePasswordVisibility(type)}
                className="absolute inset-y-0 right-0 flex items-center justify-center w-12 text-gray-500 hover:text-[#BD984D] transition"
                aria-label={
                  showPassword[type]
                    ? `Hide ${labels[type]}`
                    : `Show ${labels[type]}`
                }
              >
                {showPassword[type] ? (
                  /* Eye Slash */
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 3l18 18M10.584 10.587a2 2 0 002.828 2.828M9.88 4.24A9.956 9.956 0 0112 4c5 0 9 4 9 8 0 1.38-.4 2.66-1.09 3.76M6.53 6.53C4.36 8.06 3 9.94 3 12c0 4 4 8 9 8 1.38 0 2.66-.4 3.76-1.09"
                    />
                  </svg>
                ) : (
                  /* Eye */
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S3.732 16.057 2.458 12z"
                    />
                  </svg>
                )}
              </button>
            </div>

            {/* Character Counter (Only for New Password) */}
            {type === "new" && passwordData.newPassword && (
              <p
                className={`text-xs mt-1 font-medium ${
                  passwordData.newPassword.length >= 5
                    ? "text-green-500"
                    : "text-orange-500"
                }`}
              >
                {passwordData.newPassword.length}/5 characters
              </p>
            )}

            {passwordErrors[fieldNames[type]] && (
              <p className="text-red-500 text-xs mt-1">
                {passwordErrors[fieldNames[type]]}
              </p>
            )}
          </div>
        );
      })}
    </div>
  </div>
)}

          {/* Mailing Address Section */}
          <div className="mt-6">
            <h4 className="text-lg font-semibold text-[#BD984D] mb-4">
              Mailing Address
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-[#BD984D] mb-2 font-medium">
                  Street Address
                </label>
                {edit ? (
                  <input
                    className={`bg-[#F0F0F0] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white border ${errors.street ? "border-red-500" : "border-gray-300 dark:border-gray-600"} w-full p-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]`}
                    name="street"
                    value={tempProfile.street || ""}
                    onChange={handleChange}
                    placeholder="123 Main Street"
                  />
                ) : (
                  <div className="text-[#2C2C2C] dark:text-white bg-[#F0F0F0] dark:bg-[#1a1a1a] p-3 rounded-lg border border-gray-300 dark:border-gray-600">
                    {profile.street}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-[#BD984D] mb-2 font-medium">
                  City
                </label>
                {edit ? (
                  <div>
                    <input
                      className={`bg-[#F0F0F0] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white border ${errors.city ? "border-red-500" : "border-gray-300 dark:border-gray-600"} w-full p-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]`}
                      name="city"
                      value={tempProfile.city || ""}
                      onChange={handleChange}
                      placeholder="City"
                      list={`city-suggestions-${tempProfile.country}`}
                    />
                    {tempProfile.country &&
                      COMMON_CITIES[tempProfile.country] && (
                        <datalist
                          id={`city-suggestions-${tempProfile.country}`}
                        >
                          {COMMON_CITIES[tempProfile.country].map(
                            (city, index) => (
                              <option key={index} value={city} />
                            ),
                          )}
                        </datalist>
                      )}
                    {errors.city && (
                      <p className="text-red-500 text-sm mt-1">{errors.city}</p>
                    )}
                  </div>
                ) : (
                  <div className="text-[#2C2C2C] dark:text-white bg-[#F0F0F0] dark:bg-[#1a1a1a] p-3 rounded-lg border border-gray-300 dark:border-gray-600">
                    {profile.city}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-[#BD984D] mb-2 font-medium">
                  Country
                </label>
                {edit ? (
                  <select
                    className={`bg-[#F0F0F0] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white border ${errors.country ? "border-red-500" : "border-gray-300 dark:border-gray-600"} w-full p-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]`}
                    name="country"
                    value={tempProfile.country || "US"}
                    onChange={handleChange}
                  >
                    {COUNTRIES.map((country) => (
                      <option key={country.code} value={country.code}>
                        {country.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="text-[#2C2C2C] dark:text-white bg-[#F0F0F0] dark:bg-[#1a1a1a] p-3 rounded-lg border border-gray-300 dark:border-gray-600">
                    {COUNTRIES.find((c) => c.code === profile.country)?.name ||
                      profile.country}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-[#BD984D] mb-2 font-medium">
                  State/Region
                </label>
                {edit ? (
                  <div>
                    {tempProfile.country === "US" ? (
                      <select
                        className={`bg-[#F0F0F0] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white border ${errors.region ? "border-red-500" : "border-gray-300 dark:border-gray-600"} w-full p-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]`}
                        name="region"
                        value={tempProfile.region || ""}
                        onChange={handleChange}
                      >
                        <option value="">Select a state...</option>
                        {US_STATES.map((state) => (
                          <option key={state.code} value={state.code}>
                            {state.name} ({state.code})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <>
                        <input
                          className={`bg-[#F0F0F0] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white border ${errors.region ? "border-red-500" : "border-gray-300 dark:border-gray-600"} w-full p-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]`}
                          name="region"
                          value={tempProfile.region || ""}
                          onChange={handleChange}
                          placeholder="State/Province/Region"
                          list={`region-suggestions-${tempProfile.country}`}
                        />
                        {getCurrentCountryRegions().length > 0 && (
                          <datalist
                            id={`region-suggestions-${tempProfile.country}`}
                          >
                            {getCurrentCountryRegions().map((region, index) => (
                              <option key={index} value={region} />
                            ))}
                          </datalist>
                        )}
                      </>
                    )}
                    {errors.region && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.region}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="text-[#2C2C2C] dark:text-white bg-[#F0F0F0] dark:bg-[#1a1a1a] p-3 rounded-lg border border-gray-300 dark:border-gray-600">
                    {profile.country === "US"
                      ? US_STATES.find((s) => s.code === profile.region)
                          ?.name || profile.region
                      : profile.region}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-[#BD984D] mb-2 font-medium">
                  {getPostalCodeLabel(tempProfile.country)}
                </label>
                {edit ? (
                  <div>
                    <input
                      className={`bg-[#F0F0F0] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white border ${errors.postalCode ? "border-red-500" : "border-gray-300 dark:border-gray-600"} w-full p-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]`}
                      name="postalCode"
                      value={tempProfile.postalCode || ""}
                      onChange={handleChange}
                      placeholder={getPostalCodePlaceholder(
                        tempProfile.country,
                      )}
                    />
                    {errors.postalCode && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.postalCode}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="text-[#2C2C2C] dark:text-white bg-[#F0F0F0] dark:bg-[#1a1a1a] p-3 rounded-lg border border-gray-300 dark:border-gray-600">
                    {profile.postalCode}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Unified Action Button */}
          <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
            {edit ? (
              <>
                <button
                  className={`px-6 py-3 rounded-lg font-semibold transition-all hover:scale-105 w-full sm:w-auto flex items-center justify-center ${
                    isUpdating
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-[#BD984D] text-black hover:bg-[#a8844a]"
                  }`}
                  onClick={handleSave}
                  disabled={isUpdating}
                  aria-busy={isUpdating}
                >
                  {isUpdating ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-black"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Updating Account...
                    </>
                  ) : (
                    "Update Account"
                  )}
                </button>
                <button
                  className="bg-transparent border-2 border-[#BD984D] text-[#BD984D] px-6 py-3 rounded-lg font-semibold hover:bg-[#BD984D] hover:text-black transition-all w-full sm:w-auto"
                  onClick={handleCancel}
                  disabled={isUpdating}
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
      </div>
    </Wrapper>
  );
}
