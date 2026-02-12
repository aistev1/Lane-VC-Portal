import { useState, useEffect } from "react";
import { href, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LogoLoop from "../components/LogoLoop";
import "../App.css";
import { motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import { authAPI } from "../services/api";
import { HomePageSkeleton } from "../components/Skeletons";
import { s } from "framer-motion/client";

const companyLogos = [
  { src: "/XOS-logo.png", alt: "XOS Logo", href: "https://xos.com/" },
  {
    src: "/vanderhal-logo.png",
    alt: "Vanderhall Logo",
    href: "https://vanderhallusa.com/",
  },
  {
    src: "/serial1-logo.png",
    alt: "Serial 1 Logo",
    href: "https://serial1.com/",
  },
  {
    src: "/cleanlab-logo.png",
    alt: "Cleanlab Logo",
    href: "https://cleanlab.ai/",
  },
  {
    src: "/enride-logo.png",
    alt: "Einride Logo",
    name: "ENRIDE",
    href: "https://www.einride.tech/",
  },
  {
    src: "coreshell.png",
    alt: "Coreshell Logo",
    href: "https://www.coreshell.com/",
  },
  {
    src: "mitrachem.png",
    alt: "Mitra Chem Logo",
    href: "https://mitrachem.com/",
  },
  
  { src: "phosul.png", alt: "Phosul Logo", href: "https://www.phosul.com/" },

  { src: "halevai.png", alt: "Halevai Logo", href: "https://www.halevai.com/" },

  { src: "photon.png", alt: "Photon Logo", href: "https://photonsol.io/" },
  { src: "vaionic.png", alt: "Vaiconic Logo", href: "https://www.vaionic.de/" },
];

export default function Home() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Simulate initial page load
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  // API-based login handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // 🔑 Login via backend API
      const { user, profile, session, mustChangePassword } =
        await authAPI.login(email, password);
      // Store session token and info
      localStorage.setItem("accessToken", session.access_token);
      localStorage.setItem("loggedIn", "true");
      localStorage.setItem("auth", "true");
      localStorage.setItem("role", profile.role || "user");
      localStorage.setItem("userEmail", profile.email || email);
      localStorage.setItem("userName", profile.name || "User");

      // Check if password change is required
      if (mustChangePassword) {
        navigate("/change-password");
        return;
      }

      // Redirect based on role
      if (profile.role === "admin") {
        navigate("/admin");
      } else {
        console.log("Home: Non-admin role, navigating to /dashboard");
        navigate("/dashboard");
      }
    } catch (err) {
      console.error("Login error:", err.message);
      alert(err.message || "Login failed. Please try again.");
    }
  };

  // Animation variants
  const fadeInSlideUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  if (loading) {
    return <HomePageSkeleton />;
  }

  return (
    <div className="homepage relative min-h-screen w-screen overflow-hidden bg-[#FAFAFA] dark:bg-black text-[#2C2C2C] dark:text-white">
      {/* Background video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        className="background-video absolute inset-0 h-full w-full object-cover z-0"
        disablePictureInPicture
      >
        <source src="/Home-LaneVC-1CLRm4v.mp4" type="video/mp4" />
        <source src="/Home-LaneVC-1CLRm4v.webm" type="video/webm" />
        Your browser does not support the video tag.
      </video>

      {/* Overlay layers */}
      <div className="absolute inset-0 bg-black/80 z-5"></div>
      <div className="absolute inset-0 bg-black/50 z-10" />

      {/* Main container */}
      <div className="relative z-20 min-h-screen flex flex-col lg:flex-row items-center justify-center px-4 sm:px-6 md:px-8 lg:px-12 xl:px-20 py-8">
        {/* LEFT: Logo & Title */}
        <div className="w-full lg:w-1/2 flex flex-col lg:flex-row items-center justify-center lg:justify-end lg:pr-12 mb-8 lg:mb-0">
          <motion.div
            className="flex justify-center lg:justify-end mb-6 lg:mb-0 lg:mr-8"
            initial="hidden"
            animate="visible"
            variants={fadeInSlideUp}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <img
              src="/Lane_VC_Logo-13.png"
              alt="Lane VC Logo"
              className="w-auto max-w-[150px] sm:max-w-[180px] md:max-w-[220px] lg:max-w-[280px] xl:max-w-[350px] max-h-[20vh] lg:max-h-[30vh] object-contain drop-shadow-xl"
            />
          </motion.div>

          <motion.div
            className="text-center lg:text-left flex flex-col justify-center"
            initial="hidden"
            animate="visible"
            variants={fadeInSlideUp}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          >
            <div className="flex flex-col text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl 2xl:text-7xl font-extrabold tracking-wide select-none text-white">
              <span className="leading-tight">{t("home.investor")}</span>
              <span className="leading-tight">{t("home.portal")}</span>
            </div>
          </motion.div>
        </div>

        {/* RIGHT: Login Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center lg:justify-start">
          <motion.div
            className="w-full max-w-sm sm:max-w-md md:max-w-md lg:max-w-md xl:max-w-lg rounded-2xl border border-white/20 bg-black/30 backdrop-blur-md shadow-2xl p-5 sm:p-6 md:p-6 lg:p-6 xl:p-7"
            initial="hidden"
            animate="visible"
            variants={fadeInSlideUp}
            transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
          >
            <div className="text-center mb-4">
              <h2 className="text-xl md:text-2xl font-semibold mb-1 text-white">
                {t("home.welcomeBack")}
              </h2>
              <motion.p
                className="text-gray-300 text-sm md:text-base"
                initial="hidden"
                animate="visible"
                variants={fadeInSlideUp}
                transition={{ duration: 0.6, delay: 0.6, ease: "easeOut" }}
              >
                {t("home.signInToAccount")}
              </motion.p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-3 md:gap-4"
            >
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-200 mb-1"
                >
                  {t("home.email")}
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="jondoe@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-lg border border-transparent bg-white/90 p-3 text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#BD984D] text-sm"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-200 mb-1"
                >
                  {t("home.password")}
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder={t("home.enterPassword")}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-lg border border-transparent bg-white/90 p-3 text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#BD984D] text-sm pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 focus:outline-none"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full rounded-lg bg-[#BD984D] py-3 text-base font-bold text-black transition-transform duration-200 hover:bg-opacity-90 active:scale-95 mt-1"
              >
                {t("home.signIn")}
              </button>

              <div className="text-center mt-3">
                <a
                  href="#"
                  className="text-sm text-gray-300 hover:text-[#BD984D] hover:underline"
                >
                  {t("home.forgotPassword")}
                </a>
              </div>
            </form>
          </motion.div>
        </div>
      </div>

      {/* Logo Loop */}
      <div
        className="absolute left-0 w-full flex justify-center z-30 pointer-events-none"
        style={{ bottom: "1vh" }}
      >
        <div className="w-full pointer-events-auto">
          <div className="mx-auto relative rounded-full py-3 px-4 flex items-center justify-center">
            <div className="w-full">
              <LogoLoop
                logos={companyLogos}
                speed={50}
                logoHeight={35}
                gap={55}
                pauseOnHover={true}
                forceDarkLogos={true}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
