import React from 'react';

export const Projects: React.FC = () => {
  return (
    <section id="projects">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Production Apps</span>
          <h2 className="section-title">Featured Projects</h2>
        </div>
        <div className="projects-grid">
          <div className="project-card featured">
            <div className="project-visual">
              <i className="fas fa-futbol" />
            </div>
            <div className="project-content">
              <div
                className="hero-badge"
                style={{ marginBottom: '10px', padding: '4px 12px', fontSize: '0.7rem' }}
              >
                Sports Mgmt
              </div>
              <h3>Go2Pro Football</h3>
              <p>
                Professional Sports Management and scalable sports engagement app. Focused on real-time tracking and professional team management.
              </p>
              <div className="tech-tags">
                <span>React Native</span>
                <span>Java</span>
                <span>Swift</span>
                <span>Socket.io</span>
              </div>
              <div className="project-links">
                <a
                  href="https://apps.apple.com/in/app/go2pro/id6753179801"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-btn"
                >
                  <i className="fab fa-apple" /> iOS
                </a>
                <a
                  href="https://play.google.com/store/apps/details?id=com.lutinx.go2football"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-btn"
                >
                  <i className="fab fa-google-play" /> Android
                </a>
              </div>
            </div>
          </div>

          <div className="project-card">
            <i className="fas fa-fingerprint project-icon" />
            <h3>Lutinx Platform</h3>
            <p>
              Digital Asset &amp; Identity Management architecture handling secure storage and verification.
            </p>
            <div className="tech-tags">
              <span>Security</span>
              <span>Native Bridge</span>
              <span>Redux</span>
            </div>
            <div className="project-links">
              <a
                href="https://apps.apple.com/in/app/lutinx/id6758876652"
                target="_blank"
                rel="noopener noreferrer"
                className="link-btn"
              >
                <i className="fab fa-apple" /> iOS
              </a>
              <a
                href="https://play.google.com/store/apps/details?id=com.lutinx.app"
                target="_blank"
                rel="noopener noreferrer"
                className="link-btn"
              >
                <i className="fab fa-google-play" /> Android
              </a>
            </div>
          </div>

          <div className="project-card">
            <i className="fas fa-briefcase project-icon" />
            <h3>Go2Pro Business</h3>
            <p>
              Enterprise-level B2B sports talent discovery and comprehensive business solutions.
            </p>
            <div className="tech-tags">
              <span>React Native</span>
              <span>B2B</span>
              <span>Analytics</span>
            </div>
            <div className="project-links">
              <a
                href="https://apps.apple.com/in/app/go2pro-business/id6760334346"
                target="_blank"
                rel="noopener noreferrer"
                className="link-btn"
              >
                <i className="fab fa-apple" /> iOS
              </a>
              <a
                href="https://play.google.com/store/apps/details?id=com.lutinx.g2pscout"
                target="_blank"
                rel="noopener noreferrer"
                className="link-btn"
              >
                <i className="fab fa-google-play" /> Android
              </a>
            </div>
          </div>

          <div className="project-card">
            <i className="fas fa-star project-icon" />
            <h3>Yes Indeed</h3>
            <p>
              A seamless mobile experience to fulfill dreams and manage personal progression goals.
            </p>
            <div className="tech-tags">
              <span>UX/UI</span>
              <span>React Native</span>
              <span>Firebase</span>
            </div>
            <div className="project-links">
              <a
                href="https://apps.apple.com/in/app/yesindeed/id6768217562"
                target="_blank"
                rel="noopener noreferrer"
                className="link-btn"
              >
                <i className="fab fa-apple" /> iOS
              </a>
              <a
                href="https://play.google.com/store/apps/details?id=com.yesindeed.app"
                target="_blank"
                rel="noopener noreferrer"
                className="link-btn"
              >
                <i className="fab fa-google-play" /> Android
              </a>
            </div>
          </div>

          <div className="project-card">
            <i className="fas fa-coins project-icon" />
            <h3>Bitmoya</h3>
            <p>
              Secure and scalable mobile platform built for efficient digital asset management and engagement.
            </p>
            <div className="tech-tags">
              <span>React Native</span>
              <span>Android</span>
              <span>UI/UX</span>
            </div>
            <div className="project-links">
              <a
                href="https://play.google.com/store/apps/details?id=com.bitmoya"
                target="_blank"
                rel="noopener noreferrer"
                className="link-btn"
              >
                <i className="fab fa-google-play" /> Android
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
