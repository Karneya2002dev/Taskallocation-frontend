import React, { useEffect, useState ,useRef} from 'react';
import axios from 'axios';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from 'recharts';
import {
  Users, TrendingUp, CheckCircle2, Zap,
  BarChart2, Layers, Award, ChevronUp, Calendar, Shield, User,
  Star, AlertTriangle, CheckCircle, TrendingDown,
} from 'lucide-react';

const API_BASE = 'http://localhost:5000';

// ── Constants & Utilities ────────────────────────────────────────

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

const calcMonthlyFromWeeks = (weeks = [], totalWeeks) => {
  if (!weeks.length) return 0;
  const divisor = totalWeeks || weeks.length; // fallback to weeks.length if backend doesn't send it
  const sum = weeks.reduce((s, w) => s + (w.weeklyPerformance || 0), 0);
  return Math.round(sum / divisor);
};

const getKpiRating = (score) => {
  const s = Number(score) || 0;

  if (s >= 90) {
    return {
      rating: 'Excellent',
      icon: Award,
      color: '#15803d',
      bg: '#dcfce7',
      border: '#86efac',
    };
  }

  if (s >= 75) {
    return {
      rating: 'Good',
      icon: TrendingUp,
      color: '#1d4ed8',
      bg: '#dbeafe',
      border: '#93c5fd',
    };
  }

  if (s >= 60) {
    return {
      rating: 'Average',
      icon: BarChart2,
      color: '#d97706',
      bg: '#fef3c7',
      border: '#fcd34d',
    };
  }

  return {
    rating: 'Needs Improvement',
    icon: AlertTriangle,
    color: '#dc2626',
    bg: '#fee2e2',
    border: '#fca5a5',
  };
};

// ── Design Tokens ────────────────────────────────────────────────

// const C = {
//   navy:    '#1a2035',
//   navy2:   '#252d45',
//   blue:    '#4f8ef7',
//   indigo:  '#6366f1',
//   border:  '#e2e8f0',
//   surface: '#f8fafc',
//   muted:   '#94a3b8',
//   text:    '#0f172a',
//   text2:   '#475569',
// };

const C = {
  navy:    '#0f172a',   // primary headings
  navy2:   '#1e293b',

  blue:    '#2563eb',
  indigo:  '#4f46e5',

  border:  '#dbe3ee',
  surface: '#ffffff',

  text:    '#111827',   // main text
  text2:   '#334155',   // secondary text
  muted:   '#334155',   // muted but readable
  soft:    '#475569',   // helper text
};

const card = {
  background: '#fff',
  border: `1px solid ${C.border}`,
  borderRadius: 16,
  boxShadow: '0 1px 8px rgba(0,0,0,0.05)',
};

const pill = (bg, color, border) => ({
display: 'inline-flex',
alignItems: 'center',
gap: 6,
  padding: '3px 10px', borderRadius: 100,
  fontSize: 12, fontWeight: 700,
  background: bg, color, border: `1px solid ${border}`,
  flexShrink: 0,
});

const miniBar = (pct, gradient) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
    <div style={{ width: 80, height: 6, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden', flexShrink: 0 }}>
      <div style={{ height: '100%', width: `${Math.min(pct, 100)}%`, background: gradient, borderRadius: 99 }} />
    </div>
    <span style={{ fontSize: 14, fontWeight: 800, color: C.text, minWidth: 36 }}>{pct}%</span>
  </div>
);

// ── Gradients ────────────────────────────────────────────────────

const GRADIENTS = {
  blue:   'linear-gradient(135deg,#4f8ef7,#6366f1)',
  amber:  'linear-gradient(135deg,#f59e0b,#f97316)',
  teal:   'linear-gradient(135deg,#10b981,#14b8a6)',
  green:  'linear-gradient(135deg,#22c55e,#10b981)',
  violet: 'linear-gradient(135deg,#8b5cf6,#a855f7)',
};

// ── Stat Card ────────────────────────────────────────────────────

const StatCard = ({ label, value, trend, badge, icon: Icon, gradientKey }) => {
  const grad = GRADIENTS[gradientKey] || GRADIENTS.blue;
  return (
    <div
      style={{ ...card, padding: '20px', position: 'relative', overflow: 'hidden', transition: 'transform 0.18s, box-shadow 0.18s', cursor: 'default' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.10)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 1px 8px rgba(0,0,0,0.05)'; }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: grad, borderRadius: '16px 16px 0 0' }} />
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14, marginTop: 4 }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: grad, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon size={18} color="#fff" strokeWidth={2} />
        </div>
        {trend && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 10, fontWeight: 700, color: '#059669', background: '#ecfdf5', padding: '3px 8px', borderRadius: 100 }}>
            <ChevronUp size={10} /> {trend}
          </span>
        )}
        {badge && !trend && (
          <span style={{ fontSize: 10, fontWeight: 700, color: C.blue, background: '#eff6ff', padding: '3px 8px', borderRadius: 100 }}>
            {badge}
          </span>
        )}
      </div>
      <p style={{ fontSize: 12, fontWeight: 700, color: C.text2, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>
        {label}
      </p>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
        <h3 style={{ fontSize: 26, fontWeight: 800, color: C.navy, lineHeight: 1, margin: 0 }}>{value}</h3>
        {badge && trend && (
          <span style={{ fontSize: 10, fontWeight: 700, color: C.blue, background: '#eff6ff', padding: '2px 7px', borderRadius: 100, flexShrink: 0 }}>
            {badge}
          </span>
        )}
      </div>
    </div>
  );
};

// ── Task Row ─────────────────────────────────────────────────────

const TaskRow = ({ color, label, value, subValue }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f8fafc' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0 }} />
      <span style={{ fontSize: 13, fontWeight: 600, color: C.text2 }}>{label}</span>
    </div>
    {subValue !== undefined ? (
      <div style={{ display: 'flex', gap: 4, fontWeight: 700, fontSize: 12 }}>
        <span style={{ color: C.blue }}>{subValue[0]}</span>
        <span style={{ color: '#cbd5e1' }}>/</span>
        <span style={{ color: C.muted }}>{subValue[1]}</span>
      </div>
    ) : (
      <span style={{ fontWeight: 800, fontSize: 15, color: value === 0 ? '#cbd5e1' : C.navy }}>{value}</span>
    )}
  </div>
);

// ── Deadline Adj Row ─────────────────────────────────────────────

const DeadlineAdjRow = ({ status, taskTitle }) => {
  if (!status || status === 'none') return null;
  const late = status === 'late';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 8, marginBottom: 4, background: late ? '#fef2f2' : '#f0fdf4', border: `1px solid ${late ? '#fca5a5' : '#86efac'}` }}>
      {late
        ? <AlertTriangle size={11} color="#dc2626" style={{ flexShrink: 0 }} />
        : <CheckCircle   size={11} color="#16a34a" style={{ flexShrink: 0 }} />}
      <span style={{ fontSize: 13, fontWeight: 600, color: late ? '#dc2626' : '#15803d', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {taskTitle}
      </span>
      <span style={{ fontSize: 10, fontWeight: 800, color: late ? '#dc2626' : '#15803d', background: late ? '#fee2e2' : '#dcfce7', padding: '1px 8px', borderRadius: 100, flexShrink: 0 }}>
        {late ? '−10 Penalty' : '+20 ✨ Extra'}
      </span>
    </div>
  );
};

// ── Custom Tooltip ───────────────────────────────────────────────

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: C.navy, borderRadius: 12, padding: '10px 16px', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
      <p style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>{label}</p>
      {payload.map(p => (
        <div key={p.dataKey} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
          <span style={{ fontSize: 14, fontWeight: 800, color: '#fff' }}>{p.value}%</span>
          <span style={{ fontSize: 11, color: '#64748b', textTransform: 'capitalize' }}>{p.dataKey}</span>
        </div>
      ))}
    </div>
  );
};

// ── Section Header ───────────────────────────────────────────────

const SectionHeader = ({ title, right }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
    <h3 style={{ fontSize: 16, fontWeight: 800, color: C.navy, margin: 0 }}>{title}</h3>
    {right}
  </div>
);

// ── Formula Chain ────────────────────────────────────────────────

const FormulaChain = ({ steps }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', padding: '8px 12px', borderRadius: 10, background: 'linear-gradient(135deg,#f8fafc,#eff6ff)', border: `1px solid ${C.border}`, marginBottom: 18 }}>
    {steps.map(([bg, color, label], i, arr) => (
      <React.Fragment key={label}>
        <span style={{ background: bg, color, padding: '2px 8px', borderRadius: 6, fontSize: 10, fontWeight: 800, whiteSpace: 'nowrap' }}>{label}</span>
        {i < arr.length - 1 && <span style={{ color: C.muted, fontSize: 12, flexShrink: 0 }}>→</span>}
      </React.Fragment>
    ))}
  </div>
);

// ── Week Breakdown Table ─────────────────────────────────────────

const WeekBreakdownTable = ({ weeks = [], deadlineAdjustments = [] }) => {
  if (!weeks.length) return null;

const monthlyAvg = calcMonthlyFromWeeks(
  weeks,
  weeks.length
);
  const avgKpi = getKpiRating(monthlyAvg);
  const weeksWithData = weeks.filter(w => (w.weeklyPerformance || 0) > 0);

  return (
    <div style={{ ...card, padding: '20px', marginBottom: 16 }}>
      <SectionHeader
        title="Weekly Performance Breakdown"
        right={
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 10, background: 'linear-gradient(135deg,#ede9fe,#ddd6fe)', border: '1px solid #c4b5fd' }}>
            <BarChart2 size={12} color="#6366f1" />
            <span style={{ fontSize: 11, fontWeight: 800, color: '#4f46e5' }}>Monthly Avg: {monthlyAvg}%</span>
            <span style={{ fontSize: 10, fontWeight: 600, color: '#7c3aed' }}>({weeksWithData.length}w)</span>
          </div>
        }
      />

     

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 420 }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              {['Week','Period','Working Days','Performance','KPI Rating'].map(h => (
                <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map(week => {
              const kpi = getKpiRating(week.weeklyPerformance);
              return (
                <tr key={week.weekNum} style={{ borderTop: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px 14px', fontSize: 14, fontWeight: 700, color: C.navy }}>{week.label}</td>
                  <td style={{ padding: '10px 14px', fontSize: 13, color: C.text2, whiteSpace: 'nowrap' }}>{week.start} → {week.end}</td>
                  <td style={{ padding: '10px 14px', fontSize: 14, color: C.text2, textAlign: 'center' }}>{week.workingDays ?? '—'}</td>
                  <td style={{ padding: '10px 14px' }}>{miniBar(week.weeklyPerformance, 'linear-gradient(90deg,#4f8ef7,#6366f1)')}</td>
                  <td style={{ padding: '10px 14px' }}><span style={pill(kpi.bg, kpi.color, kpi.border)}><>
  <kpi.icon size={12} />
  {kpi.rating}
</></span></td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr style={{ borderTop: `2px solid ${C.border}`, background: '#f8fafc' }}>
              <td colSpan={3} style={{ padding: '10px 14px', fontSize: 11, fontWeight: 700, color: C.text2 }}>
                Monthly% = {monthlyAvg}%
              </td>
              <td style={{ padding: '10px 14px' }}>{miniBar(monthlyAvg, 'linear-gradient(90deg,#4f46e5,#818cf8)')}</td>
              <td style={{ padding: '10px 14px' }}><span style={pill(avgKpi.bg, avgKpi.color, avgKpi.border)}>{avgKpi.emoji} {avgKpi.rating}</span></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {deadlineAdjustments.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 800, color: C.text2, marginBottom: 8 }}>
            <Zap size={12} color="#d97706" />
            Deadline Adjustments Applied This Month
          </div>
          {deadlineAdjustments.map((adj, i) => (
            <DeadlineAdjRow key={i} status={adj.status} taskTitle={adj.taskTitle} />
          ))}
          <p style={{ fontSize: 10, fontWeight: 600, color: C.muted, marginTop: 8, padding: '6px 10px', background: '#f8fafc', borderRadius: 8, border: `1px solid ${C.border}` }}>
            📌 On time → +20 pts ✨ Extra · Deadline missed → −10 pts penalty
          </p>
        </div>
      )}
    </div>
  );
};

// ── Yearly Performance Table ─────────────────────────────────────

const YearlyPerformanceTable = ({ yearlyData = [], yearlyPerformance = 0, totalWorkingDays = 0, selYear }) => {
  if (!yearlyData.length) return null;


  const yearlyAvg = yearlyPerformance;
  const yearKpi = getKpiRating(yearlyAvg);

  return (
    <div style={{ ...card, padding: '20px', marginBottom: 16 }}>
      <SectionHeader
        title={`📅 Yearly Performance — ${selYear}`}
        right={
          <div style={{ padding: '8px 16px', borderRadius: 12, background: `linear-gradient(135deg,${C.navy},${C.navy2})`, border: '1px solid #334155', textAlign: 'center', minWidth: 100 }}>
            <div style={{ fontSize: 9, color: C.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Yearly Avg</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#fff', lineHeight: 1.2 }}>{yearlyAvg}%</div>
            <span style={{ ...pill(yearKpi.bg, yearKpi.color, yearKpi.border), marginTop: 4 }}>{yearKpi.emoji} {yearKpi.rating}</span>
          </div>
        }
      />

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 400 }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              {['Month','Working Days','Monthly Performance','KPI','Trend'].map(h => (
                <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {yearlyData.map((m, idx) => {
              const kpi  = getKpiRating(m.monthlyPerformance);
              const currentPerf = Math.round(
  Number(m.monthlyPerformance ?? 0)
);

const prev = idx > 0
  ? Math.round(Number(yearlyData[idx - 1].monthlyPerformance || 0))
  : null;

const diff = prev !== null
  ? currentPerf - prev
  : null;

const has = currentPerf > 0;
            
              return (
                <tr key={m.month} style={{ borderTop: '1px solid #f1f5f9', opacity: has ? 1 : 0.4 }}>
                  <td style={{ padding: '10px 14px', fontSize: 14, fontWeight: 700, color: C.navy }}>{MONTHS[m.month]}</td>
                  <td style={{ padding: '10px 14px', fontSize: 13, color: C.text2 }}>{m.totalWorkingDays ?? '—'}</td>
                  <td style={{ padding: '10px 14px' }}>
                    {has ? miniBar(
  Math.round(m.monthlyPerformance || 0),
  'linear-gradient(90deg,#4f8ef7,#6366f1)'
) : (
  <span style={{ fontSize: 10, color: '#cbd5e1', fontStyle: 'italic' }}>
    No data
  </span>
)}
                  </td>
                  <td style={{ padding: '10px 14px' }}>
                    {has ? <span style={pill(kpi.bg, kpi.color, kpi.border)}>{kpi.emoji} {kpi.rating}</span> : <span style={{ fontSize: 10, color: '#cbd5e1' }}>—</span>}
                  </td>
                  <td style={{ padding: '10px 14px' }}>
                    {diff !== null && has ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 10, fontWeight: 800, color: diff >= 0 ? '#15803d' : '#dc2626', background: diff >= 0 ? '#dcfce7' : '#fee2e2', padding: '2px 8px', borderRadius: 100 }}>
                        {diff >= 0 ? <TrendingUp size={9}/> : <TrendingDown size={9}/>}
                        {diff >= 0 ? '+' : ''}{diff}%
                      </span>
                    ) : <span style={{ fontSize: 10, color: '#cbd5e1' }}>—</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr style={{ borderTop: `2px solid ${C.border}`, background: `linear-gradient(135deg,${C.navy},${C.navy2})` }}>
              <td style={{ padding: '10px 14px', fontSize: 11, fontWeight: 700, color: C.muted }}>
                Yearly% = Σ(monthly% × workingDays) ÷ {totalWorkingDays} working days (backend)
              </td>
              <td style={{ padding: '10px 14px', fontSize: 11, color: C.muted }}>{totalWorkingDays}d</td>
              <td style={{ padding: '10px 14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 80, height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 99, overflow: 'hidden', flexShrink: 0 }}>
                    <div style={{ height: '100%', width: `${yearlyAvg}%`, background: 'linear-gradient(90deg,#4f8ef7,#6366f1)', borderRadius: 99 }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#fff' }}>{yearlyAvg}%</span>
                </div>
              </td>
              <td style={{ padding: '10px 14px' }}>
                <span style={pill(yearKpi.bg, yearKpi.color, yearKpi.border)}>{yearKpi.emoji} {yearKpi.rating}</span>
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};

// ── Slot-Wise Daily View ─────────────────────────────────────────

const SlotWiseDailyView = ({ days }) => {
  if (!days?.length) return null;
  const withData = days.filter(d => d.isWorkingDay && d.hasData);

  const slotBar = (val, bg, fillGrad, color) => val !== null ? (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{ width: 56, height: 5, background: bg, borderRadius: 99, overflow: 'hidden', flexShrink: 0 }}>
        <div style={{ height: '100%', width: `${val}%`, background: fillGrad, borderRadius: 99 }} />
      </div>
      <span style={{ fontSize: 12, fontWeight: 800, color, minWidth: 32 }}>{Math.round(val)}%</span>
    </div>
  ) : <span style={{ fontSize: 10, color: '#cbd5e1' }}>—</span>;

  return (
    <div style={{ ...card, padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
        <h3 style={{ fontSize: 13, fontWeight: 800, color: C.navy, margin: 0 }}>Daily Slot-wise Progress</h3>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#16a34a', background: '#f0fdf4', padding: '4px 10px', borderRadius: 100 }}>
          <Zap size={10} /> Daily
        </span>
      </div>

  

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 520 }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              {['Date','Day','Daily Performance','KPI'].map(h => (
                <th key={h} style={{ padding: '9px 12px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map(day => {
              if (!day.isWorkingDay) {
                return (
                  <tr key={day.date} style={{ background: '#fafafa', opacity: 0.5 }}>
                    <td style={{ padding: '7px 12px', fontSize: 11, color: C.muted }}>{day.date}</td>
                    <td style={{ padding: '7px 12px', fontSize: 11, color: C.muted }}>{day.dayName}</td>
                    <td colSpan={4} style={{ padding: '7px 12px', fontSize: 10, color: '#cbd5e1', fontStyle: 'italic' }}>
                      {day.isSunday ? '🔴 Sunday — Non-working' : '🔵 3rd Saturday — Non-working'}
                    </td>
                  </tr>
                );
              }

              const kpi = day.dailyPerformance !== null ? getKpiRating(day.dailyPerformance) : null;
              return (
                <tr key={day.date} style={{ borderTop: '1px solid #f1f5f9', background: day.hasData ? 'transparent' : '#fefefe' }}>
                  <td style={{ padding: '9px 12px', fontSize: 12, fontWeight: 600, color: '#334155' }}>{day.date}</td>
                  <td style={{ padding: '9px 12px', fontSize: 11, fontWeight: 600, color: C.text2 }}>{day.dayName}</td>
                  <td style={{ padding: '9px 12px' }}>
                    {day.dailyPerformance !== null ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ width: 66, height: 5, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden', flexShrink: 0 }}>
                          <div style={{ height: '100%', width: `${day.dailyPerformance}%`, background: 'linear-gradient(90deg,#4f8ef7,#6366f1)', borderRadius: 99 }} />
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 800, color: C.text, minWidth: 34 }}>{day.dailyPerformance}%</span>
                      </div>
                    ) : <span style={{ fontSize: 10, color: '#cbd5e1', fontStyle: 'italic' }}>No data</span>}
                  </td>
                  <td style={{ padding: '9px 12px' }}>
                    {kpi && <span style={pill(kpi.bg, kpi.color, kpi.border)}>{kpi.emoji} {kpi.rating}</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>

          {withData.length > 0 && (
            <tfoot>
              <tr style={{ borderTop: `2px solid ${C.border}`, background: '#f8fafc' }}>
                <td colSpan={2} style={{ padding: '10px 12px', fontSize: 11, fontWeight: 700, color: C.text2 }}>
                  Avg — {withData.length} days with data
                </td>
                <td style={{ padding: '10px 12px' }}>
                  {(() => {
                    const valid = withData.filter(d => d.morningAvg !== null);
                    if (!valid.length) return <span style={{ fontSize: 10, color: '#cbd5e1' }}>—</span>;
                    const avg = Math.round(valid.reduce((s, d) => s + d.morningAvg, 0) / valid.length);
                    return <span style={{ fontSize: 12, fontWeight: 800, color: '#d97706' }}>{avg}%</span>;
                  })()}
                </td>
                <td style={{ padding: '10px 12px' }}>
                  {(() => {
                    const valid = withData.filter(d => d.afternoonAvg !== null);
                    if (!valid.length) return <span style={{ fontSize: 10, color: '#cbd5e1' }}>—</span>;
                    const avg = Math.round(valid.reduce((s, d) => s + d.afternoonAvg, 0) / valid.length);
                    return <span style={{ fontSize: 12, fontWeight: 800, color: '#4f46e5' }}>{avg}%</span>;
                  })()}
                </td>
                <td style={{ padding: '10px 12px' }}>
                  {(() => {
                    const avg = Math.round(withData.reduce((s, d) => s + d.dailyPerformance, 0) / withData.length);
                    return <span style={{ fontSize: 13, fontWeight: 800, color: C.text }}>{avg}%</span>;
                  })()}
                </td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};

// ── Monthly Performance View ─────────────────────────────────────

const MonthlyPerformanceView = ({ weeks = [], month, year, deadlineAdjustments = [] }) => {
  const monthlyAvg = calcMonthlyFromWeeks(
  weeks,
  weeks.length
);
  const monthKpi      = getKpiRating(monthlyAvg);
  const weeksWithData = weeks.filter(w => (w.weeklyPerformance || 0) > 0);
  const lateCount     = deadlineAdjustments.filter(a => a.status === 'late').length;
  const onTimeCount   = deadlineAdjustments.filter(a => a.status === 'on_time' || a.status === 'early').length;
  const netAdj        = (onTimeCount * 20) - (lateCount * 10);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Monthly Summary Card */}
      <div style={{ ...card, padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
          <div>
            <h3 style={{ fontSize: 13, fontWeight: 800, color: C.navy, margin: '0 0 3px' }}>
              Monthly Performance — {MONTHS[month]} {year}
            </h3>
            <p style={{ fontSize: 10.5, color: C.muted, margin: 0, fontWeight: 500 }}>
              Monthly% = ({weeksWithData.map(w => `${w.weeklyPerformance}%`).join(' + ')}) ÷ {weeksWithData.length} weeks = {monthlyAvg}%
              &nbsp;· Deadline Adj: {netAdj >= 0 ? `+${netAdj}` : netAdj} pts ({onTimeCount} on time, {lateCount} late)
            </p>
          </div>
          <div style={{ padding: '10px 20px', borderRadius: 14, background: `linear-gradient(135deg,${C.navy},${C.navy2})`, border: '1px solid #334155', textAlign: 'center', minWidth: 100 }}>
            <p style={{ fontSize: 9, color: C.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 2px' }}>Monthly Avg</p>
            <p style={{ fontSize: 26, fontWeight: 800, color: '#fff', lineHeight: 1, margin: '0 0 4px' }}>{monthlyAvg}%</p>
            <span style={pill(monthKpi.bg, monthKpi.color, monthKpi.border)}>{monthKpi.emoji} {monthKpi.rating}</span>
          </div>
        </div>


        {/* Weekly rows */}
        {weeks.length === 0 ? (
          <div style={{ padding: '32px 0', textAlign: 'center', color: C.muted, fontSize: 13 }}>No weekly data available for this month.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {weeks.map((week) => {
              const kpi     = getKpiRating(week.weeklyPerformance);
              const hasData = (week.weeklyPerformance || 0) > 0;
              return (
                <div key={week.weekNum} style={{
                  display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap',
                  padding: '14px 16px', borderRadius: 12,
                  background: hasData ? '#fafbff' : '#f8fafc',
                  border: `1px solid ${hasData ? '#e0e7ff' : C.border}`,
                }}>
                  <div style={{ minWidth: 60 }}>
                    <p style={{ fontSize: 11, fontWeight: 800, color: C.navy, margin: 0 }}>{week.label}</p>
                    <p style={{ fontSize: 9.5, color: C.muted, margin: 0, fontWeight: 500 }}>{week.workingDays ?? 0}d working</p>
                  </div>
                  <p style={{ fontSize: 10.5, color: C.text2, fontWeight: 500, margin: 0, minWidth: 130 }}>
                    {week.start} → {week.end}
                  </p>
                  <div style={{ flex: 1, minWidth: 120, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ flex: 1, height: 7, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{ height: '100%', borderRadius: 99, transition: 'width 0.6s ease', width: `${Math.min(week.weeklyPerformance || 0, 100)}%`, background: hasData ? 'linear-gradient(90deg,#4f8ef7,#6366f1)' : '#e2e8f0' }} />
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 800, color: hasData ? C.navy : C.muted, minWidth: 38, textAlign: 'right' }}>
                      {hasData ? `${week.weeklyPerformance}%` : '—'}
                    </span>
                  </div>
                  {hasData
                    ? <span style={pill(kpi.bg, kpi.color, kpi.border)}>{kpi.emoji} {kpi.rating}</span>
                    : <span style={{ fontSize: 10, color: '#cbd5e1', fontStyle: 'italic' }}>No data</span>
                  }
                </div>
              );
            })}
          </div>
        )}

        {/* Monthly total row */}
        {weeksWithData.length > 0 && (
          <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 12, background: `linear-gradient(135deg,${C.navy},${C.navy2})`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: C.muted }}>
              Monthly% = ({weeksWithData.map(w => `${w.weeklyPerformance}%`).join(' + ')}) ÷ {weeksWithData.length} weeks
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 80, height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${monthlyAvg}%`, background: 'linear-gradient(90deg,#4f8ef7,#6366f1)', borderRadius: 99 }} />
              </div>
              <span style={{ fontSize: 15, fontWeight: 800, color: '#fff' }}>{monthlyAvg}%</span>
              <span style={pill(monthKpi.bg, monthKpi.color, monthKpi.border)}>{monthKpi.emoji} {monthKpi.rating}</span>
            </div>
          </div>
        )}
      </div>

      {/* Deadline Adjustments */}
      {deadlineAdjustments.length > 0 && (
        <div style={{ ...card, padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
            <Zap size={13} color="#d97706" />
            <h3 style={{ fontSize: 13, fontWeight: 800, color: C.navy, margin: 0 }}>Deadline Adjustments — {MONTHS[month]} {year}</h3>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
            {onTimeCount > 0 && (
              <div style={{ flex: 1, minWidth: 140, padding: '10px 14px', borderRadius: 10, background: '#f0fdf4', border: '1px solid #86efac' }}>
                <p style={{ fontSize: 9, fontWeight: 700, color: '#15803d', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 3px' }}>On Time / Early</p>
                <p style={{ fontSize: 20, fontWeight: 800, color: '#15803d', margin: 0, lineHeight: 1 }}>{onTimeCount}</p>
                <p style={{ fontSize: 10, fontWeight: 600, color: '#16a34a', margin: '3px 0 0' }}>+{onTimeCount * 20} pts ✨</p>
              </div>
            )}
            {lateCount > 0 && (
              <div style={{ flex: 1, minWidth: 140, padding: '10px 14px', borderRadius: 10, background: '#fef2f2', border: '1px solid #fca5a5' }}>
                <p style={{ fontSize: 9, fontWeight: 700, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 3px' }}>Deadline Missed</p>
                <p style={{ fontSize: 20, fontWeight: 800, color: '#dc2626', margin: 0, lineHeight: 1 }}>{lateCount}</p>
                <p style={{ fontSize: 10, fontWeight: 600, color: '#dc2626', margin: '3px 0 0' }}>−{lateCount * 10} pts</p>
              </div>
            )}
            <div style={{ flex: 1, minWidth: 140, padding: '10px 14px', borderRadius: 10, background: netAdj >= 0 ? '#f0fdf4' : '#fef2f2', border: `1px solid ${netAdj >= 0 ? '#86efac' : '#fca5a5'}` }}>
              <p style={{ fontSize: 9, fontWeight: 700, color: netAdj >= 0 ? '#15803d' : '#dc2626', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 3px' }}>Net Adjustment</p>
              <p style={{ fontSize: 20, fontWeight: 800, color: netAdj >= 0 ? '#15803d' : '#dc2626', margin: 0, lineHeight: 1 }}>{netAdj >= 0 ? `+${netAdj}` : netAdj}</p>
              <p style={{ fontSize: 10, fontWeight: 600, color: netAdj >= 0 ? '#16a34a' : '#dc2626', margin: '3px 0 0' }}>total pts</p>
            </div>
          </div>
          {deadlineAdjustments.map((adj, i) => (
            <DeadlineAdjRow key={i} status={adj.status} taskTitle={adj.taskTitle} />
          ))}
          <p style={{ fontSize: 10, fontWeight: 600, color: C.muted, marginTop: 10, padding: '6px 10px', background: '#f8fafc', borderRadius: 8, border: `1px solid ${C.border}` }}>
            📌 On time / Early → +20 pts ✨ Extra &nbsp;·&nbsp; Deadline missed → −10 pts penalty
          </p>
        </div>
      )}
    </div>
  );
};

// ── Employee Report Card ─────────────────────────────────────────

const EmployeeReportCard = ({ empId, selYear, selMonth }) => {
  const [data,         setData        ] = useState(null);
  const [perfData,     setPerfData    ] = useState(null);
  const [dailyData,    setDailyData   ] = useState(null);
  const [yearlyData,   setYearlyData  ] = useState(null);
  const [deadlineAdjs, setDeadlineAdjs] = useState([]);
  const [tab,          setTab         ] = useState('overview');
  const [loading,      setLoading     ] = useState(true);

  useEffect(() => {
    if (!empId) return;
    setLoading(true);
    setData(null); setPerfData(null); setDailyData(null); setYearlyData(null); setDeadlineAdjs([]);

    Promise.all([
      axios.get(`${API_BASE}/dashboard/${empId}`),
      axios.get(`${API_BASE}/performance/monthly/${empId}`,              { params: { year: selYear, month: selMonth } }),
      axios.get(`${API_BASE}/performance/daily/${empId}`,                { params: { year: selYear, month: selMonth } }),
      axios.get(`${API_BASE}/performance/yearly/${empId}`,               { params: { year: selYear } }),
      axios.get(`${API_BASE}/performance/deadline-adjustments/${empId}`, { params: { year: selYear, month: selMonth } }).catch(() => ({ data: [] })),
    ]).then(([dashRes, perfRes, dailyRes, yearlyRes, deadlineRes]) => {
      setData(dashRes.data);
      setPerfData(perfRes.data);
      setDailyData(dailyRes.data);
      setYearlyData(yearlyRes.data);
      setDeadlineAdjs(deadlineRes.data ?? []);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, [empId, selYear, selMonth]);

  if (loading || !data?.user) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '64px 0' }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', border: `3px solid ${C.border}`, borderTopColor: C.blue, animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  const completionPct  = data.stats?.totalTasks ? Math.round((data.stats.completedTasks / data.stats.totalTasks) * 100) : 0;
  const initials       = data.user.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '??';
  
  const perfWeeks      = perfData?.weeks ?? [];
const monthlyPerf = calcMonthlyFromWeeks(
  perfWeeks,
  perfWeeks.length
);
  const monthKpi       = getKpiRating(monthlyPerf);
  const chartData      = perfWeeks.map(w => ({ name: w.label, performance: w.weeklyPerformance }));
const yearlyMonths = (yearlyData?.months ?? []).map((m) => {
  // current selected month
  if (m.month === selMonth) {
    return {
      ...m,
      monthlyPerformance: monthlyPerf,
    };
  }

  return m;
});
const yearlyAvg = Math.round(
  yearlyMonths.reduce(
    (sum, m) => sum + (m.monthlyPerformance || 0),
    0
  ) / 12
);
  const yearlyWdTotal  = yearlyData?.totalWorkingDays ?? 0;
  const lateCount      = deadlineAdjs.filter(a => a.status === 'late').length;
  const onTimeCount    = deadlineAdjs.filter(a => a.status === 'on_time' || a.status === 'early').length;
  const netAdj         = (onTimeCount * 20) - (lateCount * 10);
  const gradId         = `grad-${empId}`;
  const weeksWithData  = perfWeeks.filter(w => (w.weeklyPerformance || 0) > 0);

  return (
    <div style={{ marginBottom: 40 }}>

      {/* Hero Banner */}
      <div style={{ background: `linear-gradient(135deg,${C.navy} 0%,${C.navy2} 50%,#2d3a5e 100%)`, borderRadius: 20, padding: '24px 28px', marginBottom: 16, position: 'relative', overflow: 'hidden', boxShadow: '0 8px 40px rgba(26,32,53,0.4)' }}>
        <div style={{ position: 'absolute', top: -40, right: -40, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.03)' }} />
        <div style={{ position: 'absolute', bottom: -20, right: 120, width: 120, height: 120, borderRadius: '50%', background: 'rgba(79,142,247,0.08)' }} />

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0 }}>
            <div style={{ width: 56, height: 56, borderRadius: 14, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800, color: '#fff', flexShrink: 0 }}>
              {initials}
            </div>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-0.3px' }}>{data.user.name}</h2>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', margin: '3px 0 8px', fontWeight: 500 }}>
                {empId} · {data.user.designation}
              </p>
              <span style={{ ...pill(monthKpi.bg, monthKpi.color, monthKpi.border), fontSize: 10 }}>
                {monthKpi.emoji} {monthKpi.rating} · {MONTHS[selMonth]} {selYear}
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {[
              { Icon: BarChart2, label: 'Monthly', value: `${monthlyPerf}%` },
              { Icon: Star,      label: 'Yearly',  value: `${yearlyAvg}%`  },
            ].map(({ Icon, label, value }) => (
              <div key={label} style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, padding: '10px 18px', textAlign: 'center', minWidth: 88 }}>
                <Icon size={13} color="rgba(255,255,255,0.6)" style={{ display: 'block', margin: '0 auto 4px' }} />
                <p style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 3px' }}>{label}</p>
                <p style={{ fontSize: 17, fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-0.3px' }}>{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Deadline Adjustments Banner */}
      {(lateCount > 0 || onTimeCount > 0) && (
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center', padding: '14px 20px', borderRadius: 14, marginBottom: 16, background: netAdj >= 0 ? 'linear-gradient(135deg,#f0fdf4,#dcfce7)' : 'linear-gradient(135deg,#fff7ed,#fee2e2)', border: `1px solid ${netAdj >= 0 ? '#86efac' : '#fca5a5'}` }}>
          <Zap size={15} color="#d97706" style={{ flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: C.navy, marginBottom: 5 }}>
              Deadline Adjustments — {MONTHS[selMonth]} {selYear}
            </div>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              {onTimeCount > 0 && (
                <span style={{ fontSize: 11, fontWeight: 600, color: '#15803d', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <CheckCircle size={11}/> {onTimeCount} on time/early → +{onTimeCount * 20} pts ✨
                </span>
              )}
              {lateCount > 0 && (
                <span style={{ fontSize: 11, fontWeight: 600, color: '#dc2626', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <AlertTriangle size={11}/> {lateCount} missed → −{lateCount * 10} pts
                </span>
              )}
            </div>
          </div>
          <div style={{ padding: '6px 14px', borderRadius: 10, background: netAdj >= 0 ? '#dcfce7' : '#fee2e2', border: `1px solid ${netAdj >= 0 ? '#86efac' : '#fca5a5'}`, textAlign: 'center', flexShrink: 0 }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: C.text2, textTransform: 'uppercase' }}>Net</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: netAdj >= 0 ? '#15803d' : '#dc2626' }}>{netAdj >= 0 ? '+' : ''}{netAdj}</div>
          </div>
        </div>
      )}

      {/* Award Banner */}
      <div style={{ background: 'linear-gradient(135deg,#4f8ef7,#6366f1)', borderRadius: 18, padding: '20px 24px', marginBottom: 16, position: 'relative', overflow: 'hidden', boxShadow: '0 6px 24px rgba(79,142,247,0.35)' }}>
        <div style={{ position: 'absolute', top: -20, right: -20, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 48, height: 48, background: 'rgba(255,255,255,0.15)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Award size={22} color="#fff" />
            </div>
            <div>
              <p style={{ fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 3px' }}>Employee Achievement</p>
              <h3 style={{ fontSize: 17, fontWeight: 800, color: '#fff', margin: '0 0 2px' }}>{data.team?.badge} {data.team?.award}</h3>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
            {[['Monthly KPI', monthlyPerf], ['Yearly KPI', yearlyAvg]].map(([lbl, val], i) => (
              <div key={lbl} style={{ textAlign: 'center', paddingLeft: i > 0 ? 20 : 0, borderLeft: i > 0 ? '1px solid rgba(255,255,255,0.15)' : undefined }}>
                <p style={{ fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 2px' }}>{lbl}</p>
                <div style={{ fontSize: 32, fontWeight: 800, color: '#fff', lineHeight: 1 }}>{val}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 14, marginBottom: 16 }}>
        <StatCard label="Monthly Performance" value={`${monthlyPerf}%`} icon={BarChart2}    gradientKey="blue"  badge={`${weeksWithData.length}w`} />
        <StatCard label="Yearly Performance"  value={`${yearlyAvg}%`}  icon={Star}          gradientKey="amber" badge={`${yearlyData?.monthCount ?? 0}mo`} />
        <StatCard label="Total Tasks"         value={data.stats?.totalTasks     || 0} icon={Layers}      gradientKey="teal" />
        <StatCard label="Completed"           value={data.stats?.completedTasks || 0} icon={CheckCircle2} gradientKey="green" trend={`${completionPct}%`} />
      </div>

      {/* Profile / Tasks / Team */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 16, marginBottom: 16 }}>

        {/* Employee Details */}
        <div style={{ ...card, padding: '20px' }}>
          <h3 style={{ fontSize: 13, fontWeight: 800, color: C.navy, marginBottom: 16, marginTop: 0 }}>Employee Details</h3>
          {[
            ['Employee ID',  empId],
            ['Name',         data.user.name],
            ['Designation',  data.user.designation],
            ['Work Status',  data.stats?.workStatus || 'Active'],
          ].map(([lbl, val]) => (
            <div key={lbl} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid #f8fafc' }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: C.muted }}>{lbl}</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: C.navy, maxWidth: '60%', textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{val}</span>
            </div>
          ))}
        </div>

        {/* Task Progress */}
        <div style={{ ...card, padding: '20px' }}>
          <h3 style={{ fontSize: 13, fontWeight: 800, color: C.navy, marginBottom: 16, marginTop: 0 }}>Task Progress</h3>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
            <div style={{ position: 'relative', width: 112, height: 112 }}>
              <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                <circle cx="50" cy="50" r="40" fill="none" stroke="#f1f5f9" strokeWidth="10" />
                <circle cx="50" cy="50" r="40" fill="none" stroke={`url(#${gradId})`} strokeWidth="10"
                  strokeDasharray={`${completionPct * 2.51} 251`} strokeLinecap="round" />
                <defs>
                  <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%"   stopColor="#4f8ef7" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: 20, fontWeight: 800, color: C.navy, lineHeight: 1 }}>{completionPct}%</span>
                <span style={{ fontSize: 9, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 2 }}>Done</span>
              </div>
            </div>
          </div>
          <TaskRow color="#4f8ef7" label="Completed"  value={data.stats?.completedTasks || 0} />
          <TaskRow color="#e2e8f0" label="Pending"    value={data.stats?.pendingTasks || 0} />
          <TaskRow color={C.navy}  label="Individual" subValue={[data.stats?.individualCompleted || 0, data.stats?.individualPending || 0]} />
          <TaskRow color="#6366f1" label="Team Tasks" value={data.stats?.teamTasks || 0} />
        </div>

        {/* Team Info */}
        {/* <div style={{ ...card, padding: '20px' }}>
          <h3 style={{ fontSize: 13, fontWeight: 800, color: C.navy, marginBottom: 16, marginTop: 0 }}>Team</h3>
          <div style={{ background: 'linear-gradient(135deg,#4f8ef7,#6366f1)', borderRadius: 12, padding: '14px 16px', marginBottom: 14, position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: -16, right: -16, width: 64, height: 64, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
            <p style={{ fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 4px' }}>Assigned Unit</p>
            <h4 style={{ fontSize: 16, fontWeight: 800, color: '#fff', margin: 0 }}>{data.team?.name || 'Unassigned'}</h4>
          </div>
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: C.text2 }}>Team Contribution</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: C.blue }}>{data.team?.contribution || 0}%</span>
            </div>
            <div style={{ height: 6, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${data.team?.contribution || 0}%`, background: 'linear-gradient(90deg,#4f8ef7,#6366f1)', borderRadius: 99, transition: 'width 0.7s' }} />
            </div>
          </div>
          <div style={{ background: '#f8fafc', borderRadius: 12, padding: '12px 14px', border: `1px solid ${C.border}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 16 }}>{data.team?.badge || '🏅'}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: C.navy }}>{data.team?.award || 'Standard Unit'}</span>
            </div>
            {[['Performance Level', data.team?.performanceLevel || 'N/A'], ['Team Rank', `#${data.team?.teamRank || 0}`]].map(([lbl, val]) => (
              <div key={lbl} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                <span style={{ color: C.muted, fontWeight: 500 }}>{lbl}</span>
                <strong style={{ color: lbl === 'Team Rank' ? C.blue : C.navy, fontWeight: 700 }}>{val}</strong>
              </div>
            ))}
          </div>
        </div> */}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#fff', border: `1px solid ${C.border}`, borderRadius: 12, padding: 4, width: 'fit-content', marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
        {[
          { key: 'overview', label: '📊 Weekly Overview' },
          { key: 'monthly',  label: '📅 Monthly'         },
          { key: 'yearly',   label: '🏆 Yearly'          },
        ].map(({ key, label }) => (
          <button key={key} onClick={() => setTab(key)} style={{
            padding: '7px 16px', borderRadius: 9, fontSize: 13, fontWeight: 700, border: 'none', cursor: 'pointer', transition: 'all 0.15s',
            background: tab === key ? 'linear-gradient(135deg,#4f8ef7,#6366f1)' : 'transparent',
            color:      tab === key ? '#fff' : C.text2,
            boxShadow:  tab === key ? '0 2px 8px rgba(79,142,247,0.3)' : 'none',
          }}>
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'overview' && (
        <>
          <WeekBreakdownTable weeks={perfWeeks} deadlineAdjustments={deadlineAdjs} />

          {/* Area Chart */}
          <div style={{ ...card, padding: '20px', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: C.navy, margin: '0 0 4px' }}>Performance Overview</h3>
                <p style={{ fontSize: 13, color: '#334155', fontWeight: 500, margin: 0 }}>
                  Weekly trend · {MONTHS[selMonth]} {selYear} · Monthly avg: {monthlyPerf}%
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 20, height: 2, background: 'linear-gradient(90deg,#4f8ef7,#6366f1)', borderRadius: 2 }} />
                <span style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Weekly Performance</span>
              </div>
            </div>
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -28, bottom: 0 }}>
                  <defs>
                    <linearGradient id={`cg-${empId}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#4f8ef7" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#4f8ef7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: C.muted, fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="performance" stroke="#4f8ef7" strokeWidth={2.5}
                    fill={`url(#cg-${empId})`}
                    dot={{ r: 3.5, fill: '#4f8ef7', strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 5 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Formula Note */}
          

          {dailyData?.days && <SlotWiseDailyView days={dailyData.days} />}
        </>
      )}

      {tab === 'monthly' && (
        <MonthlyPerformanceView
          weeks={perfWeeks}
          month={selMonth}
          year={selYear}
          deadlineAdjustments={deadlineAdjs}
        />
      )}

      {tab === 'yearly' && (
        <YearlyPerformanceTable
          yearlyData={yearlyMonths}
          yearlyPerformance={yearlyAvg}
          totalWorkingDays={yearlyWdTotal}
          selYear={selYear}
        />
      )}
    </div>
  );
};

// ── Main Dashboard ───────────────────────────────────────────────

const Dashboard = () => {
  const today = new Date();
  const [users,    setUsers   ] = useState([]);
  const [role,     setRole    ] = useState('TL');
  const [empId,    setEmpId   ] = useState('');
  const [selYear,  setSelYear ] = useState(today.getFullYear());
  const [selMonth, setSelMonth] = useState(today.getMonth());

  useEffect(() => {
    axios.get(`${API_BASE}/users/list`)
      .then(res => setUsers(res.data))
      .catch(console.error);
  }, []);

  const years = [today.getFullYear() - 1, today.getFullYear()];
  const filteredUsers = users.filter(u => role === 'TL' ? u.role === 'TL' : u.role === 'EMPLOYEE');

  const handleRoleChange = (key) => {
    setRole(key);
    setEmpId('');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5', padding: 'clamp(12px, 3vw, 24px) clamp(12px, 3vw, 28px)', fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif' }}>

      {/* Top Bar */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: C.navy, margin: '0 0 4px', letterSpacing: '-0.4px' }}>Employee Reports</h1>
          <p style={{ fontSize: 12, color: C.muted, margin: 0, fontWeight: 500 }}>
            {/* Monthly = Σ(weekly%) ÷ no. of weeks · Day → Week (backend) → Month (frontend avg) → Year (backend) */}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>

          {/* Role Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', background: '#fff', border: `1px solid ${C.border}`, borderRadius: 12, padding: 4, gap: 4, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
            {[
              { key: 'TL',       label: 'Team Lead', Icon: Shield },
              { key: 'Employee', label: 'Employee',  Icon: User   },
            ].map(({ key, label, Icon }) => (
              <button key={key}
                onClick={() => handleRoleChange(key)}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 9, fontSize: 13, fontWeight: 700, border: 'none', cursor: 'pointer', transition: 'all 0.15s',
                  background: role === key ? 'linear-gradient(135deg,#4f8ef7,#6366f1)' : 'transparent',
                  color:      role === key ? '#fff' : C.text2,
                  boxShadow:  role === key ? '0 2px 8px rgba(79,142,247,0.3)' : 'none',
                }}>
                <Icon size={12} /> {label}
              </button>
            ))}
          </div>

          {/* Employee Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: `1px solid ${C.border}`, borderRadius: 12, padding: '8px 12px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
            <div style={{ width: 28, height: 28, background: 'linear-gradient(135deg,#4f8ef7,#6366f1)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Users size={13} color="#fff" />
            </div>
            <select value={empId} onChange={e => setEmpId(e.target.value)}
              style={{ border: 'none', background: 'transparent', fontSize: 14, fontWeight: 600, color: C.navy, cursor: 'pointer', outline: 'none', maxWidth: 160 }}>
              <option value="">— Select Employee —</option>
              {filteredUsers.map(u => (
                <option key={u.empId} value={u.empId}>{u.empId} — {u.name}</option>
              ))}
            </select>
          </div>

          {/* Month */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: `1px solid ${C.border}`, borderRadius: 12, padding: '8px 12px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
            <Calendar size={13} color={C.muted} />
            <select value={selMonth} onChange={e => setSelMonth(Number(e.target.value))}
              style={{ border: 'none', background: 'transparent', fontSize: 14, fontWeight: 600, color: C.navy, cursor: 'pointer', outline: 'none' }}>
              {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
            </select>
          </div>

          {/* Year */}
          <div style={{ display: 'flex', alignItems: 'center', background: '#fff', border: `1px solid ${C.border}`, borderRadius: 12, padding: '8px 12px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
            <select value={selYear} onChange={e => setSelYear(Number(e.target.value))}
              style={{ border: 'none', background: 'transparent', fontSize: 14, fontWeight: 600, color: C.navy, cursor: 'pointer', outline: 'none' }}>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Context Banner */}
      {users.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 20, padding: '10px 16px', borderRadius: 12, fontSize: 13, fontWeight: 600,
          background: role === 'TL' ? '#eff6ff' : '#f0fdf4',
          border: `1px solid ${role === 'TL' ? '#bfdbfe' : '#bbf7d0'}`,
          color: role === 'TL' ? '#1d4ed8' : '#15803d',
        }}>
          {role === 'TL' ? <Shield size={13}/> : <User size={13}/>}
          <span>
            {role === 'TL'
              ? `👨‍💼 Team Lead View — ${filteredUsers.length} TL${filteredUsers.length !== 1 ? 's' : ''}`
              : `👷 Employee View — ${filteredUsers.length} employee${filteredUsers.length !== 1 ? 's' : ''}`}
            {' '}&middot; {MONTHS[selMonth]} {selYear}
          </span>
         
          <span style={{ color: '#dc2626', fontWeight: 800 }}>· Missed −10</span>
          <span style={{ color: '#15803d', fontWeight: 800 }}>· On-time +20 ✨</span>
        </div>
      )}

      {/* Report Cards */}
      {!empId ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 0', color: C.muted }}>
          <Users size={32} style={{ opacity: 0.25, marginBottom: 12 }} />
          <p style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>Select an employee to view their report</p>
        </div>
      ) : (
        <EmployeeReportCard key={empId} empId={empId} selYear={selYear} selMonth={selMonth} />
      )}
    </div>
  );
};

export default Dashboard;