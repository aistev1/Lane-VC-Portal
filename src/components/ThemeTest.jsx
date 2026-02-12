export default function ThemeTest() {
  return (
    <div className="fixed top-4 right-4 z-50 p-6 rounded-lg bg-white dark:bg-gray-900 border-4 border-blue-600 dark:border-yellow-400 shadow-2xl">
      <h2 className="text-2xl font-bold text-black dark:text-white mb-2">
        THEME SYSTEM TEST
      </h2>
      <div className="space-y-2">
        <p className="text-black dark:text-white font-bold">
          ✅ LIGHT MODE = BLUE BORDER
        </p>
        <p className="text-black dark:text-white font-bold">
          ✅ DARK MODE = YELLOW BORDER
        </p>
        <div className="mt-4 p-3 bg-gray-100 dark:bg-gray-800 rounded">
          <p className="text-sm text-gray-700 dark:text-gray-300">
            Inner box should also change colors
          </p>
        </div>
      </div>
    </div>
  );
}
