import React, { useEffect, useRef, useState } from 'react';

interface FooterProps {
  globalViews: number | null;
  todayViews: number | null;
  onNotify?: (message: string, variant?: 'success' | 'error' | 'info') => void;
}

export const Footer: React.FC<FooterProps> = ({ globalViews, todayViews, onNotify }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'processing' | 'sent'>('idle');
  const [waUrl, setWaUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const submitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('akashyadavazm@gmail.com');
      setCopied(true);
      onNotify?.('Email copied to clipboard!', 'success');
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify?.('Could not copy email automatically.', 'error');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'processing') return;

    setStatus('processing');

    const waText = encodeURIComponent(
      `Hi Akash, I am ${name}. Inquiry: ${subject}.\n\nProject Details:\n${message}`
    );
    const targetUrl = `https://wa.me/918112712037?text=${waText}`;
    setWaUrl(targetUrl);

    if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);

    submitTimerRef.current = setTimeout(() => {
      const link = document.createElement('a');
      link.href = targetUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();

      setStatus('sent');
      onNotify?.('Opening WhatsApp chat...', 'success');
      resetTimerRef.current = setTimeout(() => {
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
        setStatus('idle');
      }, 3000);
    }, 800);
  };

  return (
    <footer id="contact">
      <div className="container footer-wrapper">
        <div className="footer-info">
          <h2 style={{ fontSize: '2.5rem' }}>Let&apos;s Architect Success</h2>
          <p style={{ marginTop: '1rem', maxWidth: '400px' }}>
            Currently open to scaling mobile applications and solving complex architectural challenges. Based in Haryana, available globally.
          </p>
          <div className="social-links">
            <a
              href="https://linkedin.com/in/akashyadavazm"
              target="_blank"
              rel="noopener noreferrer"
              className="social-btn"
              aria-label="LinkedIn"
            >
              <i className="fab fa-linkedin-in" />
            </a>
            <a
              href="https://github.com/akashyadavazm"
              target="_blank"
              rel="noopener noreferrer"
              className="social-btn"
              aria-label="GitHub"
            >
              <i className="fab fa-github" />
            </a>
            <a href="mailto:akashyadavazm@gmail.com" className="social-btn" aria-label="Email">
              <i className="fas fa-envelope" />
            </a>
            <button
              type="button"
              className={`copy-email-btn${copied ? ' copied' : ''}`}
              onClick={() => void handleCopyEmail()}
              aria-label="Copy email address"
            >
              <i className={copied ? 'fas fa-check' : 'far fa-copy'} />
              <span>{copied ? 'Copied!' : 'akashyadavazm@gmail.com'}</span>
            </button>
          </div>
        </div>

        <div className="contact-card">
          <form id="contactForm" onSubmit={handleSubmit}>
            <div className="form-row">
              <input
                type="text"
                name="name"
                placeholder="Name / Company"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                type="email"
                name="email"
                placeholder="Business Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <input
              type="text"
              name="subject"
              placeholder="Project Subject (e.g., New App MVP)"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
            <textarea
              name="message"
              placeholder="Tell me about your business goal, timeline, and estimated budget..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
            <button
              type="submit"
              className="btn"
              disabled={status === 'processing'}
              style={{
                width: '100%',
                background: status === 'sent' ? '#25D366' : undefined,
                color: status === 'sent' ? 'white' : undefined,
              }}
            >
              {status === 'processing'
                ? 'Processing...'
                : status === 'sent'
                  ? 'Connection Initiated!'
                  : 'Discuss Your Project'}
            </button>
            {status === 'sent' && waUrl && (
              <p style={{ textAlign: 'center', fontSize: '0.85rem', marginTop: '0.75rem', marginBottom: 0 }}>
                <a href={waUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>
                  Open WhatsApp chat if it didn&apos;t launch automatically
                </a>
              </p>
            )}
          </form>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="copyright">
          &copy; 2026 Akash Yadav. Built with React Architecture &amp; HTML5.
        </div>

        <div className="view-counters-row">
          <div className="view-counter">
            <i className="fas fa-globe" />
            <span id="globalViewCount" style={{ margin: '0 4px', fontWeight: 700 }}>
              {globalViews === null ? '...' : globalViews}
            </span>{' '}
            Total
          </div>

          <div className="view-counter">
            <i className="fas fa-eye" />
            <span id="todayViewCount" style={{ margin: '0 4px', fontWeight: 700 }}>
              {todayViews === null ? '...' : todayViews}
            </span>{' '}
            Today
          </div>
        </div>
      </div>
    </footer>
  );
};
