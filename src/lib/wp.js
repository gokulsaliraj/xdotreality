// src/lib/wp.js
const WP_API = import.meta.env.PUBLIC_WP_API || 'https://cms.xdotreality.com/wp-json/wp/v2';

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
  try {
    const res = await fetch(`${WP_API}/posts?_embed&per_page=${limit}`);
    if (!res.ok) return FALLBACK_POSTS.slice(0, limit);
    const data = await res.json();
    return Array.isArray(data) && data.length > 0 ? data : FALLBACK_POSTS.slice(0, limit);
  } catch {
    return FALLBACK_POSTS.slice(0, limit);
  }
}

export async function getPostBySlug(slug) {
  try {
    const res = await fetch(`${WP_API}/posts?slug=${encodeURIComponent(slug)}&_embed`);
    if (!res.ok) return FALLBACK_POSTS.find((p) => p.slug === slug) || null;
    const data = await res.json();
    return data[0] || FALLBACK_POSTS.find((p) => p.slug === slug) || null;
  } catch {
    return FALLBACK_POSTS.find((p) => p.slug === slug) || null;
  }
}

export async function getPageBySlug(slug) {
  try {
    const res = await fetch(`${WP_API}/pages?slug=${encodeURIComponent(slug)}&_embed`);
    if (!res.ok) return null;
    const data = await res.json();
    return data[0] || null;
  } catch {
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