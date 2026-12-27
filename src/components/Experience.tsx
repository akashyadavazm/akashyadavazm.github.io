import React from 'react';

export const Experience: React.FC = () => {
  return (
    <section id="experience">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">My Evolution</span>
          <h2 className="section-title">Professional Journey</h2>
        </div>
        <div className="timeline">
          <div className="timeline-item left">
            <div className="timeline-content">
              <span className="timeline-date">July 2025 - Present</span>
              <h3>Senior React Native Developer</h3>
              <h4>Webcreaters Pvt. Ltd.</h4>
              <ul>
                <li>Architected a social media platform from scratch, handling 100% of frontend development and store deployment.</li>
                <li>Integrated Socket.IO for real-time engagement and custom native modules for heavy assets.</li>
                <li>Managed 9 separate app releases, ensuring compliant UI/UX across Android &amp; iOS.</li>
              </ul>
            </div>
          </div>

          <div className="timeline-item right">
            <div className="timeline-content">
              <span className="timeline-date">Feb 2025 - July 2025</span>
              <h3>Junior React Native Developer</h3>
              <h4>Ambuvians Healthcare Pvt Ltd</h4>
              <ul>
                <li>Led the UI/UX overhaul for &ldquo;AmbuRakshak,&rdquo; increasing user engagement by 25%.</li>
                <li>Developed secure E-KYC flow reducing onboarding time by 30%.</li>
              </ul>
            </div>
          </div>

          <div className="timeline-item left">
            <div className="timeline-content">
              <span className="timeline-date">Sept 2024 - Nov 2024</span>
              <h3>Front-End Developer</h3>
              <h4>Advisome Infotech</h4>
              <ul>
                <li>Integrated GraphQL and Apollo Client for data-intensive Shopify mobile apps.</li>
                <li>Reduced app bundle size and optimized rendering performance.</li>
              </ul>
            </div>
          </div>

          <div className="timeline-item right">
            <div className="timeline-content">
              <span className="timeline-date">Internship</span>
              <h3>Java &amp; Spring Boot Specialist</h3>
              <ul>
                <li>9-month deep dive into Java backend logic and Spring Boot REST APIs.</li>
                <li>Built the foundational logic skills required for native module development.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
