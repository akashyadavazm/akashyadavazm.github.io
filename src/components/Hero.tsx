import React, { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';
import type { CommunityMessage } from '../types';

interface HeroProps {
  messages: CommunityMessage[];
}

export const Hero: React.FC<HeroProps> = ({ messages }) => {
  const overlayRef = useRef<HTMLDivElement | null>(null);

  const heroMessages = useMemo(() => messages.slice(0, 8), [messages]);
  const heroMessageKey = useMemo(
    () => heroMessages.map((msg) => msg.id).join('|'),
    [heroMessages]
  );

  const bubblePositions = useMemo(() => {
    return heroMessages.map((msg, idx) => {
      // Deterministic spread seeded by index/id so positions stay stable across renders
      const hash = Array.from(msg.id).reduce((acc, ch) => acc + ch.charCodeAt(0), idx * 31);
      return {
        top: `${(hash * 17) % 70}%`,
        left: `${(hash * 29) % 70}%`,
      };
    });
  }, [heroMessages]);

  useEffect(() => {
    const container = overlayRef.current;
    if (!container || !heroMessageKey) return;
    const bubbles = container.querySelectorAll('.hero-msg-bubble');
    if (bubbles.length === 0) return;

    let instances: Draggable[] = [];
    const ctx = gsap.context(() => {
      try {
        gsap.registerPlugin(Draggable);
        instances = Draggable.create(bubbles, {
          bounds: document.body,
        });
      } catch (err) {
        console.warn('Draggable initialization skipped:', err);
      }
    });

    return () => {
      instances.forEach((inst) => inst.kill());
      ctx.revert();
    };
  }, [heroMessageKey]);

  return (
    <section id="home">
      <div className="container hero-wrapper">
        <div className="hero-content">
          <div className="hero-badges-container">
            <div className="hero-badge">
              <i className="fas fa-code-branch" /> Native Bridge Architect
            </div>
            <div className="hero-badge" style={{ borderLeftColor: 'var(--secondary)' }}>
              <i className="fas fa-check-circle" /> 09 Apps Deployed
            </div>
            <a href="https://github.com/akashyadavazm" target="_blank" rel="noopener noreferrer">
              <img
                src="https://img.shields.io/github/followers/akashyadavazm?style=social&label=Follow"
                alt="GitHub Followers"
                className="github-badge-img"
              />
            </a>
          </div>

          <div id="weather-widget" className="weather-widget" style={{ display: 'none' }}>
            <span className="weather-location" id="weatherLocation">
              <i className="fas fa-map-marker-alt" /> <span>...</span>
            </span>
            <div className="weather-info">
              <span className="weather-item" id="weatherTemp">
                <i className="fas fa-thermometer-half" /> <span>--°C</span>
              </span>
              <span className="weather-item" id="weatherCondition">
                <i className="fas fa-cloud" /> <span>--</span>
              </span>
              <span className="weather-item" id="weatherAQI">
                <i className="fas fa-wind" /> <span>AQI: --</span>
              </span>
            </div>
          </div>

          <h1 className="hero-title">
            Mobile <span className="text-gradient">App Architect</span>
          </h1>
          <p className="hero-description">
            I specialize in building complex, production-ready mobile MVPs and scaling existing applications. From initial concept to App Store launch in record time, I bridge JavaScript with Native Java and Swift to deliver high-performance ecosystems for your business.
          </p>
          <div>
            <a href="#contact" className="btn">Start Your Project</a>
            <a
              href="https://github.com/akashyadavazm"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
            >
              <i className="fab fa-github" /> Repository
            </a>
          </div>
          <div className="hero-stats">
            <div className="stat-item">
              <h3>2+</h3>
              <p>Years Experience</p>
            </div>
            <div className="stat-item">
              <h3>09</h3>
              <p>Shipped to Store</p>
            </div>
            <div className="stat-item">
              <h3>04</h3>
              <p>From Scratch</p>
            </div>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="/assets/img/akash.webp"
            width={380}
            height={380}
            decoding="async"
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.dataset.fallbackStage) {
                img.dataset.fallbackStage = 'png';
                img.src = '/assets/img/akash.png';
              } else if (img.dataset.fallbackStage === 'png') {
                img.dataset.fallbackStage = 'avatar';
                img.src =
                  'https://ui-avatars.com/api/?name=Akash+Yadav&background=0077ff&color=fff&size=400';
              }
            }}
            alt="Akash Yadav"
            className="profile-photo"
          />
          <div id="heroMessages" className="hero-messages-overlay" ref={overlayRef}>
            {heroMessages.map((msg, idx) => (
              <div
                key={msg.id}
                className="hero-msg-bubble"
                style={{ top: bubblePositions[idx]?.top, left: bubblePositions[idx]?.left }}
              >
                <strong>{msg.name || 'Anonymous'}</strong>
                <p>{msg.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
