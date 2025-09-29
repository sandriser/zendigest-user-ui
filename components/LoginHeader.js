// components/LoginHeader.js
import Link from 'next/link';

export default function LoginHeader() {
  return (
    <nav style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: 66,
      padding: '0 40px',
      background: 'white',
      fontFamily: 'Inter, Arial, sans-serif',
      borderBottom: '1px solid #f4f4f4'
    }}>
      <Link href="/"><img src="/logo-digest.svg" alt="Digest" style={{ height: 32 }} /></Link>
      <div>
        <span style={{ fontSize: 16, color: '#888' }}>
          Need Help?
        </span>{" "}
        <Link href="/support" style={{ fontWeight: 500 }}>Contact us</Link>
      </div>
    </nav>
  );
}
