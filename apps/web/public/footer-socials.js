/* Fetches social links from the public settings API and patches the footer's
   social icon anchors. Platforms already in the design system (X, LinkedIn,
   Instagram) get their href updated. Extra platforms (Facebook, YouTube, etc.)
   get a new icon anchor injected into the same social row. */

var SLUG_MAP = {
  instagram: 'instagram',
  linkedin:  'linkedin',
  twitter:   'x',
  facebook:  'facebook',
  youtube:   'youtube',
  tiktok:    'tiktok',
};

// Design system aria-labels for the three pre-rendered social icons
var DS_LABELS = ['X', 'LinkedIn', 'Instagram'];

// Map platform slugs to design system aria-labels
var SLUG_TO_LABEL = {
  x: 'X',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
};

function ensureProtocol(url) {
  url = url.trim();
  if (url && !/^https?:\/\//i.test(url)) return 'https://' + url;
  return url;
}

function buildSocialAnchor(slug, label, url) {
  var a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.setAttribute('aria-label', label);
  a.style.cssText = [
    'width:36px', 'height:36px', 'border-radius:50%',
    'display:flex', 'align-items:center', 'justify-content:center',
    'border:1px solid rgba(255,249,244,0.20)',
    'background:transparent',
    'transition:border-color 0.15s,background 0.15s',
    'text-decoration:none', 'flex-shrink:0',
  ].join(';');
  a.addEventListener('mouseenter', function() {
    a.style.background = 'var(--action, #B5530A)';
    a.style.borderColor = 'var(--action, #B5530A)';
  });
  a.addEventListener('mouseleave', function() {
    a.style.background = 'transparent';
    a.style.borderColor = 'rgba(255,249,244,0.20)';
  });

  var img = document.createElement('img');
  img.src = 'https://cdn.simpleicons.org/' + slug + '/FFF9F4';
  img.alt = '';
  img.width = 15;
  img.height = 15;
  img.style.cssText = 'display:block';
  a.appendChild(img);
  return a;
}

function patchFooterSocials(socials) {
  var footer = document.querySelector('footer');
  if (!footer) return;

  var anchors = Array.from(footer.querySelectorAll('a'));

  // Find the social row via aria-label on DS-rendered anchors
  var socialRow = null;
  anchors.forEach(function(a) {
    var label = a.getAttribute('aria-label') || '';
    if (DS_LABELS.indexOf(label) !== -1) {
      socialRow = a.parentNode;
    }
  });

  socials.forEach(function(entry) {
    if (!entry.url || !entry.url.trim()) return;
    var url = ensureProtocol(entry.url);
    if (/^https?:\/\/?$/i.test(url)) return;
    var slug = SLUG_MAP[entry.platform] || entry.platform;
    var dsLabel = SLUG_TO_LABEL[slug];

    // Match by aria-label (reliable) for DS-rendered icons
    var existing = dsLabel && anchors.find(function(a) {
      return a.getAttribute('aria-label') === dsLabel;
    });

    if (existing) {
      existing.href = url;
      existing.target = '_blank';
      existing.rel = 'noopener noreferrer';
    } else if (socialRow) {
      var newAnchor = buildSocialAnchor(slug, entry.label, url);
      socialRow.appendChild(newAnchor);
    }
  });
}

function initFooterSocials() {
  var apiBase = window.__apiBase || '';
  fetch(apiBase + '/api/v1/admin/settings/public')
    .then(function(r) { return r.ok ? r.json() : null; })
    .then(function(data) {
      var socials = data && data.data && data.data.socials;
      if (!Array.isArray(socials) || socials.length === 0) return;

      var attempts = 40;
      function tryPatch() {
        if (document.querySelector('footer a[aria-label]')) {
          patchFooterSocials(socials);
        } else if (attempts-- > 0) {
          setTimeout(tryPatch, 250);
        }
      }
      tryPatch();
    })
    .catch(function() {});
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initFooterSocials);
} else {
  initFooterSocials();
}
