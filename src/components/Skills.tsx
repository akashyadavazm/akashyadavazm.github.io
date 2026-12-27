import React from 'react';

const SKILLS = [
  { icon: 'fab fa-react', label: 'React Native' },
  { icon: 'fab fa-java', label: 'Java (Native)' },
  { icon: 'fab fa-apple', label: 'Swift (Native)' },
  { icon: 'fas fa-code', label: 'TypeScript' },
  { icon: 'fas fa-layer-group', label: 'Redux / Query' },
  { icon: 'fas fa-fire', label: 'Firebase' },
  { icon: 'fab fa-android', label: 'Android Studio' },
  { icon: 'fab fa-app-store', label: 'Xcode / iOS' },
];

export const Skills: React.FC = () => {
  return (
    <section id="skills">
      <div className="container skills-content">
        <div className="skills-text">
          <span className="section-subtitle">Technical Arsenal</span>
          <h2 className="section-title">Expertise</h2>
          <p style={{ marginTop: '1.5rem' }}>
            My skillset goes beyond UI components. I focus on application lifecycle, memory management, and cross-platform bridging. I bridge the gap between high-level JS and low-level hardware.
          </p>
          <a
            href="/assets/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="btn"
            style={{ marginTop: '1rem' }}
          >
            <i className="fas fa-download" /> Download Resume
          </a>
        </div>
        <div className="skills-grid">
          {SKILLS.map((skill) => (
            <div className="skill-card" key={skill.label}>
              <i className={`${skill.icon} skill-icon`} />
              <span>{skill.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
