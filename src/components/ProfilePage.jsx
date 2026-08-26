import React, { useState } from 'react';
import {
  User, Users, History, Settings, Plus, Trash2, Check,
  Sparkles, MapPin, Phone, Mail, Home, LogOut
} from 'lucide-react';
import { C, FONT_HEADING, fmtMoney } from '../data/mockData';
import { Card, Btn, Badge, Field, inputStyle } from './CommonUI';
import { useAuth } from '../context/AuthContext';

export function ProfilePage({
  profile,
  setProfile,
  travelers,
  setTravelers,
  pastBookings,
  showToast,
  go
}) {
  const { user, logout, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('personal'); // personal | travelers | history | settings
  const [newTravelerOpen, setNewTravelerOpen] = useState(false);
  const [newTraveler, setNewTraveler] = useState({ name: '', age: '', gender: 'Female', phone: '' });

  const tabs = [
    { id: 'personal', label: 'Personal Details', icon: User },
    { id: 'travelers', label: `Saved Travelers (${travelers.length})`, icon: Users },
    { id: 'history', label: `Past Voyages (${pastBookings.length})`, icon: History },
    { id: 'settings', label: 'Preferences', icon: Settings },
  ];

  const handleSaveTraveler = (e) => {
    e.preventDefault();
    if (!newTraveler.name.trim() || !newTraveler.age) {
      showToast('Please provide traveler name and age.', 'error');
      return;
    }
    const travelerObj = {
      id: `t-${Date.now()}`,
      name: newTraveler.name.trim(),
      age: parseInt(newTraveler.age, 10),
      gender: newTraveler.gender,
      phone: newTraveler.phone.trim()
    };
    setTravelers(prev => [...prev, travelerObj]);
    setNewTraveler({ name: '', age: '', gender: 'Female', phone: '' });
    setNewTravelerOpen(false);
    showToast(`Saved ${travelerObj.name} to your traveler roster.`);
  };

  const handleDeleteTraveler = (id, name) => {
    setTravelers(prev => prev.filter(t => t.id !== id));
    showToast(`Removed ${name} from saved travelers.`);
  };

  const handleLogout = async () => {
    await logout();
    showToast('Signed out from Thiruvonam.');
    go('login');
  };

  const handleSavePersonal = () => {
    updateProfile({
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      homeTown: profile.homeTown
    });
    showToast('Personal information updated successfully.');
  };

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '24px 20px 80px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <h2
          style={{
            fontFamily: FONT_HEADING,
            fontSize: 24,
            fontWeight: 900,
            color: '#164A32',
            margin: 0
          }}
        >
          Account & Traveler Profiles
        </h2>
        <Badge tone="green" size="sm">Traveler Account</Badge>
      </div>

      <p style={{ fontSize: 13.5, color: C.gray, marginBottom: 20 }}>
        Manage your contact details, saved companions for 1-click booking, and past voyage receipts.
      </p>

      {/* Profile Tabs */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          marginBottom: 20,
          flexWrap: 'wrap',
          borderBottom: `1px solid ${C.border}`,
          paddingBottom: 10
        }}
      >
        {tabs.map(t => {
          const isSelected = activeTab === t.id;
          const TIcon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              style={{
                padding: '8px 14px',
                borderRadius: 999,
                fontSize: 13,
                fontWeight: isSelected ? 800 : 600,
                cursor: 'pointer',
                border: `1px solid ${isSelected ? '#164A32' : C.border}`,
                background: isSelected ? '#164A32' : '#fff',
                color: isSelected ? '#fff' : C.charcoal,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                transition: 'all 0.15s ease'
              }}
            >
              <TIcon size={14} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Personal Details */}
      {activeTab === 'personal' && (
        <Card style={{ padding: 24 }}>
          <div style={{ fontWeight: 800, fontSize: 15, color: '#164A32', marginBottom: 16 }}>
            Personal Information
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Field label="Full Name">
              <input
                style={inputStyle}
                value={profile.name}
                onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
              />
            </Field>
            <Field label="Email Address">
              <input
                style={inputStyle}
                value={profile.email}
                onChange={e => setProfile(p => ({ ...p, email: e.target.value }))}
              />
            </Field>
            <Field label="Mobile Number">
              <input
                style={inputStyle}
                value={profile.phone}
                onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))}
              />
            </Field>
            <Field label="Home District (Kerala)">
              <input
                style={inputStyle}
                placeholder="e.g. Ernakulam / Thrissur"
                value={profile.homeTown || 'Ernakulam, Kerala'}
                onChange={e => setProfile(p => ({ ...p, homeTown: e.target.value }))}
              />
            </Field>
            <div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'space-between' }}>
              <Btn onClick={handleSavePersonal}>
                Save Changes
              </Btn>

              <button
                type="button"
                onClick={handleLogout}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '9px 16px',
                  borderRadius: 12,
                  border: '1px solid #DC2626',
                  background: '#FEF2F2',
                  color: '#DC2626',
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: 'pointer'
                }}
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* Tab 2: Saved Travelers */}
      {activeTab === 'travelers' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <span style={{ fontSize: 13.5, color: C.gray }}>
              Save family & friends details for fast checkout during rush hours.
            </span>
            <Btn
              size="sm"
              icon={Plus}
              onClick={() => setNewTravelerOpen(o => !o)}
            >
              Add Traveler
            </Btn>
          </div>

          {/* Add Traveler Form */}
          {newTravelerOpen && (
            <Card style={{ padding: 20, marginBottom: 16 }}>
              <div style={{ fontWeight: 800, fontSize: 14, color: '#164A32', marginBottom: 12 }}>
                Add New Traveler
              </div>
              <form onSubmit={handleSaveTraveler}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <Field label="Full Name" required>
                      <input
                        style={inputStyle}
                        placeholder="e.g. Gopika Anilkumar"
                        value={newTraveler.name}
                        onChange={e => setNewTraveler(t => ({ ...t, name: e.target.value }))}
                      />
                    </Field>
                  </div>
                  <Field label="Age" required>
                    <input
                      type="number"
                      style={inputStyle}
                      placeholder="24"
                      value={newTraveler.age}
                      onChange={e => setNewTraveler(t => ({ ...t, age: e.target.value }))}
                    />
                  </Field>
                  <Field label="Gender" required>
                    <select
                      style={inputStyle}
                      value={newTraveler.gender}
                      onChange={e => setNewTraveler(t => ({ ...t, gender: e.target.value }))}
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                  </Field>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <Field label="Phone Number">
                      <input
                        style={inputStyle}
                        placeholder="9876543210"
                        value={newTraveler.phone}
                        onChange={e => setNewTraveler(t => ({ ...t, phone: e.target.value }))}
                      />
                    </Field>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                  <Btn size="sm" type="submit">Save Traveler</Btn>
                  <Btn size="sm" variant="ghost" onClick={() => setNewTravelerOpen(false)}>Cancel</Btn>
                </div>
              </form>
            </Card>
          )}

          {/* Traveler Cards List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {travelers.length === 0 ? (
              <Card style={{ padding: 30, textAlign: 'center', color: C.gray, fontSize: 13 }}>
                No saved travelers yet. Add one above to speed up booking!
              </Card>
            ) : (
              travelers.map(t => (
                <Card
                  key={t.id || t.name}
                  style={{
                    padding: '14px 18px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 14.5, color: C.charcoal }}>
                      {t.name}
                    </div>
                    <div style={{ fontSize: 12, color: C.gray, marginTop: 2 }}>
                      {t.age} yrs · {t.gender} {t.phone && `· 📱 ${t.phone}`}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteTraveler(t.id, t.name)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: C.error,
                      cursor: 'pointer',
                      padding: 6
                    }}
                    title="Remove traveler"
                  >
                    <Trash2 size={16} />
                  </button>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Past History */}
      {activeTab === 'history' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {pastBookings.length === 0 ? (
            <Card style={{ padding: 30, textAlign: 'center', color: C.gray, fontSize: 13 }}>
              No past voyages on record.
            </Card>
          ) : (
            pastBookings.map(b => (
              <Card key={b.id} style={{ padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <div style={{ fontWeight: 800, fontSize: 15, color: '#164A32' }}>
                    {b.search.from} → {b.search.to}
                  </div>
                  <Badge tone="green">Completed</Badge>
                </div>
                <div style={{ fontSize: 12.5, color: C.gray }}>
                  {b.search.date} · {b.trip.operator} · Ref: #{b.id}
                </div>
                <div style={{ fontSize: 12.5, color: C.charcoal, fontWeight: 700, marginTop: 4 }}>
                  Seats: {b.selectedSeats.join(', ')} · Paid: {fmtMoney(b.grand || b.total)}
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Tab 4: Preferences */}
      {activeTab === 'settings' && (
        <Card style={{ padding: 22 }}>
          <div style={{ fontWeight: 800, fontSize: 15, color: '#164A32', marginBottom: 14 }}>
            Notification & Travel Preferences
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 13.5 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
              <input type="checkbox" defaultChecked style={{ accentColor: '#164A32' }} />
              <span>WhatsApp live alerts for coach arrival & delay notifications</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
              <input type="checkbox" defaultChecked style={{ accentColor: '#164A32' }} />
              <span>SMS updates for seat hold reminders</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
              <input type="checkbox" defaultChecked style={{ accentColor: '#164A32' }} />
              <span>Onam special discount announcements & priority flash sales</span>
            </label>
          </div>
        </Card>
      )}
    </div>
  );
}
