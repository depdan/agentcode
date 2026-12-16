import { NextRequest, NextResponse } from 'next/server';
import type { UiuxSkill } from '@/brains/uiuxSkills';

interface ImportRequestBody {
  repoUrl?: string;
  token?: string;
}

interface ParsedGithubTarget {
  type: 'raw' | 'blob' | 'repo';
  owner: string;
  repo: string;
  branch?: string;
  path?: string;
  rawUrl?: string;
}

function parseGithubInput(input: string): ParsedGithubTarget | null {
  const trimmed = input.trim().replace(/\/+$/, '');
  if (!trimmed) return null;

  // Format raw.githubusercontent.com/owner/repo/branch/path
  const rawMatch = trimmed.match(
    /^https?:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/([^/]+)\/(.+)$/i
  );
  if (rawMatch) {
    return {
      type: 'raw',
      owner: rawMatch[1],
      repo: rawMatch[2],
      branch: rawMatch[3],
      path: rawMatch[4],
      rawUrl: trimmed,
    };
  }

  // Format github.com/owner/repo/blob/branch/path
  const blobMatch = trimmed.match(
    /^https?:\/\/(?:www\.)?github\.com\/([^/]+)\/([^/]+?)(?:\.git)?\/blob\/([^/]+)\/(.+)$/i
  );
  if (blobMatch) {
    return {
      type: 'blob',
      owner: blobMatch[1],
      repo: blobMatch[2],
      branch: blobMatch[3],
      path: blobMatch[4],
      rawUrl: `https://raw.githubusercontent.com/${blobMatch[1]}/${blobMatch[2]}/${blobMatch[3]}/${blobMatch[4]}`,
    };
  }

  // Format github.com/owner/repo/tree/branch/subdir
  const treeMatch = trimmed.match(
    /^https?:\/\/(?:www\.)?github\.com\/([^/]+)\/([^/]+?)(?:\.git)?\/tree\/([^/]+)(?:\/(.+))?$/i
  );
  if (treeMatch) {
    return {
      type: 'repo',
      owner: treeMatch[1],
      repo: treeMatch[2],
      branch: treeMatch[3],
      path: treeMatch[4] || '',
    };
  }

  // Format github.com/owner/repo
  const repoMatch = trimmed.match(
    /^https?:\/\/(?:www\.)?github\.com\/([^/]+)\/([^/]+?)(?:\.git)?$/i
  );
  if (repoMatch) {
    return {
      type: 'repo',
      owner: repoMatch[1],
      repo: repoMatch[2],
    };
  }

  // Shorthand owner/repo
  const shortMatch = trimmed.match(/^([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)$/);
  if (shortMatch) {
    return {
      type: 'repo',
      owner: shortMatch[1],
      repo: shortMatch[2].replace(/\.git$/i, ''),
    };
  }

  return null;
}

function parseFrontmatter(content: string): {
  meta: Record<string, string>;
  body: string;
} {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { meta: {}, body: content };

  const meta: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx > 0) {
      const key = line.slice(0, idx).trim().toLowerCase();
      const val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
      if (key && val) meta[key] = val;
    }
  }
  return { meta, body: match[2].trim() };
}

function formatNameFromPath(filePath: string): string {
  const parts = filePath.split('/');
  const fileName = parts[parts.length - 1] || filePath;
  const base =
    fileName.toLowerCase() === 'skill.md' && parts.length > 1
      ? parts[parts.length - 2]
      : fileName.replace(/\.(md|txt|json)$/i, '');

  return base
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function parseSkillFromContent(
  filePath: string,
  rawContent: string,
  sourceUrl: string,
  ownerRepo: string
): UiuxSkill[] {
  const trimmed = rawContent.trim();
  if (!trimmed) return [];

  // JSON format: array of skills or single skill object
  if (filePath.toLowerCase().endsWith('.json')) {
    try {
      const parsed = JSON.parse(trimmed);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      return list
        .filter((item) => item && typeof item === 'object' && (item.instructions || item.prompt || item.content))
        .map((item, idx) => ({
          id: `gh_${ownerRepo.replace(/[^a-z0-9]/gi, '_')}_${filePath.replace(/[^a-z0-9]/gi, '_')}_${idx}`,
          name: String(item.name || item.title || formatNameFromPath(filePath)),
          category: String(item.category || 'GitHub'),
          badge: String(item.badge || 'GitHub'),
          description: String(item.description || `Skill UI/UX dari ${ownerRepo}/${filePath}`).slice(0, 180),
          instructions: String(item.instructions || item.prompt || item.content).slice(0, 12000),
          enabled: true,
          source: 'github' as const,
          sourceUrl,
        }));
    } catch {
      return [];
    }
  }

  // Markdown / Text format
  const { meta, body } = parseFrontmatter(trimmed);
  const headingMatch = body.match(/^#\s+(.+)$/m);
  const name = meta.name || headingMatch?.[1]?.trim() || formatNameFromPath(filePath);

  const firstParagraph = body
    .replace(/^#.*$/gm, '')
    .split(/\r?\n\r?\n/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .find((p) => p.length > 12);

  const description = (
    meta.description ||
    firstParagraph ||
    `Skill UI/UX dari ${ownerRepo} (${filePath})`
  ).slice(0, 180);

  return [
    {
      id: `gh_${ownerRepo.replace(/[^a-z0-9]/gi, '_')}_${filePath.replace(/[^a-z0-9]/gi, '_')}`,
      name,
      category: meta.category || 'GitHub',
      badge: 'GitHub',
      description,
      instructions: body.slice(0, 12000),
      enabled: true,
      source: 'github',
      sourceUrl,
    },
  ];
}

function isSkillCandidatePath(filePath: string, prefix = ''): boolean {
  if (prefix && !filePath.startsWith(prefix.replace(/\/+$/, '') + '/') && filePath !== prefix) {
    return false;
  }
  const lower = filePath.toLowerCase();
  if (
    lower.includes('node_modules/') ||
    lower.startsWith('.github/') ||
    lower.endsWith('license') ||
    lower.endsWith('license.md') ||
    lower.endsWith('package.json') ||
    lower.endsWith('package-lock.json') ||
    lower.endsWith('tsconfig.json')
  ) {
    return false;
  }
  return lower.endsWith('.md') || lower.endsWith('.txt') || lower.endsWith('.json');
}

export async function POST(req: NextRequest) {
  let body: ImportRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Body JSON tidak valid.' }, { status: 400 });
  }

  const target = parseGithubInput(body.repoUrl || '');
  if (!target) {
    return NextResponse.json(
      {
        ok: false,
        error:
          'Format URL GitHub tidak dikenali. Gunakan format seperti https://github.com/Randianugraha/ui-ux atau link file .md/.json di GitHub.',
      },
      { status: 400 }
    );
  }

  const authToken = body.token?.trim() || process.env.GITHUB_TOKEN?.trim() || '';
  const apiHeaders: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'ProjectInDong-Skill-Importer',
  };
  if (authToken) {
    apiHeaders.Authorization = `Bearer ${authToken}`;
  }

  const ownerRepo = `${target.owner}/${target.repo}`;

  try {
    // Kasus 1: Link langsung ke 1 file (raw / blob)
    if ((target.type === 'raw' || target.type === 'blob') && target.rawUrl && target.path) {
      const res = await fetch(target.rawUrl, { headers: apiHeaders, cache: 'no-store' });
      if (!res.ok) {
        return NextResponse.json(
          { ok: false, error: `Gagal mengambil file dari GitHub (HTTP ${res.status}). Pastikan repo bersifat Public.` },
          { status: 502 }
        );
      }
      const text = await res.text();
      const skills = parseSkillFromContent(target.path, text, target.rawUrl, ownerRepo);
      if (skills.length === 0) {
        return NextResponse.json(
          { ok: false, error: 'File ditemukan tetapi isinya kosong atau tidak mengandung instruksi skill.' },
          { status: 400 }
        );
      }
      return NextResponse.json({ ok: true, repo: ownerRepo, skills });
    }

    // Kasus 2: Repo root atau folder -> cek metadata repo
    const repoRes = await fetch(`https://api.github.com/repos/${target.owner}/${target.repo}`, {
      headers: apiHeaders,
      cache: 'no-store',
    });

    if (repoRes.status === 404) {
      return NextResponse.json(
        {
          ok: false,
          error: `Repositori ${ownerRepo} tidak ditemukan atau bersifat Private. Pastikan URL benar dan repo Public.`,
        },
        { status: 404 }
      );
    }

    if (!repoRes.ok) {
      return NextResponse.json(
        { ok: false, error: `Gagal mengakses GitHub API (HTTP ${repoRes.status}).` },
        { status: 502 }
      );
    }

    const repoMeta = (await repoRes.json()) as { default_branch?: string; size?: number };
    const branch = target.branch || repoMeta.default_branch || 'main';

    const treeRes = await fetch(
      `https://api.github.com/repos/${target.owner}/${target.repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
      { headers: apiHeaders, cache: 'no-store' }
    );

    if (treeRes.status === 409 || treeRes.status === 404) {
      return NextResponse.json(
        {
          ok: false,
          emptyRepo: true,
          error: `Repositori ${ownerRepo} (branch ${branch}) belum memiliki file. Silakan push file skill (.md / SKILL.md / .json) terlebih dahulu.`,
        },
        { status: 404 }
      );
    }

    if (!treeRes.ok) {
      return NextResponse.json(
        { ok: false, error: `Gagal membaca daftar file repo (HTTP ${treeRes.status}).` },
        { status: 502 }
      );
    }

    const treeData = (await treeRes.json()) as {
      tree?: { path: string; type: string }[];
    };

    const rawCandidates = (treeData.tree || []).filter(
      (item) => item.type === 'blob' && isSkillCandidatePath(item.path, target.path || '')
    );

    const hasDedicatedSkills = rawCandidates.some((item) => item.path.toLowerCase() !== 'readme.md');
    const candidates = rawCandidates
      .filter((item) => !hasDedicatedSkills || item.path.toLowerCase() !== 'readme.md')
      // Prioritaskan SKILL.md dulu, lalu file .md lain
      .sort((a, b) => {
        const score = (p: string) => {
          const l = p.toLowerCase();
          if (l.endsWith('skill.md')) return 0;
          if (l.endsWith('.md')) return 1;
          return 2;
        };
        return score(a.path) - score(b.path);
      })
      .slice(0, 20);

    if (candidates.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error: `Tidak ditemukan file skill (.md, .txt, atau .json) di ${ownerRepo}${target.path ? `/${target.path}` : ''}.`,
        },
        { status: 404 }
      );
    }

    const fetched = await Promise.all(
      candidates.map(async (file) => {
        const encodedPath = file.path
          .split('/')
          .map((seg) => encodeURIComponent(seg))
          .join('/');
        const rawUrl = `https://raw.githubusercontent.com/${target.owner}/${target.repo}/${encodeURIComponent(branch)}/${encodedPath}`;
        const htmlUrl = `https://github.com/${target.owner}/${target.repo}/blob/${encodeURIComponent(branch)}/${encodedPath}`;
        const res = await fetch(rawUrl, { headers: apiHeaders, cache: 'no-store' });
        if (!res.ok) return [] as UiuxSkill[];
        const text = await res.text();
        return parseSkillFromContent(file.path, text, htmlUrl, ownerRepo);
      })
    );

    const skills = fetched.flat();
    if (skills.length === 0) {
      return NextResponse.json(
        { ok: false, error: 'File ditemukan di repo, namun tidak ada isi skill yang valid untuk diimpor.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      repo: ownerRepo,
      branch,
      count: skills.length,
      skills,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? `Gagal menghubungi GitHub: ${err.message}` : 'Gagal menghubungi GitHub.',
      },
      { status: 500 }
    );
  }
}
