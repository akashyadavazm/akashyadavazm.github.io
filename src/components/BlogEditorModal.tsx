import React, { useEffect, useRef, useState } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';

interface BlogEditorModalProps {
  onClose: () => void;
  onPublish: (data: {
    title: string;
    subtitle: string;
    image: string;
    content: string;
  }) => Promise<void>;
  onNotify?: (message: string, variant?: 'success' | 'error' | 'info') => void;
}

const BlogEditorModal: React.FC<BlogEditorModalProps> = ({ onClose, onPublish, onNotify }) => {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [image, setImage] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const editorWrapperRef = useRef<HTMLDivElement | null>(null);
  const quillRef = useRef<Quill | null>(null);

  useEffect(() => {
    const wrapper = editorWrapperRef.current;
    if (!wrapper) return;

    wrapper.innerHTML = '';
    const editorEl = document.createElement('div');
    editorEl.id = 'editor-container';
    editorEl.style.height = '350px';
    editorEl.style.background = 'var(--glass-input-bg)';
    editorEl.style.border = '1px solid var(--glass-border-subtle)';
    editorEl.style.color = 'var(--text-light)';
    editorEl.style.textAlign = 'left';
    wrapper.appendChild(editorEl);

    quillRef.current = new Quill(editorEl, {
      theme: 'snow',
    });

    return () => {
      quillRef.current = null;
      wrapper.innerHTML = '';
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handlePublish = async () => {
    setFormError('');
    const adminPassword = import.meta.env.VITE_BLOG_ADMIN_PASSWORD;
    if (!adminPassword) {
      console.warn('VITE_BLOG_ADMIN_PASSWORD is not set in .env.');
      setFormError('Admin key is not configured. Set VITE_BLOG_ADMIN_PASSWORD in .env.');
      return;
    }
    if (password !== adminPassword) {
      setFormError('Denied. Invalid security key.');
      return;
    }
    if (!title.trim()) {
      setFormError('Please enter a thread title.');
      return;
    }

    const content = quillRef.current?.root.innerHTML || '';
    setSubmitting(true);
    try {
      await onPublish({
        title: title.trim(),
        subtitle: subtitle.trim(),
        image: image.trim(),
        content,
      });
      setTitle('');
      setSubtitle('');
      setImage('');
      setPassword('');
      quillRef.current?.setText('');
      onNotify?.('Insight published!', 'success');
      onClose();
    } catch (err) {
      console.error('Publish failed', err);
      setFormError('Failed to publish insight. Please try again.');
      onNotify?.('Failed to publish insight.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal"
      id="blogModal"
      style={{ display: 'flex' }}
      role="dialog"
      aria-modal="true"
      aria-label="Publish new insight"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-content" style={{ maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto' }}>
        <button
          type="button"
          className="close-modal"
          id="closeBlogModal"
          aria-label="Close editor"
          onClick={onClose}
        >
          &times;
        </button>
        <h3 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Admin Segment</h3>
        <input
          type="text"
          id="blogTitle"
          placeholder="Thread Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          type="text"
          id="blogSubtitle"
          placeholder="Insight Context"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
        />
        <input
          type="text"
          id="blogImage"
          placeholder="Header URL"
          value={image}
          onChange={(e) => setImage(e.target.value)}
        />
        <div
          ref={editorWrapperRef}
          style={{ marginBottom: '1rem', textAlign: 'left' }}
        />
        <input
          type="password"
          id="blogPassword"
          placeholder="Security Key"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {formError && (
          <p style={{ color: '#ff3b6b', fontSize: '0.9rem', marginBottom: '0.8rem' }}>
            {formError}
          </p>
        )}
        <button
          id="submitPostBtn"
          type="button"
          className="btn"
          style={{ width: '100%' }}
          disabled={submitting}
          onClick={() => void handlePublish()}
        >
          {submitting ? 'Publishing...' : 'Publish Insight'}
        </button>
      </div>
    </div>
  );
};

export default BlogEditorModal;
