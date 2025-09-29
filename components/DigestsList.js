'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { userPool } from '../lib/cognito';

export default function DigestsList() {
    const [digests, setDigests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [userId, setUserId] = useState(null);

    useEffect(() => {
        // Get current user from Cognito
        const currentUser = userPool.getCurrentUser();
        console.log('Current user:', currentUser);

        if (currentUser) {
            currentUser.getSession((err, session) => {
                if (err) {
                    console.error('Session error:', err);
                    setError('Please log in to view your digests');
                    setLoading(false);
                    return;
                }

                if (session.isValid()) {
                    console.log('Session is valid');
                    setUserId('u_test'); // For now, hardcode to your test user
                } else {
                    setError('Please log in to view your digests');
                    setLoading(false);
                }
            });
        } else {
            setError('Please log in to view your digests');
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        async function fetchDigests() {
            if (!userId) return;

            try {
                setLoading(true);
                console.log('Fetching digests for userId:', userId);

                const response = await fetch(`/api/digests?userId=${userId}`);
                console.log('Response status:', response.status);

                const data = await response.json();
                console.log('Response ', data);

                if (!response.ok) {
                    throw new Error(data.error || `API returned ${response.status}: ${response.statusText}`);
                }

                console.log('Fetched digests:', data.digests);
                setDigests(data.digests);
                setError('');
            } catch (err) {
                console.error('Error fetching digests:', err);
                setError(`Error: ${err.message}`);
            } finally {
                setLoading(false);
            }
        }

        fetchDigests();
    }, [userId]);

    const toggleDigestActive = async (digestId, currentActive) => {
        try {
            const response = await fetch(`/api/digests/${digestId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ active: !currentActive, userId })
            });

            if (response.ok) {
                setDigests(prev => prev.map(digest =>
                    digest.digestId === digestId
                        ? { ...digest, active: !currentActive }
                        : digest
                ));
            }
        } catch (err) {
            console.error('Error toggling digest:', err);
        }
    };

    // Helper function to format time display
    const formatTime = (digest) => {
        // Handle new format (24-hour time like "09:00")
        if (digest.time && digest.time.includes(':')) {
            try {
                return new Date(`2000-01-01T${digest.time}`).toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true
                });
            } catch (e) {
                return digest.time; // fallback to raw value
            }
        }

        // Handle legacy format (already formatted like "3:02 PM")
        if (digest.time) {
            return digest.time;
        }

        // Default fallback
        return '9:00 AM';
    };

    // Helper function to format schedule display
    const formatSchedule = (digest) => {
        const frequency = digest.frequency || 'Daily';
        let scheduleText = frequency;

        if (frequency === 'Weekly' && digest.weekDay) {
            scheduleText += ` on ${digest.weekDay}`;
        } else if (frequency === 'Monthly') {
            if (digest.monthlyType === 'date' && digest.monthlyDate) {
                const date = digest.monthlyDate;
                const suffix = date === 1 ? 'st' : date === 2 ? 'nd' : date === 3 ? 'rd' : 'th';
                scheduleText += ` on the ${date}${suffix}`;
            } else if (digest.monthlyType === 'weekday' && digest.monthlyWeek && digest.monthlyWeekDay) {
                scheduleText += ` on the ${digest.monthlyWeek} ${digest.monthlyWeekDay}`;
            }
        }

        return scheduleText;
    };

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '50px' }}>
                Loading your digests...
                {userId && <div style={{ marginTop: '10px', fontSize: '14px', color: '#666' }}>
                    User ID: {userId}
                </div>}
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ textAlign: 'center', padding: '50px', color: 'red' }}>
                {error}
                <br />
                <div style={{ marginTop: '10px', fontSize: '14px', color: '#666' }}>
                    User ID: {userId || 'Not set'}
                </div>
                <Link href="/login" style={{ color: '#6366f1', textDecoration: 'none' }}>
                    Go to Login
                </Link>
            </div>
        );
    }

    return (
        <div style={{
            maxWidth: '720px',
            margin: '50px auto 0 auto',
            padding: '0 20px',
            fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
        }}>
            <h1 style={{
                textAlign: 'center',
                fontWeight: '700',
                fontSize: '32px',
                marginBottom: '32px',
                color: '#1a1a1a'
            }}>
                Martin Dude's Digests
            </h1>

            <div style={{ textAlign: 'center', marginBottom: '20px', fontSize: '14px', color: '#666' }}>
                User ID: {userId} | Found {digests.length} digest(s)
            </div>

            {digests.length === 0 && (
                <div style={{
                    textAlign: 'center',
                    padding: '60px 20px',
                    background: '#f9f9f9',
                    borderRadius: '12px',
                    marginTop: '40px'
                }}>
                    <p style={{ color: '#666', fontSize: '16px', marginBottom: '20px' }}>
                        No digests yet. Create your first digest to get started!
                    </p>
                    <Link href="/digest/new">
                        <button style={{
                            background: '#ffd700',
                            color: '#1a1a1a',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '12px 24px',
                            fontSize: '16px',
                            fontWeight: '600',
                            cursor: 'pointer'
                        }}>
                            Create Digest
                        </button>
                    </Link>
                </div>
            )}

            {digests.map(digest => (
                <div key={digest.digestId} style={{
                    background: '#fff',
                    border: '1px solid #efefef',
                    borderRadius: '16px',
                    marginBottom: '20px',
                    padding: '24px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '16px'
                    }}>
                        <div style={{ flex: 1, minWidth: '200px' }}>
                            <h3 style={{
                                fontSize: '20px',
                                fontWeight: '600',
                                marginBottom: '8px',
                                color: '#1a1a1a'
                            }}>
                                {digest.name}
                            </h3>

                            <div style={{
                                fontSize: '14px',
                                color: '#7d8592',
                                marginBottom: '4px'
                            }}>
                                📅 {formatSchedule(digest)} at{' '}
                                <span style={{ fontWeight: '500' }}>
                                    {formatTime(digest)}
                                </span>
                            </div>

                            <div style={{
                                fontSize: '14px',
                                color: '#b18238'
                            }}>
                                🔗 {digest.feeds?.length || 0} sources
                            </div>
                        </div>

                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            flexWrap: 'wrap'
                        }}>
                            <span style={{ fontSize: '14px', color: '#666' }}>
                                👥 {digest.subscribers || 0}
                            </span>

                            <Link
                                href={`/digest/${digest.digestId}/share`}
                                style={{
                                    fontSize: '14px',
                                    color: '#6366f1',
                                    fontWeight: '500',
                                    textDecoration: 'none'
                                }}
                            >
                                Share
                            </Link>

                            <Link
                                href={`/digest/${digest.digestId}/edit`}
                                style={{
                                    fontSize: '14px',
                                    color: '#6366f1',
                                    fontWeight: '500',
                                    textDecoration: 'none'
                                }}
                                onClick={() => console.log('Edit digest:', digest.digestId, digest)} // Add this line
                            >
                                Edit
                            </Link>

                            <label style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontSize: '14px',
                                cursor: 'pointer'
                            }}>
                                Active
                                <input
                                    type="checkbox"
                                    checked={digest.active !== false}
                                    onChange={() => toggleDigestActive(digest.digestId, digest.active)}
                                    style={{
                                        accentColor: '#ffd700',
                                        transform: 'scale(1.1)'
                                    }}
                                />
                            </label>

                            <button style={{
                                background: 'none',
                                border: 'none',
                                fontSize: '18px',
                                color: '#bbb',
                                cursor: 'pointer',
                                padding: '4px'
                            }}>
                                ⋯
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
