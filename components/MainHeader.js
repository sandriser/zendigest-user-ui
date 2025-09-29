// components/MainHeader.js
import Link from 'next/link';

export default function MainHeader() {
  return (
    <header style={{
      background: 'white',
      borderBottom: '1px solid #f4f4f4',
      padding: '0 40px',
      fontFamily: 'Inter, Arial, sans-serif',
    }}>
      <nav style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 66,
      }}>
        <div>
          <Link href="/">
            <img src="/logo-digest.svg" alt="Digest" style={{ height: 32 }} />
          </Link>
        </div>
        <div style={{ display: 'flex', gap: '32px', fontSize: 18 }}>
          <Link href="/how-it-works">How it Works</Link>
          <Link href="/reader">Newsletter Reader</Link>
          <Link href="/examples">Digest Examples</Link>
          <Link href="/support">Support</Link>
        </div>
        <div style={{ display: 'flex', gap: '16px' }}>
          <Link href="/login">
            <button style={{
              background: 'none',
              border: 'none',
              fontSize: 17,
              color: '#111',
              cursor: 'pointer'
            }}>Login</button>
          </Link>
          <Link href="/signup">
            <button style={{
              background: '#ffd700',
              border: 'none',
              borderRadius: 8,
              padding: '8px 24px',
              fontSize: 17,
              fontWeight: 500,
              color: '#111',
              cursor: 'pointer'
            }}>Sign Up</button>
          </Link>
        </div>
      </nav>
    </header>
  );
}
