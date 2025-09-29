'use client';

import React, { useState, useEffect } from 'react';
import { CognitoUser, AuthenticationDetails } from 'amazon-cognito-identity-js';
import { userPool } from '../lib/cognito';
import Link from 'next/link';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const sendCode = () => {
    const cognitoUser = new CognitoUser({ Username: email, Pool: userPool });
    const authDetails = new AuthenticationDetails({
      Username: email,
      Password: '', // empty password for custom auth flow
    });

    cognitoUser.initiateAuth(authDetails, {
      onSuccess: (result) => {
        alert('Login successful!');
        setError('');
      },
      onFailure: (err) => {
        let errMsg = err.message || JSON.stringify(err);
        if (errMsg.includes('UserNotConfirmedException')) {
          errMsg = 'User is not confirmed. Please confirm your email first.';
        } else if (errMsg.includes('UserNotFoundException')) {
          errMsg = 'User does not exist. Please sign up first.';
        }
        setError(errMsg);
      },
      customChallenge: () => {
        setStep(2);
        setUser(cognitoUser);
        setError('');
      },
    });
  };

  const verifyCode = () => {
    if (!user) return;
    user.sendCustomChallengeAnswer(code.trim(), {
      onSuccess: (result) => {
        alert('Login successful!');
        setError('');
      },
      onFailure: (err) => {
        let errMsg = err.message || JSON.stringify(err);
        if (errMsg.includes('UserNotConfirmedException')) {
          errMsg = 'User is not confirmed. Please confirm your email first.';
        } else if (errMsg.includes('CodeMismatchException')) {
          errMsg = 'Invalid verification code. Please try again.';
        }
        setError(errMsg);
      },
    });
  };

  if (!isClient) {
    return (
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
    );
  }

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

  return (
    <div style={{ 
      maxWidth: '400px', 
      margin: '0 auto', 
      marginTop: '100px', 
      padding: '20px',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif' 
    }}>
      {step === 1 && (
        <>
          <h2 style={{ 
            fontSize: '28px', 
            fontWeight: '700', 
            marginBottom: '8px',
            color: '#1a1a1a',
            textAlign: 'center'
          }}>
            Log in
          </h2>
          <p style={{
            fontSize: '16px',
            color: '#6b7280',
            textAlign: 'center',
            marginBottom: '32px'
          }}>
            Welcome back! Sign in below.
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
            onChange={e => setEmail(e.target.value)}
            style={inputStyle}
          />
          
          <button onClick={sendCode} style={buttonStyle}>
            Log in
          </button>
          
          <div style={{ marginTop: '24px', textAlign: 'center' }}>
            <p style={{ fontSize: '14px', color: '#6b7280', margin: '0' }}>
              Don&apos;t have an account?{' '}
              <Link href="/signup" style={linkStyle}>Sign Up</Link>
            </p>
          </div>
        </>
      )}
      
      {step === 2 && (
        <>
          <h2 style={{ 
            fontSize: '28px', 
            fontWeight: '700', 
            marginBottom: '8px',
            color: '#1a1a1a',
            textAlign: 'center'
          }}>
            Enter verification code
          </h2>
          <p style={{
            fontSize: '16px',
            color: '#6b7280',
            textAlign: 'center',
            marginBottom: '32px'
          }}>
            We sent a code to {email}
          </p>
          
          <input
            type="text"
            placeholder="Enter verification code"
            value={code}
            onChange={e => setCode(e.target.value)}
            style={inputStyle}
          />
          
          <button onClick={verifyCode} style={buttonStyle}>
            Verify Code
          </button>
          
          <div style={{ marginTop: '24px', textAlign: 'center' }}>
            <p style={{ fontSize: '14px', color: '#6b7280', margin: '0' }}>
              Didn&apos;t receive the code?{' '}
              <Link href="/resend-confirmation" style={linkStyle}>Resend Code</Link>
            </p>
          </div>
        </>
      )}
      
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
    </div>
  );
}
