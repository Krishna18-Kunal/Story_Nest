
import { useCallback, useEffect, useState } from 'react';
import imageCompression from 'browser-image-compression';
import './App.css';
import './auth.css';
import { API, apiRequest } from './services/api';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthModal from './components/AuthModal';
import './PremiumFeatures.css';

const DEFAULT_AUTHOR = 'Krishna Kunal';

// RAZORPAY CHECKOUT SCRIPT
function loadRazorpayScript() {
  return new Promise(resolve => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function loadJSON(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

const SAVED_KEY = 'blog-data-hub-saved';
const THEME_KEY = 'blog-data-hub-theme';
const DRAFT_KEY = 'blog-data-hub-draft';

function getStats(list = []) {
  const count = list.length;
  const avg = count
    ? list.reduce((sum, r) => sum + Number(r.rating || 0), 0) / count
    : 0;

  return { count, avg };
}

function formatDate(value) {
  return value
    ? new Date(value).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    : '';
}

function readingTime(text = '') {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true
};

function MoonIcon({ size = 20 }) {
  return (
    <svg {...iconProps} width={size} height={size}>
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}

function SunIcon({ size = 20 }) {
  return (
    <svg {...iconProps} width={size} height={size}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function BookmarkIcon({ filled = false, size = 18 }) {
  return (
    <svg {...iconProps} width={size} height={size}>
      <path
        d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z"
        fill={filled ? 'currentColor' : 'none'}
      />
    </svg>
  );
}

function ClockIcon({ size = 16 }) {
  return (
    <svg {...iconProps} width={size} height={size}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  );
}

function Stars({ value = 0 }) {
  const rounded = Math.round(Number(value) || 0);

  return (
    <span className="stars" aria-label={`${Number(value || 0).toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map(n => (
        <span key={n} className={n <= rounded ? 'star on' : 'star'}>
          ★
        </span>
      ))}
    </span>
  );
}

function StarInput({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <div className="star-input" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          className={n <= shown ? 'star-btn on' : 'star-btn'}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
        >
          ★
        </button>
      ))}

      <span className="star-label">
        {['Select rating', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'][shown]}
      </span>
    </div>
  );
}

function CreativeArtwork() {
  return (
    <div className="creative-artwork">
      <div className="orbit orbit-one"></div>
      <div className="orbit orbit-two"></div>

      <div className="paper-plane">
        <span>➤</span>
        <div className="plane-trail"></div>
      </div>

      <div className="story-card card-life">
        <span className="card-tag">LIFE</span>
        <h3>A Little Happiness...</h3>
        <div className="flower-art">✿</div>
        <div className="card-lines"></div>
      </div>

      <div className="story-card card-main">
        <span className="card-tag">FEATURED STORY</span>
        <h2>Dream Bigger,<br />Write Better.</h2>
        <div className="mountain-art">
          <span>✦</span>
          <span>⛰</span>
          <span>✧</span>
        </div>
        <div className="card-lines"></div>
        <div className="card-lines short-line"></div>
      </div>

      <div className="story-card card-tech">
        <span className="card-tag">TECH</span>
        <h3>Build. Explore.<br />Innovate.</h3>
        <div className="tech-art"><span>⌘</span></div>
      </div>

      <div className="floating-book">
        <span>✧</span>
        <div>▣</div>
      </div>

      <div className="open-book">
        <div className="book-page left-page">
          <div className="page-line"></div>
          <div className="page-line"></div>
          <div className="page-line small"></div>
        </div>
        <div className="book-page right-page">
          <div className="page-line"></div>
          <div className="page-line"></div>
          <div className="page-line small"></div>
        </div>
        <div className="book-spine"></div>
        <div className="book-bottom"></div>
      </div>

      <div className="floating-pen">✒</div>
      <div className="sparkle sparkle-one">✦</div>
      <div className="sparkle sparkle-two">✧</div>
      <div className="sparkle sparkle-three">✦</div>

      <div className="art-caption">
        <span>01 /</span> EVERY STORY MATTERS
      </div>
    </div>
  );
}

function StoryNestApp() {
  const {
    user,
    loading: authLoading,
    login,
    register,
    logout,
    googleLogin
  } = useAuth();

  const currentUserId = String(
    user?._id || user?.id || user?.userId || ''
  );

  const [authMode, setAuthMode] = useState(null);
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState(DEFAULT_AUTHOR);
  const [image, setImage] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');

  const [theme, setTheme] = useState(() => loadJSON(THEME_KEY, 'light'));
  const [saved, setSaved] = useState(() => loadJSON(SAVED_KEY, []));
  const [sort, setSort] = useState('newest');
  const [onlySaved, setOnlySaved] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  const [reviews, setReviews] = useState({});
  const [activePostId, setActivePostId] = useState(null);

  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [reviewMsg, setReviewMsg] = useState({ type: '', text: '' });

  const [menuOpenId, setMenuOpenId] = useState(null);
  const [editReviewId, setEditReviewId] = useState(null);
  const [editComment, setEditComment] = useState('');
  const [editError, setEditError] = useState('');

  const [tab, setTab] = useState('reviews');
  const [questions, setQuestions] = useState({});
  const [qText, setQText] = useState('');
  const [qMsg, setQMsg] = useState({ type: '', text: '' });
  const [qGuestName, setQGuestName] = useState('');
  const [qGuestEmail, setQGuestEmail] = useState('');
  const [replyOpenId, setReplyOpenId] = useState(null);
  const [aText, setAText] = useState('');
  const [aError, setAError] = useState('');

  // Premium and AI feature state
  const [showPremium, setShowPremium] = useState(false);
  const [premiumLoading, setPremiumLoading] = useState(true);
  const [premiumStatus, setPremiumStatus] = useState(null);
  const [premiumPlans, setPremiumPlans] = useState([]);
  const [paymentLoading, setPaymentLoading] = useState(false);

  const [aiInstruction, setAiInstruction] = useState(
    'Improve clarity, grammar and readability while keeping my original meaning.'
  );

  const [aiWritingLoading, setAiWritingLoading] = useState(false);
  const [aiWritingError, setAiWritingError] = useState('');
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiChatLoading, setAiChatLoading] = useState(false);
  const [aiChatError, setAiChatError] = useState('');

  function requireLogin() {
    if (!user) {
      setAuthMode('login');
      return false;
    }
    return true;
  }

  const isPremium = Boolean(
    premiumStatus?.isPremium ||
    premiumStatus?.active ||
    premiumStatus?.subscription?.status === 'active'
  );

  function openPremiumPage() {
    setShowPremium(true);
    setShowForm(false);
    setActivePostId(null);
    setMenuOpenId(null);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function closePremiumPage() {
    setShowPremium(false);
  }

  // ==========================================
  // RAZORPAY PREMIUM PAYMENT
  // ==========================================

  async function buyPremium(planId = 'monthly') {
    if (!requireLogin()) return;

    if (isPremium) {
      setNotice('Your Premium membership is already active.');
      return;
    }

    if (planId !== 'monthly') {
      setError('Only the monthly Premium plan is currently available.');
      return;
    }

    setPaymentLoading(true);
    setError('');
    setNotice('');

    try {
      const loaded = await loadRazorpayScript();

      if (!loaded) {
        throw new Error(
          'Unable to load Razorpay Checkout. Please check your internet connection.'
        );
      }

      const orderResult = await apiRequest('/premium/create-order', {
        method: 'POST',
        body: JSON.stringify({ plan: planId })
      });

      if (
        !orderResult.success ||
        !orderResult.order?.id ||
        !orderResult.keyId
      ) {
        throw new Error('Unable to create Razorpay payment order.');
      }

      const checkout = new window.Razorpay({
        key: orderResult.keyId,
        amount: orderResult.order.amount,
        currency: orderResult.order.currency,
        name: 'The Story Nest',
        description: 'Monthly Premium Membership',
        order_id: orderResult.order.id,

        prefill: {
          name: user?.name || '',
          email: user?.email || ''
        },

        theme: {
          color: '#7c3aed'
        },

        handler: async function(response) {
          try {
            const verification = await apiRequest(
              '/premium/verify-payment',
              {
                method: 'POST',
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature
                })
              }
            );

            if (!verification.success) {
              throw new Error('Payment verification failed.');
            }

            const status = await apiRequest('/premium/status');

            setPremiumStatus(status);

            const premiumActivated = Boolean(
              status?.isPremium ||
              status?.active ||
              status?.subscription?.status === 'active'
            );

            if (!premiumActivated) {
              throw new Error(
                'Payment received, but Premium activation is pending. Please refresh your membership status shortly.'
              );
            }

            setNotice(
              'Payment successful! Your Premium membership is now active.'
            );

            setShowPremium(false);
          } catch (e) {
            setError(
              e.message ||
              'Payment verification failed. If money was deducted, please contact support.'
            );
          } finally {
            setPaymentLoading(false);
          }
        },

        modal: {
          ondismiss: () => setPaymentLoading(false)
        }
      });

      checkout.on('payment.failed', response => {
        setError(
          response.error?.description ||
          'Payment failed. Please try again.'
        );

        setPaymentLoading(false);
      });

      checkout.open();
    } catch (e) {
      setError(e.message || 'Unable to process Premium payment.');
      setPaymentLoading(false);
    }
  }

  // ==========================================
  // AI WRITING ASSISTANT
  // ==========================================

  async function runWritingAssistant() {
    if (!requireLogin()) return;

    if (!isPremium) {
      openPremiumPage();
      return;
    }

    if (!title.trim() && !content.trim()) {
      setAiWritingError('Enter a blog title or some content first.');
      return;
    }

    setAiWritingLoading(true);
    setAiWritingError('');

    try {
      const result = await apiRequest('/ai/write-assist', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          instruction: aiInstruction.trim()
        })
      });

      const generated =
        result.result ||
        result.content ||
        result.text ||
        result.answer ||
        result.data?.result ||
        result.data?.content ||
        result.data?.text ||
        result.data?.answer;

      if (!generated) {
        throw new Error('The AI did not return any text.');
      }

      setContent(generated);
    } catch (e) {
      setAiWritingError(e.message || 'AI writing assistant failed.');
    } finally {
      setAiWritingLoading(false);
    }
  }

  // ==========================================
  // ASK THIS BLOG AI
  // ==========================================

  async function askBlogAI(event) {
    event.preventDefault();

    if (!requireLogin()) return;

    if (!isPremium) {
      openPremiumPage();
      return;
    }

    if (!activePost || !aiQuestion.trim()) return;

    setAiChatLoading(true);
    setAiChatError('');
    setAiAnswer('');

    try {
      const result = await apiRequest('/ai/ask-blog', {
        method: 'POST',
        body: JSON.stringify({
          postId: activePost._id,
          question: aiQuestion.trim()
        })
      });

      setAiAnswer(
        result.answer ||
        result.result ||
        result.text ||
        result.data?.answer ||
        result.data?.result ||
        result.data?.text ||
        'No answer was returned.'
      );
    } catch (e) {
      setAiChatError(e.message || 'Unable to get an AI answer.');
    } finally {
      setAiChatLoading(false);
    }
  }

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API}/posts`, {
        credentials: 'include'
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || `HTTP ${response.status}`);
      }

      setPosts(Array.isArray(result.data) ? result.data : []);

      const [reviewResult, questionResult] = await Promise.all([
        apiRequest('/reviews'),
        apiRequest('/questions')
      ]);

      const reviewGroups = {};

      (reviewResult.data || []).forEach(item => {
        (reviewGroups[item.postId] ||= []).push(item);
      });

      const questionGroups = {};

      (questionResult.data || []).forEach(item => {
        (questionGroups[item.postId] ||= []).push(item);
      });

      setReviews(reviewGroups);
      setQuestions(questionGroups);
    } catch (e) {
      setError(`${e.message}. Check backend connection and VITE_API_URL.`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  // ==========================================
  // LOAD PREMIUM STATUS
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    apiRequest('/premium/plans')
      .then(result => {
        if (!cancelled) {
          setPremiumPlans(Array.isArray(result.plans) ? result.plans : []);
        }
      })
      .catch(() => {
        if (!cancelled) setPremiumPlans([]);
      });

    if (!user) {
      setPremiumStatus(null);
      setPremiumLoading(false);

      return () => {
        cancelled = true;
      };
    }

    setPremiumLoading(true);

    apiRequest('/premium/status')
      .then(result => {
        if (!cancelled) setPremiumStatus(result);
      })
      .catch(() => {
        if (!cancelled) setPremiumStatus({ isPremium: false });
      })
      .finally(() => {
        if (!cancelled) setPremiumLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    try {
      localStorage.setItem(THEME_KEY, JSON.stringify(theme));
    } catch {}
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
    } catch {}
  }, [saved]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500);

    window.addEventListener('scroll', onScroll);

    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!showForm || editingId || (!title && !content)) return;

    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ title, content, author })
      );
    } catch {}
  }, [showForm, editingId, title, content, author]);

  const activePost =
    posts.find(p => String(p._id) === String(activePostId)) || null;

  useEffect(() => {
    if (!activePost) return undefined;

    const onKey = e => {
      if (e.key === 'Escape') {
        setMenuOpenId(null);
        setActivePostId(null);
      }
    };

    document.addEventListener('keydown', onKey);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [activePost]);

  useEffect(() => {
    if (!menuOpenId) return undefined;

    const onClick = e => {
      if (!e.target.closest('.review-menu')) {
        setMenuOpenId(null);
      }
    };

    document.addEventListener('click', onClick);

    return () => document.removeEventListener('click', onClick);
  }, [menuOpenId]);

  const query = search.trim().toLowerCase();

  const filteredPosts = posts
    .filter(post => {
      const matchesSearch =
        `${post.title || ''} ${post.content || ''} ${post.author || ''}`
          .toLowerCase()
          .includes(query);

      const matchesSaved =
        !onlySaved || saved.includes(post._id);

      return matchesSearch && matchesSaved;
    })
    .sort((a, b) => {
      if (sort === 'oldest') {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }

      if (sort === 'top') {
        return getStats(reviews[b._id]).avg - getStats(reviews[a._id]).avg;
      }

      if (sort === 'most') {
        return getStats(reviews[b._id]).count - getStats(reviews[a._id]).count;
      }

      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  function toggleSave(id) {
    setSaved(old =>
      old.includes(id)
        ? old.filter(x => x !== id)
        : [...old, id]
    );
  }

  function scrollToBlogs() {
    document.getElementById('latest-blogs')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }

  function openBlogForm() {
    if (!requireLogin()) return;

    setShowForm(true);
    setError('');
    setNotice('');

    if (!title && !content) {
      const draft = loadJSON(DRAFT_KEY, null);

      if (draft) {
        setTitle(draft.title || '');
        setContent(draft.content || '');
        setAuthor(draft.author || DEFAULT_AUTHOR);
      }
    }

    setTimeout(() => {
      document.getElementById('create-blog')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 100);
  }

  function clearForm() {
    setTitle('');
    setContent('');
    setAuthor(DEFAULT_AUTHOR);
    setImage(null);
    setEditingId(null);

    const input = document.getElementById('post-image');

    if (input) input.value = '';
  }

  // CREATE / UPDATE BLOG
  async function submit(event) {
    event.preventDefault();

    setError('');
    setNotice('');

    if (!requireLogin()) return;

    if (!title.trim() || !content.trim()) {
      setError('Title and content are required.');
      return;
    }

    if (image && image.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5 MB.');
      return;
    }

    if (editingId) {
      const postBeingEdited = posts.find(
        p => String(p._id) === String(editingId)
      );

      if (
        !postBeingEdited ||
        String(postBeingEdited.authorId || '') !== currentUserId
      ) {
        setError('You can edit only your own blog.');
        return;
      }
    }

    setSaving(true);

    try {
      const form = new FormData();

      form.append('title', title.trim());
      form.append('content', content.trim());
      form.append('author', user?.name || author.trim() || DEFAULT_AUTHOR);

      if (image) {
        const compressedImage = await imageCompression(image, {
          maxSizeMB: 1,
          maxWidthOrHeight: 1600,
          useWebWorker: true
        });

        form.append('image', compressedImage, image.name);
      }

      const response = await fetch(
        editingId
          ? `${API}/posts/${editingId}`
          : `${API}/posts`,
        {
          method: editingId ? 'PUT' : 'POST',
          body: form,
          credentials: 'include'
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || `HTTP ${response.status}`);
      }

      if (!result.data?._id) {
        throw new Error('Invalid response received from backend.');
      }

      setNotice(
        editingId
          ? 'Post updated successfully!'
          : 'Your blog has been published successfully!'
      );

      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {}

      setPosts(prev =>
        editingId
          ? prev.map(post =>
              String(post._id) === String(result.data._id)
                ? result.data
                : post
            )
          : [result.data, ...prev]
      );

      clearForm();
      setShowForm(false);

      setTimeout(scrollToBlogs, 150);
    } catch (e) {
      setError(e.message || 'Unable to save post.');
    } finally {
      setSaving(false);
    }
  }

  function edit(post) {
    if (
      !user ||
      String(post.authorId || '') !== currentUserId
    ) {
      setError('You can edit only your own blog.');
      return;
    }

    setMenuOpenId(null);
    setEditingId(post._id);
    setTitle(post.title || '');
    setContent(post.content || '');
    setAuthor(post.author || DEFAULT_AUTHOR);
    setImage(null);

    const input = document.getElementById('post-image');

    if (input) input.value = '';

    setError('');
    setNotice('');
    setShowForm(true);

    setTimeout(() => {
      document.getElementById('create-blog')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 100);
  }

  async function remove(id) {
    const post = posts.find(p => String(p._id) === String(id));

    if (
      !post ||
      !user ||
      String(post.authorId || '') !== currentUserId
    ) {
      setError('You can delete only your own blog.');
      return;
    }

    setMenuOpenId(null);

    if (!window.confirm('Are you sure you want to delete this blog?')) {
      return;
    }

    setError('');
    setNotice('');

    try {
      const response = await fetch(`${API}/posts/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || `HTTP ${response.status}`);
      }

      setPosts(old =>
        old.filter(item => String(item._id) !== String(id))
      );

      setSaved(old =>
        old.filter(item => String(item) !== String(id))
      );

      if (String(activePostId) === String(id)) {
        setActivePostId(null);
      }

      setNotice('Blog deleted successfully!');
    } catch (e) {
      setError(e.message || 'Unable to delete post.');
    }
  }

  function cancelEditReview() {
    setEditReviewId(null);
    setEditComment('');
    setEditError('');
  }

  async function openPost(id) {
    setActivePostId(id);
    setReviewRating(0);
    setReviewComment('');
    setGuestName('');
    setGuestEmail('');
    setReviewMsg({ type: '', text: '' });
    setMenuOpenId(null);
    setProgress(0);
    setTab('reviews');
    setAiQuestion('');
    setAiAnswer('');
    setAiChatError('');
    setQText('');
    setQMsg({ type: '', text: '' });
    setReplyOpenId(null);
    setAText('');
    setAError('');
    cancelEditReview();

    try {
      await refreshCommunity(id);
    } catch (e) {
      setReviewMsg({ type: 'error', text: e.message });
    }
  }

  function closePost() {
    setActivePostId(null);
    setMenuOpenId(null);
    cancelEditReview();
  }

  function isOwner(item) {
    return Boolean(
      user &&
      currentUserId &&
      item?.ownerId &&
      String(item.ownerId) === currentUserId
    );
  }

  async function refreshCommunity(postId = activePostId) {
    if (!postId) return;

    const [reviewResult, questionResult] = await Promise.all([
      apiRequest(`/reviews/post/${postId}`),
      apiRequest(`/questions/post/${postId}`)
    ]);

    setReviews(old => ({
      ...old,
      [postId]: reviewResult.data || []
    }));

    setQuestions(old => ({
      ...old,
      [postId]: questionResult.data || []
    }));
  }

  async function submitReview(event) {
    event.preventDefault();

    if (!activePostId) return;

    if (!reviewRating || !reviewComment.trim()) {
      setReviewMsg({
        type: 'error',
        text: 'Select a star rating and write a comment.'
      });
      return;
    }

    if (!user) {
      if (!guestName.trim()) {
        setReviewMsg({
          type: 'error',
          text: 'Please enter your name.'
        });
        return;
      }

      if (
        guestEmail.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim())
      ) {
        setReviewMsg({
          type: 'error',
          text: 'Please enter a valid email address.'
        });
        return;
      }
    }

    try {
      await apiRequest(`/reviews/post/${activePostId}`, {
        method: 'POST',
        body: JSON.stringify({
          rating: reviewRating,
          comment: reviewComment.trim(),
          ...(!user && {
            name: guestName.trim(),
            ...(guestEmail.trim() && {
              email: guestEmail.trim()
            })
          })
        })
      });

      await refreshCommunity();

      setReviewRating(0);
      setReviewComment('');
      setGuestName('');
      setGuestEmail('');

      setReviewMsg({
        type: 'success',
        text: 'Your review has been published.'
      });
    } catch (e) {
      setReviewMsg({
        type: 'error',
        text: e.message
      });
    }
  }

  function toggleMenu(id) {
    setMenuOpenId(current => current === id ? null : id);
  }

  function startEditReview(review) {
    if (!isOwner(review)) return;

    setMenuOpenId(null);
    setEditReviewId(review.id);
    setEditComment(review.comment || '');
    setEditError('');
  }

  async function saveEditReview(event) {
    event.preventDefault();

    if (!editComment.trim()) {
      setEditError('Comment cannot be empty.');
      return;
    }

    try {
      await apiRequest(`/reviews/${editReviewId}`, {
        method: 'PUT',
        body: JSON.stringify({ comment: editComment.trim() })
      });

      await refreshCommunity();
      cancelEditReview();
    } catch (e) {
      setEditError(e.message);
    }
  }

  async function deleteReview(review) {
    setMenuOpenId(null);

    if (
      !isOwner(review) ||
      !window.confirm('Delete your review? This cannot be undone.')
    ) {
      return;
    }

    try {
      await apiRequest(`/reviews/${review.id}`, {
        method: 'DELETE'
      });

      await refreshCommunity();

      if (editReviewId === review.id) {
        cancelEditReview();
      }
    } catch (e) {
      setReviewMsg({ type: 'error', text: e.message });
    }
  }

  async function submitQuestion(event) {
    event.preventDefault();

    if (!activePostId) return;

    if (!qText.trim()) {
      setQMsg({
        type: 'error',
        text: 'Please write your question.'
      });
      return;
    }

    if (!user) {
      if (!qGuestName.trim() || !qGuestEmail.trim()) {
        setQMsg({
          type: 'error',
          text: 'Please enter your name and email.'
        });
        return;
      }

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        qGuestEmail.trim()
      );

      if (!emailValid) {
        setQMsg({
          type: 'error',
          text: 'Please enter a valid email address.'
        });
        return;
      }
    }

    try {
      await apiRequest(`/questions/post/${activePostId}`, {
        method: 'POST',
        body: JSON.stringify({
          text: qText.trim(),
          ...(!user && {
            name: qGuestName.trim(),
            email: qGuestEmail.trim()
          })
        })
      });

      await refreshCommunity();

      setQText('');
      setQGuestName('');
      setQGuestEmail('');

      setQMsg({
        type: 'success',
        text: 'Your question has been posted.'
      });
    } catch (e) {
      setQMsg({
        type: 'error',
        text: e.message
      });
    }
  }

  function openReply(id) {
    if (!requireLogin()) return;

    setReplyOpenId(current => current === id ? null : id);
    setAText('');
    setAError('');
  }

  async function submitAnswer(event, questionId) {
    event.preventDefault();

    if (!requireLogin()) return;

    if (!aText.trim()) {
      setAError('Please write your answer.');
      return;
    }

    try {
      await apiRequest(`/questions/${questionId}/answers`, {
        method: 'POST',
        body: JSON.stringify({ text: aText.trim() })
      });

      await refreshCommunity();

      setAText('');
      setAError('');
      setReplyOpenId(null);
    } catch (e) {
      setAError(e.message);
    }
  }

  async function deleteQuestion(question) {
    if (
      !isOwner(question) ||
      !window.confirm('Delete your question and all its answers?')
    ) {
      return;
    }

    try {
      await apiRequest(`/questions/${question.id}`, {
        method: 'DELETE'
      });

      await refreshCommunity();
    } catch (e) {
      setQMsg({ type: 'error', text: e.message });
    }
  }

  async function editQuestion(question) {
    if (!isOwner(question)) return;

    const text = window.prompt('Edit your question:', question.text);

    if (text === null || !text.trim()) return;

    try {
      await apiRequest(`/questions/${question.id}`, {
        method: 'PUT',
        body: JSON.stringify({ text: text.trim() })
      });

      await refreshCommunity();
    } catch (e) {
      setQMsg({ type: 'error', text: e.message });
    }
  }

  async function deleteAnswer(questionId, answer) {
    if (
      !isOwner(answer) ||
      !window.confirm('Delete your answer?')
    ) {
      return;
    }

    try {
      await apiRequest(
        `/questions/${questionId}/answers/${answer.id}`,
        { method: 'DELETE' }
      );

      await refreshCommunity();
    } catch (e) {
      setAError(e.message);
    }
  }

  async function editAnswer(questionId, answer) {
    if (!isOwner(answer)) return;

    const text = window.prompt('Edit your answer:', answer.text);

    if (text === null || !text.trim()) return;

    try {
      await apiRequest(
        `/questions/${questionId}/answers/${answer.id}`,
        {
          method: 'PUT',
          body: JSON.stringify({ text: text.trim() })
        }
      );

      await refreshCommunity();
    } catch (e) {
      setAError(e.message);
    }
  }

  const activeReviews = activePost
    ? reviews[activePost._id] || []
    : [];

  const activeStats = getStats(activeReviews);

  const activeQuestions = activePost
    ? questions[activePost._id] || []
    : [];

  return (
    <div className="page">

      {/* NAVBAR */}
      <nav className="sn-navbar">
        <a
          href="#home"
          className="sn-brand"
          onClick={() => {
            setShowForm(false);
            closePremiumPage();
          }}
        >
          The Story <span>Nest.</span>
        </a>

        <div className="sn-search">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search stories..."
            aria-label="Search blogs"
            value={search}
            onChange={e => {
              setSearch(e.target.value);
              scrollToBlogs();
            }}
          />

          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearch('')}
            >
              ×
            </button>
          )}
        </div>

        <div className="sn-nav-links">
          <a
            href="#home"
            className="sn-nav-item"
            onClick={() => {
              setShowForm(false);
              closePremiumPage();
            }}
          >
            Home
          </a>

          <a
            href="#latest-blogs"
            className="sn-nav-item"
            onClick={closePremiumPage}
          >
            Explore
          </a>

          <button
            type="button"
            className="sn-nav-item"
            onClick={openBlogForm}
          >
            ✎ Write a Blog
          </button>

          <button
            type="button"
            className="sn-nav-item sn-theme-button"
            aria-label="Toggle dark mode"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark'
              ? <SunIcon size={18} />
              : <MoonIcon size={18} />}
          </button>

          {user ? (
            <>
              <span className="sn-user">Hi, {user.name}</span>

              <button
                type="button"
                className="sn-nav-item"
                onClick={async () => {
                  try {
                    await logout();
                    setAuthMode(null);
                    setShowForm(false);
                    clearForm();
                    cancelEditReview();
                    setMenuOpenId(null);
                  } catch (e) {
                    setError(e.message);
                  }
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <button
              type="button"
              className="sn-nav-item"
              onClick={() => setAuthMode('login')}
            >
              Log in / Sign up
            </button>
          )}

          <button
            type="button"
            className={isPremium ? 'sn-premium-btn active' : 'sn-premium-btn'}
            onClick={openPremiumPage}
          >
            <span>♛</span>
            {isPremium ? 'Premium Active' : 'Premium'}
          </button>
        </div>
      </nav>

      {/* HERO */}
      <header className="hero" id="home">
        <div className="hero-content">
          <h1>
            Beyond <span>Blog Hub.</span>
          </h1>

          <h2 className="hero-tagline">
            Ideas. Stories. <span>Perspectives.</span>
          </h2>

          <p className="hero-description">
            A creative space where thoughts turn into stories
            and ideas find their audience.
          </p>

          <div className="hero-stats">
            <span>✦ Uncommon Ideas</span>
            <span>✦ Original Perspectives</span>
          </div>

          <button
            className="btn primary hero-write-btn"
            type="button"
            onClick={openBlogForm}
          >
            Start Writing →
          </button>
        </div>

        <CreativeArtwork />
      </header>

      {/* ALERTS */}
      {error && (
        <div className="alert error" role="alert">
          ⚠ {error}
        </div>
      )}

      {notice && (
        <div className="alert success" role="status">
          ✓ {notice}
        </div>
      )}

      {/* PREMIUM MEMBERSHIP PAGE */}
      {showPremium && (
        <section className="premium-page">
          <div className="premium-heading">
            <p className="eyebrow">THE STORY NEST EXPERIENCE</p>
            <h2>Write smarter with <span>Premium</span></h2>
            <p>Unlock AI-powered writing and blog conversations.</p>

            <button
              type="button"
              className="btn light"
              onClick={closePremiumPage}
            >
              ← Back to Story Nest
            </button>
          </div>

          {premiumLoading ? (
            <div className="premium-status">
              Checking your membership...
            </div>
          ) : isPremium ? (
            <div className="premium-active">
              <div className="premium-check">✓</div>
              <h3>Your Premium membership is active</h3>
              <p>AI Blog Writing Assistant and Ask This Blog are unlocked.</p>
            </div>
          ) : (
            <div className="premium-layout">
              <div className="premium-benefits">
                <h3>Everything you need to create better stories</h3>

                <ul>
                  <li>AI Blog Writing Assistant powered by Gemini</li>
                  <li>Ask questions about any blog with AI</li>
                  <li>Improve grammar, clarity and structure</li>
                  <li>Premium access protected by server-side verification</li>
                </ul>
              </div>

              {/* PAID PREMIUM PLAN */}
              <div className="premium-plan-card">
                <span className="premium-label">MONTHLY PLAN</span>

                <div className="premium-price">
                  ₹99 <small>/ month</small>
                </div>

                <p>Unlock all Premium features for one month.</p>

                <ul className="premium-features-list">
                  <li>✨ Gemini AI Writing Assistant</li>
                  <li>✨ Ask This Blog AI</li>
                  <li>✨ AI-powered blog improvement</li>
                  <li>✨ Premium membership access</li>
                </ul>

                <button
                  type="button"
                  className="btn primary premium-buy-btn"
                  onClick={() => buyPremium('monthly')}
                  disabled={paymentLoading || premiumLoading || !user}
                >
                  {paymentLoading
                    ? 'Processing Payment...'
                    : user
                      ? 'Pay ₹99 & Unlock Premium →'
                      : 'Log in to continue'}
                </button>

                {!user && (
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => setAuthMode('login')}
                  >
                    Log in / Sign up
                  </button>
                )}

                <small className="premium-note">
                  Secure payment powered by Razorpay.
                </small>
              </div>
            </div>
          )}
        </section>
      )}

      {/* LATEST BLOGS */}
      {!showPremium && (
        <section className="posts" id="latest-blogs">
          <div className="section-head posts-heading">
            <div>
              <p className="eyebrow">EXPLORE THE COLLECTION</p>

              <h2>
                Latest Blogs
                <span className="count">{filteredPosts.length}</span>
              </h2>

              <p className="section-subtitle">
                Discover stories and ideas from our community.
              </p>
            </div>

            <button
              className="btn light"
              type="button"
              onClick={loadPosts}
              disabled={loading}
            >
              {loading ? 'Loading...' : '↻ Refresh'}
            </button>
          </div>

          <div className="toolbar">
            <div className="select-wrap">
              <select
                value={sort}
                onChange={e => setSort(e.target.value)}
                aria-label="Sort blogs"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="top">Top rated</option>
                <option value="most">Most reviewed</option>
              </select>
            </div>

            <button
              type="button"
              className={onlySaved ? 'chip on' : 'chip'}
              onClick={() => setOnlySaved(v => !v)}
            >
              <BookmarkIcon filled={onlySaved} size={16} />
              Saved ({saved.length})
            </button>
          </div>

          {loading ? (
            <div className="empty">
              <div className="spinner"></div>
              <p>Loading amazing stories...</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">✦</div>
              <h3>No Blogs Published Yet</h3>
              <p>Be the first to share your story with the community.</p>

              <button
                className="btn primary empty-btn"
                type="button"
                onClick={openBlogForm}
              >
                Write the First Blog →
              </button>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">🔍</div>
              <h3>No blogs found</h3>

              <p>
                {onlySaved && !query
                  ? 'You have not saved any blogs yet.'
                  : `No blog matches "${search}". Try a different word.`}
              </p>

              <button
                className="btn light empty-btn"
                type="button"
                onClick={() => {
                  setSearch('');
                  setOnlySaved(false);
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid">
              {filteredPosts.map(post => {
                const stats = getStats(reviews[post._id]);
                const isSaved = saved.includes(post._id);

                const isPostOwner = Boolean(
                  user &&
                  currentUserId &&
                  String(post.authorId || '') === currentUserId
                );

                const postMenuId = `post-${post._id}`;

                return (
                  <article className="card" key={post._id}>
                    {isPostOwner && (
                      <div className="review-menu post-menu">
                        <button
                          type="button"
                          className={
                            menuOpenId === postMenuId
                              ? 'dots-btn open'
                              : 'dots-btn'
                          }
                          aria-label="Blog options"
                          aria-haspopup="menu"
                          aria-expanded={menuOpenId === postMenuId}
                          onClick={() => toggleMenu(postMenuId)}
                        >
                          <span></span>
                          <span></span>
                          <span></span>
                        </button>

                        {menuOpenId === postMenuId && (
                          <div className="dots-dropdown" role="menu">
                            <button
                              type="button"
                              role="menuitem"
                              className="dots-item"
                              onClick={() => edit(post)}
                            >
                              <span className="dots-icon">✎</span>
                              Edit Blog
                            </button>

                            <button
                              type="button"
                              role="menuitem"
                              className="dots-item danger"
                              onClick={() => remove(post._id)}
                            >
                              <span className="dots-icon">🗑</span>
                              Delete Blog
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {post.imageUrl ? (
                      <img
                        className="thumb"
                        src={post.imageUrl}
                        alt={post.title}
                        loading="lazy"
                      />
                    ) : (
                      <div className="thumb placeholder">
                        <span>✦</span>
                        <small>BLOG DATA HUB</small>
                      </div>
                    )}

                    <div className="card-body">
                      <div className="card-meta">
                        <span>✦ ARTICLE</span>

                        <small>
                          {post.createdAt
                            ? formatDate(post.createdAt)
                            : 'New Post'}
                          {' · '}
                          {readingTime(post.content)} min read
                        </small>
                      </div>

                      <div className="title-row">
                        <h3>{post.title}</h3>

                        <button
                          type="button"
                          className={isSaved ? 'bookmark on' : 'bookmark'}
                          aria-label={isSaved ? 'Remove from saved' : 'Save blog'}
                          title={isSaved ? 'Remove from saved' : 'Save blog'}
                          onClick={() => toggleSave(post._id)}
                        >
                          <BookmarkIcon filled={isSaved} />
                        </button>
                      </div>

                      <div className="card-rating">
                        <Stars value={stats.avg} />

                        {stats.count > 0 ? (
                          <>
                            <strong>{stats.avg.toFixed(1)}</strong>
                            <span className="rating-count">
                              ({stats.count} {stats.count === 1 ? 'review' : 'reviews'})
                            </span>
                          </>
                        ) : (
                          <span className="rating-count">No reviews yet</span>
                        )}

                        <span className="comment-pill" title="Comments">
                          💬 {stats.count}
                        </span>
                      </div>

                      <p className="content">{post.content}</p>

                      <button
                        type="button"
                        className="read-more"
                        onClick={() => openPost(post._id)}
                      >
                        Read More →
                      </button>

                      <div className="author">
                        <div className="author-avatar">
                          {(post.author || DEFAULT_AUTHOR)
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <small>Written by</small>
                          <strong>{post.author || DEFAULT_AUTHOR}</strong>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* CREATE / EDIT BLOG FORM */}
      {showForm && !showPremium && (
        <section className="panel" id="create-blog">
          <div className="section-head">
            <div>
              <p className="eyebrow">CREATE SOMETHING AMAZING</p>

              <h2>
                {editingId ? 'Edit Your Blog' : 'Create a New Blog'}
              </h2>

              <p className="section-subtitle">
                Share your thoughts, knowledge and experiences.
              </p>
            </div>

            <button
              className="btn light"
              type="button"
              onClick={() => {
                if (editingId) clearForm();
                setShowForm(false);
                setError('');
              }}
            >
              ✕ Close
            </button>
          </div>

          <form onSubmit={submit} className="form">
            <div className="field">
              <label htmlFor="post-title">Blog Title *</label>

              <input
                id="post-title"
                value={title}
                onChange={e => setTitle(e.target.value)}
                maxLength={160}
                required
                placeholder="Enter an attractive blog title..."
              />
            </div>

            <div className="field">
              <label htmlFor="post-author">Author Name</label>

              <input
                id="post-author"
                value={user?.name || author}
                readOnly
                aria-readonly="true"
              />
            </div>

            <div className="field full">
              <label htmlFor="post-content">Blog Content *</label>

              <textarea
                id="post-content"
                rows="6"
                value={content}
                onChange={e => setContent(e.target.value)}
                required
                placeholder="Write your amazing blog here..."
              />

              <small>
                {content.trim().split(/\s+/).filter(Boolean).length} words ·{' '}
                {readingTime(content)} min read
                {!editingId && ' · Draft auto-saved'}
              </small>
            </div>

            <div className="field full">
              <label htmlFor="post-image">Cover Image (Optional)</label>

              <input
                id="post-image"
                type="file"
                accept="image/*"
                onChange={e => setImage(e.target.files?.[0] || null)}
              />

              <small>
                Maximum image size: 5 MB. Cloudinary configuration
                is required for image uploads.
              </small>
            </div>

            <div className="premium-ai-panel field full">
              <div className="premium-ai-title">
                <div>
                  <span className="premium-mini-label">✨ GEMINI AI ASSISTANT</span>
                  <h3>Improve your blog with AI</h3>
                  <p>
                    {isPremium
                      ? 'Ask AI to refine your draft. Your existing text will be replaced with the improved version.'
                      : 'Premium feature. Upgrade to use the AI writing assistant.'}
                  </p>
                </div>

                {!isPremium && (
                  <span className="locked-pill">🔒 PREMIUM</span>
                )}
              </div>

              <input
                value={aiInstruction}
                onChange={e => setAiInstruction(e.target.value)}
                placeholder="Example: Make it more engaging and professional..."
                disabled={!isPremium || aiWritingLoading}
              />

              {aiWritingError && (
                <p className="premium-error">{aiWritingError}</p>
              )}

              <button
                type="button"
                className="btn primary"
                onClick={runWritingAssistant}
                disabled={aiWritingLoading || (!isPremium && premiumLoading)}
              >
                {aiWritingLoading
                  ? 'AI is improving your draft...'
                  : isPremium
                    ? '✨ Improve with AI'
                    : '🔒 Unlock AI Writing'}
              </button>
            </div>

            <div className="form-foot full">
              <span>* Required fields</span>

              <button
                className="btn primary"
                type="submit"
                disabled={saving || authLoading}
              >
                {saving
                  ? 'Publishing...'
                  : editingId
                    ? 'Save Changes →'
                    : 'Publish Blog →'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* BACK TO TOP */}
      {showTop && (
        <button
          type="button"
          className="to-top"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          ↑
        </button>
      )}

      {/* FOOTER */}
      <footer>
        <div>
          © {new Date().getFullYear()} <strong>Krishna Kunal</strong>
        </div>

        <div>Your Space · Your Stories · Your Voice</div>
      </footer>

      {/* BLOG POPUP */}
      {activePost && (
        <div className="modal-overlay" onClick={closePost}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={activePost.title}
            onClick={e => e.stopPropagation()}
            onScroll={e => {
              const el = e.currentTarget;
              const max = el.scrollHeight - el.clientHeight;
              setProgress(max > 0 ? (el.scrollTop / max) * 100 : 0);
            }}
          >
            <div
              className="read-progress"
              style={{ width: `${progress}%` }}
            />

            <button
              type="button"
              className="modal-close"
              aria-label="Close"
              onClick={closePost}
            >
              ✕
            </button>

            {activePost.imageUrl ? (
              <img
                className="modal-cover"
                src={activePost.imageUrl}
                alt={activePost.title}
              />
            ) : (
              <div className="modal-cover modal-cover-placeholder">✦</div>
            )}

            <div className="modal-body">
              <div className="card-meta">
                <span>✦ ARTICLE</span>
                <small>{formatDate(activePost.createdAt)}</small>
              </div>

              <h2 className="modal-title">{activePost.title}</h2>

              <div className="modal-tools">
                <span className="read-time">
                  <ClockIcon /> {readingTime(activePost.content)} min read
                </span>

                <button
                  type="button"
                  className={
                    saved.includes(activePost._id)
                      ? 'btn light tool-btn is-saved'
                      : 'btn light tool-btn'
                  }
                  onClick={() => toggleSave(activePost._id)}
                >
                  <BookmarkIcon
                    filled={saved.includes(activePost._id)}
                    size={16}
                  />
                  {saved.includes(activePost._id) ? 'Saved' : 'Save'}
                </button>
              </div>

              <div className="modal-author">
                <div className="author-avatar">
                  {(activePost.author || DEFAULT_AUTHOR)
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div>
                  <small>Written by</small>
                  <strong>{activePost.author || DEFAULT_AUTHOR}</strong>
                </div>

                <div className="modal-quick-rating">
                  <Stars value={activeStats.avg} />

                  <span>
                    {activeStats.count > 0
                      ? `${activeStats.avg.toFixed(1)} · ${activeStats.count} ${
                          activeStats.count === 1 ? 'review' : 'reviews'
                        }`
                      : 'No reviews yet'}
                  </span>
                </div>
              </div>

              <p className="modal-content">{activePost.content}</p>

              {/* TABS */}
              <div className="tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'reviews'}
                  className={tab === 'reviews' ? 'tab on' : 'tab'}
                  onClick={() => setTab('reviews')}
                >
                  ★ Reviews
                  <span className="tab-count">{activeStats.count}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'ai'}
                  className={tab === 'ai' ? 'tab on' : 'tab'}
                  onClick={() => setTab('ai')}
                >
                  ✨ Ask This Blog AI
                  <span className="tab-count">AI</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'qa'}
                  className={tab === 'qa' ? 'tab on' : 'tab'}
                  onClick={() => setTab('qa')}
                >
                  ? Questions
                  <span className="tab-count">{activeQuestions.length}</span>
                </button>
              </div>

              {/* ASK THIS BLOG AI */}
              {tab === 'ai' && (
                <section className="premium-chat-panel">
                  <div className="premium-chat-intro">
                    <span className="premium-chat-icon">✦</span>

                    <div>
                      <h3>Ask This Blog</h3>
                      <p>Get answers grounded in the content of this article.</p>
                    </div>

                    {!isPremium && (
                      <span className="locked-pill">🔒 PREMIUM</span>
                    )}
                  </div>

                  {!isPremium ? (
                    <div className="premium-locked-box">
                      <h4>Unlock AI blog conversations</h4>
                      <p>
                        Premium members can ask follow-up questions and
                        explore this article with Gemini AI.
                      </p>

                      <button
                        type="button"
                        className="btn primary"
                        onClick={openPremiumPage}
                      >
                        View Premium Plans →
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={askBlogAI}>
                      <textarea
                        rows="3"
                        value={aiQuestion}
                        onChange={e => setAiQuestion(e.target.value)}
                        placeholder="Ask something about this blog..."
                        maxLength={1000}
                        required
                      />

                      {aiChatError && (
                        <p className="premium-error">{aiChatError}</p>
                      )}

                      <button
                        type="submit"
                        className="btn primary"
                        disabled={aiChatLoading || !aiQuestion.trim()}
                      >
                        {aiChatLoading ? 'Thinking...' : 'Ask AI →'}
                      </button>

                      {aiAnswer && (
                        <div className="premium-ai-answer">
                          <strong>AI Answer</strong>
                          <p>{aiAnswer}</p>
                        </div>
                      )}
                    </form>
                  )}
                </section>
              )}

              {/* REVIEWS TAB */}
              {tab === 'reviews' && (
                <section className="reviews">
                  <form className="review-form" onSubmit={submitReview}>
                    <h4>Write a review</h4>

                    {!user && (
                      <>
                        <input
                          type="text"
                          placeholder="Your Name"
                          value={guestName}
                          maxLength={80}
                          onChange={e => setGuestName(e.target.value)}
                          required
                        />

                        <input
                          type="email"
                          placeholder="Your Email (Optional)"
                          value={guestEmail}
                          maxLength={254}
                          onChange={e => setGuestEmail(e.target.value)}
                        />

                        <small>
                          Your email is optional and will not be displayed publicly.
                        </small>
                      </>
                    )}

                    <StarInput
                      value={reviewRating}
                      onChange={setReviewRating}
                    />

                    <textarea
                      rows="3"
                      placeholder="Share your thoughts about this blog..."
                      value={reviewComment}
                      maxLength={500}
                      onChange={e => setReviewComment(e.target.value)}
                      required
                    />

                    {reviewMsg.text && (
                      <div className={`alert ${reviewMsg.type} review-msg`}>
                        {reviewMsg.type === 'success' ? '✓ ' : '⚠ '}
                        {reviewMsg.text}
                      </div>
                    )}

                    <div className="review-foot">
                      <small>{reviewComment.length}/500</small>

                      <button type="submit" className="btn primary">
                        Submit Review →
                      </button>
                    </div>
                  </form>

                  <div className="review-list">
                    {activeReviews.length === 0 ? (
                      <p className="no-reviews">
                        No reviews yet. Be the first to review this blog!
                      </p>
                    ) : (
                      activeReviews.map(r => {
                        const mine = isOwner(r);

                        if (editReviewId === r.id) {
                          return (
                            <form
                              className="review-item review-editing"
                              key={r.id}
                              onSubmit={saveEditReview}
                            >
                              <div className="edit-head">
                                <h4>Edit your review</h4>

                                <div className="edit-locked">
                                  <strong>{r.name}</strong>
                                  <Stars value={r.rating} />
                                </div>
                              </div>

                              <textarea
                                rows="4"
                                value={editComment}
                                maxLength={500}
                                autoFocus
                                placeholder="Update your comment..."
                                onChange={e => setEditComment(e.target.value)}
                              />

                              {editError && (
                                <div className="alert error review-msg">
                                  ⚠ {editError}
                                </div>
                              )}

                              <div className="review-edit-actions">
                                <small>{editComment.length}/500</small>

                                <div className="edit-btns">
                                  <button
                                    type="button"
                                    className="btn light"
                                    onClick={cancelEditReview}
                                  >
                                    Cancel
                                  </button>

                                  <button
                                    type="submit"
                                    className="btn primary"
                                  >
                                    Save Changes
                                  </button>
                                </div>
                              </div>
                            </form>
                          );
                        }

                        return (
                          <div className="review-item" key={r.id}>
                            <div className="author-avatar small">
                              {(r.name || 'U').charAt(0).toUpperCase()}
                            </div>

                            <div className="review-main">
                              <div className="review-top">
                                <strong>{r.name}</strong>
                                <Stars value={r.rating} />
                                <small>{formatDate(r.createdAt)}</small>

                                {r.editedAt && (
                                  <small className="edited-tag">(edited)</small>
                                )}

                                {mine && <span className="you-tag">You</span>}
                              </div>

                              <p>{r.comment}</p>
                            </div>

                            {mine && (
                              <div className="review-menu">
                                <button
                                  type="button"
                                  className={
                                    menuOpenId === r.id
                                      ? 'dots-btn open'
                                      : 'dots-btn'
                                  }
                                  aria-label="Review options"
                                  aria-haspopup="menu"
                                  aria-expanded={menuOpenId === r.id}
                                  onClick={() => toggleMenu(r.id)}
                                >
                                  <span></span>
                                  <span></span>
                                  <span></span>
                                </button>

                                {menuOpenId === r.id && (
                                  <div className="dots-dropdown" role="menu">
                                    <button
                                      type="button"
                                      role="menuitem"
                                      className="dots-item"
                                      onClick={() => startEditReview(r)}
                                    >
                                      <span className="dots-icon">✎</span>
                                      Edit
                                    </button>

                                    <button
                                      type="button"
                                      role="menuitem"
                                      className="dots-item danger"
                                      onClick={() => deleteReview(r)}
                                    >
                                      <span className="dots-icon">🗑</span>
                                      Delete
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </section>
              )}

              {/* Q&A TAB */}
              {tab === 'qa' && (
                <section className="reviews qa">
                  {!user ? (
                    <div className="owner-note">
                      Log in to ask a question or answer the community.{' '}
                      <button
                        className="link-btn"
                        type="button"
                        onClick={() => setAuthMode('login')}
                      >
                        Log in / Create account
                      </button>
                    </div>
                  ) : (
                    <form className="review-form" onSubmit={submitQuestion}>
                      <h4>Ask a question about this blog</h4>

                      <textarea
                        rows="3"
                        placeholder="What would you like to ask the author or readers?"
                        value={qText}
                        maxLength={300}
                        onChange={e => setQText(e.target.value)}
                        required
                      />

                      {qMsg.text && (
                        <div className={`alert ${qMsg.type} review-msg`}>
                          {qMsg.type === 'success' ? '✓ ' : '⚠ '}
                          {qMsg.text}
                        </div>
                      )}

                      <div className="review-foot">
                        <small>{qText.length}/300</small>

                        <button type="submit" className="btn primary">
                          Post Question →
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="review-list">
                    {activeQuestions.length === 0 ? (
                      <p className="no-reviews">
                        No questions yet. Ask the first one!
                      </p>
                    ) : (
                      activeQuestions.map(q => {
                        const answers = q.answers || [];

                        return (
                          <div className="qa-item" key={q.id}>
                            <div className="qa-question">
                              <span className="qa-badge q">Q</span>

                              <div className="qa-body">
                                <div className="review-top">
                                  <strong>{q.name}</strong>
                                  <small>{formatDate(q.createdAt)}</small>

                                  {isOwner(q) && (
                                    <span className="you-tag">You</span>
                                  )}
                                </div>

                                <p>{q.text}</p>

                                <div className="qa-actions">
                                  <button
                                    type="button"
                                    className="link-btn"
                                    onClick={() => openReply(q.id)}
                                  >
                                    {replyOpenId === q.id
                                      ? 'Cancel'
                                      : `Answer${
                                          answers.length
                                            ? ` (${answers.length})`
                                            : ''
                                        }`}
                                  </button>

                                  {isOwner(q) && (
                                    <>
                                      <button
                                        type="button"
                                        className="link-btn"
                                        onClick={() => editQuestion(q)}
                                      >
                                        Edit
                                      </button>

                                      <button
                                        type="button"
                                        className="link-btn danger"
                                        onClick={() => deleteQuestion(q)}
                                      >
                                        Delete
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            {answers.length > 0 && (
                              <div className="qa-answers">
                                {answers.map(a => (
                                  <div className="qa-answer" key={a.id}>
                                    <span className="qa-badge a">A</span>

                                    <div className="qa-body">
                                      <div className="review-top">
                                        <strong>{a.name}</strong>
                                        <small>{formatDate(a.createdAt)}</small>

                                        {isOwner(a) && (
                                          <span className="you-tag">You</span>
                                        )}
                                      </div>

                                      <p>{a.text}</p>

                                      {isOwner(a) && (
                                        <div className="qa-actions">
                                          <button
                                            type="button"
                                            className="link-btn"
                                            onClick={() => editAnswer(q.id, a)}
                                          >
                                            Edit
                                          </button>

                                          <button
                                            type="button"
                                            className="link-btn danger"
                                            onClick={() => deleteAnswer(q.id, a)}
                                          >
                                            Delete
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}

                            {replyOpenId === q.id && user && (
                              <form
                                className="qa-reply-form"
                                onSubmit={e => submitAnswer(e, q.id)}
                              >
                                <textarea
                                  rows="3"
                                  placeholder="Write your answer..."
                                  value={aText}
                                  maxLength={400}
                                  autoFocus
                                  onChange={e => setAText(e.target.value)}
                                />

                                {aError && (
                                  <div className="alert error review-msg">
                                    ⚠ {aError}
                                  </div>
                                )}

                                <div className="review-edit-actions">
                                  <small>{aText.length}/400</small>

                                  <button
                                    type="submit"
                                    className="btn primary"
                                  >
                                    Post Answer
                                  </button>
                                </div>
                              </form>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AUTH MODAL */}
      {authMode && (
        <AuthModal
          mode={authMode}
          onModeChange={setAuthMode}
          onClose={() => setAuthMode(null)}
          onLogin={login}
          onRegister={register}
          onGoogleLogin={googleLogin}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StoryNestApp />
    </AuthProvider>
  );
}
