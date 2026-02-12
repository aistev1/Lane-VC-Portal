import React, { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { authAPI } from "../services/api";
import { PageSkeleton } from "../components/Skeletons";

/*Contract:
- Props:
  - allowedRoles?: array of roles (e.g., ['admin'])
  - redirectTo?: string path when blocked (default '/')
  - requiresInvestor?: boolean to allow investor-only pages
- Behavior:
  - Validates session via backend /auth/user
  - Applies role/investor checks
  - Falls back to redirect when not allowed */

export default function ProtectedRoute({
  allowedRoles,
  redirectTo = "/",
  requiresInvestor = false,
}) {
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [role, setRole] = useState(localStorage.getItem("role") || "user");

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("accessToken");
    console.log("ProtectedRoute: Checking auth, token present:", !!token);

    // quick exit if no token at all
    if (!token) {
      console.log("ProtectedRoute: No token, not allowed");
      setAllowed(false);
      setLoading(false);
      return;
    }

    // lightweight cache to avoid redundant /auth/user calls on every navigation
    const cachedRaw = sessionStorage.getItem("cachedUser");
    const cached = cachedRaw ? JSON.parse(cachedRaw) : null;
    const cacheAgeMs = cached?.cachedAt
      ? Date.now() - cached.cachedAt
      : Infinity;
    const cacheIsFresh = cacheAgeMs < 2 * 60 * 1000; // 2 minutes
    if (cacheIsFresh && cached?.user) {
      applyUser(cached.user);
      return;
    }

    const verify = async () => {
      setLoading(true);
      console.log("ProtectedRoute: Calling authAPI.getUser()");
      try {
        const { user, profile } = await authAPI.getUser();
        console.log(
          "ProtectedRoute: getUser success, user:",
          user,
          "profile:",
          profile
        );
        applyUser(user, profile);
        if (active) {
          sessionStorage.setItem(
            "cachedUser",
            JSON.stringify({ user, profile, cachedAt: Date.now() })
          );
        }
      } catch (error) {
        console.error("Auth verification failed:", error);
        console.log("ProtectedRoute: getUser failed, using cache if available");
        if (cached?.user) {
          applyUser(cached.user, cached.profile);
        } else if (active) {
          setAllowed(false);
          setLoading(false);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    verify();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowedRoles, requiresInvestor]);

  function applyUser(user, profile) {
    console.log(
      "ProtectedRoute: applyUser called with user:",
      user,
      "profile:",
      profile
    );
    if (!user) {
      console.log("ProtectedRoute: No user, not allowed");
      setAllowed(false);
      setLoading(false);
      return;
    }

    // Prefer server-returned profile.role (authoritative), then JWT metadata, then cached role.
    const resolvedRole =
      profile?.role ||
      user?.app_metadata?.role ||
      user?.user_metadata?.role ||
      role;
    const isInvestorFlag =
      user?.app_metadata?.is_investor ||
      user?.user_metadata?.is_investor ||
      localStorage.getItem("adminIsInvestor") === "true";

    console.log(
      "ProtectedRoute: resolvedRole:",
      resolvedRole,
      "isInvestorFlag:",
      isInvestorFlag,
      "requiresInvestor:",
      requiresInvestor,
      "allowedRoles:",
      allowedRoles
    );

    // Persist the latest role for downstream UI
    localStorage.setItem("role", resolvedRole || "user");
    localStorage.setItem("auth", "true");
    localStorage.setItem("loggedIn", "true");

    let ok = true;
    if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
      ok = allowedRoles.includes(resolvedRole);
      console.log("ProtectedRoute: role check, ok:", ok);
    }

    if (requiresInvestor) {
      const isInvestor =
        resolvedRole === "investor" ||
        resolvedRole === "user" ||
        (resolvedRole === "admin" && isInvestorFlag === true);
      ok = ok && isInvestor;
      console.log(
        "ProtectedRoute: investor check, isInvestor:",
        isInvestor,
        "ok:",
        ok
      );
    }

    console.log("ProtectedRoute: final ok:", ok);
    setRole(resolvedRole || "user");
    setAllowed(ok);
  }

  if (loading) return <PageSkeleton />;

  if (!allowed) {
    // Role mismatch: send user to their respective home
    if (role === "admin" && redirectTo === "/")
      return <Navigate to="/admin" replace />;
    if (role === "user" && redirectTo === "/")
      return <Navigate to="/" replace />;
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}

// src/routes/ProtectedRoute.jsx
/*import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { supabase } from '../utils/supabase';

/*
 Props:
 - requiresInvestor (boolean): if true require user to have investor flag
 - allowedRoles (array of strings): optional allowed roles (checks JWT claim user_role)
 - redirectTo (string): path to redirect if not allowed

export default function ProtectedRoute({ requiresInvestor = false, allowedRoles = null, redirectTo = '/' }) {
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      setLoading(true);
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) {
        console.error('Auth session error:', error);
        if (mounted) { setAllowed(false); setLoading(false); }
        return;
      }

      const user = session?.user ?? null;
      if (!user) {
        if (mounted) { setAllowed(false); setLoading(false); }
        return;
      }

      // Check JWT claims for roles/custom flags
      // Example: custom claim "user_role" or "is_investor"
      const jwt = session.access_token;
      let payload = null;
      try {
        // decode JWT payload (no external libs) — split by '.' and base64 decode
        const parts = jwt.split('.');
        payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      } catch (e) {
        console.warn('Failed to decode JWT:', e);
      }

      // Default allow if authenticated
      let isAllowed = true;

      if (requiresInvestor) {
        // Check a claim or metadata field. Adjust according to how you store this flag.
        // Try claim 'is_investor' then fallback to user.user_metadata.is_investor
        const claimInvestor = payload?.is_investor ?? payload?.user_metadata?.is_investor;
        const metaInvestor = user.user_metadata?.is_investor;
        isAllowed = Boolean(claimInvestor ?? metaInvestor);
      }

      if (allowedRoles && Array.isArray(allowedRoles) && allowedRoles.length > 0) {
        // Check claim 'user_role' or metadata user_metadata.role
        const claimRole = payload?.user_role;
        const metaRole = user.user_metadata?.role;
        const role = claimRole ?? metaRole;
        isAllowed = isAllowed && allowedRoles.includes(role);
      }

      if (mounted) {
        setAllowed(Boolean(isAllowed));
        setLoading(false);
      }
    }

    checkSession();

    // Subscribe to auth changes so UI updates on sign in/out
    const { data: subscription } = supabase.auth.onAuthStateChange(() => {
      checkSession();
    });

    return () => {
      mounted = false;
      subscription?.subscription?.unsubscribe?.();
    };
  }, [requiresInvestor, allowedRoles]);

  if (loading) return <div>Loading...</div>;

  return allowed ? <Outlet /> : <Navigate to={redirectTo} replace />;
}*/
