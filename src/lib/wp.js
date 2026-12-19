// src/lib/wp.js
const WP_API = (
  import.meta.env.PUBLIC_WP_API || 'https://cms.xdotreality.com/wp-json/wp/v2'
).replace(/\/$/, '');

const WP_USER = import.meta.env.WP_USER || process.env.WP_USER;
const WP_APP_PASSWORD = import.meta.env.WP_APP_PASSWORD || process.env.WP_APP_PASSWORD;

const FETCH_HEADERS = {
  Accept: 'application/json',
  'User-Agent': 'Mozilla/5.0 (compatible; AstroBuild/1.0; +https://xdotreality.com)',
};

if (WP_USER && WP_APP_PASSWORD) {
  const credentials = Buffer.from(`${WP_USER}:${WP_APP_PASSWORD}`).toString('base64');
  FETCH_HEADERS['Authorization'] = `Basic ${credentials}`;
}
console.log(`[WP API] Auth header attached: ${Boolean(WP_USER && WP_APP_PASSWORD)}`);

export function decodeEntities(str = '') {
  return String(str)
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&#8216;/g, '‘')
    .replace(/&#8217;/g, '’')
    .replace(/&#8220;/g, '“')
    .replace(/&#8221;/g, '”');
}

function normalizePost(post) {
  if (!post) return post;
  return {
    ...post,
    title: post.title
      ? { ...post.title, rendered: decodeEntities(post.title.rendered) }
      : post.title,
    _embedded: post._embedded
      ? {
          ...post._embedded,
          'wp:term': Array.isArray(post._embedded['wp:term'])
            ? post._embedded['wp:term'].map((group) =>
                Array.isArray(group)
                  ? group.map((term) => ({
                      ...term,
                      name: decodeEntities(term.name),
                    }))
                  : group
              )
            : post._embedded['wp:term'],
        }
      : post._embedded,
  };
}

const FALLBACK_POSTS = [
  {
    id: 1,
    slug: 'why-brands-need-webar-and-fast-websites',
    title: { rendered: 'Why modern brands pair ultra-fast websites with custom WebAR' },
    excerpt: {
      rendered:
        '<p>How combining sub-second Astro landing pages with instant Snapchat WebAR filters boosts brand recall and organic shares.</p>',
    },
    content: {
      rendered:
        '<p>Today’s digital audience decides within two seconds whether to stay on a page or swipe away. Pairing a sub-second Astro website with a custom Snapchat WebAR lens gives brands both high conversion intent and organic camera-driven virality.</p><h2>Zero-App Friction</h2><p>With Snap WebAR and YouTube Effect Maker, customers experience 3D product previews and interactive mini-games directly from a link or QR code.</p>',
    },
    date: '2026-12-10T10:00:00',
    _embedded: {
      'wp:featuredmedia': [{ source_url: '' }],
      'wp:term': [[{ name: 'Web & AR Strategy' }]],
    },
  },
  {
    id: 2,
    slug: 'building-viral-lenses-in-lens-studio',
    title: { rendered: 'Designing high-retention AR mini-games in Lens Studio' },
    excerpt: {
      rendered:
        '<p>Behind the scenes of building interactive ranking filters, audio challenges, and cultural festival lenses.</p>',
    },
    content: {
      rendered:
        '<p>The best AR filters do not just overlay graphics—they invite play. From audio-reactive challenges to cultural festival activations like Onam and Janmashtami, visual scripting and lightweight 3D assets keep frame rates locked at 60 FPS.</p>',
    },
    date: '2026-12-04T10:00:00',
    _embedded: {
      'wp:featuredmedia': [{ source_url: '' }],
      'wp:term': [[{ name: 'Lens Studio' }]],
    },
  },
  {
    id: 3,
    slug: 'astro-headless-wordpress-architecture',
    title: { rendered: 'Astro + Headless WordPress: The 99+ Lighthouse stack' },
    excerpt: {
      rendered:
        '<p>Keep the editorial comfort of WordPress while shipping zero-bloat static HTML and GSAP choreography.</p>',
    },
    content: {
      rendered:
        '<p>Traditional WordPress themes ship heavy render-blocking scripts. By decoupling WordPress as a pure JSON content API and rendering pages with Astro and GSAP, xdot reality delivers instant page loads without sacrificing client content editing.</p>',
    },
    date: '2026-11-28T10:00:00',
    _embedded: {
      'wp:featuredmedia': [{ source_url: '' }],
      'wp:term': [[{ name: 'Web Engineering' }]],
    },
  },
];

export async function getPosts(limit = 10) {
  const url = `${WP_API}/posts?_embed&per_page=${limit}`;
  try {
    const res = await fetch(url, { headers: FETCH_HEADERS });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      console.error(`[WP API] getPosts failed: HTTP ${res.status} ${res.statusText} (${url}) -> ${body.slice(0, 300)}`);
      return FALLBACK_POSTS.slice(0, limit);
    }
    const data = await res.json();
    console.log(`[WP API] Fetched ${Array.isArray(data) ? data.length : 0} posts from WordPress.`);
    return Array.isArray(data) && data.length > 0
      ? data.map(normalizePost)
      : FALLBACK_POSTS.slice(0, limit);
  } catch (err) {
    console.error(`[WP API] getPosts network error:`, err);
    return FALLBACK_POSTS.slice(0, limit);
  }
}

export async function getPostBySlug(slug) {
  const url = `${WP_API}/posts?slug=${encodeURIComponent(slug)}&_embed`;
  try {
    const res = await fetch(url, { headers: FETCH_HEADERS });
    if (!res.ok) {
      console.error(`[WP API] getPostBySlug("${slug}") failed: HTTP ${res.status}`);
      return FALLBACK_POSTS.find((p) => p.slug === slug) || null;
    }
    const data = await res.json();
    return data[0] ? normalizePost(data[0]) : FALLBACK_POSTS.find((p) => p.slug === slug) || null;
  } catch (err) {
    console.error(`[WP API] getPostBySlug("${slug}") network error:`, err);
    return FALLBACK_POSTS.find((p) => p.slug === slug) || null;
  }
}

export async function getPageBySlug(slug) {
  const url = `${WP_API}/pages?slug=${encodeURIComponent(slug)}&_embed`;
  try {
    const res = await fetch(url, { headers: FETCH_HEADERS });
    if (!res.ok) {
      console.error(`[WP API] getPageBySlug("${slug}") failed: HTTP ${res.status}`);
      return null;
    }
    const data = await res.json();
    return data[0] ? normalizePost(data[0]) : null;
  } catch (err) {
    console.error(`[WP API] getPageBySlug("${slug}") network error:`, err);
    return null;
  }
}

export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}