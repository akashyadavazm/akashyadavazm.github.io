import React, { useState } from 'react';
import type { CommunityMessage } from '../types';

interface CommunityProps {
  messages: CommunityMessage[];
  isLoading: boolean;
  onPostMessage: (name: string, text: string) => Promise<void>;
  onNotify?: (message: string, variant?: 'success' | 'error' | 'info') => void;
}

export const Community: React.FC<CommunityProps> = ({
  messages,
  isLoading,
  onPostMessage,
  onNotify,
}) => {
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const trimmedText = text.trim();
    if (!trimmedText) {
      setError('Please enter a message before pushing.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onPostMessage(name.trim() || 'Anonymous', trimmedText);
      setText('');
      onNotify?.('Message pushed to live feed!', 'success');
    } catch (err) {
      console.error('Failed to post message', err);
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to push message right now. Please try again.';
      setError(msg);
      onNotify?.(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="community-stats">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Dev Community</span>
          <h2 className="section-title">System Discussion</h2>
          <p>Real-time interactions with visitors and peers.</p>
        </div>

        <div className="stats-wrapper">
          <div
            className="discussion-wrapper"
            style={{ margin: '0 auto', width: '100%', maxWidth: '600px' }}
          >
            <div className="discussion-form-card">
              <input
                type="text"
                id="msgName"
                placeholder="Developer Name"
                maxLength={30}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <textarea
                id="msgText"
                placeholder="Drop a technical query or greeting..."
                maxLength={280}
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  if (error) setError('');
                }}
              />
              {error && (
                <p style={{ color: '#ff3b6b', fontSize: '0.88rem', marginBottom: '0.8rem' }}>
                  {error}
                </p>
              )}
              <button
                id="postMsgBtn"
                type="button"
                className="btn"
                disabled={submitting}
                onClick={() => void handleSubmit()}
              >
                {submitting ? 'Pushing...' : 'Push to Feed'}
              </button>
            </div>
          </div>
        </div>

        <div className="messages-grid" id="messagesGrid">
          {isLoading ? (
            [0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="message-card skeleton-card"
                aria-hidden="true"
                style={{ minHeight: '110px' }}
              />
            ))
          ) : messages.length === 0 ? (
            <div style={{ textAlign: 'center', width: '100%', color: 'var(--text-gray)' }}>
              No messages yet. Start the discussion!
            </div>
          ) : (
            messages.slice(0, 20).map((msg) => (
              <div className="message-card" key={msg.id}>
                <strong>{msg.name || 'Anonymous'}</strong>
                <p>{msg.text}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};
