import React, { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_THEME,
  FONT_OPTIONS,
  MODE_OPTIONS,
  PRIMARY_COLORS,
  SECONDARY_COLORS,
  type ThemeConfig,
} from '../types';

interface FloatingUIProps {
  likeCount: number;
  onLike: () => Promise<void>;
  theme: ThemeConfig;
  onChangeTheme: (next: ThemeConfig) => void;
  onSaveTheme: () => Promise<void>;
  themePanelOpen: boolean;
  onToggleThemePanel: () => void;
  onCloseThemePanel: () => void;
  isAdmin: boolean;
  adminEmail?: string;
  onOpenAdminAuth: (reason?: string) => void;
  onSignOut: () => Promise<void>;
  onNotify?: (message: string, variant?: 'success' | 'error' | 'info') => void;
}

export const FloatingUI: React.FC<FloatingUIProps> = ({
  likeCount,
  onLike,
  theme,
  onChangeTheme,
  onSaveTheme,
  themePanelOpen,
  onToggleThemePanel,
  onCloseThemePanel,
  isAdmin,
  adminEmail,
  onOpenAdminAuth,
  onSignOut,
  onNotify,
}) => {
  const [contactOpen, setContactOpen] = useState(false);
  const [likedAnim, setLikedAnim] = useState(false);
  const [saveLabel, setSaveLabel] = useState('Save to Cloud');
  const [resetLabel, setResetLabel] = useState('Default');

  const likeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (likeTimerRef.current) clearTimeout(likeTimerRef.current);
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!contactOpen && !themePanelOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (contactOpen) setContactOpen(false);
        else if (themePanelOpen) onCloseThemePanel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [contactOpen, themePanelOpen, onCloseThemePanel]);

  const handleLikeClick = () => {
    setLikedAnim(true);
    if (likeTimerRef.current) clearTimeout(likeTimerRef.current);
    likeTimerRef.current = setTimeout(() => setLikedAnim(false), 400);
    void onLike();
  };

  const handleSave = async () => {
    if (!isAdmin) {
      onNotify?.('Sign in as admin to sync global theme.', 'info');
      onOpenAdminAuth('Sign in as admin to save theme changes globally for all visitors.');
      return;
    }
    setSaveLabel('Saving Sync...');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    try {
      await onSaveTheme();
      setSaveLabel('Sync Complete!');
      onNotify?.('Theme saved to cloud!', 'success');
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      setSaveLabel('Sync Failed');
      onNotify?.(
        code === 'permission-denied'
          ? 'Permission denied. Verify your admin UID in Firestore Security Rules.'
          : 'Failed to save theme to cloud.',
        'error'
      );
    }
    saveTimerRef.current = setTimeout(() => setSaveLabel('Save to Cloud'), 2000);
  };

  const handleReset = () => {
    onChangeTheme({ ...DEFAULT_THEME });
    setResetLabel('Restored!');
    onNotify?.('Theme restored to default.', 'info');
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => setResetLabel('Default'), 1500);
  };

  return (
    <>
      <button
        type="button"
        className="whatsapp-float"
        id="whatsappBtn"
        onClick={() => setContactOpen(true)}
        aria-label="Open direct contact options"
      >
        <i className="fab fa-whatsapp" />
      </button>

      <button
        type="button"
        className={`like-float-btn${likedAnim ? ' liked' : ''}`}
        id="likeBtn"
        onClick={handleLikeClick}
        aria-label="Like this portfolio"
      >
        <div className="like-icon-circle">
          <i className="fas fa-heart" />
        </div>
        <span className="like-count-text" id="likeCount">
          {likeCount}
        </span>
      </button>

      {contactOpen && (
        <div
          className="modal"
          id="contactModal"
          style={{ display: 'flex' }}
          role="dialog"
          aria-modal="true"
          aria-label="Direct contact channels"
          onClick={(e) => {
            if (e.target === e.currentTarget) setContactOpen(false);
          }}
        >
          <div className="modal-content">
            <button
              type="button"
              className="close-modal"
              id="closeModal"
              aria-label="Close contact dialog"
              onClick={() => setContactOpen(false)}
            >
              &times;
            </button>
            <h3 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>
              Direct Channel
            </h3>
            <p>Select your protocol:</p>
            <div style={{ marginTop: '1.5rem' }}>
              <a
                href="https://wa.me/918112712037"
                target="_blank"
                rel="noopener noreferrer"
                className="action-btn btn-wa"
              >
                <i className="fab fa-whatsapp" /> WhatsApp
              </a>
              <a href="mailto:akashyadavazm@gmail.com" className="action-btn btn-mail">
                <i className="fas fa-envelope" /> Email
              </a>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        className="theme-toggle-btn"
        id="themeToggleBtn"
        onClick={onToggleThemePanel}
        aria-label="Toggle theme configuration panel"
        aria-expanded={themePanelOpen}
        aria-controls="themePanel"
      >
        <i className="fas fa-palette" />
      </button>

      <aside
        className={`theme-panel${themePanelOpen ? ' active' : ''}`}
        id="themePanel"
        aria-label="Theme configuration"
        aria-hidden={!themePanelOpen}
      >
        <h4 className="theme-panel-header">
          Environment Config
          <button
            type="button"
            className="theme-panel-close"
            id="closeThemePanel"
            aria-label="Close theme panel"
            onClick={onCloseThemePanel}
          >
            <i className="fas fa-times" />
          </button>
        </h4>

        <span className="theme-section-title">Primary Accent</span>
        <div className="color-options" id="primaryColors">
          {PRIMARY_COLORS.map((color) => (
            <button
              type="button"
              key={color}
              className={`color-circle${theme.primary === color ? ' active' : ''}`}
              style={{ background: color }}
              aria-label={`Set primary color ${color}`}
              aria-pressed={theme.primary === color}
              onClick={() => onChangeTheme({ ...theme, primary: color })}
            />
          ))}
        </div>

        <span className="theme-section-title">Secondary Logic</span>
        <div className="color-options" id="secondaryColors">
          {SECONDARY_COLORS.map((color) => (
            <button
              type="button"
              key={color}
              className={`color-circle${theme.secondary === color ? ' active' : ''}`}
              style={{ background: color }}
              aria-label={`Set secondary color ${color}`}
              aria-pressed={theme.secondary === color}
              onClick={() => onChangeTheme({ ...theme, secondary: color })}
            />
          ))}
        </div>

        <span className="theme-section-title">Typography</span>
        <div className="font-options">
          {FONT_OPTIONS.map((font) => (
            <button
              type="button"
              key={font.value}
              className={`font-btn${theme.font === font.value ? ' active' : ''}`}
              style={font.style}
              aria-pressed={theme.font === font.value}
              onClick={() => onChangeTheme({ ...theme, font: font.value })}
            >
              {font.label}
            </button>
          ))}
        </div>

        <span className="theme-section-title">Visual Mode</span>
        <div className="font-options" style={{ marginBottom: '1rem' }}>
          {MODE_OPTIONS.map((mode) => (
            <button
              type="button"
              key={mode.value}
              className={`font-btn mode-btn${theme.mode === mode.value ? ' active' : ''}`}
              aria-pressed={theme.mode === mode.value}
              onClick={() => onChangeTheme({ ...theme, mode: mode.value })}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="theme-actions">
          <button
            type="button"
            className="theme-action-btn btn-save"
            id="saveThemeBtn"
            onClick={() => void handleSave()}
          >
            {isAdmin ? saveLabel : 'Sign In to Sync'}
          </button>
          <button
            type="button"
            className="theme-action-btn btn-reset"
            id="resetThemeBtn"
            onClick={handleReset}
          >
            {resetLabel}
          </button>
        </div>

        <div className="theme-admin-footer">
          {isAdmin ? (
            <>
              <span className="theme-admin-email" title={adminEmail || 'Admin'}>
                <i className="fas fa-user-shield" aria-hidden="true" />{' '}
                {adminEmail || 'Admin'}
              </span>
              <button
                type="button"
                className="inline-link-btn"
                onClick={() => void onSignOut()}
              >
                Sign Out
              </button>
            </>
          ) : (
            <span className="theme-local-hint">
              Theme previews save locally until admin sync.
            </span>
          )}
        </div>
      </aside>
    </>
  );
};
