import React, { useState } from 'react';
import {
  ArrowLeft, MapPin, Users, Check, Plus, Sparkles, Navigation, Clock
} from 'lucide-react';
import { C, FONT_HEADING, PICKUP_POINTS } from '../data/mockData';
import { StepIndicator } from './StepIndicator';
import { Btn, Card, Badge, Field, inputStyle } from './CommonUI';

export function PickupPage({
  pickup,
  setPickup,
  onContinue,
  onBack,
  showToast
}) {
  const [customGroupOpen, setCustomGroupOpen] = useState(false);
  const [customGroupName, setCustomGroupName] = useState('');
  const [createdGroups, setCreatedGroups] = useState([]);

  const handleCreateGroup = (e) => {
    e.preventDefault();
    if (!customGroupName.trim()) return;
    const newGroup = {
      id: `cg-${Date.now()}`,
      name: customGroupName.trim(),
      sub: 'Custom Festive Gathering Spot',
      travelers: 1,
      time: '09:30 PM'
    };
    setCreatedGroups(prev => [newGroup, ...prev]);
    setPickup(newGroup.name);
    setCustomGroupName('');
    setCustomGroupOpen(false);
    showToast(`Created pickup hub "${newGroup.name}" and joined!`);
  };

  const allPoints = [...createdGroups, ...PICKUP_POINTS];

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '24px 20px 80px' }}>
      <StepIndicator current={5} />

      <button
        type="button"
        onClick={onBack}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 13,
          fontWeight: 700,
          color: C.green,
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          marginBottom: 10
        }}
      >
        <ArrowLeft size={16} /> Back to Passenger Details
      </button>

      <h2
        style={{
          fontFamily: FONT_HEADING,
          fontSize: 24,
          fontWeight: 900,
          color: C.greenDark,
          margin: '0 0 4px'
        }}
      >
        Where Should We Pick You Up?
      </h2>
      <p style={{ fontSize: 13.5, color: C.gray, marginBottom: 20 }}>
        Join other homebound Malayalees departing from the same area. Our coaches pause at official festive hubs for easy boarding.
      </p>

      {/* Pickup Points List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {allPoints.map(pt => {
          const isSelected = pickup === pt.name;
          return (
            <Card
              key={pt.name}
              id={`pickup-point-${pt.name.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => {
                setPickup(pt.name);
                showToast(`Selected ${pt.name} as your boarding point.`);
              }}
              style={{
                padding: '18px 20px',
                borderColor: isSelected ? C.gold : C.border,
                borderWidth: isSelected ? 2 : 1,
                cursor: 'pointer',
                background: isSelected ? 'linear-gradient(180deg, #FFFDF8 0%, #FFFFFF 100%)' : '#FFFFFF',
                boxShadow: isSelected ? '0 4px 16px rgba(201,162,39,0.18)' : '0 1px 3px rgba(43,38,32,0.04)',
                transition: 'all 0.18s ease'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      background: isSelected ? C.goldSoft : C.greenSoft,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <MapPin size={20} color={isSelected ? C.goldDark : C.green} />
                  </div>

                  <div>
                    <div style={{ fontWeight: 800, fontSize: 15, color: C.charcoal }}>
                      {pt.name}
                    </div>
                    <div style={{ fontSize: 12, color: C.gray, marginTop: 2 }}>
                      {pt.sub} · <span style={{ color: C.charcoal, fontWeight: 600 }}>Pickup {pt.time}</span>
                    </div>
                    <div style={{ fontSize: 11.5, color: C.goldDark, fontWeight: 700, marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Users size={12} /> {pt.travelers} homebound travelers boarding here
                    </div>
                  </div>
                </div>

                <div>
                  {isSelected ? (
                    <Badge tone="green" size="md">
                      <Check size={12} strokeWidth={3} /> Selected Hub
                    </Badge>
                  ) : (
                    <Btn
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPickup(pt.name);
                        showToast(`Joined pickup hub at ${pt.name}.`);
                      }}
                    >
                      Join Hub
                    </Btn>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Create Custom Pickup Group */}
      <div style={{ marginTop: 18 }}>
        {!customGroupOpen ? (
          <Btn
            variant="subtle"
            full
            icon={Plus}
            onClick={() => setCustomGroupOpen(true)}
          >
            Create Custom Pickup Spot with Friends
          </Btn>
        ) : (
          <Card style={{ padding: 20 }}>
            <div style={{ fontWeight: 800, fontSize: 14, color: C.greenDark, marginBottom: 10 }}>
              Create a Festive Pickup Hub
            </div>
            <Field label="Hub or Landmark Name">
              <input
                style={inputStyle}
                placeholder="e.g. Koramangala Sony Signal Crew / HSR BDA Complex"
                value={customGroupName}
                onChange={e => setCustomGroupName(e.target.value)}
              />
            </Field>
            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <Btn size="sm" onClick={handleCreateGroup}>
                Create & Select
              </Btn>
              <Btn size="sm" variant="ghost" onClick={() => setCustomGroupOpen(false)}>
                Cancel
              </Btn>
            </div>
          </Card>
        )}
      </div>

      {/* Review Journey CTA */}
      <div style={{ marginTop: 28 }}>
        <Btn
          full
          size="lg"
          disabled={!pickup}
          onClick={onContinue}
        >
          {pickup ? 'Review Journey Summary' : 'Please Select a Boarding Hub'}
        </Btn>
      </div>
    </div>
  );
}
