'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { CognitoUser } from 'amazon-cognito-identity-js';
import { userPool } from '../lib/cognito';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

function ConfirmEmailFormContent() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [searchParams]);

  const confirmSignUp = () => {
    const user = new CognitoUser({ Username: email, Pool: userPool });

    user.confirmRegistration(code, true, (err, result) => {
      if (err) {
        const errorMsg = err.message || JSON.stringify(err);
        if (errorMsg.includes('UserNotFoundException')) {
          setError('User does not exist. Please sign up first.');
        } else if (errorMsg.includes('NotAuthorizedException')) {
          setError('User already confirmed. Please log in.');
        } else if (errorMsg.includes('CodeMismatchException')) {
          setError('Invalid confirmation code. Please try again.');
        } else {
          setError(errorMsg);
        }
        setMessage('');
        return;
      }
      setError('');
      setMessage('Email confirmed successfully! You can now log in.');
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
        Confirm your email
      </h2>
      <p style={{
        fontSize: '16px',
        color: '#6b7280',
        textAlign: 'center',
        marginBottom: '32px'
      }}>
        {isClient && email 
          ? `We sent a confirmation code to ${email}`
          : 'Enter your email and confirmation code below.'
        }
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
      
      <label style={{
        display: 'block',
        fontSize: '14px',
        fontWeight: '500',
        color: '#374151',
        marginBottom: '6px'
      }}>
        Confirmation Code
      </label>
      <input
        type="text"
        placeholder="Enter confirmation code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        style={inputStyle}
      />
      
      <button onClick={confirmSignUp} style={buttonStyle}>
        Confirm Email
      </button>
      
      <div style={{ marginTop: '24px', textAlign: 'center' }}>
        <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 8px 0' }}>
          Don&apos;t have an account?{' '}
          <Link href="/signup" style={linkStyle}>Sign up</Link>
        </p>
        <p style={{ fontSize: '14px', color: '#6b7280', margin: '0' }}>
          Didn&apos;t receive the code?{' '}
          <Link href="/resend-confirmation" style={linkStyle}>Resend Code</Link>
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

export default function ConfirmEmailForm() {
  return (
    <Suspense fallback={
      <div style={{ 
        maxWidth: '400px', 
        margin: '0 auto', 
        marginTop: '100px', 
        padding: '20px',
        textAlign: 'center',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif' 
      }}>
        Loading...
      </div>
    }>
      <ConfirmEmailFormContent />
    </Suspense>
  );
}
