import Link from 'next/link';

export default function DashboardHeader() {
  return (
    <nav style={{
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'space-between', 
      padding: '32px 48px 0 48px', 
      borderBottom: '1px solid #f4f4f4',
      background: '#fff'
    }}>
      <Link href="/">
        <img src="/logo-digest.svg" alt="Digest" style={{ height: 32 }} />
      </Link>
      <div style={{ display: 'flex', gap: 32, fontSize: 18 }}>
        <Link href="/dashboard" style={{ fontWeight: 500 }}>Digests</Link>
        <Link href="/newsletters">Newsletters</Link>
      </div>
      <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
        <Link href="/digest/new">
          <button style={{
            background: '#ededed',
            color: '#111',
            borderRadius: 18,
            fontWeight: 600,
            border: 'none',
            padding: '10px 30px'
          }}>
            + Create digest
          </button>
        </Link>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          background: '#8e5edd',
          color: 'white',
          borderRadius: '50%',
          width: 38,
          height: 38,
          justifyContent: 'center',
          fontWeight: 600,
          fontSize: 19,
          border: '2px solid #ececec'
        }}>
          M
        </div>
      </div>
    </nav>
  );
}
