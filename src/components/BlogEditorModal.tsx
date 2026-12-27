import React, { useEffect, useRef, useState } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import type { BlogPost } from '../types';
import { sanitizeHtml } from '../lib/sanitize';

interface BlogEditorModalProps {
  editingPost?: BlogPost | null;
  adminEmail?: string;
  onClose: () => void;
  onPublish: (data: {
    title: string;
    subtitle: string;
    image: string;
    content: string;
  }) => Promise<void>;
  onUpdate?: (
    id: string,
    data: {
      title: string;
      subtitle: string;
      image: string;
      content: string;
    }
  ) => Promise<void>;
  onSignOut?: () => Promise<void>;
  onNotify?: (message: string, variant?: 'success' | 'error' | 'info') => void;
}

function getPermissionMessage(err: unknown, fallback: string): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  if (code === 'permission-denied') {
    return 'Permission denied. Make sure your account UID is allowed in Firestore Security Rules.';
  }
  return err instanceof Error ? err.message : fallback;
}

const BlogEditorModal: React.FC<BlogEditorModalProps> = ({
  editingPost,
  adminEmail,
  onClose,
  onPublish,
  onUpdate,
  onSignOut,
  onNotify,
}) => {
  const isEditing = Boolean(editingPost);
  const [title, setTitle] = useState(editingPost?.title || '');
  const [subtitle, setSubtitle] = useState(editingPost?.subtitle || '');
  const [image, setImage] = useState(editingPost?.image || '');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const editorWrapperRef = useRef<HTMLDivElement | null>(null);
  const quillRef = useRef<Quill | null>(null);

  useEffect(() => {
    setTitle(editingPost?.title || '');
    setSubtitle(editingPost?.subtitle || '');
    setImage(editingPost?.image || '');
    setFormError('');
  }, [editingPost]);

  useEffect(() => {
    const wrapper = editorWrapperRef.current;
    if (!wrapper) return;

    wrapper.innerHTML = '';
    const editorEl = document.createElement('div');
    editorEl.id = 'editor-container';
    editorEl.style.height = '320px';
    editorEl.style.background = 'var(--glass-input-bg)';
    editorEl.style.border = '1px solid var(--glass-border-subtle)';
    editorEl.style.color = 'var(--text-light)';
    editorEl.style.textAlign = 'left';
    wrapper.appendChild(editorEl);

    const quill = new Quill(editorEl, {
      theme: 'snow',
    });

    if (editingPost?.content) {
      quill.root.innerHTML = sanitizeHtml(editingPost.content);
    }

    quillRef.current = quill;

    return () => {
      quillRef.current = null;
      wrapper.innerHTML = '';
    };
  }, [editingPost]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, submitting]);

  const handleSubmit = async () => {
    setFormError('');
    const trimmedTitle = title.trim();
    const trimmedSubtitle = subtitle.trim();
    const trimmedImage = image.trim();

    if (!trimmedTitle) {
      setFormError('Please enter a thread title.');
      return;
    }
    if (trimmedTitle.length > 200) {
      setFormError('Title must be 200 characters or fewer.');
      return;
    }
    if (trimmedSubtitle.length > 300) {
      setFormError('Subtitle must be 300 characters or fewer.');
      return;
    }
    if (trimmedImage && !/^https:\/\//i.test(trimmedImage)) {
      setFormError('Header image URL must start with https://');
      return;
    }

    const content = sanitizeHtml(quillRef.current?.root.innerHTML || '');
    setSubmitting(true);
    try {
      const payload = {
        title: trimmedTitle,
        subtitle: trimmedSubtitle,
        image: trimmedImage,
        content,
      };

      if (isEditing && editingPost && onUpdate) {
        await onUpdate(editingPost.id, payload);
        onNotify?.('Insight updated!', 'success');
      } else {
        await onPublish(payload);
        onNotify?.('Insight published!', 'success');
      }

      setTitle('');
      setSubtitle('');
      setImage('');
      quillRef.current?.setText('');
      onClose();
    } catch (err) {
      console.error(isEditing ? 'Update failed' : 'Publish failed', err);
      const msg = getPermissionMessage(
        err,
        isEditing
          ? 'Failed to update insight. Please try again.'
          : 'Failed to publish insight. Please try again.'
      );
      setFormError(msg);
      onNotify?.(msg, 'error');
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
      aria-label={isEditing ? 'Edit insight' : 'Publish new insight'}
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="modal-content" style={{ maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto' }}>
        <button
          type="button"
          className="close-modal"
          id="closeBlogModal"
          aria-label="Close editor"
          disabled={submitting}
          onClick={onClose}
        >
          &times;
        </button>
        <h3 style={{ color: 'var(--primary)', marginBottom: '0.75rem' }}>
          {isEditing ? 'Edit Insight' : 'Publish New Insight'}
        </h3>

        {adminEmail && (
          <div className="editor-admin-bar">
            <span>
              <i className="fas fa-user-shield" aria-hidden="true" /> {adminEmail}
            </span>
            {onSignOut && (
              <button
                type="button"
                className="inline-link-btn"
                onClick={() => {
                  void onSignOut();
                  onClose();
                }}
              >
                Sign Out
              </button>
            )}
          </div>
        )}

        <input
          type="text"
          id="blogTitle"
          placeholder="Thread Title"
          maxLength={200}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={submitting}
          required
        />
        <input
          type="text"
          id="blogSubtitle"
          placeholder="Insight Context"
          maxLength={300}
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          disabled={submitting}
        />
        <input
          type="text"
          id="blogImage"
          placeholder="Header Image URL (https://...)"
          maxLength={1000}
          value={image}
          onChange={(e) => setImage(e.target.value)}
          disabled={submitting}
        />
        <div
          ref={editorWrapperRef}
          style={{ marginBottom: '1rem', textAlign: 'left' }}
        />
        {formError && (
          <p className="auth-error-text" style={{ marginBottom: '0.8rem' }}>
            {formError}
          </p>
        )}
        <button
          id="submitPostBtn"
          type="button"
          className="btn"
          style={{ width: '100%' }}
          disabled={submitting}
          onClick={() => void handleSubmit()}
        >
          {submitting
            ? isEditing
              ? 'Saving...'
              : 'Publishing...'
            : isEditing
              ? 'Save Changes'
              : 'Publish Insight'}
        </button>
      </div>
    </div>
  );
};

export default BlogEditorModal;
