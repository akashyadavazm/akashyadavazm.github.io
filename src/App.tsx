import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  increment,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { onAuthStateChanged, signInAnonymously, signOut, type User } from 'firebase/auth';
import { auth, db } from './lib/firebase';
import {
  THEME_MODES,
  hexToDim,
  loadThemeFont,
  normalizeTheme,
  readCachedTheme,
  saveCachedTheme,
  type BlogPost,
  type CommunityMessage,
  type ThemeConfig,
} from './types';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Packages } from './components/Packages';
import { Experience } from './components/Experience';
import { Projects } from './components/Projects';
import { Skills } from './components/Skills';
import { Blog } from './components/Blog';
import { Community } from './components/Community';
import { Footer } from './components/Footer';
import { FloatingUI } from './components/FloatingUI';
import { ToastContainer, type ToastItem } from './components/Toast';
import { AdminAuthModal } from './components/AdminAuthModal';

function applyThemeToRoot(theme: ThemeConfig) {
  const root = document.documentElement;
  root.setAttribute('data-theme-mode', theme.mode);
  root.style.setProperty('--primary', theme.primary);
  root.style.setProperty('--primary-dim', hexToDim(theme.primary));
  root.style.setProperty('--secondary', theme.secondary);
  root.style.setProperty('--font-main', theme.font);
  const modeVars = theme.mode ? THEME_MODES[theme.mode] : undefined;
  if (modeVars) {
    Object.entries(modeVars).forEach(([key, val]) => {
      root.style.setProperty(key, val);
    });
  }
}

function toSafeString(val: unknown): string {
  if (typeof val === 'string') return val;
  if (val === null || val === undefined) return '';
  return String(val);
}

function toSafeNumber(val: unknown): number {
  const num = Number(val);
  return Number.isFinite(num) ? num : 0;
}

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminAuthOpen, setAdminAuthOpen] = useState(false);
  const [adminAuthReason, setAdminAuthReason] = useState<string | undefined>(undefined);

  const [theme, setTheme] = useState<ThemeConfig>(() => readCachedTheme());
  const [themePanelOpen, setThemePanelOpen] = useState(false);

  const [messages, setMessages] = useState<CommunityMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(true);

  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);

  const [likeCount, setLikeCount] = useState(0);
  const [globalViews, setGlobalViews] = useState<number | null>(null);
  const [todayViews, setTodayViews] = useState<number | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const viewIncrementedRef = useRef(false);
  const headerAnimatedRef = useRef(false);
  const anonAttemptedRef = useRef(false);
  const toastIdRef = useRef(0);
  const toastTimersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const isAdmin = Boolean(currentUser && !currentUser.isAnonymous);
  const adminUser = isAdmin ? currentUser : null;

  const dismissToast = useCallback((id: number) => {
    const timer = toastTimersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastItem['variant'] = 'info') => {
      const id = ++toastIdRef.current;
      setToasts((prev) => {
        const next = [...prev, { id, message, variant }];
        return next.length > 4 ? next.slice(next.length - 4) : next;
      });
      const timer = setTimeout(() => {
        toastTimersRef.current.delete(id);
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3200);
      toastTimersRef.current.set(id, timer);
    },
    []
  );

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  useEffect(() => {
    applyThemeToRoot(theme);
    saveCachedTheme(theme);
    loadThemeFont(theme.font);
  }, [theme]);

  useEffect(() => {
    if (headerAnimatedRef.current) return;
    headerAnimatedRef.current = true;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '#header',
        { y: -100 },
        { y: 0, duration: 0.9, ease: 'bounce', clearProps: 'transform' }
      );
    });
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!auth) {
      setMessagesLoading(false);
      setPostsLoading(false);
      setAuthReady(true);
      return;
    }

    const firebaseAuth = auth;
    let active = true;

    const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
      if (!active) return;

      if (user) {
        setCurrentUser(user);
        setAuthReady(true);
        return;
      }

      setCurrentUser(null);
      if (!anonAttemptedRef.current) {
        anonAttemptedRef.current = true;
        signInAnonymously(firebaseAuth)
          .catch((err) => {
            if (!active) return;
            console.warn('Anonymous auth unavailable; continuing in public mode.', err);
          })
          .finally(() => {
            if (active) setAuthReady(true);
          });
      } else {
        setAuthReady(true);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!db || !authReady) return;

    const unsubTheme = onSnapshot(
      doc(db, 'website_state', 'global_theme'),
      (snap) => {
        if (snap.exists()) {
          const next = normalizeTheme(snap.data() as Partial<ThemeConfig>);
          setTheme((prev) =>
            prev.primary === next.primary &&
            prev.secondary === next.secondary &&
            prev.font === next.font &&
            prev.mode === next.mode
              ? prev
              : next
          );
        }
      },
      (err) => console.warn('Theme sync skipped:', err.message)
    );

    const unsubMessages = onSnapshot(
      collection(db, 'messages'),
      (snapshot) => {
        const list: CommunityMessage[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          list.push({
            id: docSnap.id,
            name: toSafeString(data.name) || 'Anonymous',
            text: toSafeString(data.text),
            timestamp: data.timestamp || null,
          });
        });
        list.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));
        setMessages(list);
        setMessagesLoading(false);
      },
      (err) => {
        console.warn('Messages listener error:', err.message);
        setMessagesLoading(false);
      }
    );

    const unsubBlogs = onSnapshot(
      collection(db, 'blogs'),
      (snapshot) => {
        const list: BlogPost[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          list.push({
            id: docSnap.id,
            title: toSafeString(data.title),
            subtitle: toSafeString(data.subtitle),
            image: toSafeString(data.image),
            content: toSafeString(data.content),
            score: toSafeNumber(data.score),
            timestamp: data.timestamp || null,
          });
        });
        list.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));
        setPosts(list.slice(0, 10));
        setPostsLoading(false);
      },
      (err) => {
        console.warn('Blogs listener error:', err.message);
        setPostsLoading(false);
      }
    );

    const unsubLikes = onSnapshot(
      doc(db, 'stats', 'likes'),
      (snap) => {
        setLikeCount(toSafeNumber(snap.data()?.count));
      },
      (err) => console.warn('Likes listener error:', err.message)
    );

    const unsubGlobalViews = onSnapshot(
      doc(db, 'stats', 'global_views'),
      (snap) => {
        setGlobalViews(toSafeNumber(snap.data()?.count));
      },
      (err) => console.warn('Global views listener error:', err.message)
    );

    const todayStr = new Date().toISOString().split('T')[0];
    const unsubTodayViews = onSnapshot(
      doc(db, 'page_views', todayStr),
      (snap) => {
        setTodayViews(snap.exists() ? toSafeNumber(snap.data()?.views) : 0);
      },
      (err) => console.warn('Daily views listener error:', err.message)
    );

    if (!viewIncrementedRef.current) {
      viewIncrementedRef.current = true;
      const dailyRef = doc(db, 'page_views', todayStr);
      const globalRef = doc(db, 'stats', 'global_views');
      runTransaction(db, async (transaction) => {
        const dDoc = await transaction.get(dailyRef);
        const gDoc = await transaction.get(globalRef);
        transaction.set(
          dailyRef,
          { views: (dDoc.exists() ? toSafeNumber(dDoc.data().views) : 0) + 1 },
          { merge: true }
        );
        transaction.set(
          globalRef,
          { count: (gDoc.exists() ? toSafeNumber(gDoc.data().count) : 0) + 1 },
          { merge: true }
        );
      }).catch(() => {
        console.warn('View counter skipped - Database initializing.');
      });
    }

    return () => {
      unsubTheme();
      unsubMessages();
      unsubBlogs();
      unsubLikes();
      unsubGlobalViews();
      unsubTodayViews();
    };
  }, [authReady]);

  const openAdminAuth = useCallback((reason?: string) => {
    setAdminAuthReason(reason);
    setAdminAuthOpen(true);
  }, []);

  const handleAdminSignOut = useCallback(async () => {
    if (!auth) return;
    anonAttemptedRef.current = false;
    await signOut(auth);
    showToast('Signed out of admin session.', 'info');
  }, [showToast]);

  const handleVote = useCallback(
    async (id: string, isUp: boolean) => {
      if (!db) return;
      try {
        await updateDoc(doc(db, 'blogs', id), { score: increment(isUp ? 1 : -1) });
      } catch (err) {
        console.error('Vote failed', err);
        showToast('Vote failed. Please try again.', 'error');
      }
    },
    [showToast]
  );

  const handlePublishPost = useCallback(
    async (data: { title: string; subtitle: string; image: string; content: string }) => {
      if (!db) throw new Error('Firebase is not configured.');
      if (!isAdmin) throw new Error('Admin sign-in required.');
      await addDoc(collection(db, 'blogs'), {
        ...data,
        score: 0,
        timestamp: serverTimestamp(),
      });
    },
    [isAdmin]
  );

  const handleUpdatePost = useCallback(
    async (
      id: string,
      data: { title: string; subtitle: string; image: string; content: string }
    ) => {
      if (!db) throw new Error('Firebase is not configured.');
      if (!isAdmin) throw new Error('Admin sign-in required.');
      await updateDoc(doc(db, 'blogs', id), {
        title: data.title,
        subtitle: data.subtitle,
        image: data.image,
        content: data.content,
      });
    },
    [isAdmin]
  );

  const handleDeletePost = useCallback(
    async (id: string) => {
      if (!db) throw new Error('Firebase is not configured.');
      if (!isAdmin) throw new Error('Admin sign-in required.');
      await deleteDoc(doc(db, 'blogs', id));
    },
    [isAdmin]
  );

  const handlePostMessage = useCallback(async (name: string, text: string) => {
    if (!db) throw new Error('Live feed is unavailable because Firebase is not configured.');
    await addDoc(collection(db, 'messages'), {
      name,
      text,
      timestamp: serverTimestamp(),
    });
  }, []);

  const handleSaveTheme = useCallback(async () => {
    if (!db) throw new Error('Firebase is not configured.');
    if (!isAdmin) throw new Error('Admin sign-in required to save global theme.');
    await setDoc(doc(db, 'website_state', 'global_theme'), {
      primary: theme.primary,
      secondary: theme.secondary,
      font: theme.font,
      mode: theme.mode,
    });
  }, [theme, isAdmin]);

  const handleLike = useCallback(async () => {
    if (!db) return;
    const likeDocRef = doc(db, 'stats', 'likes');
    try {
      await runTransaction(db, async (transaction) => {
        const sfDoc = await transaction.get(likeDocRef);
        if (!sfDoc.exists()) {
          transaction.set(likeDocRef, { count: 1 });
        } else {
          transaction.update(likeDocRef, { count: toSafeNumber(sfDoc.data().count) + 1 });
        }
      });
    } catch (err) {
      console.error('Like failed', err);
      showToast('Like failed. Please try again.', 'error');
    }
  }, [showToast]);

  return (
    <>
      <Header onOpenThemePanel={() => setThemePanelOpen((prev) => !prev)} />
      <main>
        <Hero messages={messages} />
        <Packages />
        <Experience />
        <Projects />
        <Skills />
        <Blog
          posts={posts}
          isLoading={postsLoading}
          isAdmin={isAdmin}
          adminEmail={adminUser?.email || undefined}
          onVote={handleVote}
          onPublish={handlePublishPost}
          onUpdate={handleUpdatePost}
          onDelete={handleDeletePost}
          onOpenAdminAuth={openAdminAuth}
          onSignOut={handleAdminSignOut}
          onNotify={showToast}
        />
        <Community
          messages={messages}
          isLoading={messagesLoading}
          onPostMessage={handlePostMessage}
          onNotify={showToast}
        />
        <Footer
          globalViews={globalViews}
          todayViews={todayViews}
          onNotify={showToast}
        />
      </main>
      <FloatingUI
        likeCount={likeCount}
        onLike={handleLike}
        theme={theme}
        onChangeTheme={setTheme}
        onSaveTheme={handleSaveTheme}
        themePanelOpen={themePanelOpen}
        onToggleThemePanel={() => setThemePanelOpen((prev) => !prev)}
        onCloseThemePanel={() => setThemePanelOpen(false)}
        isAdmin={isAdmin}
        adminEmail={adminUser?.email || undefined}
        onOpenAdminAuth={openAdminAuth}
        onSignOut={handleAdminSignOut}
        onNotify={showToast}
      />
      {adminAuthOpen && (
        <AdminAuthModal
          adminUser={adminUser}
          reason={adminAuthReason}
          onClose={() => {
            setAdminAuthOpen(false);
            setAdminAuthReason(undefined);
          }}
          onSignOut={handleAdminSignOut}
          onNotify={showToast}
        />
      )}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
};

export default App;
