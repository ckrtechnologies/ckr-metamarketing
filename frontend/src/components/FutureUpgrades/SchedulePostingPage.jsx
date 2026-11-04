import React from 'react';

export default function SchedulePostingPage() {
  return (
    <div className="page-container fade-in" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '70vh',
      padding: '24px',
      textAlign: 'center'
    }}>
      <div className="card" style={{ maxWidth: 460, width: '100%', padding: '48px 32px' }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>🗓️</div>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 10px', color: 'var(--clr-text)' }}>
          Schedule Posting & AI Studio
        </h1>
        <div style={{ display: 'inline-block', marginBottom: 16 }}>
          <span className="badge badge--yellow" style={{ fontSize: 13, padding: '6px 16px', fontWeight: 700 }}>
            ⏳ Coming Soon
          </span>
        </div>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--clr-text-2)', lineHeight: 1.6 }}>
          This feature is currently under development and will be available in the upcoming release.
        </p>
      </div>
    </div>
  );
}
