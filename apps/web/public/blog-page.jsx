(function () {
  const { Eyebrow, Icon, Button } = window.OppDateDesignSystem_4aa598;
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');
  const API = window.__apiBase || '';

  function formatDate(d) {
    if (!d) return '';
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function useReveal(threshold) {
    const ref = React.useRef(null);
    const [visible, setVisible] = React.useState(false);
    React.useEffect(() => {
      const el = ref.current;
      if (!el || REDUCED.matches) { setVisible(true); return; }
      const obs = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { setVisible(true); obs.disconnect(); }
      }, { threshold: threshold || 0.1 });
      obs.observe(el);
      return () => obs.disconnect();
    }, []);
    return [ref, visible];
  }

  function SkeletonCard({ large }) {
    return (
      <div className={'blog-card' + (large ? ' blog-card-featured' : '')} style={{ pointerEvents: 'none' }}>
        <div className="blog-skeleton" style={{ aspectRatio: large ? '21/9' : '16/9' }} />
        <div className="blog-card-body">
          <div className="blog-skeleton" style={{ width: 60, height: 18, marginBottom: 10 }} />
          <div className="blog-skeleton" style={{ width: '90%', height: 20, marginBottom: 6 }} />
          <div className="blog-skeleton" style={{ width: '70%', height: 20, marginBottom: 12 }} />
          <div className="blog-skeleton" style={{ width: '100%', height: 14, marginBottom: 4 }} />
          <div className="blog-skeleton" style={{ width: '80%', height: 14, marginBottom: 16 }} />
          <div className="blog-skeleton" style={{ width: '50%', height: 12 }} />
        </div>
      </div>
    );
  }

  // Featured post -- large hero-style card spanning full width
  function FeaturedCard({ post }) {
    const [ref, visible] = useReveal(0.15);

    return (
      <a
        ref={ref}
        href={'/blog/' + post.slug}
        className="blog-card blog-card-featured"
        style={{
          opacity: visible ? 1 : 0,
          translate: visible ? '0 0' : '0 32px',
          transition: 'opacity 0.7s var(--ease-out-soft), translate 0.7s var(--ease-out-soft), box-shadow var(--duration-base) var(--ease-out-soft)',
        }}
      >
        {post.coverImageUrl ? (
          <div className="blog-feat-img">
            <img src={post.coverImageUrl} alt={post.title} loading="lazy" />
          </div>
        ) : (
          <div className="blog-feat-no-img">
            <Icon name="file-text" size={48} style={{ color: 'var(--action)', opacity: 0.2 }} />
          </div>
        )}
        <div className="blog-feat-content">
          {post.categoryName && <span className="blog-card-cat">{post.categoryName}</span>}
          <h2 className="blog-feat-title">{post.title}</h2>
          <p className="blog-feat-excerpt">{post.excerpt || ''}</p>
          <div className="blog-feat-meta">
            <span className="blog-feat-author">
              <span className="blog-feat-avatar">
                {(post.authorName || '?')[0]}
              </span>
              {post.authorName || 'OppDate'}
            </span>
            <span className="blog-feat-sep" />
            <span>{formatDate(post.publishedAt)}</span>
            <span className="blog-feat-sep" />
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Icon name="clock" size={13} />
              {post.readingTimeMinutes} min read
            </span>
          </div>
          <span className="blog-feat-read">
            Read article <Icon name="arrow-right" size={16} />
          </span>
        </div>
      </a>
    );
  }

  // Standard post card
  function BlogCard({ post, index }) {
    const [ref, visible] = useReveal(0.1);
    const delay = (index % 6) * 80;

    return (
      <a
        ref={ref}
        href={'/blog/' + post.slug}
        className="blog-card"
        style={{
          opacity: visible ? 1 : 0,
          translate: visible ? '0 0' : '0 24px',
          transition: 'opacity 0.5s var(--ease-out-soft) ' + delay + 'ms, translate 0.5s var(--ease-out-soft) ' + delay + 'ms, box-shadow var(--duration-base) var(--ease-out-soft)',
        }}
      >
        {post.coverImageUrl ? (
          <img className="blog-card-img" src={post.coverImageUrl} alt={post.title} loading="lazy" />
        ) : (
          <div className="blog-card-no-img">
            <Icon name="file-text" size={28} style={{ color: 'var(--action)', opacity: 0.25 }} />
          </div>
        )}
        <div className="blog-card-body">
          {post.categoryName && <span className="blog-card-cat">{post.categoryName}</span>}
          <h3 className="blog-card-title">{post.title}</h3>
          <p className="blog-card-excerpt">{post.excerpt || ''}</p>
          <div className="blog-card-meta">
            <span>
              <Icon name="clock" size={12} />
              {post.readingTimeMinutes} min
              <span style={{ margin: '0 6px', opacity: 0.3 }}>|</span>
              {formatDate(post.publishedAt)}
            </span>
            <span className="blog-card-read">
              Read <Icon name="arrow-right" size={13} />
            </span>
          </div>
        </div>
      </a>
    );
  }

  // Hero
  function BlogHero() {
    const [ref, visible] = useReveal(0.2);

    return (
      <section ref={ref} className="blog-hero om-tex om-tex-light">
        <div className="blog-hero-inner">
          <Eyebrow>Blog</Eyebrow>
          <h1 style={{
            opacity: visible ? 1 : 0,
            translate: visible ? '0 0' : '0 20px',
            transition: 'opacity 0.7s var(--ease-out-soft) 100ms, translate 0.7s var(--ease-out-soft) 100ms',
          }}>
            Insights for the opportunity-driven
          </h1>
          <p style={{
            opacity: visible ? 1 : 0,
            translate: visible ? '0 0' : '0 20px',
            transition: 'opacity 0.7s var(--ease-out-soft) 200ms, translate 0.7s var(--ease-out-soft) 200ms',
          }}>
            Guides, strategies, and expert advice to help you navigate scholarships, internships, and career opportunities around the world.
          </p>
        </div>
      </section>
    );
  }

  // Category filter pills
  function BlogCategories({ categories, active, onChange }) {
    return (
      <div className="blog-cats">
        <button
          className={'blog-cat-pill' + (!active ? ' active' : '')}
          onClick={() => onChange(null)}
        >
          All
        </button>
        {categories.map(function (cat) {
          return (
            <button
              key={cat.slug}
              className={'blog-cat-pill' + (active === cat.slug ? ' active' : '')}
              onClick={() => onChange(cat.slug)}
            >
              {cat.name}
              {cat.postCount > 0 && (
                <span style={{ marginLeft: 6, opacity: 0.5, fontSize: 11 }}>{cat.postCount}</span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  // Main blog listing
  function BlogListing() {
    const [posts, setPosts] = React.useState([]);
    const [categories, setCategories] = React.useState([]);
    const [activeCategory, setActiveCategory] = React.useState(null);
    const [page, setPage] = React.useState(1);
    const [hasMore, setHasMore] = React.useState(false);
    const [loading, setLoading] = React.useState(true);
    const [loadingMore, setLoadingMore] = React.useState(false);

    React.useEffect(function () {
      fetch(API + '/api/v1/blog/categories')
        .then(function (r) { return r.json(); })
        .then(function (d) { if (d.success) setCategories(d.data); })
        .catch(function () {});
    }, []);

    React.useEffect(function () {
      setLoading(true);
      setPage(1);
      var url = API + '/api/v1/blog?limit=13' + (activeCategory ? '&category=' + activeCategory : '');
      fetch(url)
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d.success) {
            setPosts(d.data);
            setHasMore(d.hasMore);
          }
          setLoading(false);
        })
        .catch(function () { setLoading(false); });
    }, [activeCategory]);

    function loadMore() {
      var nextPage = page + 1;
      setLoadingMore(true);
      var url = API + '/api/v1/blog?limit=12&page=' + nextPage + (activeCategory ? '&category=' + activeCategory : '');
      fetch(url)
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d.success) {
            setPosts(function (prev) { return prev.concat(d.data); });
            setHasMore(d.hasMore);
            setPage(nextPage);
          }
          setLoadingMore(false);
        })
        .catch(function () { setLoadingMore(false); });
    }

    var featured = posts.length > 0 ? posts[0] : null;
    var rest = posts.length > 1 ? posts.slice(1) : [];

    return (
      <section className="blog-listing">
        <div className="blog-listing-inner">
          <BlogCategories categories={categories} active={activeCategory} onChange={setActiveCategory} />

          {loading ? (
            <div>
              <SkeletonCard large />
              <div className="blog-grid">
                {Array.from({ length: 6 }).map(function (_, i) { return <SkeletonCard key={i} />; })}
              </div>
            </div>
          ) : posts.length === 0 ? (
            <div className="blog-empty">
              <div className="blog-empty-icon">
                <Icon name="pen-line" size={32} style={{ color: 'var(--action)', opacity: 0.6 }} />
              </div>
              <h3>We're working on something</h3>
              <p>Our first articles are on the way. In the meantime, explore opportunities waiting for you.</p>
              <a href="/opportunities">
                Browse opportunities
                <Icon name="arrow-right" size={14} />
              </a>
            </div>
          ) : (
            <>
              <FeaturedCard post={featured} />

              {rest.length > 0 && (
                <div className="blog-grid">
                  {rest.map(function (post, i) { return <BlogCard key={post.id} post={post} index={i} />; })}
                </div>
              )}

              {hasMore && (
                <div className="blog-load-more">
                  <Button variant="secondary" size="lg" onClick={loadMore} disabled={loadingMore}>
                    {loadingMore ? 'Loading...' : 'Load more'}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    );
  }

  window.OMBLOG = {
    BlogHero: BlogHero,
    BlogListing: BlogListing,
  };
})();
