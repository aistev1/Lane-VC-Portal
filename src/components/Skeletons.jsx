import React from "react";

/* ============================================
   COMPREHENSIVE SKELETON LOADER COMPONENTS
   Theme-aware with automatic light/dark mode
   ============================================ */

// Base skeleton class - uses theme-aware CSS
const shimmer = "skeleton";

/* ============================================
   PAGE-LEVEL SKELETON LOADERS
   ============================================ */

// Generic page skeleton with sidebar
export function PageSkeleton() {
  return (
    <div className="min-h-screen w-full bg-[#FAFAFA] dark:bg-[#0b0b0b] text-[#2C2C2C] dark:text-white">
      <div className="flex flex-col md:flex-row">
        <aside className="w-full md:w-64 p-4 space-y-3">
          <div className={`${shimmer} h-10 w-32`}></div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className={`${shimmer} h-9 w-full`}></div>
          ))}
        </aside>
        <main className="flex-1 p-4 md:p-8 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className={`${shimmer} h-8 w-40`}></div>
            <div className="flex gap-3">
              <div className={`${shimmer} h-10 w-32`}></div>
              <div className={`${shimmer} h-10 w-10 rounded-full`}></div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
          {[...Array(3)].map((_, i) => (
            <WideCardSkeleton key={i} />
          ))}
        </main>
      </div>
    </div>
  );
}

// Home page login skeleton
export function HomePageSkeleton() {
  return (
    <div className="homepage relative min-h-screen w-screen overflow-hidden bg-[#FAFAFA] dark:bg-black">
      <div className="absolute inset-0 bg-black/80 z-5"></div>
      <div className="relative z-20 min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Logo skeleton */}
          <div className="flex flex-col items-center lg:items-end space-y-6">
            <div className={`${shimmer} w-64 h-64 rounded-lg`}></div>
            <div className="space-y-3 w-full max-w-md">
              <div className={`${shimmer} h-12 w-3/4 mx-auto lg:mx-0`}></div>
              <div className={`${shimmer} h-6 w-full`}></div>
              <div className={`${shimmer} h-6 w-5/6`}></div>
            </div>
          </div>
          {/* Login form skeleton */}
          <div className="w-full max-w-md mx-auto">
            <div className="bg-white dark:bg-black/80 backdrop-blur-sm p-8 rounded-2xl border border-gray-200 dark:border-gray-800 space-y-6">
              <div className={`${shimmer} h-8 w-32`}></div>
              <div className="space-y-4">
                <div className={`${shimmer} h-12 w-full rounded-lg`}></div>
                <div className={`${shimmer} h-12 w-full rounded-lg`}></div>
                <div className={`${shimmer} h-12 w-full rounded-lg`}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Dashboard skeleton
export function DashboardSkeleton() {
  return (
    <div className="text-gray-900 dark:text-white space-y-6">
      {/* News feed widget */}
      <div className="bg-white dark:bg-black rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <div className={`${shimmer} h-6 w-32`}></div>
          <div className={`${shimmer} h-5 w-24`}></div>
        </div>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="p-3 rounded-lg border-l-4 border-gray-300">
              <div className={`${shimmer} h-4 w-3/4 mb-2`}></div>
              <div className={`${shimmer} h-3 w-1/2`}></div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white dark:bg-black rounded-2xl p-6 border border-gray-200 dark:border-gray-800 space-y-4">
            <div className={`${shimmer} h-5 w-32`}></div>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 rounded-lg">
                <div className={`${shimmer} h-4 w-20`}></div>
                <div className={`${shimmer} h-4 w-12`}></div>
              </div>
              <div className="flex justify-between items-center p-3 rounded-lg">
                <div className={`${shimmer} h-4 w-20`}></div>
                <div className={`${shimmer} h-4 w-12`}></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Documents table */}
      <div className="bg-white dark:bg-black rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
        <div className={`${shimmer} h-6 w-40 mb-6`}></div>
        <TableSkeleton rows={5} />
      </div>
    </div>
  );
}

// Assets page skeleton
export function AssetsSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-12">
      <div className="lg:col-span-2 space-y-6">
        {/* Stats cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-black p-4 rounded-2xl border border-gray-200 dark:border-gray-800 flex items-center gap-4">
              <div className={`${shimmer} h-12 w-12 rounded-full`}></div>
              <div className="flex-1 space-y-2">
                <div className={`${shimmer} h-3 w-20`}></div>
                <div className={`${shimmer} h-6 w-24`}></div>
              </div>
            </div>
          ))}
        </div>

        {/* Chart */}
        <div className="bg-white dark:bg-black p-6 rounded-2xl border border-gray-200 dark:border-gray-800">
          <div className={`${shimmer} h-6 w-48 mb-4`}></div>
          <div className={`${shimmer} h-64 w-full`}></div>
        </div>

        {/* Portfolio companies */}
        <div className="bg-white dark:bg-black p-6 rounded-2xl border border-gray-200 dark:border-gray-800">
          <div className={`${shimmer} h-6 w-40 mb-4`}></div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center justify-between bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                <div className="flex items-center gap-4">
                  <div className={`${shimmer} h-12 w-12 rounded-lg`}></div>
                  <div className="space-y-2">
                    <div className={`${shimmer} h-4 w-24`}></div>
                    <div className={`${shimmer} h-3 w-32`}></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className={`${shimmer} h-4 w-20`}></div>
                  <div className={`${shimmer} h-3 w-16`}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* News feed sidebar */}
      <div className="bg-white dark:bg-black p-6 rounded-2xl border border-gray-200 dark:border-gray-800 h-fit">
        <div className={`${shimmer} h-6 w-32 mb-6`}></div>
        <div className="space-y-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex gap-4 pb-6 border-b border-gray-200 dark:border-gray-800 last:border-0">
              <div className={`${shimmer} h-12 w-12 rounded-lg flex-shrink-0`}></div>
              <div className="flex-1 space-y-2">
                <div className={`${shimmer} h-4 w-full`}></div>
                <div className={`${shimmer} h-3 w-20`}></div>
                <div className={`${shimmer} h-3 w-24`}></div>
              </div>
            </div>
          ))}
        </div>
        <div className={`${shimmer} h-10 w-full mt-6 rounded-lg`}></div>
      </div>
    </div>
  );
}

// Profile page skeleton
export function ProfileSkeleton() {
  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-black text-gray-900 dark:text-white p-8 rounded-3xl shadow-lg mt-8 mb-8">
      <div className={`${shimmer} h-8 w-48 mb-8`}></div>
      
      {/* Profile header */}
      <div className="flex items-center gap-6 mb-8 pb-6 border-b border-gray-200 dark:border-gray-700">
        <div className={`${shimmer} h-28 w-28 rounded-full`}></div>
        <div className="flex-1 space-y-3">
          <div className={`${shimmer} h-6 w-48`}></div>
          <div className={`${shimmer} h-4 w-64`}></div>
        </div>
      </div>

      {/* Personal info section */}
      <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 mb-6">
        <div className={`${shimmer} h-6 w-40 mb-4`}></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="space-y-2">
              <div className={`${shimmer} h-4 w-24`}></div>
              <div className={`${shimmer} h-12 w-full rounded-lg`}></div>
            </div>
          ))}
        </div>
      </div>

      {/* Investment overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6">
            <div className={`${shimmer} h-6 w-40 mb-4`}></div>
            <div className="space-y-3">
              {[...Array(3)].map((_, j) => (
                <div key={j} className="flex justify-between items-center p-3 rounded-lg">
                  <div className={`${shimmer} h-4 w-24`}></div>
                  <div className={`${shimmer} h-4 w-16`}></div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Settings page skeleton
export function SettingsSkeleton() {
  return (
    <div className="text-gray-900 dark:text-white mt-12">
      <div className="bg-white dark:bg-black rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
        <div className="flex justify-between items-center mb-6">
          <div className={`${shimmer} h-4 w-64`}></div>
          <div className={`${shimmer} h-10 w-32 rounded-lg`}></div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-gray-200 dark:border-gray-800 pb-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className={`${shimmer} h-10 w-24`}></div>
          ))}
        </div>

        {/* Settings content */}
        <div className="space-y-6">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="space-y-2">
              <div className={`${shimmer} h-5 w-32`}></div>
              <div className={`${shimmer} h-12 w-full rounded-lg`}></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Notifications page skeleton
export function NotificationsSkeleton() {
  return (
    <div className="text-gray-900 dark:text-white mt-12">
      <div className="bg-white dark:bg-black rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
        <div className="flex justify-between items-center mb-6">
          <div className={`${shimmer} h-6 w-40`}></div>
          <div className={`${shimmer} h-10 w-40 rounded-lg`}></div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-4 mb-6 border-b border-gray-200 dark:border-gray-800 pb-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className={`${shimmer} h-10 w-20`}></div>
          ))}
        </div>

        {/* Notifications list */}
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-start gap-4 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className={`${shimmer} h-12 w-12 rounded-full flex-shrink-0`}></div>
              <div className="flex-1 space-y-2">
                <div className={`${shimmer} h-4 w-3/4`}></div>
                <div className={`${shimmer} h-3 w-1/2`}></div>
              </div>
              <div className={`${shimmer} h-8 w-8 rounded`}></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================
   COMPONENT-LEVEL SKELETON LOADERS
   ============================================ */

// Standard card skeleton
export function CardSkeleton() {
  return (
    <div className="bg-white dark:bg-black border border-gray-200 dark:border-gray-800 rounded-2xl p-4 space-y-3 shadow-sm">
      <div className={`${shimmer} h-5 w-24`}></div>
      <div className="space-y-2">
        <div className={`${shimmer} h-4 w-full`}></div>
        <div className={`${shimmer} h-4 w-3/4`}></div>
        <div className={`${shimmer} h-4 w-2/3`}></div>
      </div>
      <div className="flex gap-2">
        <div className={`${shimmer} h-8 w-20`}></div>
        <div className={`${shimmer} h-8 w-16`}></div>
      </div>
    </div>
  );
}

// Wide card skeleton
export function WideCardSkeleton() {
  return (
    <div className="bg-white dark:bg-black border border-gray-200 dark:border-gray-800 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4">
      <div className="flex items-center gap-3">
        <div className={`${shimmer} h-10 w-10 rounded-full`}></div>
        <div className="flex-1 space-y-2">
          <div className={`${shimmer} h-4 w-32`}></div>
          <div className={`${shimmer} h-4 w-48`}></div>
        </div>
        <div className={`${shimmer} h-8 w-20`}></div>
      </div>
      <div className="space-y-2">
        <div className={`${shimmer} h-4 w-full`}></div>
        <div className={`${shimmer} h-4 w-11/12`}></div>
        <div className={`${shimmer} h-4 w-5/6`}></div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className={`${shimmer} h-8 w-full rounded-lg`}></div>
        ))}
      </div>
    </div>
  );
}

// Content skeleton (grid of cards)
export function ContentSkeleton({ cards = 3, wide = 2 }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[...Array(cards)].map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
      {[...Array(wide)].map((_, i) => (
        <WideCardSkeleton key={i} />
      ))}
    </div>
  );
}

// Table skeleton
export function TableSkeleton({ rows = 5, cols = 6 }) {
  return (
    <div className="bg-white dark:bg-black border border-gray-200 dark:border-gray-800 rounded-2xl p-4 shadow-sm">
      <div className={`${shimmer} h-6 w-32 mb-4`}></div>
      <div className="space-y-3">
        {/* Header */}
        <div className="grid gap-3 items-center" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {[...Array(cols)].map((_, j) => (
            <div key={j} className={`${shimmer} h-4 w-full rounded`}></div>
          ))}
        </div>
        {/* Rows */}
        {[...Array(rows)].map((_, i) => (
          <div key={i} className="grid gap-3 items-center" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {[...Array(cols)].map((_, j) => (
              <div key={j} className={`${shimmer} h-4 w-full rounded`}></div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// List skeleton
export function ListSkeleton({ count = 3 }) {
  return (
    <div className="space-y-3">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <div className={`${shimmer} h-10 w-10 rounded-full`}></div>
          <div className="flex-1 space-y-2">
            <div className={`${shimmer} h-4 w-1/2`}></div>
            <div className={`${shimmer} h-4 w-2/3`}></div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Form skeleton
export function FormSkeleton({ fields = 4 }) {
  return (
    <div className="space-y-4">
      {[...Array(fields)].map((_, i) => (
        <div key={i} className="space-y-2">
          <div className={`${shimmer} h-4 w-24`}></div>
          <div className={`${shimmer} h-12 w-full rounded-lg`}></div>
        </div>
      ))}
      <div className="flex gap-3 pt-4">
        <div className={`${shimmer} h-10 w-32 rounded-lg`}></div>
        <div className={`${shimmer} h-10 w-24 rounded-lg`}></div>
      </div>
    </div>
  );
}

// Chart skeleton
export function ChartSkeleton({ height = 64 }) {
  return (
    <div className="bg-white dark:bg-black p-6 rounded-2xl border border-gray-200 dark:border-gray-800">
      <div className={`${shimmer} h-6 w-48 mb-4`}></div>
      <div className={`${shimmer} rounded-lg`} style={{ height: `${height * 0.25}rem` }}></div>
    </div>
  );
}

// Stats card skeleton
export function StatsCardSkeleton() {
  return (
    <div className="bg-white dark:bg-black p-4 rounded-2xl border border-gray-200 dark:border-gray-800 flex items-center gap-4">
      <div className={`${shimmer} h-12 w-12 rounded-full`}></div>
      <div className="flex-1 space-y-2">
        <div className={`${shimmer} h-3 w-20`}></div>
        <div className={`${shimmer} h-6 w-24`}></div>
      </div>
    </div>
  );
}

// Header skeleton
export function HeaderSkeleton() {
  return (
    <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
      <div className={`${shimmer} h-8 w-40`}></div>
      <div className="flex gap-3">
        <div className={`${shimmer} h-10 w-32 rounded-lg`}></div>
        <div className={`${shimmer} h-10 w-10 rounded-full`}></div>
      </div>
    </div>
  );
}

// Sidebar skeleton
export function SidebarSkeleton() {
  return (
    <div className="w-64 p-4 space-y-3 border-r border-gray-200 dark:border-gray-800">
      <div className={`${shimmer} h-10 w-32 mb-6`}></div>
      {[...Array(6)].map((_, i) => (
        <div key={i} className={`${shimmer} h-10 w-full rounded-lg`}></div>
      ))}
    </div>
  );
}

// Admin table row skeleton
export function AdminTableRowSkeleton() {
  return (
    <div className="grid grid-cols-5 gap-4 p-4 border-b border-gray-200 dark:border-gray-700">
      <div className={`${shimmer} h-4 w-full`}></div>
      <div className={`${shimmer} h-4 w-full`}></div>
      <div className={`${shimmer} h-4 w-full`}></div>
      <div className={`${shimmer} h-4 w-full`}></div>
      <div className="flex gap-2">
        <div className={`${shimmer} h-8 w-16 rounded`}></div>
        <div className={`${shimmer} h-8 w-16 rounded`}></div>
      </div>
    </div>
  );
}

// Modal skeleton
export function ModalSkeleton() {
  return (
    <div className="bg-white dark:bg-black p-6 rounded-2xl border border-gray-200 dark:border-gray-800 max-w-lg">
      <div className={`${shimmer} h-6 w-48 mb-4`}></div>
      <div className="space-y-4">
        <div className={`${shimmer} h-4 w-full`}></div>
        <div className={`${shimmer} h-4 w-5/6`}></div>
        <div className={`${shimmer} h-4 w-4/6`}></div>
      </div>
      <div className="flex gap-3 mt-6">
        <div className={`${shimmer} h-10 w-24 rounded-lg`}></div>
        <div className={`${shimmer} h-10 w-24 rounded-lg`}></div>
      </div>
    </div>
  );
}

// News item skeleton
export function NewsItemSkeleton() {
  return (
    <div className="bg-white dark:bg-black border border-gray-200 dark:border-gray-700 rounded-xl p-4">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-start gap-3 flex-1">
          <div className={`${shimmer} h-10 w-10 rounded-lg`}></div>
          <div className="flex-1 space-y-2">
            <div className={`${shimmer} h-5 w-3/4`}></div>
            <div className={`${shimmer} h-3 w-1/2`}></div>
          </div>
        </div>
        <div className={`${shimmer} h-6 w-20 rounded-full`}></div>
      </div>
      <div className="space-y-2 mt-3">
        <div className={`${shimmer} h-4 w-full`}></div>
        <div className={`${shimmer} h-4 w-5/6`}></div>
      </div>
    </div>
  );
}

// Document list skeleton
export function DocumentListSkeleton({ count = 5 }) {
  return (
    <div className="space-y-3">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="flex items-center justify-between p-4 bg-white dark:bg-black rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 flex-1">
            <div className={`${shimmer} h-10 w-10 rounded`}></div>
            <div className="space-y-2 flex-1">
              <div className={`${shimmer} h-4 w-48`}></div>
              <div className={`${shimmer} h-3 w-32`}></div>
            </div>
          </div>
          <div className={`${shimmer} h-9 w-24 rounded-lg`}></div>
        </div>
      ))}
    </div>
  );
}

// Investment card skeleton
export function InvestmentCardSkeleton() {
  return (
    <div className="bg-white dark:bg-black p-6 rounded-2xl border border-gray-200 dark:border-gray-800">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`${shimmer} h-12 w-12 rounded-lg`}></div>
          <div className="space-y-2">
            <div className={`${shimmer} h-5 w-32`}></div>
            <div className={`${shimmer} h-3 w-24`}></div>
          </div>
        </div>
        <div className={`${shimmer} h-6 w-16`}></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="space-y-2">
            <div className={`${shimmer} h-3 w-20`}></div>
            <div className={`${shimmer} h-5 w-16`}></div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Suspense fallback component
export function SuspenseFallback() {
  return <PageSkeleton />;
}

export default PageSkeleton;
