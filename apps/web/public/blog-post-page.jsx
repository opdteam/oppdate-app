(function () {
  var NS = window.OppDateDesignSystem_4aa598;
  var Icon = NS.Icon;
  var API = window.__apiBase || '';

  function formatDate(d) {
    if (!d) return '';
    return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }

  // Reading progress bar
  function ReadingProgress() {
    var _s = React.useState(0), progress = _s[0], setProgress = _s[1];

    React.useEffect(function () {
      function update() {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0);
      }
      window.addEventListener('scroll', update, { passive: true });
      update();
      return function () { window.removeEventListener('scroll', update); };
    }, []);

    return <div className="blog-progress" style={{ width: progress + '%' }} />;
  }

  // Post header
  function PostHeader(props) {
    var post = props.post;
    var hasCover = !!post.coverImageUrl;

    return (
      <header className={'blog-post-header' + (hasCover ? ' has-cover' : '')}>
        {hasCover && (
          <div className="blog-post-cover-wrap">
            <img className="blog-post-cover" src={post.coverImageUrl} alt={post.title} />
          </div>
        )}

        <div className="blog-post-header-inner">
          {!hasCover && <div className="blog-post-accent" />}

          <a href="/blog" className="blog-post-back">
            <Icon name="arrow-left" size={14} />
            Back to blog
          </a>

          {post.categoryName && (
            <div className="blog-post-cat">{post.categoryName}</div>
          )}

          <h1 className="blog-post-title">{post.title}</h1>

          <div className="blog-post-meta">
            <span className="blog-post-author">
              {post.authorAvatarUrl ? (
                <img src={post.authorAvatarUrl} alt={post.authorName} />
              ) : (
                <span className="blog-post-avatar-fallback">
                  {(post.authorName || '?')[0]}
                </span>
              )}
              {post.authorName}
            </span>
            <span className="blog-post-meta-sep" />
            <span>{formatDate(post.publishedAt)}</span>
            <span className="blog-post-meta-sep" />
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Icon name="clock" size={14} />
              {post.readingTimeMinutes} min read
            </span>
          </div>
        </div>
      </header>
    );
  }

  // Post body
  function PostBody(props) {
    return (
      <article className="blog-prose" dangerouslySetInnerHTML={{ __html: props.content || '' }} />
    );
  }

  // Share bar
  function ShareBar(props) {
    var post = props.post;
    var url = window.location.href;
    var text = encodeURIComponent(post.title + ' - OppDate Blog');
    var encodedUrl = encodeURIComponent(url);

    function copyLink() {
      navigator.clipboard.writeText(url).catch(function () {});
    }

    return (
      <div className="blog-share">
        <span className="blog-share-label">Share</span>
        <div className="blog-share-links">
          <a href={'https://twitter.com/intent/tweet?text=' + text + '&url=' + encodedUrl} target="_blank" rel="noopener noreferrer" className="blog-share-btn" title="Share on X">
            <Icon name="twitter" size={16} />
          </a>
          <a href={'https://www.linkedin.com/sharing/share-offsite/?url=' + encodedUrl} target="_blank" rel="noopener noreferrer" className="blog-share-btn" title="Share on LinkedIn">
            <Icon name="linkedin" size={16} />
          </a>
          <button type="button" className="blog-share-btn" onClick={copyLink} title="Copy link">
            <Icon name="link" size={16} />
          </button>
        </div>
      </div>
    );
  }

  // Related posts
  function RelatedPosts(props) {
    var posts = props.posts;
    if (!posts || posts.length === 0) return null;

    return (
      <section className="blog-related">
        <div className="blog-related-inner">
          <h2>Keep reading</h2>
          <div className="blog-related-grid">
            {posts.map(function (post) {
              return (
                <a key={post.id} href={'/blog/' + post.slug} className="blog-related-card">
                  {post.coverImageUrl ? (
                    <img src={post.coverImageUrl} alt={post.title} loading="lazy" />
                  ) : (
                    <div className="blog-related-no-img">
                      <Icon name="file-text" size={24} style={{ color: 'var(--action)', opacity: 0.25 }} />
                    </div>
                  )}
                  <div className="blog-related-card-body">
                    {post.categoryName && <span className="blog-related-cat">{post.categoryName}</span>}
                    <h3 className="blog-related-card-title">{post.title}</h3>
                    <div className="blog-related-card-meta">
                      {post.readingTimeMinutes} min read
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  // Main blog post view
  function BlogPostView() {
    var _s = React.useState(null), post = _s[0], setPost = _s[1];
    var _l = React.useState(true), loading = _l[0], setLoading = _l[1];
    var _e = React.useState(false), error = _e[0], setError = _e[1];

    React.useEffect(function () {
      var slug = window.__BLOG_SLUG;
      if (!slug) { setError(true); setLoading(false); return; }

      fetch(API + '/api/v1/blog/' + slug)
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d.success) setPost(d.data);
          else setError(true);
          setLoading(false);
        })
        .catch(function () { setError(true); setLoading(false); });
    }, []);

    if (loading) {
      return (
        <div style={{ maxWidth: 720, margin: '0 auto', padding: '100px 24px' }}>
          <div className="blog-skeleton" style={{ width: 80, height: 20, marginBottom: 16 }} />
          <div className="blog-skeleton" style={{ width: '80%', height: 36, marginBottom: 10 }} />
          <div className="blog-skeleton" style={{ width: '50%', height: 36, marginBottom: 24 }} />
          <div className="blog-skeleton" style={{ width: '40%', height: 16, marginBottom: 48 }} />
          {Array.from({ length: 8 }).map(function (_, i) {
            return <div key={i} className="blog-skeleton" style={{ width: (70 + Math.random() * 30) + '%', height: 16, marginBottom: 12 }} />;
          })}
        </div>
      );
    }

    if (error || !post) {
      return (
        <div style={{ textAlign: 'center', padding: '120px 24px', fontFamily: 'var(--font-sans)' }}>
          <Icon name="file-x" size={48} style={{ color: 'var(--text-muted)', opacity: 0.4, marginBottom: 16 }} />
          <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-heading)', margin: '0 0 8px' }}>Post not found</h2>
          <p style={{ color: 'var(--text-muted)', margin: '0 0 24px' }}>This post may have been removed or the link is incorrect.</p>
          <a href="/blog" style={{ color: 'var(--action)', fontWeight: 500, textDecoration: 'none' }}>
            <Icon name="arrow-left" size={14} style={{ marginRight: 4, verticalAlign: -2 }} />
            Back to blog
          </a>
        </div>
      );
    }

    return (
      <>
        <ReadingProgress />
        <PostHeader post={post} />
        <PostBody content={post.content} />
        <div className="blog-post-footer">
          <ShareBar post={post} />
        </div>
        <RelatedPosts posts={post.related} />
      </>
    );
  }

  window.OMBLOGPOST = {
    BlogPostView: BlogPostView,
  };
})();
