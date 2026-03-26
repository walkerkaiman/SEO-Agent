function getTodayDateString() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function maxDate(dateStrings) {
  if (!dateStrings.length) {
    return null;
  }

  return [...dateStrings].sort().at(-1);
}

module.exports = {
  addDays,
  getTodayDateString,
  maxDate,
};
