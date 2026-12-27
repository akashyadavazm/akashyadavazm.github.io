import React, { useEffect, useRef, useState } from 'react';

interface HeaderProps {
  onOpenThemePanel: () => void;
}

const NAV_LINKS = [
  { href: '#home', id: 'home', label: 'Home' },
  { href: '#packages', id: 'packages', label: 'Services' },
  { href: '#projects', id: 'projects', label: 'Live Apps' },
  { href: '#skills', id: 'skills', label: 'Tech Stack' },
  { href: '#blog', id: 'blog', label: 'Insights' },
  { href: '#community-stats', id: 'community-stats', label: 'Community' },
  { href: '#contact', id: 'contact', label: 'Hire Me' },
];

const OBSERVED_SECTION_IDS = [
  'home',
  'packages',
  'experience',
  'projects',
  'skills',
  'blog',
  'community-stats',
  'contact',
];

export const Header: React.FC<HeaderProps> = ({ onOpenThemePanel }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('home');
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      setScrollProgress(Math.min(Math.max(y / maxScroll, 0), 1));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-28% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    OBSERVED_SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const handlePointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [mobileMenuOpen]);

  const handleNavClick = (id: string) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header
        id="header"
        ref={headerRef}
        className={`glass-header${scrolled ? ' scrolled' : ''}`}
      >
        <div
          className="scroll-progress-bar"
          aria-hidden="true"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
        <div className="nav-container">
          <a href="#home" className="logo" onClick={() => handleNavClick('home')}>
            <span className="logo-mark" aria-hidden="true">
              <i className="fas fa-mobile-alt" />
            </span>
            <span className="logo-text">
              <span className="logo-first">Akash</span>
              <span>Yadav</span>
            </span>
          </a>

          <nav aria-label="Primary navigation">
            <ul className={`navbar-menu${mobileMenuOpen ? ' active' : ''}`} id="primary-nav-menu">
              {NAV_LINKS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className={
                      activeSection === item.id ||
                      (item.id === 'packages' && activeSection === 'experience')
                        ? 'active'
                        : undefined
                    }
                    onClick={() => handleNavClick(item.id)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="header-icon-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenThemePanel();
              }}
              aria-label="Open theme settings"
              title="Environment Config"
            >
              <i className="fas fa-palette" />
            </button>

            <button
              type="button"
              className="menu-toggle"
              id="mobile-menu"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="primary-nav-menu"
            >
              <i className={mobileMenuOpen ? 'fas fa-times' : 'fas fa-bars'} />
            </button>
          </div>
        </div>
      </header>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        <a
          href="#home"
          className={`nav-item${activeSection === 'home' ? ' active' : ''}`}
          aria-label="Home"
        >
          <i className="fas fa-home" />
        </a>
        <a
          href="#experience"
          className={`nav-item${activeSection === 'experience' ? ' active' : ''}`}
          aria-label="Experience"
        >
          <i className="fas fa-stream" />
        </a>
        <a
          href="#projects"
          className={`nav-item${activeSection === 'projects' ? ' active' : ''}`}
          aria-label="Projects"
        >
          <i className="fas fa-rocket" />
        </a>
        <a
          href="#blog"
          className={`nav-item${activeSection === 'blog' ? ' active' : ''}`}
          aria-label="Insights"
        >
          <i className="fas fa-newspaper" />
        </a>
        <a
          href="#community-stats"
          className={`nav-item${activeSection === 'community-stats' ? ' active' : ''}`}
          aria-label="Community"
        >
          <i className="fas fa-terminal" />
        </a>
        <button
          type="button"
          className="nav-item"
          id="mobileThemeBtn"
          onClick={onOpenThemePanel}
          aria-label="Open theme settings"
        >
          <i className="fas fa-palette" />
        </button>
      </nav>
    </>
  );
};
