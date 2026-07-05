// ═══════════════════════════════════════════════════════════════
// performanceUtility.js  — HR Performance Calculation Engine
//
// FORMULA CHAIN (must be consistent across frontend + backend):
//
//   Daily%   = (morningAvg + afternoonAvg) / 2
//              → if only one slot exists, use that slot's value
//              → if no slot data, daily% = 0
//
//   Weekly%  = Σ(daily%) ÷ totalWorkingDaysInWeek
//              → missing days count as 0  (NOT skipped)
//              → denominator = ALL working days in the week range
//
//   Monthly% = Σ(daily%) ÷ totalWorkingDaysInMonth
//              → ALWAYS use backend value directly
//              → NEVER average weekly% on frontend (partial weeks distort)
//
//   Yearly%  = Σ(monthlyPerf%) ÷ monthsWithData
//
// Working Day Rules:
//   ✅ Monday–Saturday = working (except 3rd Saturday)
//   ❌ All Sundays excluded
//   ❌ 3rd Saturday of every month excluded
// ═══════════════════════════════════════════════════════════════

// ─────────────────────────────────────────────
// WORKING DAY HELPERS
// ─────────────────────────────────────────────

export const isSunday = (d) => new Date(d).getDay() === 0;

export const isThirdSaturday = (date) => {
  const d = new Date(date);
  if (d.getDay() !== 6) return false;
  let satCount = 0;
  for (let day = 1; day <= d.getDate(); day++) {
    if (new Date(d.getFullYear(), d.getMonth(), day).getDay() === 6) satCount++;
  }
  return satCount === 3;
};

export const isWorkingDay = (d) => {
  const date = new Date(d);
  return !isSunday(date) && !isThirdSaturday(date);
};

/**
 * Count working days between two dates (inclusive).
 * Used for display and as the denominator in weekly/monthly calc.
 */
export const countWorkingDays = (startDate, endDate) => {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);
  let count = 0;
  const cur = new Date(start);
  while (cur <= end) {
    if (isWorkingDay(cur)) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
};

// ─────────────────────────────────────────────
// DAILY PERFORMANCE
//
// Input:  { morning: number|null, afternoon: number|null }
// Output: number (0–100)
//
// Rules:
//   • Both slots present  → (morning + afternoon) / 2
//   • Only one slot       → use that slot's value
//   • No slots / non-working day → 0
// ─────────────────────────────────────────────

export const calcDailyPerformance = ({ morning = null, afternoon = null } = {}) => {
  const m = morning   != null ? Number(morning)   : null;
  const a = afternoon != null ? Number(afternoon) : null;

  if (m !== null && a !== null) return Math.round((m + a) / 2 * 10) / 10;
  if (m !== null) return Math.round(m * 10) / 10;
  if (a !== null) return Math.round(a * 10) / 10;
  return 0;
};

// ─────────────────────────────────────────────
// WEEKLY PERFORMANCE
//
// Input:
//   dailyScores  — array of { date: string, score: number }
//                  only working days with actual data
//   weekStart    — ISO date string
//   weekEnd      — ISO date string
//
// Output: number (0–100), rounded to 1 decimal
//
// Formula: Σ(daily%) ÷ totalWorkingDaysInWeek
//   • denominator = ALL working days in [weekStart, weekEnd]
//   • days without data count as 0 in the numerator
// ─────────────────────────────────────────────

export const calcWeeklyPerformance = (dailyScores = [], weekStart, weekEnd) => {
  const totalWorkingDays = countWorkingDays(weekStart, weekEnd);
  if (totalWorkingDays === 0) return 0;

  const scoreMap = {};
  for (const { date, score } of dailyScores) {
    scoreMap[date] = Number(score) || 0;
  }

  // Sum scores for every working day in the week; missing days = 0
  let sum = 0;
  const cur = new Date(weekStart);
  cur.setHours(0, 0, 0, 0);
  const end = new Date(weekEnd);
  end.setHours(0, 0, 0, 0);

  while (cur <= end) {
    if (isWorkingDay(cur)) {
      const iso = cur.toISOString().split("T")[0];
      sum += scoreMap[iso] || 0;
    }
    cur.setDate(cur.getDate() + 1);
  }

  return Math.round((sum / totalWorkingDays) * 10) / 10;
};

// ─────────────────────────────────────────────
// MONTHLY PERFORMANCE
//
// ⚠️  ALWAYS use the backend-computed value.
//     This frontend helper is for display/verification ONLY.
//
// Formula: Σ(daily%) ÷ totalWorkingDaysInMonth
//   • denominator = ALL working days in the full calendar month
//   • partial weeks at month boundaries handled correctly
//     because we divide by month working days, not week count
//
// DO NOT average weekly percentages — partial weeks at the
// start/end of a month have fewer working days, making the
// weekly% disproportionately large or small.
// ─────────────────────────────────────────────

export const calcMonthlyPerformance = (dailyScores = [], year, month) => {
  const monthStart = new Date(year, month, 1);
  const monthEnd   = new Date(year, month + 1, 0); // last day of month
  const totalWorkingDays = countWorkingDays(monthStart, monthEnd);
  if (totalWorkingDays === 0) return 0;

  const sum = dailyScores.reduce((acc, { score }) => acc + (Number(score) || 0), 0);
  return Math.round((sum / totalWorkingDays) * 10) / 10;
};

// ─────────────────────────────────────────────
// YEARLY PERFORMANCE
//
// Formula: Σ(monthlyPerf%) ÷ monthsWithData
//   • Only months that have at least one day of data are counted
// ─────────────────────────────────────────────

export const calcYearlyPerformance = (monthlyScores = []) => {
  const withData = monthlyScores.filter((s) => (Number(s) || 0) > 0);
  if (!withData.length) return 0;
  const sum = withData.reduce((acc, s) => acc + Number(s), 0);
  return Math.round((sum / withData.length) * 10) / 10;
};

// ─────────────────────────────────────────────
// KPI RATING
// ─────────────────────────────────────────────

export const getKpiRating = (score) => {
  const s = Number(score) || 0;
  if (s >= 90) return { rating: "Excellent",        emoji: "🏆", tier: "excellent", color: "#15803d", bg: "#dcfce7", border: "#86efac" };
  if (s >= 75) return { rating: "Good",              emoji: "👍", tier: "good",      color: "#1d4ed8", bg: "#dbeafe", border: "#93c5fd" };
  if (s >= 60) return { rating: "Average",           emoji: "📊", tier: "average",   color: "#d97706", bg: "#fef3c7", border: "#fcd34d" };
  return             { rating: "Needs Improvement",  emoji: "⚠️", tier: "low",      color: "#dc2626", bg: "#fee2e2", border: "#fca5a5" };
};

// ─────────────────────────────────────────────
// WEEK STRUCTURE BUILDER
// Generates week objects for a given year/month.
// Used by both TLReports and PerformanceDashboard.
// ─────────────────────────────────────────────

const toISO   = (d) => d.toISOString().split("T")[0];
const toShort = (d) => d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
const toDayName = (d) => d.toLocaleDateString("en-IN", { weekday: "short" });

export const getMonthWeeks = (year, month) => {
  const firstDay = new Date(year, month, 1);
  const lastDay  = new Date(year, month + 1, 0);
  const today    = new Date();
  today.setHours(0, 0, 0, 0);

  const weeks = [];
  let weekNum = 1;

  // Start from Monday of the week containing the 1st
  let weekStart = new Date(firstDay);
  const dow = weekStart.getDay();
  if (dow !== 1) weekStart.setDate(weekStart.getDate() + (dow === 0 ? -6 : 1 - dow));

  while (weekStart <= lastDay) {
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    // Clamp to month boundaries
    const clampedStart = weekStart < firstDay ? new Date(firstDay) : new Date(weekStart);
    const clampedEnd   = weekEnd   > lastDay  ? new Date(lastDay)  : new Date(weekEnd);

    // Day chips for UI display
    const chips = [];
    const cur = new Date(clampedStart);
    while (cur <= clampedEnd) {
      const d = new Date(cur);
      chips.push({
        label:      toShort(d),
        dayName:    toDayName(d),
        isoDate:    toISO(d),
        isWorking:  isWorkingDay(d),
        isSunday:   isSunday(d),
        isThirdSat: isThirdSaturday(d),
        isToday:    d.getTime() === today.getTime(),
      });
      cur.setDate(cur.getDate() + 1);
    }

    const workingDays = countWorkingDays(clampedStart, clampedEnd);

    weeks.push({
      weekNum,
      label:        `Week ${weekNum}`,
      start:        toISO(clampedStart),
      end:          toISO(clampedEnd),
      startDisplay: clampedStart.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      endDisplay:   clampedEnd.toLocaleDateString("en-IN",   { day: "2-digit", month: "short", year: "numeric" }),
      chips,
      isCurrent:    today >= clampedStart && today <= clampedEnd,
      workingDays,
      // weeklyPerformance is populated by the backend / fetchAll
      weeklyPerformance: 0,
    });

    weekStart = new Date(weekEnd);
    weekStart.setDate(weekStart.getDate() + 1);
    weekNum++;
  }

  return weeks;
};

// ─────────────────────────────────────────────
// VERIFY: Quick sanity-check (dev use only)
//
// Example:
//   import { verifyCalc } from "./performanceUtility";
//   verifyCalc();
// ─────────────────────────────────────────────

export const verifyCalc = () => {
  // Daily
  console.assert(calcDailyPerformance({ morning: 80, afternoon: 60 }) === 70, "Daily both slots");
  console.assert(calcDailyPerformance({ morning: 90 })                === 90, "Daily morning only");
  console.assert(calcDailyPerformance({})                             === 0,  "Daily no data");

  // Weekly — 5 working days, scores: 80,70,90,0,60 → sum=300, ÷5=60
  const mon = "2025-01-06"; // Monday
  const fri = "2025-01-10"; // Friday
  const dailyScores = [
    { date: "2025-01-06", score: 80 },
    { date: "2025-01-07", score: 70 },
    { date: "2025-01-08", score: 90 },
    // 2025-01-09 missing = 0
    { date: "2025-01-10", score: 60 },
  ];
  const weekly = calcWeeklyPerformance(dailyScores, mon, fri);
  // working days Mon-Fri = 5 (assume not 3rd Saturday issue), sum=80+70+90+0+60=300, 300÷5=60
  console.assert(weekly === 60, `Weekly calc expected 60, got ${weekly}`);

  console.log("✅ performanceUtility verifyCalc passed");
};