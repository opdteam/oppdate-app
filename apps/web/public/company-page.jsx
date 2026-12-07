/* Company page sections — registered to window.OMCO for the mount script.
   Enhanced with: topographic contour hero, staggered entrances, constellation
   particle fields, scroll-linked mission rail, bento masonry layout with
   magnetic tilt cards + cursor particle trails, drag-and-drop file upload. */
(function () {
  const { Eyebrow, Icon, Button, LinkArrow } = window.OppDateDesignSystem_4aa598;
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ================================================================
     SHARED: Constellation canvas for dark sections
     Drifting dots connected by faint lines when close enough,
     giving a "global network" feeling. Runs on <canvas> for perf.
     ================================================================ */
  function Constellation({ count, lineAlpha, dotAlpha, speed }) {
    const ref = React.useRef(null);
    const particles = React.useRef(null);
    React.useEffect(() => {
      const canvas = ref.current;
      if (!canvas || REDUCED.matches) return;
      const ctx = canvas.getContext('2d');
      let w, h, raf;
      const resize = () => { w = canvas.width = canvas.offsetWidth; h = canvas.height = canvas.offsetHeight; };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);
      if (!particles.current) {
        particles.current = Array.from({ length: count }, () => ({
          x: Math.random() * (w || 800),
          y: Math.random() * (h || 600),
          vx: (Math.random() - 0.5) * speed,
          vy: (Math.random() - 0.5) * speed,
          r: 1.2 + Math.random() * 1.4,
        }));
      }
      const pts = particles.current;
      const draw = () => {
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(232,168,77,' + dotAlpha + ')';
          ctx.fill();
        }
        const linkDist = 120;
        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 1; j < pts.length; j++) {
            const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
            const d = dx * dx + dy * dy;
            if (d < linkDist * linkDist) {
              const a = (1 - Math.sqrt(d) / linkDist) * lineAlpha;
              ctx.beginPath();
              ctx.moveTo(pts[i].x, pts[i].y);
              ctx.lineTo(pts[j].x, pts[j].y);
              ctx.strokeStyle = 'rgba(232,168,77,' + a + ')';
              ctx.lineWidth = 0.6;
              ctx.stroke();
            }
          }
        }
        raf = requestAnimationFrame(draw);
      };
      draw();
      return () => { cancelAnimationFrame(raf); ro.disconnect(); };
    }, [count, lineAlpha, dotAlpha, speed]);
    return (
      <canvas ref={ref} aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', width: '100%', height: '100%' }} />
    );
  }

  const TopoContours = window.TopoContours;

  /* ================================================================
     HERO — staggered entrance + topo contours + scroll parallax
     ================================================================ */
  function CompanyHero() {
    const [inLoad, setInLoad] = React.useState(false);
    const [scrollY, setScrollY] = React.useState(0);
    React.useEffect(() => {
      const r = requestAnimationFrame(() => setInLoad(true));
      return () => cancelAnimationFrame(r);
    }, []);
    React.useEffect(() => {
      if (REDUCED.matches) return;
      const onScroll = () => setScrollY(window.scrollY);
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }, []);
    const step = (i) => ({
      className: 'om-rev' + (inLoad ? ' om-in' : ''),
      style: { '--rx': '0px', transitionDelay: i * 120 + 'ms' },
    });
    const parallaxY = REDUCED.matches ? 0 : scrollY * -0.12;
    return (
      <section
        id="company-top"
        style={{ position: 'relative', isolation: 'isolate', background: 'var(--surface-card)', padding: '72px var(--container-pad) 88px', overflow: 'hidden' }}
      >
        <TopoContours />
        <div data-no-reveal className="wrap" style={{ textAlign: 'center', position: 'relative', zIndex: 1, transform: 'translateY(' + parallaxY + 'px)' }}>
          <div {...step(0)}>
            <Eyebrow style={{ marginBottom: 18 }}>About OppDate</Eyebrow>
          </div>
          <h1
            {...step(1)}
            style={{
              ...step(1).style,
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(36px, 4.2vw, 58px)',
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: '-0.01em',
              color: 'var(--color-text-ink)',
              margin: '0 auto',
              maxWidth: '20ch',
            }}
          >
            Connecting ambition{' '}
            <span style={{ color: 'var(--decor-numeral)' }}>to opportunity,</span>{' '}
            everywhere.
          </h1>
          <p
            {...step(2)}
            style={{
              ...step(2).style,
              fontFamily: 'var(--font-sans)',
              fontSize: 'var(--type-body-large-size, 18px)',
              lineHeight: 1.6,
              color: 'var(--text-body)',
              maxWidth: '52ch',
              margin: '20px auto 0',
            }}
          >
            Great potential is everywhere, yet capable people miss out on
            life-changing opportunities every day because they find them too
            late or get lost in the application process alone. OppDate
            changes that.
          </p>
        </div>
      </section>
    );
  }

  /* ================================================================
     TIMING — compact single-viewport text narrative
     Three numbered beats + closing manifesto, all visible
     at once. Subtle background patterns, no heavy illustrations.
     ================================================================ */

  function TimingSection() {
    var sectionRef = React.useRef(null);
    var [visible, setVisible] = React.useState(false);
    React.useEffect(function () {
      var el = sectionRef.current;
      if (!el) return;
      if (REDUCED.matches) { setVisible(true); return; }
      var obs = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { setVisible(true); obs.disconnect(); }
      }, { threshold: 0.15 });
      obs.observe(el);
      return function () { obs.disconnect(); };
    }, []);

    var hl = { color: 'var(--decor-numeral)' };
    var fade = function (delay) {
      return {
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(12px)',
        transition: REDUCED.matches ? 'none' : 'opacity 600ms ease ' + delay + 'ms, transform 600ms ease ' + delay + 'ms',
      };
    };

    var BEATS = [
      {
        num: '01',
        title: 'You spot something perfect.',
        body: function () {
          return React.createElement(React.Fragment, null,
            'You are scrolling through your feed and spot ',
            React.createElement('span', { style: hl }, 'an extraordinary internship'),
            ', a prestigious scholarship, or a career-defining role. You feel an immediate rush of excitement and tap the link.'
          );
        },
      },
      {
        num: '02',
        title: 'The deadline is tomorrow.',
        body: function () {
          return React.createElement(React.Fragment, null,
            'The closing date is tomorrow. The excitement curdles into panic. You have ',
            React.createElement('span', { style: hl }, 'less than 24 hours'),
            ' to assemble references, write a compelling statement, and submit everything.'
          );
        },
      },
      {
        num: '03',
        title: 'You are scrambling.',
        body: function () {
          return React.createElement(React.Fragment, null,
            'Pulling together documents, rushing essays late into the night, and submitting under pressure against candidates who have been ',
            React.createElement('span', { style: hl }, 'quietly preparing for months'),
            '.'
          );
        },
      },
    ];

    return (
      <section id="timing" ref={sectionRef} style={{ background: '#0A0604', position: 'relative', isolation: 'isolate', overflow: 'hidden' }}>
        {/* Ambient background */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 120% 100% at 50% 0%, #1E130A 0%, #110B06 50%, #0A0604 100%)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 50% 70% at 75% 40%, rgba(232,168,77,0.07) 0%, transparent 70%)' }} />
          <div style={{ position: 'absolute', inset: 0, opacity: 0.03, backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")', backgroundSize: '200px 200px' }} />
        </div>
        <Constellation count={30} lineAlpha={0.06} dotAlpha={0.2} speed={0.1} />

        <div className="wrap" style={{ position: 'relative', zIndex: 2, padding: '64px var(--container-pad) 56px', maxWidth: 820, margin: '0 auto' }}>

          {/* Header */}
          <div style={Object.assign({ textAlign: 'center', marginBottom: 40 }, fade(0))}>
            <Eyebrow tone="gold" style={{ marginBottom: 12 }}>The advantage of timing</Eyebrow>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(28px, 3.2vw, 38px)', fontWeight: 700, lineHeight: 1.1, color: 'var(--text-on-dark)', margin: 0 }}>
              You know the feeling.
            </h2>
          </div>

          {/* Three beats - numbered, compact */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {BEATS.map(function (b, i) {
              var isLast = i === BEATS.length - 1;
              return (
                <div key={i} style={Object.assign({
                  display: 'flex', gap: 20, alignItems: 'flex-start',
                  padding: '24px 0',
                  borderBottom: isLast ? 'none' : '1px solid rgba(255,249,244,0.06)',
                }, fade(120 + i * 150))}>
                  <span style={{
                    fontFamily: 'var(--font-mono, monospace)', fontSize: 11, fontWeight: 600,
                    color: 'var(--decor-numeral)', opacity: 0.5,
                    flexShrink: 0, paddingTop: 2, letterSpacing: '0.04em',
                  }}>{b.num}</span>
                  <div style={{ minWidth: 0 }}>
                    <h3 style={{
                      fontFamily: 'var(--font-serif)', fontSize: 'clamp(18px, 2vw, 22px)',
                      fontWeight: 700, lineHeight: 1.2, color: 'var(--text-on-dark)', margin: 0,
                    }}>{b.title}</h3>
                    <p style={{
                      fontFamily: 'var(--font-sans)', fontSize: 14, lineHeight: 1.7,
                      color: 'rgba(255,249,244,0.58)', marginTop: 8, maxWidth: '56ch', margin: '8px 0 0',
                    }}>{b.body()}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Closing manifesto */}
          <div style={Object.assign({ textAlign: 'center', marginTop: 40 }, fade(600))}>
            <div style={{ width: 48, height: 2, background: 'var(--decor-numeral)', borderRadius: 1, margin: '0 auto 24px', opacity: 0.4 }} />
            <p style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(17px, 2vw, 22px)', lineHeight: 1.45, color: 'var(--decor-numeral)', maxWidth: '34ch', margin: '0 auto' }}>
              That is why we built OppDate - to put you ahead of the starting line.
            </p>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13, lineHeight: 1.65, color: 'rgba(255,249,244,0.4)', maxWidth: '48ch', margin: '12px auto 0' }}>
              Here, you gain early access to verified opportunities before they reach the general crowd.
              We track openings and deadlines so you claim one advantage: the time to breathe, prepare, and submit your strongest work.
            </p>
          </div>
        </div>
      </section>
    );
  }

  /* ================================================================
     DISCOVERY — three-card feature grid, single viewport
     OppDate Apply, OppDate Guide, Eligibility Check
     ================================================================ */
  var DISCOVERY_FEATURES = [
    {
      icon: 'send',
      title: 'OppDate Apply',
      body: 'We handle the entire application on your behalf. Upload your documents, confirm your details, and our team submits everything for you - on time, every time.',
      accent: 'var(--action)',
      num: '01',
    },
    {
      icon: 'message-circle',
      title: 'OppDate Guide',
      body: 'Get instant, AI-powered answers about any listing. Ask about eligibility, required documents, deadlines, or strategy - and get clear guidance in seconds.',
      accent: 'var(--decor-numeral)',
      num: '02',
    },
    {
      icon: 'shield-check',
      title: 'Eligibility Check',
      body: 'Know whether you qualify before you spend time preparing. Our screening tools cross-reference your profile against each listing and give you a clear match score upfront.',
      accent: '#B87333',
      num: '03',
    },
  ];

  function DiscoverySection() {
    var sectionRef = React.useRef(null);
    var _useState = React.useState(false);
    var entered = _useState[0]; var setEntered = _useState[1];

    React.useEffect(function () {
      var el = sectionRef.current;
      if (!el) return;
      if (REDUCED.matches) { setEntered(true); return; }
      var obs = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { setEntered(true); obs.disconnect(); }
      }, { threshold: 0.15 });
      obs.observe(el);
      return function () { obs.disconnect(); };
    }, []);

    return (
      <section id="beyond-discovery" ref={sectionRef} style={{ background: 'var(--row-rest)' }}>
        <div className="wrap" style={{ padding: '56px var(--container-pad) 52px' }}>
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <Eyebrow style={{ marginBottom: 10 }}>More than discovery</Eyebrow>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(26px, 3vw, 36px)', fontWeight: 700, lineHeight: 1.08, color: 'var(--color-text-ink)', maxWidth: '24ch', margin: '0 auto' }}>
              Anyone can surface a listing. Few platforms equip you to win it.
            </h2>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 14, lineHeight: 1.6, color: 'var(--text-body)', maxWidth: '52ch', margin: '12px auto 0' }}>
              Most platforms stop at the listing. You are still left guessing whether you qualify,
              scrambling for documents, writing from scratch, and tracking everything in a spreadsheet.
            </p>
          </div>

          {/* Feature cards — slide in from right */}
          <div className="co-disc-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 20,
          }}>
            {DISCOVERY_FEATURES.map(function (f, i) {
              return (
                <div
                  key={f.title}
                  className="co-disc-card"
                  style={{
                    position: 'relative',
                    padding: '32px 28px 28px',
                    borderRadius: 'var(--radius-lg)',
                    background: 'var(--surface-card)',
                    border: '1px solid var(--line)',
                    overflow: 'hidden',
                    opacity: entered ? 1 : 0,
                    transform: entered ? 'translateX(0)' : 'translateX(80px)',
                    transition: REDUCED.matches ? 'none' : 'opacity 600ms var(--ease-out-soft) ' + (i * 150) + 'ms, transform 600ms var(--ease-out-soft) ' + (i * 150) + 'ms, border-color 250ms ease, box-shadow 250ms ease',
                  }}
                >
                  {/* Accent glow at top */}
                  <div aria-hidden="true" style={{
                    position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
                    width: '70%', height: 1,
                    background: 'linear-gradient(90deg, transparent, ' + f.accent + ', transparent)',
                    opacity: 0.5,
                  }} />

                  {/* Number watermark */}
                  <span aria-hidden="true" style={{
                    position: 'absolute', top: 14, right: 20,
                    fontFamily: 'var(--font-serif)', fontSize: 48, fontWeight: 700,
                    lineHeight: 1, color: 'var(--color-text-ink)', opacity: 0.04,
                    userSelect: 'none', pointerEvents: 'none',
                  }}>
                    {f.num}
                  </span>

                  {/* Icon circle */}
                  <div style={{
                    width: 52, height: 52, borderRadius: 'var(--radius-pill)',
                    background: f.accent,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginBottom: 20,
                    boxShadow: '0 4px 14px ' + f.accent.replace(')', ',0.2)').replace('var(--action)', 'rgba(194,65,12,0.2)').replace('var(--decor-numeral)', 'rgba(232,168,77,0.2)'),
                  }}>
                    <Icon name={f.icon} size={24} style={{ color: '#fff' }} />
                  </div>

                  <h3 style={{
                    fontFamily: 'var(--font-serif)', fontSize: 20, fontWeight: 700,
                    lineHeight: 1.15, color: 'var(--color-text-ink)', margin: 0,
                  }}>
                    {f.title}
                  </h3>

                  <p style={{
                    fontFamily: 'var(--font-sans)', fontSize: 14, lineHeight: 1.65,
                    color: 'var(--text-body)', marginTop: 10, margin: '10px 0 0',
                  }}>
                    {f.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  /* ================================================================
     PREMIUM — split layout with contrast visual
     Left: manifesto text with decorative monogram watermark.
     Right: illustrative image placeholder with scroll parallax.
     Gold divider accent. Scroll-triggered entrance.
     ================================================================ */
  function PremiumSection() {
    const sectionRef = React.useRef(null);
    const [visible, setVisible] = React.useState(false);
    const [scrollY, setScrollY] = React.useState(0);

    React.useEffect(() => {
      const el = sectionRef.current;
      if (!el) return;
      if (REDUCED.matches) { setVisible(true); return; }
      const obs = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { setVisible(true); obs.disconnect(); }
      }, { threshold: 0.15 });
      obs.observe(el);
      return () => obs.disconnect();
    }, []);

    React.useEffect(() => {
      if (REDUCED.matches) return;
      const onScroll = () => setScrollY(window.scrollY);
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const imgRef = React.useRef(null);
    const parallaxOffset = React.useMemo(() => {
      if (REDUCED.matches || !imgRef.current) return 0;
      const rect = imgRef.current && imgRef.current.getBoundingClientRect ? imgRef.current.getBoundingClientRect() : null;
      return 0;
    }, []);

    return (
      <section id="premium" ref={sectionRef} style={{ background: 'var(--surface-card)', borderTop: '1px solid var(--line)', overflow: 'hidden' }}>
        <div className="wrap split" style={{ padding: '80px var(--container-pad)', display: 'grid', gridTemplateColumns: 'minmax(0, 55%) minmax(0, 45%)', gap: 56, alignItems: 'center', position: 'relative' }}>

          {/* Watermark monogram behind text */}
          <div aria-hidden="true" style={{
            position: 'absolute', left: '-4%', top: '50%', transform: 'translateY(-50%)',
            width: 320, height: 320, opacity: 0.03,
            backgroundImage: 'url(' + ((window.__resources && window.__resources.monogram) || 'assets/oppdate-monogram.png') + ')',
            backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center',
            pointerEvents: 'none',
          }} />

          {/* Text side */}
          <div style={{
            position: 'relative', zIndex: 1,
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateX(0)' : 'translateX(-32px)',
            transition: REDUCED.matches ? 'none' : 'opacity 700ms var(--ease-out-soft), transform 700ms var(--ease-out-soft)',
          }}>
            <Eyebrow style={{ marginBottom: 16 }}>Premium by design</Eyebrow>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--type-h2-size, 48px)', fontWeight: 700, lineHeight: 1.05, color: 'var(--color-text-ink)', maxWidth: '18ch', margin: 0 }}>
              Free platforms are built for volume, not outcomes.
            </h2>

            {/* Gold divider */}
            <div style={{
              width: visible ? 56 : 0, height: 2,
              background: 'var(--decor-numeral)', borderRadius: 1,
              marginTop: 28, marginBottom: 28,
              transition: REDUCED.matches ? 'none' : 'width 600ms var(--ease-out-soft) 300ms',
            }} />

            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--type-body-large-size, 18px)', lineHeight: 1.65, color: 'var(--text-body)', maxWidth: '44ch' }}>
              When public boards push millions of rushed applications toward the same listings,
              selection teams resort to automated filters to survive the flood.
              Qualified candidates end up overlooked because the pipeline is overcrowded.
            </p>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--type-body-large-size, 18px)', lineHeight: 1.65, color: 'var(--text-body)', maxWidth: '44ch', marginTop: 20 }}>
              Our full platform sits behind a members-only gateway to protect the standard for
              everyone inside. The subscription serves as an intentional filter against casual traffic
              and noise, keeping our tools and listings reserved for committed, prepared applicants.
            </p>
            <div style={{ marginTop: 32 }}>
              <LinkArrow href="/pricing">See our pricing</LinkArrow>
            </div>
          </div>

          {/* Image side with parallax */}
          <div ref={imgRef} className="co-premium-img" style={{
            position: 'relative',
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateX(0) translateY(0)' : 'translateX(40px)',
            transition: REDUCED.matches ? 'none' : 'opacity 700ms var(--ease-out-soft) 200ms, transform 700ms var(--ease-out-soft) 200ms',
          }}>
            {/* Main image */}
            <div style={{
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              border: '1px solid var(--line)',
              aspectRatio: '3/4',
              position: 'relative',
            }}>
              <img src="/assets/company-premium.webp" alt="Premium by design"
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top' }} />
              {/* Decorative gradient overlay */}
              <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0, height: '40%',
                background: 'linear-gradient(to top, rgba(194,65,12,0.08), transparent)',
                pointerEvents: 'none',
              }} />
            </div>

            {/* Floating stat badge */}
            <div className="co-premium-badge" style={{
              position: 'absolute', bottom: -16, left: -16,
              padding: '14px 20px',
              borderRadius: 'var(--radius-lg)',
              background: 'var(--surface-card)',
              border: '1px solid var(--line)',
              boxShadow: '0 8px 24px rgba(26,15,6,0.1)',
              display: 'flex', alignItems: 'center', gap: 12,
              opacity: visible ? 1 : 0,
              transform: visible ? 'translate(0, 0) scale(1)' : 'translate(-12px, 12px) scale(0.9)',
              transition: REDUCED.matches ? 'none' : 'opacity 500ms var(--ease-out-soft) 600ms, transform 500ms var(--ease-out-soft) 600ms',
            }}>
              <span style={{
                width: 36, height: 36, borderRadius: 'var(--radius-pill)',
                background: 'var(--action)', color: 'var(--color-text-inverse)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon name="trending-up" size={18} />
              </span>
              <div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 20, fontWeight: 700, color: 'var(--color-text-ink)', lineHeight: 1 }}>3x</div>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--text-body)', marginTop: 2 }}>higher completion rate</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* ================================================================
     FOUNDER — floating glass letter card
     The founder's words sit inside a frosted glass card that hovers
     over the dark textured background with a subtle floating animation.
     Large decorative quote mark as a watermark behind the glass.
     Gold-tinted border pulses gently. Key phrases get scroll-triggered
     gold underline highlights. No portrait, no name.
     ================================================================ */
  function useHighlightReveal(ref) {
    const [revealed, setRevealed] = React.useState(false);
    React.useEffect(() => {
      const el = ref.current;
      if (!el) return;
      if (REDUCED.matches) { setRevealed(true); return; }
      const obs = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { setRevealed(true); obs.disconnect(); }
      }, { threshold: 0.4 });
      obs.observe(el);
      return () => obs.disconnect();
    }, []);
    return revealed;
  }

  function GoldHighlight({ children, delay, revealed }) {
    return (
      <span style={{ position: 'relative', display: 'inline' }}>
        {children}
        <span style={{
          position: 'absolute', bottom: -2, left: 0,
          width: revealed ? '100%' : '0%', height: 2,
          background: 'linear-gradient(90deg, var(--decor-numeral), rgba(232,168,77,0.5))',
          borderRadius: 1,
          transition: REDUCED.matches ? 'none' : 'width 800ms var(--ease-out-soft) ' + delay + 'ms',
        }} />
      </span>
    );
  }

  function FounderSection() {
    const cardRef = React.useRef(null);
    const revealed = useHighlightReveal(cardRef);
    const [floatY, setFloatY] = React.useState(0);

    React.useEffect(() => {
      if (REDUCED.matches) return;
      let raf;
      let start = null;
      const animate = (ts) => {
        if (!start) start = ts;
        const elapsed = (ts - start) / 1000;
        setFloatY(Math.sin(elapsed * 0.8) * 6);
        raf = requestAnimationFrame(animate);
      };
      raf = requestAnimationFrame(animate);
      return () => cancelAnimationFrame(raf);
    }, []);

    return (
      <section id="founder" style={{ background: '#0E0905', position: 'relative', isolation: 'isolate', overflow: 'hidden' }}>
        {/* Deep warm mesh gradient */}
        <div aria-hidden="true" style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(135deg, #160E08 0%, #120B06 40%, #1A110A 70%, #0E0905 100%)',
          pointerEvents: 'none',
        }} />
        {/* Warm gold spotlight at center */}
        <div aria-hidden="true" style={{
          position: 'absolute', top: '50%', left: '50%',
          width: 900, height: 500,
          transform: 'translate(-50%, -50%)',
          background: 'radial-gradient(ellipse 60% 55% at 50% 50%, rgba(232,168,77,0.1) 0%, rgba(194,65,12,0.04) 40%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        {/* Secondary warm glow at top-right for mesh depth */}
        <div aria-hidden="true" style={{
          position: 'absolute', top: 0, right: 0,
          width: 600, height: 500,
          background: 'radial-gradient(ellipse at 80% 20%, rgba(194,65,12,0.05) 0%, transparent 60%)',
          pointerEvents: 'none',
        }} />

        <div className="wrap" style={{ padding: '56px var(--container-pad)', position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'center' }}>

          {/* Quote mark - breaks above the card, gold on slate */}
          <div aria-hidden="true" style={{
            position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)',
            fontFamily: 'var(--font-serif)', fontSize: 'clamp(72px, 10vw, 110px)',
            lineHeight: 0.7, color: 'var(--decor-numeral)', opacity: revealed ? 0.15 : 0,
            userSelect: 'none', pointerEvents: 'none', zIndex: 2,
            transition: REDUCED.matches ? 'none' : 'opacity 1s var(--ease-out-soft) 200ms',
          }}>
            {'\u201C'}
          </div>

          {/* Light frosted glass card on dark slate */}
          <div
            ref={cardRef}
            className="co-glass-letter"
            style={{
              position: 'relative',
              maxWidth: 1100,
              width: '100%',
              padding: '40px 64px 36px',
              borderRadius: 'var(--radius-lg)',
              background: 'rgba(255,252,248,0.07)',
              backdropFilter: 'blur(28px)',
              WebkitBackdropFilter: 'blur(28px)',
              border: '1px solid rgba(255,249,244,0.12)',
              boxShadow: '0 32px 80px rgba(0,0,0,0.3), 0 1px 0 rgba(255,249,244,0.08) inset, 0 -1px 0 rgba(255,249,244,0.03) inset',
              textAlign: 'center',
              transform: 'translateY(' + floatY + 'px)',
              opacity: revealed ? 1 : 0,
              transition: REDUCED.matches ? 'none' : 'opacity 800ms var(--ease-out-soft)',
            }}
          >
            {/* Border glow - brighter on slate */}
            <div className="co-glass-glow" aria-hidden="true" style={{
              position: 'absolute', inset: -1, borderRadius: 'var(--radius-lg)',
              border: '1px solid transparent',
              pointerEvents: 'none',
            }} />

            <Eyebrow tone="gold" style={{ marginBottom: 18, position: 'relative', zIndex: 1 }}>A note from our founder</Eyebrow>

            <p style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(17px, 1.8vw, 20px)', lineHeight: 1.65, color: 'rgba(255,249,244,0.92)', margin: '0 auto', position: 'relative', zIndex: 1 }}>
              <GoldHighlight revealed={revealed} delay={400}>You are capable.</GoldHighlight>{' '}
              You need a system built to prove it, so we built one dedicated
              space for you to spot, prepare for, and win your next big opportunity.
              Every alert, tool, and service inside this app is here to{' '}
              <GoldHighlight revealed={revealed} delay={800}>back you up from start to finish.</GoldHighlight>
            </p>

            {/* Gold divider */}
            <div style={{
              width: revealed ? 48 : 0, height: 2,
              background: 'var(--decor-numeral)', borderRadius: 1,
              margin: '20px auto',
              transition: REDUCED.matches ? 'none' : 'width 600ms var(--ease-out-soft) 1000ms',
            }} />

            <p style={{
              fontFamily: 'var(--font-serif)', fontSize: 15, fontWeight: 600, lineHeight: 1.5,
              color: 'var(--decor-numeral)', margin: 0, position: 'relative', zIndex: 1,
              opacity: revealed ? 1 : 0,
              transform: revealed ? 'translateY(0)' : 'translateY(12px)',
              transition: REDUCED.matches ? 'none' : 'opacity 600ms var(--ease-out-soft) 1200ms, transform 600ms var(--ease-out-soft) 1200ms',
            }}>
              Get the right timing. Use the right tools. Trust the right system.
            </p>
            <p className="co-founder-tagline" style={{
              fontFamily: 'var(--font-serif)', fontSize: 24, fontStyle: 'italic', fontWeight: 700,
              color: '#FFF9F4', marginTop: 16, letterSpacing: '-0.01em',
              position: 'relative', zIndex: 1,
              opacity: revealed ? 1 : 0,
              transform: revealed ? 'scale(1)' : 'scale(0.9)',
              transition: REDUCED.matches ? 'none' : 'opacity 500ms var(--ease-out-soft) 1500ms, transform 500ms var(--ease-out-soft) 1500ms',
            }}>
              Stay OppDated.
            </p>
          </div>
        </div>
      </section>
    );
  }

  /* ================================================================
     COMPANY CTA — transition between Founder note and Work With Us
     Mirrors landing-page ClosingCta style (dark + dotted texture).
     ================================================================ */
  function CompanyCta() {
    return (
      <section className="om-tex om-tex-ink om-glow" style={{ background: 'var(--surface-dark)' }}>
        <div className="wrap" style={{ padding: '100px var(--container-pad)', textAlign: 'center' }}>
          <h2 style={{ color: 'var(--text-on-dark)', maxWidth: '18ch', margin: '0 auto' }}>Want in?</h2>
          <p style={{ color: 'var(--text-on-dark-quiet)', fontSize: 'var(--type-body-large-size)', lineHeight: 'var(--type-body-large-leading)', maxWidth: '48ch', margin: '20px auto 0' }}>
            From joining our team and offering guidance to partnering with us or listing opportunities, there is room for you here. See all the ways we can build together.
          </p>
          <div style={{ marginTop: 32 }}>
            <Button as="a" href="/contact#work-with-us">Work with us</Button>
          </div>
        </div>
      </section>
    );
  }

  window.OMCO = { CompanyHero, TimingSection, DiscoverySection, PremiumSection, FounderSection, CompanyCta };
})();
