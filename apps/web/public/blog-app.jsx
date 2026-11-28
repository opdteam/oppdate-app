(function () {
  var blogDs = function () { return window.OppDateDesignSystem_4aa598 || {}; };
  var blogSections = function () { return window.OMBLOG || {}; };
  var blogBottom = function () { return window.OM || {}; };
  var BLOG_NAV_MARK = (window.__resources && window.__resources.monogram) || 'assets/oppdate-monogram.png';

  function BlogBackToTop() {
    var _s = React.useState(false), show = _s[0], setShow = _s[1];
    React.useEffect(function () {
      var check = function () { setShow(window.scrollY > window.innerHeight * 0.5); };
      window.addEventListener('scroll', check, { passive: true });
      check();
      return function () { window.removeEventListener('scroll', check); };
    }, []);
    var Icon = blogDs().Icon;
    if (!Icon) return null;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return (
      <button
        type="button"
        aria-label="Back to top"
        className="om-circle-btn"
        onClick={function () { window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); }}
        style={{
          position: 'fixed', right: 28, bottom: 28, zIndex: 80,
          width: 52, height: 52, borderRadius: 'var(--radius-pill)',
          border: '1px solid var(--line-strong)', background: 'var(--surface-card)',
          color: 'var(--text-body)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
          transition: 'opacity var(--duration-base) var(--ease-out-soft), translate var(--duration-base) var(--ease-out-soft), border-color var(--duration-fast) ease, background var(--duration-fast) ease, color var(--duration-fast) ease',
          opacity: show ? 1 : 0, translate: show ? '0 0' : '0 12px',
          pointerEvents: show ? 'auto' : 'none',
        }}
      >
        <Icon name="arrow-up" size={20} />
      </button>
    );
  }

  function BlogPage() {
    var NavBar = blogDs().NavBar;
    var Footer = blogDs().Footer;
    var CursorBadge = blogDs().CursorBadge;
    var S = blogSections();
    var B = blogBottom();

    return (
      <>
        <NavBar markSrc={BLOG_NAV_MARK} />
        <S.BlogHero />
        <S.BlogListing />
        <div style={{ position: 'relative', background: 'var(--surface-dark)', isolation: 'isolate' }}>
          <B.FooterWatermark />
          <Footer
            markSrc={BLOG_NAV_MARK}
            columns={B.FOOTER_COLS}
            style={{ background: 'transparent', position: 'relative', zIndex: 1 }}
          />
        </div>
        <CursorBadge label="Blog" />
        <BlogBackToTop />
      </>
    );
  }

  var __blogRoot = null;

  function mountBlog() {
    var ds = blogDs();
    var sec = blogSections();
    var bot = blogBottom();
    var ready =
      ds.NavBar && ds.Icon && ds.Footer &&
      bot.FooterWatermark && bot.FOOTER_COLS &&
      sec.BlogHero && sec.BlogListing;

    if (!ready) return void setTimeout(mountBlog, 30);

    if (!__blogRoot)
      __blogRoot = ReactDOM.createRoot(document.getElementById('om-app'));
    __blogRoot.render(<BlogPage />);
  }

  mountBlog();
})();
