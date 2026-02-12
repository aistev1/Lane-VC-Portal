import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Layout from "../components/Layout";
import AdminLayout from "../components/admin/Layout.jsx";
import { ProfileSkeleton } from "../components/Skeletons";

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
  shirtSize: "M",
};

const read = (key, fallback = "") => {
  if (typeof window === "undefined") return fallback;
  const v = localStorage.getItem(key);
  return v == null || v === "undefined" ? fallback : v;
};

export default function Profile() {
  const location = useLocation();
  const role = (typeof window !== 'undefined' && localStorage.getItem('role')) || '';
  const isAdminRoute = location?.pathname?.includes('admin');
  const isAdmin = role === 'admin' || isAdminRoute;
  
  const initialState = React.useMemo(() => {
    if (!isAdmin) return initialProfile;
    const hydrated = {
      ...initialProfile,
      fullName: read('adminName', read('userName', 'Charlene')),
      email: read('adminEmail', read('userEmail', 'charlene@example.com')),
      profilePicture: read('adminAvatar', read('userAvatar', 'https://i.pravatar.cc/150?u=charlene')),
      lastLogin: read('lastLogin', initialProfile.lastLogin),
      shirtSize: read('adminShirtSize', initialProfile.shirtSize || 'M'),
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

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isAdmin) {
      const hydrated = {
        ...initialProfile,
        fullName: read('adminName', read('userName', 'Charlene')),
        email: read('adminEmail', read('userEmail', 'charlene@example.com')),
        profilePicture: read('adminAvatar', read('userAvatar', 'https://i.pravatar.cc/150?u=charlene')),
        lastLogin: read('lastLogin', initialProfile.lastLogin),
        shirtSize: read('adminShirtSize', initialProfile.shirtSize || 'M'),
        isAdmin: true,
      };
      setProfile((p) => ({ ...p, ...hydrated }));
      setTempProfile((tp) => ({ ...tp, ...hydrated }));
    } else {
      const userShirt = read('userShirtSize', initialProfile.shirtSize || 'M');
      setProfile((p) => ({ ...initialProfile, shirtSize: userShirt }));
      setTempProfile((tp) => ({ ...initialProfile, shirtSize: userShirt }));
    }
  }, [isAdmin]);

  const handleChange = (e) => {
    setTempProfile({ ...tempProfile, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrors({ ...errors, profilePicture: 'File size must be less than 5MB' });
        return;
      }
      if (!file.type.startsWith('image/')) {
        setErrors({ ...errors, profilePicture: 'Only image files are allowed' });
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setErrors({ ...errors, profilePicture: null });
    }
  };

  const handleEdit = () => {
    setTempProfile(profile);
    setEdit(true);
    setErrors({});
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const handleCancel = () => {
    setTempProfile(profile);
    setEdit(false);
    setErrors({});
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const validateProfile = () => {
    const newErrors = {};
    
    if (!tempProfile.fullName?.trim()) {
      newErrors.fullName = "Full name is required";
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(tempProfile.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    
    if (tempProfile.phone && !/^\+?[1-9]\d{1,14}$/.test(tempProfile.phone.replace(/[\s-()]/g, ''))) {
      newErrors.phone = "Please enter a valid phone number";
    }
    
    return newErrors;
  };

  const handleSave = () => {
    const newErrors = validateProfile();
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    // Update profile with new image if selected
    const updatedProfile = { ...tempProfile };
    if (previewUrl) {
      updatedProfile.profilePicture = previewUrl;
    }
    
    setProfile(updatedProfile);
    setEdit(false);
    setErrors({});
    setSelectedFile(null);
    setPreviewUrl(null);
    
    try {
      if (isAdmin) {
        localStorage.setItem('adminShirtSize', tempProfile.shirtSize || 'M');
        if (previewUrl) localStorage.setItem('adminAvatar', previewUrl);
      } else {
        localStorage.setItem('userShirtSize', tempProfile.shirtSize || 'M');
      }
    } catch {}
    alert("Profile updated successfully!");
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
        <h2 className="text-2xl sm:text-3xl font-bold text-[#BD984D] mb-4 sm:mb-6 md:mb-8">Profile Settings</h2>
        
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
                  ref={(input) => { window.fileInput = input; }}
                />
                <button
                  type="button"
                  onClick={() => document.getElementById('profilePictureInput').click()}
                  className="absolute bottom-0 right-0 bg-[#BD984D] text-black rounded-full p-2 hover:bg-[#a8844a] transition cursor-pointer"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 20 20" fill="currentColor">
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
                  className={`bg-gray-50 dark:bg-black text-gray-900 dark:text-white border-b-2 ${errors.fullName ? 'border-red-500' : 'border-[#BD984D]'} text-lg sm:text-xl font-semibold mb-1 w-full p-2 rounded focus:outline-none focus:ring-2 focus:ring-[#BD984D]`}
                  name="fullName"
                  value={tempProfile.fullName || ''}
                  onChange={handleChange}
                  placeholder="Full Name"
                />
                {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>}
              </div>
            ) : (
              <div className="text-xl sm:text-2xl font-semibold mb-2">{profile.fullName}</div>
            )}
            {errors.profilePicture && <p className="text-red-500 text-sm mt-1">{errors.profilePicture}</p>}
            <div className="text-gray-400 text-xs sm:text-sm flex items-center justify-center sm:justify-start gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 sm:h-4 sm:w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="break-all">Last login: {profile.lastLogin}</span>
              <div className="ml-3 inline-flex items-center gap-2 bg-[#F0F0F0] dark:bg-[#1a1a1a] px-2 py-1 rounded-lg border border-gray-200 dark:border-gray-700 text-sm">
                <span className="text-sm">👕</span>
                <span className="font-semibold">{profile.shirtSize || 'M'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Personal Information Section */}
        <div className="bg-gray-50 dark:bg-black rounded-2xl p-6 mb-6 border border-gray-300 dark:border-gray-700">
          <h3 className="text-xl font-semibold text-[#BD984D] mb-4">Personal Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[#BD984D] mb-2 font-medium">Email Address</label>
              {edit ? (
                <div>
                  <input
                    className={`bg-[#F0F0F0] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white border ${errors.email ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} w-full p-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]`}
                    name="email"
                    type="email"
                    value={tempProfile.email || ''}
                    onChange={handleChange}
                    placeholder="email@example.com"
                  />
                  {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                </div>
              ) : (
                <div className="text-[#2C2C2C] dark:text-white bg-[#F0F0F0] dark:bg-[#1a1a1a] p-3 rounded-lg border border-gray-300 dark:border-gray-600">{profile.email}</div>
              )}
            </div>
            
            <div>
              <label className="block text-[#BD984D] mb-2 font-medium">Phone Number</label>
              {edit ? (
                <div>
                  <input
                    className={`bg-[#F0F0F0] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white border ${errors.phone ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} w-full p-3 rounded-lg focus:outline-none focus:border-[#BD984D] focus:ring-1 focus:ring-[#BD984D]`}
                    name="phone"
                    type="tel"
                    value={tempProfile.phone || ''}
                    onChange={handleChange}
                    placeholder="+1234567890"
                  />
                  {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
                </div>
              ) : (
                <div className="text-[#2C2C2C] dark:text-white bg-[#F0F0F0] dark:bg-[#1a1a1a] p-3 rounded-lg border border-gray-300 dark:border-gray-600">{profile.phone}</div>
              )}
            </div>
          </div>

          <div className="md:col-span-2 mt-6">
            <label className="block text-[#BD984D] mb-2 font-medium">Shirt Size</label>
            {edit ? (
              <div>
                <select
                  name="shirtSize"
                  value={tempProfile.shirtSize || 'M'}
                  onChange={handleChange}
                  className="bg-[#F0F0F0] dark:bg-[#1a1a1a] text-[#2C2C2C] dark:text-white border border-gray-300 dark:border-gray-600 w-full p-3 rounded-lg focus:outline-none"
                >
                  <option value="XS">XS</option>
                  <option value="S">S</option>
                  <option value="M">M</option>
                  <option value="L">L</option>
                  <option value="XL">XL</option>
                  <option value="XXL">XXL</option>
                </select>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <span className="text-lg">👕</span>
                <div className="text-[#2C2C2C] dark:text-white bg-[#F0F0F0] dark:bg-[#1a1a1a] p-3 rounded-lg border border-gray-300 dark:border-gray-600">{profile.shirtSize || 'M'}</div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-4 sm:mt-6 w-full sm:w-auto">
            {edit ? (
              <>
                <button 
                  className="bg-[#BD984D] text-black px-6 py-3 rounded-lg font-semibold hover:bg-[#a8844a] transition-all hover:scale-105 w-full sm:w-auto" 
                  onClick={handleSave}
                >
                  Save Changes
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
      </div>
    </Wrapper>
  );
}
