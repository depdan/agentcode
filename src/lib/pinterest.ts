import type { PinterestReferenceItem } from '@/brains/uiux';

interface FetchPinterestOptions {
  query: string;
  uiStyle?: string;
  pinterestUrl?: string;
}

function cleanHtmlText(input: string): string {
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMetaContent(html: string, property: string): string | undefined {
  const regex = new RegExp(
    `<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`,
    'i'
  );
  const reverse = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${property}["']`,
    'i'
  );
  const match = html.match(regex) || html.match(reverse);
  return match?.[1] ? cleanHtmlText(match[1]) : undefined;
}

async function fetchWithTimeout(url: string, timeoutMs = 4500): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      cache: 'no-store',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function tryFetchPinMetadata(pinUrl: string): Promise<PinterestReferenceItem> {
  try {
    const res = await fetchWithTimeout(pinUrl, 4500);
    if (res.ok) {
      const html = await res.text();
      const title =
        extractMetaContent(html, 'og:title') ||
        html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim() ||
        'Referensi Pin Pinterest User';
      const desc = extractMetaContent(html, 'og:description');
      const image = extractMetaContent(html, 'og:image');
      return {
        title: title.replace(/\s*\|\s*Pinterest$/i, '').slice(0, 120),
        url: pinUrl,
        visual_dna:
          desc?.slice(0, 220) ||
          'Referensi visual utama pilihan user dari Pinterest: adaptasikan proporsi layout, palet warna, dan hierarki komponennya.',
        ...(image && image.startsWith('http') ? { image_url: image } : {}),
      };
    }
  } catch {
    // Fallback jika Pinterest membatasi akses langsung / timeout
  }

  return {
    title: 'Referensi Pinterest Pilihan User',
    url: pinUrl,
    visual_dna:
      'Referensi board/pin Pinterest yang diberikan user. Adaptasikan struktur layout, ritme whitespace, dan kontras warna WCAG AA sesuai domain proyek.',
  };
}

async function searchPinterestPins(searchQuery: string): Promise<PinterestReferenceItem[]> {
  const results: PinterestReferenceItem[] = [];
  const q = `site:pinterest.com ${searchQuery} ui ux web design`;
  const ddgUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`;

  try {
    const res = await fetchWithTimeout(ddgUrl, 4500);
    if (!res.ok) return results;
    const html = await res.text();

    // Parse result links from DuckDuckGo HTML
    const linkRegex = /<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
    let match: RegExpExecArray | null;
    const seen = new Set<string>();

    while ((match = linkRegex.exec(html)) !== null && results.length < 4) {
      let href = match[1];
      const title = cleanHtmlText(match[2]).replace(/\s*\|\s*Pinterest$/i, '');

      // Unwrap DuckDuckGo uddg redirect if present
      const uddg = href.match(/[?&]uddg=([^&]+)/);
      if (uddg?.[1]) {
        try {
          href = decodeURIComponent(uddg[1]);
        } catch {
          // keep href
        }
      }

      if (!href.includes('pinterest.com') || seen.has(href) || !title) continue;
      seen.add(href);

      results.push({
        title: title.slice(0, 110),
        url: href,
        visual_dna: `Inspirasi Pinterest untuk "${searchQuery}": adaptasikan komposisi kartu, tipografi bersih, dan hierarki tombol CTA.`,
      });
    }
  } catch {
    // Graceful fallback handled by caller
  }

  return results;
}

function buildCuratedPinterestSearches(query: string, uiStyle?: string): PinterestReferenceItem[] {
  const cleanTopic = query.trim().slice(0, 60) || 'web application dashboard';
  const styleHint = uiStyle?.trim() || 'clean modern light';

  return [
    {
      title: `Pinterest: ${cleanTopic} UI Dashboard & Layout`,
      url: `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(`${cleanTopic} web app ui dashboard ${styleHint}`)}`,
      visual_dna: `Referensi komposisi dashboard & navigasi (${styleHint}): fokus pada 1 warna aksen dominan, kartu KPI rapi dengan angka tabular, dan tabel responsif.`,
    },
    {
      title: `Pinterest: ${cleanTopic} Design System & Color Palette`,
      url: `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(`${cleanTopic} ui design system color palette typography`)}`,
      visual_dna: `Referensi token warna & tipografi: proporsi warna 60-30-10, kontras teks WCAG 2.1 AA >= 4.5:1, dan skala heading-body yang tegas.`,
    },
    {
      title: `Pinterest: ${cleanTopic} User Flow & Form UX`,
      url: `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(`${cleanTopic} web form workflow mobile responsive ui`)}`,
      visual_dna: `Referensi alur form & interaksi: stepper progres jelas, feedback toast/status badge, serta empty & hover state yang mudah dipahami.`,
    },
  ];
}

export async function fetchPinterestReferences(
  options: FetchPinterestOptions
): Promise<PinterestReferenceItem[]> {
  const refs: PinterestReferenceItem[] = [];
  const trimmedUrl = options.pinterestUrl?.trim() || '';

  if (trimmedUrl && /^https?:\/\/(?:www\.)?(?:pinterest\.|pin\.it)/i.test(trimmedUrl)) {
    refs.push(await tryFetchPinMetadata(trimmedUrl));
  }

  const effectiveQuery =
    trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)
      ? trimmedUrl
      : options.query.trim() || 'web application';

  const discovered = await searchPinterestPins(effectiveQuery);
  for (const item of discovered) {
    if (!refs.some((r) => r.url === item.url)) {
      refs.push(item);
    }
  }

  if (refs.length < 3) {
    const curated = buildCuratedPinterestSearches(effectiveQuery, options.uiStyle);
    for (const item of curated) {
      if (refs.length >= 4) break;
      if (!refs.some((r) => r.url === item.url)) {
        refs.push(item);
      }
    }
  }

  return refs.slice(0, 4);
}
