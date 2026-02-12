// Investment Breakdown Section Component
// This component displays the investment breakdown UI for the InvestorCRUD form

export const BreakdownSection = ({
  formData,
  allCompanies,
  updateBreakdownAmount,
  removeFromBreakdown,
  getTotalBreakdownAmount,
  getBreakdownValidation,
}) => {
  if (parseFloat(formData.amount_invested) <= 0) {
    return null;
  }

  const validation = getBreakdownValidation();

  return (
    <div className="bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-gray-700 rounded-lg p-4 col-span-1 md:col-span-2">
      <h3 className="text-[#D6A354] font-semibold mb-4 flex items-center gap-2">
        <span>💰 Break Down Investment Across Companies</span>
      </h3>

      {/* Breakdown Items */}
      <div className="space-y-3 mb-4">
        {Object.entries(formData.companyBreakdown || {}).map(([companyId, amount]) => {
          const company = allCompanies.find((c) => c.id === companyId);
          return (
            <div
              key={companyId}
              className="flex items-center gap-2 bg-white dark:bg-black p-3 rounded-lg border border-gray-300 dark:border-gray-700"
            >
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {company ? company.name : companyId}
                </p>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={amount}
                  onChange={(e) => updateBreakdownAmount(companyId, e.target.value)}
                  className="w-full mt-1 rounded-md p-2 bg-gray-100 dark:bg-gray-800 text-black dark:text-white border border-gray-300 dark:border-gray-700 text-sm"
                  placeholder="Amount ($)"
                />
              </div>
              <button
                type="button"
                onClick={() => removeFromBreakdown(companyId)}
                className="px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md text-sm font-medium transition"
              >
                Remove
              </button>
            </div>
          );
        })}
      </div>

      {/* Add Company Dropdown */}
      <div className="flex gap-2 items-end mb-4">
        <select
          value=""
          onChange={(e) => {
            const companyId = e.target.value;
            if (companyId && !formData.companyBreakdown[companyId]) {
              updateBreakdownAmount(companyId, '');
            }
          }}
          className="flex-1 rounded-md p-2 bg-white dark:bg-black text-black dark:text-white border border-gray-300 dark:border-gray-700 text-sm"
        >
          <option value="">Add company to breakdown...</option>
          {allCompanies
            .filter((c) => !Object.keys(formData.companyBreakdown || {}).includes(c.id))
            .map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
        </select>
      </div>

      {/* Validation Summary */}
      <div
        className={`p-3 rounded-lg ${
          validation.isValid
            ? 'bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800'
            : 'bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800'
        }`}
      >
        <div className="flex flex-wrap justify-between items-center gap-2 text-sm">
          <span
            className={
              validation.isValid
                ? 'text-green-800 dark:text-green-300'
                : 'text-yellow-800 dark:text-yellow-300'
            }
          >
            <strong>Total:</strong> ${validation.total.toFixed(2)}
          </span>
          <span
            className={
              validation.isValid
                ? 'text-green-800 dark:text-green-300'
                : 'text-yellow-800 dark:text-yellow-300'
            }
          >
            <strong>Expected:</strong> ${validation.expected.toFixed(2)}
          </span>
          {!validation.isValid && (
            <span className="text-red-600 dark:text-red-400 font-medium">
              Difference: ${validation.difference.toFixed(2)}
            </span>
          )}
        </div>
        {validation.isValid && (
          <p className="text-green-700 dark:text-green-300 mt-2 text-sm">
            ✓ Breakdown matches total investment
          </p>
        )}
      </div>
    </div>
  );
};
