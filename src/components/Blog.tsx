import React, { Suspense, lazy, useEffect, useState } from 'react';
import type { BlogPost } from '../types';

const BlogEditorModal = lazy(() => import('./BlogEditorModal'));

interface BlogProps {
  posts: BlogPost[];
  isLoading: boolean;
  onVote: (id: string, isUp: boolean) => Promise<void>;
  onPublish: (data: {
    title: string;
    subtitle: string;
    image: string;
    content: string;
  }) => Promise<void>;
  onNotify?: (message: string, variant?: 'success' | 'error' | 'info') => void;
}

const ALLOWED_TAGS = new Set([
  'P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'H1', 'H2', 'H3', 'H4',
  'UL', 'OL', 'LI', 'BLOCKQUOTE', 'PRE', 'CODE', 'A', 'IMG', 'SPAN', 'DIV',
]);

const DROP_ENTIRELY_TAGS = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG']);

const SAFE_IMG_SRC_RE =
  /^(https:\/\/|data:image\/(png|jpeg|jpg|webp|gif);base64,)/i;

const SAFE_HREF_RE = /^(https?:|mailto:|#)/i;

function sanitizeHtml(rawHtml: string): string {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, 'text/html');

    const cleanNode = (node: Node) => {
      const children = Array.from(node.childNodes);
      for (const child of children) {
        if (child.nodeType === Node.ELEMENT_NODE) {
          const el = child as HTMLElement;
          if (DROP_ENTIRELY_TAGS.has(el.tagName)) {
            el.remove();
            continue;
          }
          if (!ALLOWED_TAGS.has(el.tagName)) {
            const textNode = doc.createTextNode(el.textContent || '');
            el.replaceWith(textNode);
            continue;
          }
          for (const attr of Array.from(el.attributes)) {
            const name = attr.name.toLowerCase();
            const val = attr.value.trim();
            if (name.startsWith('on')) {
              el.removeAttribute(attr.name);
            } else if (name === 'href' && !SAFE_HREF_RE.test(val)) {
              el.removeAttribute(attr.name);
            } else if (name === 'src' && !SAFE_IMG_SRC_RE.test(val)) {
              el.removeAttribute(attr.name);
            } else if (!['href', 'src', 'alt', 'title', 'target', 'rel', 'class'].includes(name)) {
              el.removeAttribute(attr.name);
            }
          }
          if (el.tagName === 'IMG' && !el.getAttribute('src')) {
            el.remove();
            continue;
          }
          if (el.tagName === 'A') {
            el.setAttribute('target', '_blank');
            el.setAttribute('rel', 'noopener noreferrer');
          }
          cleanNode(el);
        }
      }
    };

    cleanNode(doc.body);
    return doc.body.innerHTML;
  } catch {
    return '';
  }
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

export const Blog: React.FC<BlogProps> = ({ posts, isLoading, onVote, onPublish, onNotify }) => {
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    if (!selectedPost) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPost(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedPost]);

  return (
    <section id="blog">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Developer Log</span>
          <h2 className="section-title">Technical Insights</h2>
          <button
            id="createPostBtn"
            type="button"
            className="btn"
            style={{ marginTop: '20px', display: 'block', marginLeft: 'auto', marginRight: 'auto' }}
            onClick={() => setCreateOpen(true)}
          >
            + Push New Insight
          </button>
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

      {createOpen && (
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
            onClose={() => setCreateOpen(false)}
            onPublish={onPublish}
            onNotify={onNotify}
          />
        </Suspense>
      )}
    </section>
  );
};
