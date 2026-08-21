const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function normalizeDate(value) {
  if (!value) return "";
  return value.split("T")[0];
}

function formatMonthYear(dateStr) {
  const [yearStr, monthStr] = dateStr.split("T")[0].split("-");
  return `${MONTHS[Number(monthStr) - 1]} ${yearStr}`;
}

export function formatDateRange(startDate, endDate, options = {}) {
  const { ongoingLabel = "Present" } = options;

  if (!startDate && !endDate) return null;
  if (startDate && !endDate) return `${formatMonthYear(startDate)} — ${ongoingLabel}`;
  if (!startDate && endDate) return formatMonthYear(endDate);
  return `${formatMonthYear(startDate)} — ${formatMonthYear(endDate)}`;
}

export function validateDateRange(startDate, endDate) {
  if (!startDate || !endDate) return null;
  if (startDate >= endDate) return "End date must be later than start date.";
  return null;
}
