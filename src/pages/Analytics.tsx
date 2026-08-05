import React, { useState, useMemo } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { EmptyState } from '../components/ui/EmptyState';
import { PieChart, Award, Calendar, DollarSign, TrendingDown, BarChart2 } from 'lucide-react';

type Timeframe = 'weekly' | 'monthly' | 'yearly';

// ── helpers ────────────────────────────────────────────────────────────────

function toYMD(d: Date): string {
  return d.toISOString().split('T')[0];
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function shortDay(dateStr: string): string {
  const days = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  return days[new Date(dateStr + 'T00:00:00').getDay()];
}

function shortMonth(m: number): string {
  return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m];
}

// ── main component ─────────────────────────────────────────────────────────

export const Analytics: React.FC = () => {
  const { expenses, settings, setActiveTab } = useExpenses();
  const [timeframe, setTimeframe] = useState<Timeframe>('monthly');

  // ── date bounds per timeframe ──────────────────────────────────────────
  const { startDate, endDate, periodDays, trendBars } = useMemo(() => {
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    const todayStr = toYMD(today);

    if (timeframe === 'weekly') {
      const start = addDays(today, -6);
      start.setHours(0, 0, 0, 0);
      const bars = Array.from({ length: 7 }, (_, i) => {
        const d = addDays(start, i);
        return { label: shortDay(toYMD(d)), dateStr: toYMD(d) };
      });
      return { startDate: toYMD(start), endDate: todayStr, periodDays: 7, trendBars: bars };
    }

    if (timeframe === 'monthly') {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      const daysInMonth = today.getDate(); // days elapsed
      // Group into ~4 week buckets
      const weekBars: { label: string; dateStr: string; endStr: string }[] = [];
      let cur = new Date(start);
      let wk = 1;
      while (cur <= today) {
        const weekStart = toYMD(cur);
        const weekEnd = toYMD(addDays(cur, 6) > today ? today : addDays(cur, 6));
        weekBars.push({ label: `W${wk}`, dateStr: weekStart, endStr: weekEnd });
        cur = addDays(cur, 7);
        wk++;
      }
      return {
        startDate: toYMD(start),
        endDate: todayStr,
        periodDays: daysInMonth,
        trendBars: weekBars,
      };
    }

    // yearly
    const start = new Date(today.getFullYear(), 0, 1);
    const monthBars = Array.from({ length: today.getMonth() + 1 }, (_, i) => {
      const ms = new Date(today.getFullYear(), i, 1);
      const me = new Date(today.getFullYear(), i + 1, 0);
      return {
        label: shortMonth(i),
        dateStr: toYMD(ms),
        endStr: toYMD(me > today ? today : me),
      };
    });
    const dayOfYear = Math.ceil((today.getTime() - start.getTime()) / 86400000) + 1;
    return {
      startDate: toYMD(start),
      endDate: todayStr,
      periodDays: dayOfYear,
      trendBars: monthBars,
    };
  }, [timeframe]);

  // ── filtered expenses for selected period ──────────────────────────────
  const periodExpenses = useMemo(
    () =>
      expenses.filter(
        e => e.type === 'expense' && e.date >= startDate && e.date <= endDate
      ),
    [expenses, startDate, endDate]
  );

  const periodIncome = useMemo(
    () =>
      expenses
        .filter(e => e.type === 'income' && e.date >= startDate && e.date <= endDate)
        .reduce((s, e) => s + e.amount, 0),
    [expenses, startDate, endDate]
  );

  const totalPeriodExpense = useMemo(
    () => periodExpenses.reduce((s, e) => s + e.amount, 0),
    [periodExpenses]
  );

  // ── key metrics ────────────────────────────────────────────────────────
  const avgDailyExpense = periodDays > 0 ? totalPeriodExpense / periodDays : 0;

  const highestExpense = useMemo(
    () =>
      periodExpenses.length > 0
        ? [...periodExpenses].sort((a, b) => b.amount - a.amount)[0]
        : null,
    [periodExpenses]
  );

  // ── category breakdown (period-filtered) ──────────────────────────────
  const categoryBreakdown = useMemo(() => {
    const categoryColors: Record<string, string> = {
      'Food & Dining': '#F59E0B',
      'Transport': '#3B82F6',
      'Shopping': '#EC4899',
      'Bills & Utilities': '#8B5CF6',
      'Entertainment': '#10B981',
      'Health & Fitness': '#EF4444',
      'Salary & Income': '#16A34A',
      'Investments': '#6366F1',
      'Miscellaneous': '#6B7280',
    };
    const map: Record<string, { amount: number; count: number }> = {};
    periodExpenses.forEach(e => {
      const cat = e.category || 'Miscellaneous';
      if (!map[cat]) map[cat] = { amount: 0, count: 0 };
      map[cat].amount += e.amount;
      map[cat].count += 1;
    });
    return Object.entries(map)
      .map(([category, data]) => ({
        category,
        amount: data.amount,
        count: data.count,
        percentage: totalPeriodExpense > 0 ? Math.round((data.amount / totalPeriodExpense) * 100) : 0,
        color: categoryColors[category] ?? '#6B7280',
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [periodExpenses, totalPeriodExpense]);

  const topCategory = categoryBreakdown[0] ?? null;

  // ── trend bar data ─────────────────────────────────────────────────────
  const barData = useMemo(() => {
    return trendBars.map(bar => {
      const end = ('endStr' in bar ? bar.endStr : bar.dateStr) as string;
      const amount = periodExpenses
        .filter(e => e.date >= bar.dateStr && e.date <= end)
        .reduce((s, e) => s + e.amount, 0);
      return { label: bar.label, amount };
    });
  }, [trendBars, periodExpenses]);

  // ── donut chart ────────────────────────────────────────────────────────
  const renderDonutChart = () => {
    if (categoryBreakdown.length === 0) return null;
    const radius = 40;
    const circ = 2 * Math.PI * radius;
    let cumPct = 0;
    return (
      <div style={{ position: 'relative', width: '180px', height: '180px', margin: '0 auto', flexShrink: 0 }}>
        <svg viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)', width: '100%', height: '100%' }}>
          {categoryBreakdown.map((cat, idx) => {
            const dash = `${(cat.percentage / 100) * circ} ${circ}`;
            const offset = -((cumPct / 100) * circ);
            cumPct += cat.percentage;
            return (
              <circle
                key={idx}
                cx="50" cy="50" r={radius}
                fill="transparent"
                stroke={cat.color}
                strokeWidth="14"
                strokeDasharray={dash}
                strokeDashoffset={offset}
              />
            );
          })}
        </svg>
        <div
          style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
          }}
        >
          <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Total Spent</span>
          <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            {settings.currency}{totalPeriodExpense >= 1000
              ? (totalPeriodExpense / 1000).toFixed(1) + 'k'
              : totalPeriodExpense.toFixed(0)}
          </span>
        </div>
      </div>
    );
  };

  // ── bar chart ──────────────────────────────────────────────────────────
  const renderBarChart = () => {
    const maxVal = Math.max(...barData.map(b => b.amount), 1);
    const chartH = 100;
    const count = barData.length;
    const totalW = Math.max(count * 28, 160);

    return (
      <svg
        viewBox={`0 0 ${totalW} ${chartH + 28}`}
        style={{ width: '100%', overflow: 'visible' }}
        preserveAspectRatio="xMinYMin meet"
      >
        {barData.map((bar, i) => {
          const barH = Math.max((bar.amount / maxVal) * chartH, bar.amount > 0 ? 3 : 0);
          const x = i * (totalW / count);
          const bw = (totalW / count) - 4;
          const cx = x + bw / 2 + 2;
          const isTop = bar === barData.reduce((a, b) => (b.amount > a.amount ? b : a), barData[0]);

          return (
            <g key={i}>
              {/* bar */}
              <rect
                x={x + 2}
                y={chartH - barH}
                width={bw}
                height={barH}
                rx="3"
                fill={isTop ? 'var(--color-expense, #EF4444)' : 'var(--color-income, #22C55E)'}
                opacity={isTop ? 1 : 0.65}
              />
              {/* amount label on hover-like always-on for bars with value */}
              {bar.amount > 0 && barData.length <= 12 && (
                <text
                  x={cx}
                  y={chartH - barH - 4}
                  textAnchor="middle"
                  fontSize="7"
                  fill="var(--text-secondary, #6B7280)"
                >
                  {bar.amount >= 1000
                    ? (bar.amount / 1000).toFixed(1) + 'k'
                    : bar.amount.toFixed(0)}
                </text>
              )}
              {/* x-axis label */}
              <text
                x={cx}
                y={chartH + 16}
                textAnchor="middle"
                fontSize="8"
                fill="var(--text-secondary, #6B7280)"
              >
                {bar.label}
              </text>
            </g>
          );
        })}
        {/* baseline */}
        <line
          x1="0" y1={chartH} x2={totalW} y2={chartH}
          stroke="var(--border-color, #E5E7EB)"
          strokeWidth="1"
        />
      </svg>
    );
  };

  const tabStyle = (active: boolean): React.CSSProperties => ({
    padding: '0.4rem 1rem',
    borderRadius: 'var(--radius-sm)',
    border: 'none',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: 600,
    transition: 'all 0.15s ease',
    backgroundColor: active ? 'var(--btn-primary-bg, #111827)' : 'transparent',
    color: active ? 'var(--btn-primary-text, #FFFFFF)' : 'var(--text-secondary)',
  });

  const cur = settings.currency;

  // ── empty state ────────────────────────────────────────────────────────
  if (expenses.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }} className="animate-fade-in">
        <EmptyState
          icon={<PieChart size={46} strokeWidth={1.5} />}
          title="No Analytics Available"
          description="Log some expenses to unlock category breakdowns and spending trends."
          actionText="Add Expense"
          onAction={() => setActiveTab('add')}
        />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }} className="animate-fade-in">

      {/* ── Page Header + Timeframe Tabs ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
            Financial Analytics
          </h2>
          <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Real-time insights from your expense data
          </p>
        </div>

        {/* Timeframe selector */}
        <div
          style={{
            display: 'flex',
            gap: '0.25rem',
            padding: '0.3rem',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          {(['weekly', 'monthly', 'yearly'] as Timeframe[]).map(tf => (
            <button key={tf} style={tabStyle(timeframe === tf)} onClick={() => setTimeframe(tf)}>
              {tf.charAt(0).toUpperCase() + tf.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* ── Key Metrics Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>

        {/* Avg Daily Expense */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ padding: '0.6rem', borderRadius: 'var(--radius-md)', backgroundColor: 'rgba(59,130,246,0.12)', color: '#3B82F6', flexShrink: 0 }}>
              <BarChart2 size={20} />
            </div>
            <div style={{ minWidth: 0 }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Avg Daily Expense</span>
              <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {cur}{avgDailyExpense.toFixed(2)}
              </h4>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>over {periodDays} days</span>
            </div>
          </div>
        </Card>

        {/* Top Category */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ padding: '0.6rem', borderRadius: 'var(--radius-md)', backgroundColor: 'rgba(239,68,68,0.12)', color: '#EF4444', flexShrink: 0 }}>
              <Award size={20} />
            </div>
            <div style={{ minWidth: 0 }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Top Spending Category</span>
              <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {topCategory ? topCategory.category : 'N/A'}
              </h4>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {topCategory ? `${cur}${topCategory.amount.toFixed(0)} · ${topCategory.percentage}%` : '—'}
              </span>
            </div>
          </div>
        </Card>

        {/* Highest Single Expense */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ padding: '0.6rem', borderRadius: 'var(--radius-md)', backgroundColor: 'rgba(245,158,11,0.12)', color: '#F59E0B', flexShrink: 0 }}>
              <TrendingDown size={20} />
            </div>
            <div style={{ minWidth: 0 }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Highest Transaction</span>
              <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {highestExpense ? `${cur}${highestExpense.amount.toFixed(2)}` : 'N/A'}
              </h4>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {highestExpense ? highestExpense.description : '—'}
              </span>
            </div>
          </div>
        </Card>

        {/* Total Transactions */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ padding: '0.6rem', borderRadius: 'var(--radius-md)', backgroundColor: 'rgba(16,185,129,0.12)', color: '#10B981', flexShrink: 0 }}>
              <Calendar size={20} />
            </div>
            <div style={{ minWidth: 0 }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Period Transactions</span>
              <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {periodExpenses.length}
              </h4>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {cur}{totalPeriodExpense.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })} total spent
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* ── Spending Trend Chart ── */}
      <Card>
        <CardHeader>
          <CardTitle>
            Spending Trend
            <span style={{ fontSize: '0.78rem', fontWeight: 400, color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>
              ({timeframe === 'weekly' ? 'Last 7 Days' : timeframe === 'monthly' ? 'This Month by Week' : 'This Year by Month'})
            </span>
          </CardTitle>
          <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            <span>
              Total: <strong style={{ color: 'var(--text-primary)' }}>{cur}{totalPeriodExpense.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {barData.every(b => b.amount === 0) ? (
            <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              No expense data in this period
            </div>
          ) : (
            <div style={{ overflowX: 'auto', paddingBottom: '0.25rem' }}>
              {renderBarChart()}
            </div>
          )}
          {/* legend */}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '2px', backgroundColor: 'var(--color-expense, #EF4444)' }} />
              <span>Highest period</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '2px', backgroundColor: 'var(--color-income, #22C55E)', opacity: 0.65 }} />
              <span>Other periods</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Category Breakdown ── */}
      {categoryBreakdown.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>

          {/* Donut Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Spending by Category</CardTitle>
            </CardHeader>
            <CardContent style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
              {renderDonutChart()}
              <div style={{ width: '100%', display: 'flex', flexWrap: 'wrap', gap: '0.4rem 0.9rem', justifyContent: 'center' }}>
                {categoryBreakdown.map(item => (
                  <div key={item.category} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem' }}>
                    <div style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: item.color, flexShrink: 0 }} />
                    <span style={{ color: 'var(--text-primary)' }}>{item.category}</span>
                    <span style={{ color: 'var(--text-muted)' }}>({item.percentage}%)</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Category Leaderboard */}
          <Card>
            <CardHeader>
              <CardTitle>Category Leaderboard</CardTitle>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                {categoryBreakdown.length} categories
              </span>
            </CardHeader>
            <CardContent>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                {categoryBreakdown.map((item, idx) => (
                  <div key={item.category} style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', minWidth: 0 }}>
                        {/* rank badge */}
                        <span
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            width: '18px',
                            height: '18px',
                            borderRadius: '50%',
                            backgroundColor: idx === 0 ? '#F59E0B' : idx === 1 ? 'rgba(156,163,175,0.4)' : 'var(--border-color)',
                            color: idx < 2 ? '#fff' : 'var(--text-muted)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {idx + 1}
                        </span>
                        <CategoryIcon category={item.category} size={15} />
                        <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.category}
                        </span>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: '0.5rem' }}>
                        <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                          {cur}{item.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginLeft: '0.35rem' }}>
                          {item.count} txn
                        </span>
                      </div>
                    </div>
                    {/* progress bar */}
                    <div style={{ width: '100%', height: '5px', backgroundColor: 'var(--border-color)', borderRadius: '99px', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${item.percentage}%`,
                          height: '100%',
                          backgroundColor: item.color,
                          borderRadius: '99px',
                          transition: 'width 0.4s ease',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardContent>
            <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              No expense records found for this period. Try switching to a different timeframe.
            </div>
          </CardContent>
        </Card>
      )}

    </div>
  );
};
