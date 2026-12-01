export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

export function getSpent(trip) {
  return (trip.expenses || []).reduce((total, expense) => total + Number(expense.amount || 0), 0);
}

export function getBudgetPercent(trip) {
  if (!Number(trip.budget)) return 0;
  return Math.min(100, Math.round((getSpent(trip) / Number(trip.budget)) * 100));
}
