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
