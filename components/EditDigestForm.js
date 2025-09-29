'use client';

import React, { useState, useEffect } from 'react';
import { userPool } from '../lib/cognito';
import { useRouter } from 'next/navigation';

export default function EditDigestForm({ digestId }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [userId, setUserId] = useState(null);
  
  // Form fields
  const [digestName, setDigestName] = useState('');
  const [frequency, setFrequency] = useState('Daily');
  const [time, setTime] = useState('09:00');
  const [weekDay, setWeekDay] = useState('Monday');
  const [monthlyType, setMonthlyType] = useState('date');
  const [monthlyDate, setMonthlyDate] = useState('1');
  const [monthlyWeek, setMonthlyWeek] = useState('first');
  const [monthlyWeekDay, setMonthlyWeekDay] = useState('Monday');
  const [feeds, setFeeds] = useState(['']);

  useEffect(() => {
    // Get current user
    const currentUser = userPool.getCurrentUser();
    if (currentUser) {
      currentUser.getSession((err, session) => {
        if (err || !session.isValid()) {
          router.push('/login');
          return;
        }
        setUserId('u_test');
      });
    } else {
      router.push('/login');
    }
  }, [router]);

  // Load existing digest data
  useEffect(() => {
    async function loadDigest() {
      if (!userId || !digestId) return;

      try {
        setInitialLoading(true);
        const response = await fetch(`/api/digests/${digestId}?userId=${userId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to load digest');
        }

        const digest = data.digest;
        
        // Populate form fields
        setDigestName(digest.name || '');
        setFrequency(digest.frequency || 'Daily');
        setTime(digest.time || '09:00');
        setWeekDay(digest.weekDay || 'Monday');
        setMonthlyType(digest.monthlyType || 'date');
        setMonthlyDate(digest.monthlyDate?.toString() || '1');
        setMonthlyWeek(digest.monthlyWeek || 'first');
        setMonthlyWeekDay(digest.monthlyWeekDay || 'Monday');
        setFeeds(digest.feeds && digest.feeds.length > 0 ? digest.feeds : ['']);

      } catch (err) {
        setError(err.message);
      } finally {
        setInitialLoading(false);
      }
    }

    loadDigest();
  }, [userId, digestId]);

  // Generate time options in 15-minute intervals
  const generateTimeOptions = () => {
    const times = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const displayTime = new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });
        times.push({ value: timeString, display: displayTime });
      }
    }
    return times;
  };

  const addFeedInput = () => {
    setFeeds([...feeds, '']);
  };

  const removeFeedInput = (index) => {
    const newFeeds = feeds.filter((_, i) => i !== index);
    setFeeds(newFeeds.length > 0 ? newFeeds : ['']);
  };

  const updateFeed = (index, value) => {
    const newFeeds = [...feeds];
    newFeeds[index] = value;
    setFeeds(newFeeds);
  };

  const validateFeeds = async () => {
    const validFeeds = feeds.filter(feed => feed.trim() !== '');
    const urlPattern = /^https?:\/\/.+/;
    
    if (validFeeds.length === 0) {
      throw new Error('Please add at least one RSS feed URL');
    }
    
    // Basic URL format check
    for (const feed of validFeeds) {
      if (!urlPattern.test(feed)) {
        throw new Error(`Invalid URL format: ${feed}`);
      }
    }
    
    // RSS feed validation
    for (let i = 0; i < validFeeds.length; i++) {
      const feed = validFeeds[i];
      setError(`Validating feed ${i + 1} of ${validFeeds.length}...`);
      
      try {
        const response = await fetch(`/api/validate-feed`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: feed })
        });
        
        const result = await response.json();
        
        if (!response.ok || !result.valid) {
          throw new Error(`Invalid RSS feed: ${feed} - ${result.error || 'Not a valid RSS/Atom feed'}`);
        }
        
        console.log(`✓ Valid feed: ${result.feedTitle} (${result.feedType})`);
      } catch (error) {
        if (error.message.includes('Invalid RSS feed')) {
          throw error;
        }
        throw new Error(`Cannot validate feed: ${feed} - Please check the URL and try again`);
      }
    }
    
    return validFeeds;
  };

  const getScheduleData = () => {
    const schedule = {
      frequency,
      time
    };

    if (frequency === 'Weekly') {
      schedule.weekDay = weekDay;
    } else if (frequency === 'Monthly') {
      schedule.monthlyType = monthlyType;
      if (monthlyType === 'date') {
        schedule.monthlyDate = parseInt(monthlyDate);
      } else {
        schedule.monthlyWeek = monthlyWeek;
        schedule.monthlyWeekDay = monthlyWeekDay;
      }
    }

    return schedule;
  };

  const updateDigest = async (e) => {
    e.preventDefault();
    
    if (!digestName.trim()) {
      setError('Please enter a digest name');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const validFeeds = await validateFeeds();
      
      setError('Updating digest...');
      
      const scheduleData = getScheduleData();

      const digestData = {
        userId,
        name: digestName.trim(),
        feeds: validFeeds,
        ...scheduleData
      };

      const response = await fetch(`/api/digests/${digestId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(digestData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update digest');
      }

      setSuccess('Digest updated successfully!');
      setTimeout(() => {
        router.push('/dashboard');
      }, 1500);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteDigest = async () => {
    if (!confirm('Are you sure you want to delete this digest? This action cannot be undone.')) {
      return;
    }

    try {
      setLoading(true);
      setError('Deleting digest...');

      const response = await fetch(`/api/digests/${digestId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete digest');
      }

      setSuccess('Digest deleted successfully!');
      setTimeout(() => {
        router.push('/dashboard');
      }, 1000);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    marginBottom: '16px',
    fontSize: '16px',
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    outline: 'none',
    backgroundColor: '#ffffff',
    color: '#333333',
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
  };

  const buttonStyle = {
    padding: '12px 24px',
    fontSize: '16px',
    fontWeight: '600',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
  };

  const primaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#ffd700',
    color: '#1a1a1a'
  };

  const secondaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#f3f4f6',
    color: '#374151',
    marginRight: '12px'
  };

  const deleteButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#dc2626',
    color: '#ffffff',
    marginLeft: '12px'
  };

  const timeOptions = generateTimeOptions();

  if (initialLoading) {
    return (
      <div style={{
        maxWidth: '600px',
        margin: '50px auto 0 auto',
        padding: '0 20px',
        textAlign: 'center',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
      }}>
        <h1 style={{ fontSize: '32px', fontWeight: '700', marginBottom: '32px', color: '#1a1a1a' }}>
          Edit Digest
        </h1>
        <p>Loading digest...</p>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: '600px',
      margin: '50px auto 0 auto',
      padding: '0 20px',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
    }}>
      <h1 style={{
        fontSize: '32px',
        fontWeight: '700',
        marginBottom: '8px',
        color: '#1a1a1a'
      }}>
        Edit Digest
      </h1>
      
      <p style={{
        fontSize: '16px',
        color: '#6b7280',
        marginBottom: '32px'
      }}>
        Update your personalized newsletter settings
      </p>

      <form onSubmit={updateDigest}>
        {/* Digest Name */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{
            display: 'block',
            fontSize: '14px',
            fontWeight: '500',
            color: '#374151',
            marginBottom: '6px'
          }}>
            Digest Name *
          </label>
          <input
            type="text"
            placeholder="e.g., My Daily Tech Digest"
            value={digestName}
            onChange={(e) => setDigestName(e.target.value)}
            style={inputStyle}
            required
          />
        </div>

        {/* Frequency */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{
            display: 'block',
            fontSize: '14px',
            fontWeight: '500',
            color: '#374151',
            marginBottom: '6px'
          }}>
            Frequency
          </label>
          <select
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
            style={inputStyle}
          >
            <option value="Daily">Daily</option>
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
          </select>
        </div>

        {/* Weekly Day Selection */}
        {frequency === 'Weekly' && (
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '6px'
            }}>
              Day of Week
            </label>
            <select
              value={weekDay}
              onChange={(e) => setWeekDay(e.target.value)}
              style={inputStyle}
            >
              <option value="Monday">Monday</option>
              <option value="Tuesday">Tuesday</option>
              <option value="Wednesday">Wednesday</option>
              <option value="Thursday">Thursday</option>
              <option value="Friday">Friday</option>
              <option value="Saturday">Saturday</option>
              <option value="Sunday">Sunday</option>
            </select>
          </div>
        )}

        {/* Monthly Options */}
        {frequency === 'Monthly' && (
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '6px'
            }}>
              Monthly Schedule
            </label>
            
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                <input
                  type="radio"
                  value="date"
                  checked={monthlyType === 'date'}
                  onChange={(e) => setMonthlyType(e.target.value)}
                  style={{ marginRight: '8px' }}
                />
                On a specific date
              </label>
              
              {monthlyType === 'date' && (
                <select
                  value={monthlyDate}
                  onChange={(e) => setMonthlyDate(e.target.value)}
                  style={{ ...inputStyle, marginBottom: '0', marginLeft: '24px', width: '120px' }}
                >
                  {Array.from({ length: 28 }, (_, i) => i + 1).map(date => (
                    <option key={date} value={date}>
                      {date}{date === 1 ? 'st' : date === 2 ? 'nd' : date === 3 ? 'rd' : 'th'}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                <input
                  type="radio"
                  value="weekday"
                  checked={monthlyType === 'weekday'}
                  onChange={(e) => setMonthlyType(e.target.value)}
                  style={{ marginRight: '8px' }}
                />
                On a specific weekday
              </label>
              
              {monthlyType === 'weekday' && (
                <div style={{ display: 'flex', gap: '8px', marginLeft: '24px' }}>
                  <select
                    value={monthlyWeek}
                    onChange={(e) => setMonthlyWeek(e.target.value)}
                    style={{ ...inputStyle, marginBottom: '0', width: '120px' }}
                  >
                    <option value="first">First</option>
                    <option value="second">Second</option>
                    <option value="third">Third</option>
                    <option value="fourth">Fourth</option>
                    <option value="last">Last</option>
                  </select>
                  
                  <select
                    value={monthlyWeekDay}
                    onChange={(e) => setMonthlyWeekDay(e.target.value)}
                    style={{ ...inputStyle, marginBottom: '0', width: '140px' }}
                  >
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                    <option value="Sunday">Sunday</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Time Selection */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{
            display: 'block',
            fontSize: '14px',
            fontWeight: '500',
            color: '#374151',
            marginBottom: '6px'
          }}>
            Send Time
          </label>
          <select
            value={time}
            onChange={(e) => setTime(e.target.value)}
            style={inputStyle}
          >
            {timeOptions.map(({ value, display }) => (
              <option key={value} value={value}>
                {display}
              </option>
            ))}
          </select>
        </div>

        {/* RSS Feeds */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{
            display: 'block',
            fontSize: '14px',
            fontWeight: '500',
            color: '#374151',
            marginBottom: '6px'
          }}>
            RSS Feed URLs *
          </label>
          
          {feeds.map((feed, index) => (
            <div key={index} style={{ 
              display: 'flex', 
              gap: '8px', 
              marginBottom: '8px',
              alignItems: 'center'
            }}>
              <input
                type="url"
                placeholder="https://example.com/feed.xml"
                value={feed}
                onChange={(e) => updateFeed(index, e.target.value)}
                style={{ ...inputStyle, marginBottom: '0', flex: 1 }}
              />
              {feeds.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeFeedInput(index)}
                  style={{
                    padding: '12px',
                    backgroundColor: '#fee2e2',
                    color: '#dc2626',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          
          <button
            type="button"
            onClick={addFeedInput}
            style={{
              ...secondaryButtonStyle,
              marginTop: '8px',
              width: 'auto'
            }}
          >
            + Add Another Feed
          </button>
        </div>

        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          gap: '12px',
          marginTop: '32px',
          flexWrap: 'wrap'
        }}>
          <button
            type="button"
            onClick={() => router.push('/dashboard')}
            style={secondaryButtonStyle}
          >
            Cancel
          </button>
          
          <button
            type="submit"
            disabled={loading}
            style={{
              ...primaryButtonStyle,
              opacity: loading ? 0.6 : 1,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Updating...' : 'Update Digest'}
          </button>

          <button
            type="button"
            onClick={deleteDigest}
            disabled={loading}
            style={{
              ...deleteButtonStyle,
              opacity: loading ? 0.6 : 1,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            Delete Digest
          </button>
        </div>

        {error && (
          <div style={{
            marginTop: '16px',
            padding: '12px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            color: '#dc2626',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}
        
        {success && (
          <div style={{
            marginTop: '16px',
            padding: '12px',
            backgroundColor: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: '8px',
            color: '#166534',
            fontSize: '14px'
          }}>
            {success}
          </div>
        )}
      </form>
    </div>
  );
}
