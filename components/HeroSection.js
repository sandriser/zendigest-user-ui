// components/HeroSection.js
import Link from 'next/link';

export default function HeroSection() {
  return (
    <section style={{
      background: 'linear-gradient(180deg, #fff8f3 0%, #fff4e3 100%)',
      textAlign: 'center',
      padding: '70px 20px 60px 20px',
      fontFamily: 'Inter, Arial, sans-serif',
    }}>
      <h1 style={{
        fontWeight: 700,
        fontSize: 37,
        marginBottom: 16,
        color: '#1A1A1A'
      }}>Your very own <span style={{
        color: '#FFA726'
      }}>personalized newsletter.</span></h1>
      <p style={{
        fontSize: 20,
        fontWeight: 400,
        color: '#222',
        margin: '0 auto 32px auto',
        maxWidth: 510,
      }}>
        Digest curates content from any source into a personalized daily email. Say goodbye to manual curation.
      </p>
      <Link href="/signup">
        <button style={{
          background: '#ffd700',
          padding: '16px 40px',
          fontSize: 20,
          fontWeight: 600,
          border: 'none',
          borderRadius: 12,
          color: '#161616',
          boxShadow: '0 2px 18px rgba(0,0,0,0.07)',
          cursor: 'pointer',
        }}>Create a Digest</button>
      </Link>
      {/* Optional: Add integration icons row below, for extra style */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 18,
        marginTop: 40,
        flexWrap: 'wrap',
      }}>
        {/* Replace with your service icons */}
        <img src="/icon-google-news.svg" alt="Google News" height={36} />
        <img src="/icon-weather.svg" alt="Weather" height={36} />
        <img src="/icon-instagram.svg" alt="Instagram" height={36} />
        {/* ...etc */}
      </div>
    </section>
  );
}
