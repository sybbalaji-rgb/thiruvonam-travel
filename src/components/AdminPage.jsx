import React, { useState } from 'react';
import {
  LayoutDashboard, TrendingUp, Bus, Train, Users,
  Search, Filter, CheckCircle2, ArrowUpRight, DollarSign, Calendar
} from 'lucide-react';
import { C, FONT_HEADING, fmtMoney } from '../data/mockData';
import { Card, Btn, Badge } from './CommonUI';

export function AdminPage({
  allBookings = [],
  go
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Base mock bookings data combined with active user bookings
  const mockTable = [
    { id: 'TVN-99820', user: 'Devika Nair', route: 'Bengaluru → Kochi', date: '2026-08-26', mode: 'bus', seats: 2, amount: 3120, status: 'Confirmed' },
    { id: 'TVN-99742', user: 'Rahul Menon', route: 'Chennai → Thrissur', date: '2026-08-26', mode: 'train', seats: 1, amount: 890, status: 'Boarding' },
    { id: 'TVN-99611', user: 'Sneha Pillai', route: 'Mumbai → Kochi', date: '2026-08-25', mode: 'bus', seats: 3, amount: 5460, status: 'Arrived' },
    { id: 'TVN-99504', user: 'Arjun Nambiar', route: 'Hyderabad → Kochi', date: '2026-08-26', mode: 'bus', seats: 2, amount: 3800, status: 'Confirmed' },
    { id: 'TVN-99432', user: 'Meera George', route: 'Bengaluru → Kozhikode', date: '2026-08-27', mode: 'bus', seats: 1, amount: 1450, status: 'Confirmed' },
  ];

  const userEntries = allBookings.map(b => ({
    id: b.id,
    user: b.passengers[0]?.name || 'App User',
    route: `${b.search.from} → ${b.search.to}`,
    date: b.search.date || '2026-08-26',
    mode: b.trip?.mode || 'bus',
    seats: b.selectedSeats.length,
    amount: b.grand || b.total,
    status: 'Confirmed'
  }));

  const combinedRegistry = [...userEntries, ...mockTable];

  // Filtered Registry
  const filteredRegistry = combinedRegistry.filter(r => {
    const matchSearch =
      r.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.route.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || r.status.toUpperCase() === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalRevenue = combinedRegistry.reduce((acc, curr) => acc + (curr.amount || 0), 248500);
  const totalBookingsCount = 428 + userEntries.length;

  const chartDays = [
    { day: 'Mon 21', count: 18, peak: false },
    { day: 'Tue 22', count: 24, peak: false },
    { day: 'Wed 23', count: 32, peak: false },
    { day: 'Thu 24', count: 48, peak: false },
    { day: 'Fri 25 (Rush)', count: 86, peak: true },
    { day: 'Sat 26 (Uthradam)', count: 112, peak: true },
    { day: 'Sun 27 (Thiruvonam)', count: 94, peak: true },
  ];

  const maxCount = Math.max(...chartDays.map(d => d.count));

  return (
    <div style={{ maxWidth: 1080, margin: '0 auto', padding: '24px 20px 80px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: C.greenSoft,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <LayoutDashboard size={22} color={C.green} />
          </div>
          <div>
            <h2 style={{ fontFamily: FONT_HEADING, fontSize: 24, fontWeight: 900, color: C.greenDark, margin: 0 }}>
              Executive Fleet & Revenue Analytics
            </h2>
            <div style={{ fontSize: 12.5, color: C.gray }}>
              Real-time monitoring for Onam Homecoming 2026 Fleet Operations
            </div>
          </div>
        </div>

        <Badge tone="emerald" size="lg">LIVE SYSTEM ADMIN</Badge>
      </div>

      {/* 4 Metric Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 16,
          marginBottom: 24
        }}
      >
        {[
          { label: 'Total Passengers Booked', value: totalBookingsCount, change: '+24% today', color: C.greenDark },
          { label: 'Gross Revenue', value: fmtMoney(totalRevenue), change: '+38% vs 2025', color: C.greenDark },
          { label: 'Active Fleet Operations', value: '64 Coaches & Trains', change: '100% on schedule', color: C.charcoal },
          { label: 'Average Fleet Occupancy', value: '91.4%', change: 'Peak Festival Surge', color: C.goldDark }
        ].map((m, i) => (
          <Card key={i} style={{ padding: 20 }}>
            <div style={{ fontSize: 11.5, color: C.gray, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 6 }}>
              {m.label}
            </div>
            <div style={{ fontWeight: 900, fontSize: 24, color: m.color }}>
              {m.value}
            </div>
            <div style={{ fontSize: 11, color: C.success, fontWeight: 700, marginTop: 4 }}>
              {m.change}
            </div>
          </Card>
        ))}
      </div>

      {/* Chart Section */}
      <Card style={{ padding: 24, marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, color: C.greenDark }}>
              7-Day Festive Booking Volume
            </div>
            <div style={{ fontSize: 12, color: C.gray }}>
              Peak passenger demand observed on Uthradam (Aug 26) & Thiruvonam (Aug 27)
            </div>
          </div>
          <Badge tone="gold">ONAM SURGE</Badge>
        </div>

        {/* Visual Bar Chart */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: 14,
            height: 160,
            paddingTop: 20,
            borderBottom: `1px solid ${C.borderSubtle}`
          }}
        >
          {chartDays.map((d, idx) => {
            const heightPercent = (d.count / maxCount) * 100;
            return (
              <div key={idx} style={{ flex: 1, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: d.peak ? C.goldDark : C.gray, marginBottom: 6 }}>
                  {d.count}
                </span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: 42,
                    height: `${heightPercent}%`,
                    minHeight: 8,
                    background: d.peak
                      ? `linear-gradient(180deg, ${C.gold} 0%, ${C.goldDark} 100%)`
                      : `linear-gradient(180deg, ${C.green} 0%, ${C.greenDark} 100%)`,
                    borderRadius: '8px 8px 0 0',
                    transition: 'height 0.4s ease'
                  }}
                />
                <div style={{ fontSize: 10.5, color: d.peak ? C.greenDark : C.gray, fontWeight: d.peak ? 800 : 600, marginTop: 8, whiteSpace: 'nowrap' }}>
                  {d.day}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Live Booking Registry Table */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <div
          style={{
            padding: '16px 20px',
            borderBottom: `1px solid ${C.border}`,
            background: C.ivory,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12
          }}
        >
          <div style={{ fontWeight: 800, fontSize: 15, color: C.greenDark }}>
            Recent Passenger Bookings ({filteredRegistry.length})
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <input
              style={{
                padding: '6px 12px',
                borderRadius: 8,
                border: `1px solid ${C.border}`,
                fontSize: 12.5,
                width: 180,
                outline: 'none',
                background: '#fff'
              }}
              placeholder="Search by ID, User, Route..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />

            <select
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                border: `1px solid ${C.border}`,
                fontSize: 12.5,
                background: '#fff',
                outline: 'none'
              }}
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="BOARDING">Boarding</option>
              <option value="ARRIVED">Arrived</option>
            </select>
          </div>
        </div>

        {/* Table Content */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#FAF7F0', borderBottom: `1px solid ${C.borderSubtle}` }}>
                {['Ref ID', 'Passenger', 'Route', 'Date', 'Seats', 'Paid', 'Status'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '10px 16px', color: C.gray, fontWeight: 800, fontSize: 11.5, textTransform: 'uppercase' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredRegistry.map((r, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${C.borderSubtle}` }}>
                  <td style={{ padding: '12px 16px', fontWeight: 800, color: C.greenDark }}>{r.id}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700 }}>{r.user}</td>
                  <td style={{ padding: '12px 16px', color: C.charcoal }}>{r.route}</td>
                  <td style={{ padding: '12px 16px', color: C.gray }}>{r.date}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ background: C.ivory, padding: '2px 8px', borderRadius: 4, fontWeight: 700 }}>
                      {r.seats} seat{r.seats > 1 ? 's' : ''}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontWeight: 800, color: C.greenDark }}>{fmtMoney(r.amount)}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <Badge tone={r.status === 'Arrived' ? 'gray' : r.status === 'Boarding' ? 'gold' : 'green'} size="sm">
                      {r.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
