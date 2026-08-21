import React, { useEffect, useRef } from 'react';
import { Expense, Budget, PageType } from '../types';
import { CATEGORY_COLORS } from '../data';
import Chart from 'chart.js/auto';

interface DashboardPageProps {
  expenses: Expense[];
  budgets: Budget[];
  onNavigate: (page: PageType) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ expenses, budgets, onNavigate }) => {
  const trendRef = useRef<HTMLCanvasElement | null>(null);
  const donutRef = useRef<HTMLCanvasElement | null>(null);

  const totalSpent = expenses
    .filter(e => e.category !== 'Income')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalBudgetLimit = budgets.reduce((acc, curr) => acc + curr.limit, 60000);
  const remainingBudget = Math.max(0, totalBudgetLimit - totalSpent);

  useEffect(() => {
    let trendChart: Chart | null = null;
    let donutChart: Chart | null = null;

    if (trendRef.current) {
      trendChart = new Chart(trendRef.current, {
        type: 'line',
        data: {
          labels: Array.from({ length: 30 }, (_, i) => i + 1),
          datasets: [{
            data: [900, 1200, 800, 1500, 2200, 1100, 700, 1800, 2600, 1300, 900, 1100, 3200, 1400, 800, 1600, 2100, 900, 700, 1900, 2400, 1200, 3800, 1600, 900, 1100, 1300, 2200, 1500, totalSpent > 0 ? Math.round(totalSpent / 25) : 1207],
            borderColor: '#D4A24C',
            backgroundColor: 'rgba(212,162,76,0.12)',
            fill: true,
            tension: 0.35,
            pointRadius: 0,
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { 
            x: { grid: { display: false }, ticks: { maxTicksLimit: 6, font: { size: 10 } } }, 
            y: { grid: { color: 'rgba(120,120,120,0.08)' }, ticks: { font: { size: 10 } } } 
          }
        }
      });
    }

    if (donutRef.current) {
      const catTotals: Record<string, number> = {};
      expenses.filter(e => e.category !== 'Income').forEach(e => {
        catTotals[e.category] = (catTotals[e.category] || 0) + e.amount;
      });

      const labels = Object.keys(catTotals);
      const data = Object.values(catTotals);
      const bgColors = labels.map(l => {
        if (l === 'Food') return '#D4A24C';
        if (l === 'Transport') return '#4F8776';
        if (l === 'Shopping') return '#C1502E';
        if (l === 'Bills') return '#767F91';
        if (l === 'Health') return '#8AA6A0';
        return '#9A7AB8';
      });

      donutChart = new Chart(donutRef.current, {
        type: 'doughnut',
        data: {
          labels: labels.length ? labels : ['Food', 'Transport', 'Shopping', 'Bills'],
          datasets: [{
            data: data.length ? data : [4120, 1640, 5610, 3000],
            backgroundColor: bgColors.length ? bgColors : ['#D4A24C', '#4F8776', '#C1502E', '#767F91'],
            borderWidth: 2,
            borderColor: 'transparent'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { 
                boxWidth: 9, 
                padding: 10, 
                font: { size: 10.5, family: "'Space Grotesk', sans-serif" } 
              }
            }
          },
          cutout: '62%'
        }
      });
    }

    return () => {
      trendChart?.destroy();
      donutChart?.destroy();
    };
  }, [expenses, totalSpent]);

  return (
    <div className="page active" id="page-dashboard">
      <div className="grid grid-4" style={{ marginBottom: '18px' }}>
        <div className="card torn hoverable stat-card">
          <div className="stat-label">
            <span>Spent this month</span>
            <svg className="spark flex-shrink-0" width="34" height="16" viewBox="0 0 34 16">
              <polyline points="0,12 5,9 10,13 15,4 20,7 25,2 30,6 34,3" fill="none" stroke="var(--rust)" strokeWidth="1.6" />
            </svg>
          </div>
          <div className="stat-value num">₹{totalSpent.toLocaleString('en-IN')}</div>
          <div className="stat-delta up">↑ 12% vs last month</div>
        </div>

        <div className="card torn hoverable stat-card">
          <div className="stat-label">Budget remaining</div>
          <div className="stat-value num">₹{remainingBudget.toLocaleString('en-IN')}</div>
          <div className="stat-delta down">On track · 8 days left</div>
        </div>

        <div className="card torn hoverable stat-card">
          <div className="stat-label">Upcoming bills</div>
          <div className="stat-value num">₹6,400</div>
          <div className="stat-delta" style={{ color: 'var(--text-muted)' }}>3 due this week</div>
        </div>

        <div className="card torn hoverable stat-card">
          <div className="stat-label">Avg. daily spend</div>
          <div className="stat-value num">₹1,607</div>
          <div className="stat-delta up">↑ ₹120 vs avg</div>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginBottom: '18px' }}>
        <div className="card torn" style={{ padding: '20px' }}>
          <div className="section-head">
            <div>
              <div className="section-title">Spending trend</div>
              <div className="section-sub" style={{ marginBottom: 0 }}>Daily outflow, last 30 days</div>
            </div>
          </div>
          <div className="chart-container" style={{ height: '170px' }}>
            <canvas ref={trendRef}></canvas>
          </div>
        </div>

        <div className="card torn" style={{ padding: '20px' }}>
          <div className="section-head">
            <div>
              <div className="section-title">By category</div>
              <div className="section-sub" style={{ marginBottom: 0 }}>Share of this month's spend</div>
            </div>
          </div>
          <div className="chart-container" style={{ height: '170px' }}>
            <canvas ref={donutRef}></canvas>
          </div>
        </div>
      </div>

      <div className="card torn" style={{ padding: '20px' }}>
        <div className="section-head">
          <div className="section-title" style={{ marginBottom: 0 }}>Recent transactions</div>
          <button className="link-cta" onClick={() => onNavigate('expenses')}>View all →</button>
        </div>
        <div className="table-scroll">
          <table className="w-full">
            <thead>
              <tr>
                <th>Merchant</th>
                <th>Category</th>
                <th className="table-hide-mobile">Date</th>
                <th className="table-hide-mobile">Account</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {expenses.slice(0, 5).map(e => {
                const isInc = e.category === 'Income';
                const c = CATEGORY_COLORS[e.category] || CATEGORY_COLORS.Food;
                return (
                  <tr key={e.id}>
                    <td style={{ fontWeight: 500 }}>{e.merchant}</td>
                    <td>
                      <span className="cat-pill" style={{ background: c.bg, color: c.fg }}>
                        <span className="cat-dot" style={{ background: c.dot }}></span>
                        {e.category}
                      </span>
                    </td>
                    <td className="table-hide-mobile">{e.date}</td>
                    <td className="table-hide-mobile">{e.account}</td>
                    <td className={`amt ${isInc ? 'pos' : 'neg'}`} style={{ textAlign: 'right' }}>
                      {isInc ? '+' : '−'} ₹{e.amount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
