import React, { useState } from 'react';
import {
  Users, Plus, Copy, Check, UserPlus, Share2, Sparkles, MessageCircle, ArrowRight
} from 'lucide-react';
import { C, FONT_HEADING, INITIAL_GROUPS } from '../data/mockData';
import { Card, Btn, Badge, Field, inputStyle } from './CommonUI';

export function GroupsPage({
  groups,
  setGroups,
  showToast
}) {
  const [groupName, setGroupName] = useState('');
  const [destination, setDestination] = useState('');

  const createGroup = (e) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    const code = Math.random().toString(36).substring(2, 7).toUpperCase();
    const newGroup = {
      id: Date.now(),
      name: groupName.trim(),
      code,
      destination: destination.trim() || 'Kerala',
      members: [
        { name: 'You (Organizer)', status: 'Confirmed', role: 'Leader' }
      ]
    };
    setGroups(prev => [newGroup, ...prev]);
    setGroupName('');
    setDestination('');
    showToast(`Travel Group "${newGroup.name}" created with code ${code}!`);
  };

  const inviteFriend = (groupId) => {
    const friendNames = [
      'Gopika Anilkumar',
      'Vishnu Mohan',
      'Devika Nair',
      'Siddharth Menon',
      'Rahul Varma',
      'Meera Nambiar',
      'Anjali Panicker',
      'Naveen George'
    ];
    const randomFriend = friendNames[Math.floor(Math.random() * friendNames.length)];

    setGroups(prev =>
      prev.map(g => {
        if (g.id === groupId) {
          // Check if already in group
          if (g.members.some(m => m.name.includes(randomFriend))) return g;
          return {
            ...g,
            members: [
              ...g.members,
              { name: randomFriend, status: 'Confirmed', role: 'Member' }
            ]
          };
        }
        return g;
      })
    );
    showToast(`${randomFriend} accepted your invite and joined the group!`);
  };

  const copyInvite = (code) => {
    const url = `https://thiruvonam.app/join/${code}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      showToast(`Invite link copied: ${url}`);
    }
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '24px 20px 80px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <h2
          style={{
            fontFamily: FONT_HEADING,
            fontSize: 24,
            fontWeight: 900,
            color: C.greenDark,
            margin: 0
          }}
        >
          Travel Groups & Companions
        </h2>
        <Badge tone="gold">ONAM COMPANIONS</Badge>
      </div>
      <p style={{ fontSize: 13.5, color: C.gray, marginBottom: 22 }}>
        Heading home with college friends, flatmates, or family? Create a group, coordinate seats on the same coach, and stay synced.
      </p>

      {/* Create New Group Card */}
      <Card style={{ padding: '22px 20px', marginBottom: 24 }}>
        <div style={{ fontWeight: 800, fontSize: 14.5, color: C.greenDark, marginBottom: 12 }}>
          Create a New Travel Group
        </div>
        <form onSubmit={createGroup}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 12 }}>
            <Field label="Group Name">
              <input
                style={inputStyle}
                placeholder="e.g. Bangalore Flatmates — Onam 2026"
                value={groupName}
                onChange={e => setGroupName(e.target.value)}
              />
            </Field>
            <Field label="Destination (Kerala)">
              <input
                style={inputStyle}
                placeholder="e.g. Kochi & Thrissur"
                value={destination}
                onChange={e => setDestination(e.target.value)}
              />
            </Field>
          </div>
          <div style={{ marginTop: 14 }}>
            <Btn type="submit" icon={Plus} disabled={!groupName.trim()}>
              Create Travel Group
            </Btn>
          </div>
        </form>
      </Card>

      {/* Existing Groups List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {groups.length === 0 ? (
          <Card style={{ padding: 40, textAlign: 'center' }}>
            <Users size={36} color={C.grayLight} style={{ margin: '0 auto 10px' }} />
            <div style={{ fontWeight: 800, fontSize: 16, color: C.charcoal, marginBottom: 4 }}>
              No Travel Groups Yet
            </div>
            <div style={{ fontSize: 13, color: C.gray }}>
              Start one above to travel home together with your friends or family.
            </div>
          </Card>
        ) : (
          groups.map(g => (
            <Card key={g.id} style={{ padding: '22px 20px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: 10,
                  marginBottom: 14
                }}
              >
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16, color: C.greenDark }}>
                    {g.name}
                  </div>
                  <div style={{ fontSize: 12, color: C.gray, marginTop: 2 }}>
                    Destination: <b style={{ color: C.charcoal }}>{g.destination || 'Kerala'}</b> · {g.members.length} member{g.members.length > 1 ? 's' : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 11, color: C.gray, fontWeight: 700 }}>INVITE CODE:</span>
                  <Badge tone="emerald" size="md">{g.code}</Badge>
                </div>
              </div>

              {/* Members Pill List */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                {g.members.map((m, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      background: C.ivory,
                      border: `1px solid ${C.borderSubtle}`,
                      borderRadius: 999,
                      padding: '4px 12px 4px 5px'
                    }}
                  >
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        background: C.green,
                        color: '#fff',
                        fontSize: 10,
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {m.name[0]}
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: C.charcoal }}>
                      {m.name}
                    </span>
                    <Badge tone={m.status === 'Confirmed' ? 'green' : 'gray'} size="sm">
                      {m.status}
                    </Badge>
                  </div>
                ))}
              </div>

              {/* Group Action Buttons */}
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', borderTop: `1px solid ${C.borderSubtle}`, paddingTop: 12 }}>
                <Btn
                  size="sm"
                  variant="ghost"
                  icon={Copy}
                  onClick={() => copyInvite(g.code)}
                >
                  Copy Invite Link
                </Btn>
                <Btn
                  size="sm"
                  variant="subtle"
                  icon={UserPlus}
                  onClick={() => inviteFriend(g.id)}
                >
                  Simulate Friend Joining
                </Btn>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
