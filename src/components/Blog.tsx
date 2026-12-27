import React, { Suspense, lazy, useEffect, useState } from 'react';
import type { BlogPost } from '../types';
import { sanitizeHtml } from '../lib/sanitize';

const BlogEditorModal = lazy(() => import('./BlogEditorModal'));

interface BlogProps {
  posts: BlogPost[];
  isLoading: boolean;
  isAdmin: boolean;
  adminEmail?: string;
  onVote: (id: string, isUp: boolean) => Promise<void>;
  onPublish: (data: {
    title: string;
    subtitle: string;
    image: string;
    content: string;
  }) => Promise<void>;
  onUpdate: (
    id: string,
    data: {
      title: string;
      subtitle: string;
      image: string;
      content: string;
    }
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onOpenAdminAuth: (reason?: string) => void;
  onSignOut: () => Promise<void>;
  onNotify?: (message: string, variant?: 'success' | 'error' | 'info') => void;
}

function stripHtml(html: string): string {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(
      html.replace(/<\/(p|div|h\d|li)>/gi, ' </$1>'),
      'text/html'
    );
    return doc.body.textContent?.trim() || '';
  } catch {
    return '';
  }
}

function formatDate(timestamp?: BlogPost['timestamp']): string {
  if (!timestamp) return 'Just now';
  if (typeof timestamp.toDate === 'function') {
    const date = timestamp.toDate();
    return Number.isNaN(date.getTime()) ? 'Just now' : date.toLocaleDateString();
  }
  if (typeof timestamp.seconds === 'number' && Number.isFinite(timestamp.seconds)) {
    const date = new Date(timestamp.seconds * 1000);
    return Number.isNaN(date.getTime()) ? 'Just now' : date.toLocaleDateString();
  }
  return 'Just now';
}

export const Blog: React.FC<BlogProps> = ({
  posts,
  isLoading,
  isAdmin,
  adminEmail,
  onVote,
  onPublish,
  onUpdate,
  onDelete,
  onOpenAdminAuth,
  onSignOut,
  onNotify,
}) => {
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [pendingDeletePost, setPendingDeletePost] = useState<BlogPost | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!selectedPost && !pendingDeletePost) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pendingDeletePost && !deleting) setPendingDeletePost(null);
        else if (selectedPost) setSelectedPost(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedPost, pendingDeletePost, deleting]);

  const handleOpenCreate = () => {
    if (!isAdmin) {
      onOpenAdminAuth('Sign in as admin to publish a new insight.');
      return;
    }
    setEditingPost(null);
    setEditorOpen(true);
  };

  const handleOpenEdit = (post: BlogPost) => {
    if (!isAdmin) {
      onOpenAdminAuth('Sign in as admin to edit this insight.');
      return;
    }
    setEditingPost(post);
    setEditorOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDeletePost || !isAdmin) return;
    setDeleting(true);
    try {
      await onDelete(pendingDeletePost.id);
      if (selectedPost?.id === pendingDeletePost.id) {
        setSelectedPost(null);
      }
      onNotify?.('Insight deleted.', 'success');
      setPendingDeletePost(null);
    } catch (err) {
      console.error('Delete failed', err);
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      onNotify?.(
        code === 'permission-denied'
          ? 'Permission denied. Verify your admin UID in Firestore Security Rules.'
          : 'Failed to delete insight.',
        'error'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section id="blog">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Developer Log</span>
          <h2 className="section-title">Technical Insights</h2>

          <div className="blog-admin-actions">
            {isAdmin ? (
              <>
                <button
                  id="createPostBtn"
                  type="button"
                  className="btn"
                  onClick={handleOpenCreate}
                >
                  + Push New Insight
                </button>
                <button
                  type="button"
                  className="admin-pill-btn"
                  onClick={() => void onSignOut()}
                  title={adminEmail || 'Signed in as admin'}
                >
                  <i className="fas fa-sign-out-alt" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <button
                id="adminLoginBtn"
                type="button"
                className="admin-pill-btn"
                onClick={() => onOpenAdminAuth('Sign in with Firebase Auth to publish, edit, or delete insights.')}
              >
                <i className="fas fa-lock" aria-hidden="true" />
                <span>Admin Sign In</span>
              </button>
            )}
          </div>
        </div>

        <div id="blog-feed" className="blog-grid">
          {isLoading ? (
            [0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="blog-card skeleton-card"
                aria-hidden="true"
                style={{ minHeight: '360px' }}
              />
            ))
          ) : posts.length === 0 ? (
            <div style={{ textAlign: 'center', width: '100%', color: 'var(--text-gray)' }}>
              No insights pushed yet.
            </div>
          ) : (
            posts.map((post) => (
              <article className="blog-card" key={post.id}>
                <div className="vote-section">
                  <button
                    type="button"
                    className="vote-btn"
                    aria-label={`Upvote ${post.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      void onVote(post.id, true);
                    }}
                  >
                    <i className="fas fa-arrow-up" />
                  </button>
                  <span className="vote-count">{post.score || 0}</span>
                  <button
                    type="button"
                    className="vote-btn"
                    aria-label={`Downvote ${post.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      void onVote(post.id, false);
                    }}
                  >
                    <i className="fas fa-arrow-down" />
                  </button>
                </div>

                <div
                  className="blog-content"
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedPost(post)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedPost(post);
                    }
                  }}
                >
                  <div className="blog-meta">
                    <span>
                      <i className="far fa-clock" /> {formatDate(post.timestamp)}
                    </span>
                    {isAdmin && (
                      <div className="blog-card-admin-btns">
                        <button
                          type="button"
                          className="card-icon-btn"
                          aria-label={`Edit ${post.title}`}
                          title="Edit insight"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEdit(post);
                          }}
                        >
                          <i className="fas fa-pen" />
                        </button>
                        <button
                          type="button"
                          className="card-icon-btn danger"
                          aria-label={`Delete ${post.title}`}
                          title="Delete insight"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPendingDeletePost(post);
                          }}
                        >
                          <i className="fas fa-trash" />
                        </button>
                      </div>
                    )}
                  </div>
                  <h3 className="blog-title">{post.title}</h3>
                  {post.subtitle && <div className="blog-subtitle">{post.subtitle}</div>}
                  {post.image && post.image.trim() !== '' && (
                    <img
                      src={post.image.trim()}
                      className="blog-image"
                      alt="Insight Visual"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                  <div className="blog-text-preview">{stripHtml(post.content || '')}</div>
                </div>
              </article>
            ))
          )}
        </div>
      </div>

      {selectedPost && (
        <div
          className="modal"
          id="readPostModal"
          style={{ display: 'flex' }}
          role="dialog"
          aria-modal="true"
          aria-label={selectedPost.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedPost(null);
          }}
        >
          <div className="modal-content read-modal-content">
            <button
              type="button"
              className="close-modal"
              id="closeReadModal"
              aria-label="Close post"
              onClick={() => setSelectedPost(null)}
            >
              &times;
            </button>
            <div id="readModalBody" className="read-modal-body">
              <h1>{selectedPost.title}</h1>
              {selectedPost.subtitle && (
                <p style={{ color: 'var(--primary)', fontWeight: 600 }}>
                  {selectedPost.subtitle}
                </p>
              )}
              {selectedPost.image && selectedPost.image.trim() !== '' && (
                <img
                  src={selectedPost.image.trim()}
                  alt={selectedPost.title}
                  className="read-modal-image"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              )}
              <div
                className="read-modal-text"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(selectedPost.content || ''),
                }}
              />
            </div>
          </div>
        </div>
      )}

      {pendingDeletePost && (
        <div
          className="modal"
          id="deletePostModal"
          style={{ display: 'flex' }}
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete insight"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleting) setPendingDeletePost(null);
          }}
        >
          <div className="modal-content" style={{ maxWidth: '400px' }}>
            <button
              type="button"
              className="close-modal"
              aria-label="Cancel delete"
              disabled={deleting}
              onClick={() => setPendingDeletePost(null)}
            >
              &times;
            </button>
            <h3 style={{ color: '#ff3b6b', marginBottom: '0.6rem' }}>Delete Insight?</h3>
            <p style={{ fontSize: '0.92rem', marginBottom: '1.5rem' }}>
              Are you sure you want to permanently remove <strong>{pendingDeletePost.title}</strong>?
            </p>
            <div className="theme-actions" style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}>
              <button
                type="button"
                className="theme-action-btn btn-reset"
                disabled={deleting}
                onClick={() => setPendingDeletePost(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="theme-action-btn btn-danger"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {editorOpen && isAdmin && (
        <Suspense
          fallback={
            <div className="modal" style={{ display: 'flex' }} role="dialog" aria-modal="true">
              <div className="modal-content" style={{ maxWidth: '320px' }}>
                <p style={{ margin: 0, color: 'var(--text-light)' }}>Loading editor...</p>
              </div>
            </div>
          }
        >
          <BlogEditorModal
            editingPost={editingPost}
            adminEmail={adminEmail}
            onClose={() => {
              setEditorOpen(false);
              setEditingPost(null);
            }}
            onPublish={onPublish}
            onUpdate={onUpdate}
            onSignOut={onSignOut}
            onNotify={onNotify}
          />
        </Suspense>
      )}
    </section>
  );
};
