'use client';

import React, { useState } from 'react';
import { CognitoUser } from 'amazon-cognito-identity-js';
import { userPool } from '../lib/cognito';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function ResendConfirmation() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleResend = () => {
    setMessage('');
    setError('');
    const user = new CognitoUser({ Username: email, Pool: userPool });

    user.resendConfirmationCode((err, result) => {
      if (err) {
        let errMsg = err.message || JSON.stringify(err);
        if (errMsg.includes('UserNotFoundException')) {
          errMsg = 'User not found. Please sign up first.';
        } else if (errMsg.includes('InvalidParameterException')) {
          errMsg = 'User is already confirmed. Please log in.';
        }
        setError(errMsg);
        return;
      }
      setMessage('Confirmation code resent successfully. Redirecting to confirmation page...');
      // Small delay before redirect for better UX
      setTimeout(() => {
        router.push(`/confirm-email?email=${encodeURIComponent(email)}`);
      }, 1500);
    });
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
    width: '100%',
    padding: '12px 16px',
    fontSize: '16px',
    fontWeight: '600',
    border: 'none',
    borderRadius: '8px',
    backgroundColor: '#ffd700',
    color: '#1a1a1a',
    cursor: 'pointer',
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
  };

  const linkStyle = {
    color: '#6366f1',
    textDecoration: 'none',
    fontWeight: '500'
  };

  const successStyle = {
    marginTop: '16px',
    padding: '12px',
    backgroundColor: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '8px',
    color: '#166534',
    fontSize: '14px'
  };

  const errorStyle = {
    marginTop: '16px',
    padding: '12px',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    color: '#dc2626',
    fontSize: '14px'
  };

  return (
    <div style={{ 
      maxWidth: '400px', 
      margin: '0 auto', 
      marginTop: '100px', 
      padding: '20px',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif' 
    }}>
      <h2 style={{ 
        fontSize: '28px', 
        fontWeight: '700', 
        marginBottom: '8px',
        color: '#1a1a1a',
        textAlign: 'center'
      }}>
        Resend confirmation code
      </h2>
      <p style={{
        fontSize: '16px',
        color: '#6b7280',
        textAlign: 'center',
        marginBottom: '32px'
      }}>
        Enter your email to receive a new confirmation code.
      </p>
      
      <label style={{
        display: 'block',
        fontSize: '14px',
        fontWeight: '500',
        color: '#374151',
        marginBottom: '6px'
      }}>
        Email
      </label>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={inputStyle}
      />
      
      <button onClick={handleResend} style={buttonStyle}>
        Resend Code
      </button>
      
      <div style={{ marginTop: '24px', textAlign: 'center' }}>
        <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 8px 0' }}>
          Don&apos;t have an account?{' '}
          <Link href="/signup" style={linkStyle}>Sign up</Link>
        </p>
        <p style={{ fontSize: '14px', color: '#6b7280', margin: '0' }}>
          Already confirmed?{' '}
          <Link href="/login" style={linkStyle}>Log in</Link>
        </p>
      </div>
      
      {message && (
        <div style={successStyle}>
          {message}
        </div>
      )}
      
      {error && (
        <div style={errorStyle}>
          {error}
        </div>
      )}
    </div>
  );
}
