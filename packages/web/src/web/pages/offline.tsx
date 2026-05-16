export default function OfflinePage() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#0a0a0f', color: '#f8fafc', padding: 24 }}>
      <div style={{ maxWidth: 520, width: '100%', border: '1px solid #252532', borderRadius: 24, background: '#12121a', padding: 32, textAlign: 'center' }}>
        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: '0.18em', textTransform: 'uppercase', color: '#a3e635', fontSize: 12, marginBottom: 12 }}>
          Modalità offline
        </div>
        <h1 style={{ fontSize: 30, lineHeight: 1.1, marginBottom: 12 }}>Sei senza rete, ma puoi continuare.</h1>
        <p style={{ color: '#94a3b8', fontSize: 15, lineHeight: 1.6 }}>
          I dati già salvati restano disponibili. Le nuove schede e le modifiche verranno messe in coda e sincronizzate appena torna la connessione.
        </p>
      </div>
    </div>
  );
}
