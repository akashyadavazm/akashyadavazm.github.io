import React from 'react';

export const Packages: React.FC = () => {
  return (
    <section id="packages">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Transparent Pricing</span>
          <h2 className="section-title">Productized Engagements</h2>
        </div>
        <div className="achievements-grid">
          <div className="achievement-card">
            <h3>The Rapid MVP</h3>
            <div style={{ margin: '15px 0' }}>
              <span
                style={{
                  fontSize: '0.8rem',
                  textTransform: 'uppercase',
                  color: 'var(--text-gray)',
                  display: 'block',
                  marginBottom: '4px',
                }}
              >
                Starting at
              </span>
              <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-light)' }}>
                $5,000
              </span>
              <span style={{ fontSize: '1.1rem', color: 'var(--text-gray)', fontWeight: 500 }}>
                {' '}/ ₹4.1L
              </span>
            </div>
            <p className="achievement-highlight">4-5 Weeks Delivery</p>
            <p>Perfect for early-stage startups needing a functional, store-ready app fast.</p>
            <ul style={{ marginTop: '15px', color: 'var(--text-gray)', fontSize: '0.9rem' }}>
              <li style={{ marginBottom: '8px' }}>✓ Core Screen Architecture</li>
              <li style={{ marginBottom: '8px' }}>✓ Standard API Integration</li>
              <li style={{ marginBottom: '8px' }}>✓ Store Deployment (iOS &amp; Android)</li>
            </ul>
            <a
              href="#contact"
              className="btn btn-outline"
              style={{ marginTop: '20px', width: '100%', textAlign: 'center', marginLeft: 0 }}
            >
              Book MVP Build
            </a>
          </div>

          <div className="achievement-card featured">
            <h3>Complex Ecosystem</h3>
            <div style={{ margin: '15px 0' }}>
              <span
                style={{
                  fontSize: '0.8rem',
                  textTransform: 'uppercase',
                  color: 'var(--text-gray)',
                  display: 'block',
                  marginBottom: '4px',
                }}
              >
                Starting at
              </span>
              <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-light)' }}>
                $12,000
              </span>
              <span style={{ fontSize: '1.1rem', color: 'var(--text-gray)', fontWeight: 500 }}>
                {' '}/ ₹10L
              </span>
            </div>
            <p className="achievement-highlight">8-10 Weeks Delivery</p>
            <p>For funded businesses requiring high performance and heavy lifting.</p>
            <ul style={{ marginTop: '15px', color: 'var(--text-gray)', fontSize: '0.9rem' }}>
              <li style={{ marginBottom: '8px' }}>✓ Custom Native Bridging (Java/Swift)</li>
              <li style={{ marginBottom: '8px' }}>✓ Real-time Socket.io Sync</li>
              <li style={{ marginBottom: '8px' }}>✓ Advanced State Management</li>
            </ul>
            <a href="#contact" className="btn" style={{ marginTop: '20px', width: '100%', textAlign: 'center' }}>
              Initiate Project
            </a>
          </div>

          <div className="achievement-card">
            <h3>Architecture Audit</h3>
            <div style={{ margin: '15px 0' }}>
              <span
                style={{
                  fontSize: '0.8rem',
                  textTransform: 'uppercase',
                  color: 'var(--text-gray)',
                  display: 'block',
                  marginBottom: '4px',
                }}
              >
                Flat Fee
              </span>
              <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-light)' }}>
                $800
              </span>
              <span style={{ fontSize: '1.1rem', color: 'var(--text-gray)', fontWeight: 500 }}>
                {' '}/ ₹67K
              </span>
            </div>
            <p className="achievement-highlight">1 Week Delivery</p>
            <p>For agencies struggling with memory leaks or slow React Native codebases.</p>
            <ul style={{ marginTop: '15px', color: 'var(--text-gray)', fontSize: '0.9rem' }}>
              <li style={{ marginBottom: '8px' }}>✓ Memory Profiling</li>
              <li style={{ marginBottom: '8px' }}>✓ Rendering Optimization Plan</li>
              <li style={{ marginBottom: '8px' }}>✓ Native Module Review</li>
            </ul>
            <a
              href="#contact"
              className="btn btn-outline"
              style={{ marginTop: '20px', width: '100%', textAlign: 'center', marginLeft: 0 }}
            >
              Book Audit
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
