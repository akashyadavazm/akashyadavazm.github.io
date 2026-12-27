import React, { useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';

interface AdminAuthModalProps {
  adminUser: User | null;
  onClose: () => void;
  onSignOut: () => Promise<void>;
  onNotify?: (message: string, variant?: 'success' | 'error' | 'info') => void;
  reason?: string;
}

function mapAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled in Firebase Authentication yet.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by your browser. Please allow popups and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Console → Authentication → Settings.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection and try again.';
    default:
      return err instanceof Error ? err.message : 'Unable to sign in. Please try again.';
  }
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  adminUser,
  onClose,
  onSignOut,
  onNotify,
  reason,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const isBusy = emailLoading || googleLoading || signingOut;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBusy) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, isBusy]);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !isFirebaseConfigured) {
      setError('Firebase is not configured.');
      return;
    }
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setError('');
    setEmailLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword('');
      onNotify?.(`Signed in as ${cred.user.email || 'Admin'}.`, 'success');
      onClose();
    } catch (err) {
      const message = mapAuthError(err);
      setError(message);
      onNotify?.(message, 'error');
    } finally {
      setEmailLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!auth || !isFirebaseConfigured) {
      setError('Firebase is not configured.');
      return;
    }

    setError('');
    setGoogleLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      onNotify?.(`Signed in as ${cred.user.email || 'Admin'}.`, 'success');
      onClose();
    } catch (err) {
      const message = mapAuthError(err);
      setError(message);
      onNotify?.(message, 'error');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSignOutClick = async () => {
    setError('');
    setSigningOut(true);
    try {
      await onSignOut();
      onClose();
    } catch (err) {
      const message = mapAuthError(err);
      setError(message);
      onNotify?.(message, 'error');
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div
      className="modal"
      id="adminAuthModal"
      style={{ display: 'flex' }}
      role="dialog"
      aria-modal="true"
      aria-label="Admin authentication"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBusy) onClose();
      }}
    >
      <div className="modal-content admin-auth-modal">
        <button
          type="button"
          className="close-modal"
          aria-label="Close admin sign-in"
          disabled={isBusy}
          onClick={onClose}
        >
          &times;
        </button>

        <div className="admin-auth-header">
          <div className="admin-auth-icon" aria-hidden="true">
            <i className={adminUser ? 'fas fa-shield-alt' : 'fas fa-lock'} />
          </div>
          <h3>{adminUser ? 'Admin Session Active' : 'Admin Sign In'}</h3>
          <p>
            {adminUser
              ? 'You can manage technical insights and sync the global theme.'
              : reason || 'Sign in with Firebase Authentication to manage insights and theme sync.'}
          </p>
        </div>

        {adminUser ? (
          <div className="admin-session-box">
            <div className="admin-session-info">
              <span className="admin-session-label">Signed in as</span>
              <strong>{adminUser.email || adminUser.uid}</strong>
            </div>
            {error && <p className="auth-error-text">{error}</p>}
            <button
              type="button"
              className="btn auth-signout-btn"
              disabled={isBusy}
              onClick={() => void handleSignOutClick()}
            >
              <i className="fas fa-sign-out-alt" aria-hidden="true" />
              {signingOut ? 'Signing Out...' : 'Sign Out'}
            </button>
          </div>
        ) : (
          <>
            <form onSubmit={(e) => void handleEmailSignIn(e)} className="admin-auth-form">
              <input
                type="email"
                id="adminEmail"
                name="email"
                placeholder="Admin Email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                disabled={isBusy}
                required
              />
              <input
                type="password"
                id="adminPassword"
                name="password"
                placeholder="Password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                disabled={isBusy}
                required
              />

              {error && <p className="auth-error-text">{error}</p>}

              <button
                type="submit"
                id="adminEmailSignInBtn"
                className="btn"
                style={{ width: '100%' }}
                disabled={isBusy}
              >
                <i className="fas fa-sign-in-alt" aria-hidden="true" />
                {emailLoading ? 'Signing In...' : 'Sign In with Email'}
              </button>
            </form>

            <div className="auth-divider">
              <span>or</span>
            </div>

            <button
              type="button"
              id="adminGoogleSignInBtn"
              className="auth-google-btn"
              disabled={isBusy}
              onClick={() => void handleGoogleSignIn()}
            >
              <i className="fab fa-google" aria-hidden="true" />
              {googleLoading ? 'Connecting to Google...' : 'Continue with Google'}
            </button>
          </>
        )}
      </div>
    </div>
  );
};
