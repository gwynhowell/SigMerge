import React from 'react';
import SignatureCapture from './components/SignatureCapture';

function App() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '2rem'
    }}>
      <header style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2rem', fontWeight: '600' }}>HRIS Signature Portal</h1>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>Review and sign employment documents remotely</p>
      </header>

      <main style={{ width: '100%', maxWidth: '600px' }}>
        <SignatureCapture />
      </main>
    </div>
  );
}

export default App;
