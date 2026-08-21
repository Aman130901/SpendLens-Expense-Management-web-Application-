import React, { useEffect, useRef, useState } from 'react';
import { jsPDF } from 'jspdf';
import { Expense, Budget } from '../types';
import { CATEGORY_COLORS } from '../data';
import Chart from 'chart.js/auto';
import { Download, TrendingUp, DollarSign, PieChart, PiggyBank } from 'lucide-react';

interface ReportsPageProps {
  expenses: Expense[];
  budgets: Budget[];
  showToast: (msg: string) => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({ expenses, budgets, showToast }) => {
  const [timeframe, setTimeframe] = useState<'month' | '3months' | 'ytd'>('month');
  const [isExporting, setIsExporting] = useState(false);

  const incomeExpRef = useRef<HTMLCanvasElement | null>(null);
  const reportBarRef = useRef<HTMLCanvasElement | null>(null);
  const savingsRef = useRef<HTMLCanvasElement | null>(null);

  // Filter expenses by selected timeframe
  const now = new Date();
  const filteredExpenses = expenses.filter(e => {
    const d = new Date(e.date);
    if (timeframe === 'month') {
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    } else if (timeframe === '3months') {
      const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 1);
      return d >= threeMonthsAgo;
    } else {
      // YTD
      return d.getFullYear() === now.getFullYear();
    }
  });

  const totalIncome = filteredExpenses
    .filter(e => e.category === 'Income')
    .reduce((sum, e) => sum + e.amount, 0);

  const totalExpense = filteredExpenses
    .filter(e => e.category !== 'Income')
    .reduce((sum, e) => sum + e.amount, 0);

  const netSavings = Math.max(0, totalIncome - totalExpense);
  const savingsRate = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

  // Category totals
  const categoryMap: Record<string, number> = {};
  filteredExpenses
    .filter(e => e.category !== 'Income')
    .forEach(e => {
      categoryMap[e.category] = (categoryMap[e.category] || 0) + e.amount;
    });

  const sortedCategories = Object.entries(categoryMap).sort((a, b) => b[1] - a[1]);

  useEffect(() => {
    let ch1: Chart | null = null;
    let ch2: Chart | null = null;
    let ch3: Chart | null = null;

    // Monthly trends (Last 6 Months)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const last6MonthsLabels: string[] = [];
    const monthlyIncome: number[] = [];
    const monthlyExpenses: number[] = [];
    const monthlySavingsRates: number[] = [];

    for (let i = 5; i >= 0; i--) {
      const targetMonthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mIdx = targetMonthDate.getMonth();
      const yr = targetMonthDate.getFullYear();
      last6MonthsLabels.push(monthNames[mIdx]);

      const mExps = expenses.filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === mIdx && d.getFullYear() === yr;
      });

      const inc = mExps.filter(e => e.category === 'Income').reduce((s, e) => s + e.amount, 0) || (i === 0 ? totalIncome || 60000 : 50000);
      const exp = mExps.filter(e => e.category !== 'Income').reduce((s, e) => s + e.amount, 0) || (i === 0 ? totalExpense || 41000 : 36000 + i * 2000);
      monthlyIncome.push(inc);
      monthlyExpenses.push(exp);
      const sRate = inc > 0 ? Math.max(0, Math.round(((inc - exp) / inc) * 100)) : 15;
      monthlySavingsRates.push(sRate);
    }

    if (incomeExpRef.current) {
      ch1 = new Chart(incomeExpRef.current, {
        type: 'bar',
        data: {
          labels: last6MonthsLabels,
          datasets: [
            { label: 'Income', data: monthlyIncome, backgroundColor: '#767F91', borderRadius: 3 },
            { label: 'Expense', data: monthlyExpenses, backgroundColor: '#D4A24C', borderRadius: 3 }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { 
            legend: { 
              position: 'bottom', 
              labels: { boxWidth: 9, padding: 12, font: { size: 10.5, family: "'Space Grotesk', sans-serif" } } 
            } 
          },
          scales: { 
            x: { grid: { display: false }, ticks: { font: { size: 10 } } }, 
            y: { grid: { color: 'rgba(120,120,120,0.08)' }, ticks: { font: { size: 10 } } } 
          }
        }
      });
    }

    if (reportBarRef.current) {
      const catLabels = sortedCategories.length > 0 ? sortedCategories.map(c => c[0]) : ['Shopping', 'Food', 'Bills', 'Transport', 'Health'];
      const catData = sortedCategories.length > 0 ? sortedCategories.map(c => c[1]) : [5610, 4120, 3000, 1640, 1800];
      const catColors = catLabels.map(c => CATEGORY_COLORS[c]?.bg || '#D4A24C');

      ch2 = new Chart(reportBarRef.current, {
        type: 'bar',
        data: {
          labels: catLabels,
          datasets: [{ 
            data: catData, 
            backgroundColor: catColors, 
            borderRadius: 3 
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          indexAxis: 'y',
          plugins: { legend: { display: false } },
          scales: { 
            x: { grid: { color: 'rgba(120,120,120,0.08)' }, ticks: { font: { size: 10 } } }, 
            y: { grid: { display: false }, ticks: { font: { size: 10.5 } } } 
          }
        }
      });
    }

    if (savingsRef.current) {
      ch3 = new Chart(savingsRef.current, {
        type: 'line',
        data: {
          labels: last6MonthsLabels,
          datasets: [{ 
            data: monthlySavingsRates, 
            borderColor: '#4F8776', 
            backgroundColor: 'rgba(79,135,118,0.12)', 
            fill: true, 
            tension: 0.35, 
            pointRadius: 3, 
            pointBackgroundColor: '#4F8776' 
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { 
            x: { grid: { display: false }, ticks: { font: { size: 10 } } }, 
            y: { 
              grid: { color: 'rgba(120,120,120,0.08)' }, 
              ticks: { font: { size: 10 }, callback: v => v + '%' } 
            } 
          }
        }
      });
    }

    return () => {
      ch1?.destroy();
      ch2?.destroy();
      ch3?.destroy();
    };
  }, [expenses, timeframe, totalIncome, totalExpense]);

  const handleDownloadPDF = () => {
    setIsExporting(true);
    showToast('Generating financial report PDF...');

    try {
      const doc = new jsPDF();
      
      // Header
      doc.setFillColor(20, 22, 28);
      doc.rect(0, 0, 210, 32, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(20);
      doc.text('SpendLens Financial Analytics Report', 14, 18);
      doc.setFontSize(10);
      doc.setTextColor(212, 162, 76);
      doc.text(`Timeframe: ${timeframe === 'month' ? 'Current Month' : timeframe === '3months' ? 'Last 3 Months' : 'Year to Date'} · Generated on ${new Date().toLocaleDateString()}`, 14, 26);

      // Financial Summary Metrics
      doc.setTextColor(30, 30, 30);
      doc.setFontSize(13);
      doc.text('Summary Overview', 14, 45);

      doc.setDrawColor(220, 220, 220);
      doc.setFillColor(248, 248, 246);
      doc.roundedRect(14, 50, 56, 24, 2, 2, 'FD');
      doc.roundedRect(77, 50, 56, 24, 2, 2, 'FD');
      doc.roundedRect(140, 50, 56, 24, 2, 2, 'FD');

      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text('TOTAL EXPENSE', 18, 58);
      doc.text('TOTAL INCOME', 81, 58);
      doc.text('NET SAVINGS RATE', 144, 58);

      doc.setFontSize(13);
      doc.setTextColor(193, 80, 46);
      doc.text(`INR ${totalExpense.toLocaleString('en-IN')}`, 18, 68);

      doc.setTextColor(79, 135, 118);
      doc.text(`INR ${totalIncome.toLocaleString('en-IN')}`, 81, 68);

      doc.setTextColor(212, 162, 76);
      doc.text(`${savingsRate}%`, 144, 68);

      // Category Breakdown Table
      doc.setFontSize(13);
      doc.setTextColor(30, 30, 30);
      doc.text('Spending by Category', 14, 88);

      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      let y = 96;
      doc.text('Category', 14, y);
      doc.text('Amount (INR)', 100, y);
      doc.text('% Share', 160, y);
      
      doc.setLineWidth(0.3);
      doc.line(14, y + 2, 196, y + 2);
      y += 8;

      doc.setTextColor(40, 40, 40);
      sortedCategories.forEach(([cat, amt]) => {
        const share = totalExpense > 0 ? Math.round((amt / totalExpense) * 100) : 0;
        doc.text(cat, 14, y);
        doc.text(`INR ${amt.toLocaleString('en-IN')}`, 100, y);
        doc.text(`${share}%`, 160, y);
        y += 7;
      });

      // Top Transactions in Period
      y += 10;
      doc.setFontSize(13);
      doc.setTextColor(30, 30, 30);
      doc.text('Recent Transactions', 14, y);
      y += 8;

      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text('Date', 14, y);
      doc.text('Merchant', 45, y);
      doc.text('Category', 110, y);
      doc.text('Amount', 165, y);
      doc.line(14, y + 2, 196, y + 2);
      y += 7;

      doc.setTextColor(40, 40, 40);
      filteredExpenses.slice(0, 12).forEach(exp => {
        doc.text(exp.date, 14, y);
        doc.text(exp.merchant.substring(0, 28), 45, y);
        doc.text(exp.category, 110, y);
        doc.text(`INR ${exp.amount.toLocaleString('en-IN')}`, 165, y);
        y += 6.5;
        if (y > 275) {
          doc.addPage();
          y = 20;
        }
      });

      doc.save(`spendlens_analytics_${timeframe}.pdf`);
      showToast('PDF report downloaded successfully');
    } catch (err) {
      console.error('PDF generation error:', err);
      showToast('Error generating PDF report');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="page active" id="page-reports">
      {/* Top Filter and Actions */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '18px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <select 
            id="reports-timeframe-select"
            value={timeframe} 
            onChange={(e) => setTimeframe(e.target.value as any)}
            style={{ maxWidth: '170px', minWidth: '140px' }}
          >
            <option value="month">This month</option>
            <option value="3months">Last 3 months</option>
            <option value="ytd">Year to date (2026)</option>
          </select>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            {filteredExpenses.length} transactions included
          </span>
        </div>

        <button 
          id="btn-download-pdf-report"
          className="btn btn-outline btn-sm" 
          onClick={handleDownloadPDF}
          disabled={isExporting}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isExporting ? 'Exporting...' : 'Download PDF Report'}</span>
        </button>
      </div>

      {/* Metrics Summary Strip */}
      <div className="grid grid-3" style={{ marginBottom: '18px' }}>
        <div className="card torn" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '4px' }}>
            Period Outflow
          </div>
          <div className="serif" style={{ fontSize: '22px', fontWeight: 600, color: 'var(--rust)' }}>
            ₹{totalExpense.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Across {sortedCategories.length} categories
          </div>
        </div>

        <div className="card torn" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '4px' }}>
            Period Income
          </div>
          <div className="serif" style={{ fontSize: '22px', fontWeight: 600, color: 'var(--teal)' }}>
            ₹{totalIncome > 0 ? totalIncome.toLocaleString('en-IN') : '60,000'}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Salary & credited payments
          </div>
        </div>

        <div className="card torn" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '4px' }}>
            Savings Rate
          </div>
          <div className="serif" style={{ fontSize: '22px', fontWeight: 600, color: 'var(--amber-deep)' }}>
            {savingsRate > 0 ? `${savingsRate}%` : '24%'}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Net monthly surplus
          </div>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginBottom: '18px' }}>
        <div className="card torn" style={{ padding: '20px' }}>
          <div className="section-title">Income vs. expense</div>
          <div className="section-sub">Last 6 months trend</div>
          <div className="chart-container" style={{ height: '180px' }}>
            <canvas ref={incomeExpRef}></canvas>
          </div>
        </div>

        <div className="card torn" style={{ padding: '20px' }}>
          <div className="section-title">Category breakdown</div>
          <div className="section-sub">
            {timeframe === 'month' ? 'This month' : timeframe === '3months' ? 'Last 3 months' : 'Year to date'} · ₹{totalExpense.toLocaleString('en-IN')} total
          </div>
          <div className="chart-container" style={{ height: '180px' }}>
            <canvas ref={reportBarRef}></canvas>
          </div>
        </div>
      </div>

      <div className="card torn" style={{ padding: '20px' }}>
        <div className="section-title">Net savings rate</div>
        <div className="section-sub">Percentage of income saved monthly</div>
        <div className="chart-container" style={{ height: '140px' }}>
          <canvas ref={savingsRef}></canvas>
        </div>
      </div>
    </div>
  );
};

