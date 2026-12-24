import { useSyncExternalStore } from 'react';

export const GITHUB_ASSETS_CONFIG = {
  owner: 'SalamancaTech',
  repo: 'LilysNewLife',
  branch: 'main',
  charactersBasePath: 'public/assets/characters',
  locationsBasePath: 'public/assets/locations',
} as const;

const IMAGE_EXT_REGEX = /\.(png|jpe?g|webp|gif|avif)$/i;
const SESSION_CACHE_KEY = 'lilys_github_asset_manifest_v2';
const CACHE_TTL_MS = 5 * 60 * 1000;

export type NpcAssetSlot = 'profile' | 'neutral' | 'emotional';
export type NpcMood = 'positive' | 'neutral' | 'negative';

export interface NpcGithubAssetBucket {
  profile: string[];
  neutral: string[];
  emotional: string[];
}

export type GithubCharacterManifest = Record<string, NpcGithubAssetBucket>;
export type GithubLocationManifest = Record<string, string[]>;

interface CombinedGithubManifest {
  characters: GithubCharacterManifest;
  locations: GithubLocationManifest;
}

/**
 * Known NPC portrait files already present in SalamancaTech/LilysNewLife (main)
 * so portraits render immediately on first paint even before the live GitHub
 * tree sync finishes (or if GitHub API rate-limits anonymous requests).
 */
const SEEDED_CHARACTER_MANIFEST: GithubCharacterManifest = {
  ashley: {
    profile: ['HS_Ashley_01-Smile.png'],
    neutral: ['FB_Ashley_01-HipPop.png'],
    emotional: [],
  },
  elana: {
    profile: [],
    neutral: ['FB_Elana_01-Poolside.png'],
    emotional: [],
  },
  helena: {
    profile: ['HS_Helena_01-NeutralSmug.png'],
    neutral: ['FB_Helena_01_MopSlop.png'],
    emotional: [],
  },
  marcus: {
    profile: ['HS_Marcus_01-Neutral.png'],
    neutral: ['FB_Marcus_01-Neutral.png', 'FB_Marcus_01-Widescreen.png'],
    emotional: [],
  },
  oscar: {
    profile: ['HS_Oscar_01-Neutral.png'],
    neutral: ['FB_Oscar_01-DelightfulDelicacies.png'],
    emotional: [],
  },
  rhiannon: {
    profile: ['HS_Rhiannon_01-Neutral.png'],
    neutral: ['FB_Rhiannon_01-StumpSlump.png'],
    emotional: [],
  },
  veronica: {
    profile: ['HS_Veronica_01-Neutral.png'],
    neutral: ['FB_Veronica_01-CoffeeCalm.png'],
    emotional: [],
  },
};

function cloneCharacters(source: GithubCharacterManifest): GithubCharacterManifest {
  const copy: GithubCharacterManifest = {};
  for (const [npcId, bucket] of Object.entries(source)) {
    copy[npcId] = {
      profile: [...bucket.profile],
      neutral: [...bucket.neutral],
      emotional: [...bucket.emotional],
    };
  }
  return copy;
}

function mergeCharacters(
  base: GithubCharacterManifest,
  incoming: GithubCharacterManifest
): GithubCharacterManifest {
  const merged = cloneCharacters(base);
  for (const [npcId, bucket] of Object.entries(incoming)) {
    const existing = merged[npcId] ?? { profile: [], neutral: [], emotional: [] };
    merged[npcId] = {
      profile: Array.from(new Set([...bucket.profile, ...existing.profile])),
      neutral: Array.from(new Set([...bucket.neutral, ...existing.neutral])),
      emotional: Array.from(new Set([...bucket.emotional, ...existing.emotional])),
    };
  }
  return merged;
}

function readCachedManifest(): { manifest: CombinedGithubManifest; fresh: boolean } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      timestamp?: number;
      manifest?: CombinedGithubManifest;
    };
    if (!parsed.manifest || typeof parsed.manifest !== 'object') return null;
    const age = Date.now() - (parsed.timestamp ?? 0);
    return {
      manifest: {
        characters: parsed.manifest.characters ?? {},
        locations: parsed.manifest.locations ?? {},
      },
      fresh: age >= 0 && age < CACHE_TTL_MS,
    };
  } catch {
    return null;
  }
}

function writeCachedManifest(manifest: CombinedGithubManifest): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      SESSION_CACHE_KEY,
      JSON.stringify({ timestamp: Date.now(), manifest })
    );
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

let activeManifest: CombinedGithubManifest = {
  characters: cloneCharacters(SEEDED_CHARACTER_MANIFEST),
  locations: {},
};
let manifestRevision = 0;
let syncStarted = false;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  manifestRevision += 1;
  listeners.forEach((listener) => listener());
}

// Hydrate synchronously from sessionStorage if available
const initialCache = readCachedManifest();
if (initialCache) {
  activeManifest = {
    characters: mergeCharacters(SEEDED_CHARACTER_MANIFEST, initialCache.manifest.characters),
    locations: { ...initialCache.manifest.locations },
  };
}

export function buildGithubRawUrl(repoRelativePath: string): string {
  const encodedPath = repoRelativePath
    .replace(/^\/+/, '')
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  return `https://raw.githubusercontent.com/${GITHUB_ASSETS_CONFIG.owner}/${GITHUB_ASSETS_CONFIG.repo}/${GITHUB_ASSETS_CONFIG.branch}/${encodedPath}`;
}

/**
 * Picks the best default portrait image from a folder when multiple files exist:
 * 1. Exact standard filename (`profile.*` / `neutral.*`)
 * 2. Portrait/standard framing over widescreen variants
 * 3. Alphabetical order
 */
function pickPreferredFilename(files: ReadonlyArray<string>, slot: NpcAssetSlot): string | null {
  if (files.length === 0) return null;
  const sorted = [...files].sort((a, b) => {
    const aLower = a.toLowerCase();
    const bLower = b.toLowerCase();
    const aExact = aLower.startsWith(`${slot}.`) ? 0 : 1;
    const bExact = bLower.startsWith(`${slot}.`) ? 0 : 1;
    if (aExact !== bExact) return aExact - bExact;

    const aWide = aLower.includes('widescreen') ? 1 : 0;
    const bWide = bLower.includes('widescreen') ? 1 : 0;
    if (aWide !== bWide) return aWide - bWide;

    return a.localeCompare(b);
  });
  return sorted[0] ?? null;
}

function pickPreferredBackdrop(files: ReadonlyArray<string>): string | null {
  if (files.length === 0) return null;
  const sorted = [...files].sort((a, b) => {
    const aLower = a.toLowerCase();
    const bLower = b.toLowerCase();
    const aPriority = /^(scene|backdrop|bg|main|default)\./.test(aLower) ? 0 : 1;
    const bPriority = /^(scene|backdrop|bg|main|default)\./.test(bLower) ? 0 : 1;
    if (aPriority !== bPriority) return aPriority - bPriority;
    return a.localeCompare(b);
  });
  return sorted[0] ?? null;
}

const POSITIVE_MOOD_REGEX = /(happy|smile|grin|blush|flirt|warm|laugh|wink|excited|love|pleased|joy|charm)/i;
const NEGATIVE_MOOD_REGEX = /(angry|mad|annoy|sad|frown|upset|tense|glare|shock|worried|stern|scowl|cold|hurt|disgust)/i;

export interface ResolvedGithubNpcAssets {
  profileImage: string | null;
  neutralImage: string | null;
  profileImages: string[];
  neutralImages: string[];
  emotionalImages: string[];
}

export function resolveGithubNpcAssets(npcId: string): ResolvedGithubNpcAssets {
  ensureGithubAssetSync();
  const bucket = activeManifest.characters[npcId];
  if (!bucket) {
    return {
      profileImage: null,
      neutralImage: null,
      profileImages: [],
      neutralImages: [],
      emotionalImages: [],
    };
  }

  const basePath = `${GITHUB_ASSETS_CONFIG.charactersBasePath}/${npcId}`;
  const toUrls = (slot: NpcAssetSlot, files: ReadonlyArray<string>) =>
    files.map((file) => buildGithubRawUrl(`${basePath}/${slot}/${file}`));

  const preferredProfile = pickPreferredFilename(bucket.profile, 'profile');
  const preferredNeutral = pickPreferredFilename(bucket.neutral, 'neutral');

  return {
    profileImage: preferredProfile
      ? buildGithubRawUrl(`${basePath}/profile/${preferredProfile}`)
      : null,
    neutralImage: preferredNeutral
      ? buildGithubRawUrl(`${basePath}/neutral/${preferredNeutral}`)
      : null,
    profileImages: toUrls('profile', bucket.profile),
    neutralImages: toUrls('neutral', bucket.neutral),
    emotionalImages: toUrls('emotional', bucket.emotional),
  };
}

/**
 * Selects a matching emotional portrait URL from GitHub when an NPC has files
 * inside `public/assets/characters/<npcId>/emotional/` and the current scene mood
 * is positive or negative. Returns null when neutral or no emotional art exists.
 */
export function resolveGithubNpcMoodImage(npcId: string, mood: NpcMood): string | null {
  ensureGithubAssetSync();
  if (mood === 'neutral') return null;

  const bucket = activeManifest.characters[npcId];
  if (!bucket || bucket.emotional.length === 0) return null;

  const matcher = mood === 'positive' ? POSITIVE_MOOD_REGEX : NEGATIVE_MOOD_REGEX;
  const matched =
    bucket.emotional.find((filename) => matcher.test(filename)) ??
    bucket.emotional[0] ??
    null;

  if (!matched) return null;
  return buildGithubRawUrl(
    `${GITHUB_ASSETS_CONFIG.charactersBasePath}/${npcId}/emotional/${matched}`
  );
}

/**
 * Resolves a scene backdrop image from GitHub under `public/assets/locations/`
 * for the given location and sub-location slugs. Checks the sub-location folder
 * first, then falls back to any location-level backdrop image.
 */
export function resolveGithubLocationBackdrop(
  locationSlug: string,
  subLocationSlug?: string
): string | null {
  ensureGithubAssetSync();

  if (subLocationSlug) {
    const subKey = `${locationSlug}/${subLocationSlug}`;
    const subFiles = activeManifest.locations[subKey];
    const pickedSub = subFiles ? pickPreferredBackdrop(subFiles) : null;
    if (pickedSub) {
      return buildGithubRawUrl(
        `${GITHUB_ASSETS_CONFIG.locationsBasePath}/${subKey}/${pickedSub}`
      );
    }
  }

  const locFiles = activeManifest.locations[locationSlug];
  const pickedLoc = locFiles ? pickPreferredBackdrop(locFiles) : null;
  if (pickedLoc) {
    return buildGithubRawUrl(
      `${GITHUB_ASSETS_CONFIG.locationsBasePath}/${locationSlug}/${pickedLoc}`
    );
  }

  return null;
}

/**
 * Fetches the live recursive Git tree from GitHub so any newly added NPC portraits
 * (`profile/`, `neutral/`, `emotional/`) and location scene backdrops
 * (`public/assets/locations/...`) appear automatically without pulling binaries
 * into AI Studio.
 */
export async function refreshGithubAssetManifest(force = false): Promise<void> {
  if (typeof window === 'undefined') return;
  if (!force && initialCache?.fresh) return;

  const treeUrl = `https://api.github.com/repos/${GITHUB_ASSETS_CONFIG.owner}/${GITHUB_ASSETS_CONFIG.repo}/git/trees/${GITHUB_ASSETS_CONFIG.branch}?recursive=1`;

  try {
    const response = await fetch(treeUrl, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!response.ok) return;

    const payload = (await response.json()) as {
      tree?: Array<{ path?: string; type?: string }>;
    };
    if (!Array.isArray(payload.tree)) return;

    const charPrefix = `${GITHUB_ASSETS_CONFIG.charactersBasePath}/`;
    const locPrefix = `${GITHUB_ASSETS_CONFIG.locationsBasePath}/`;
    const discoveredCharacters: GithubCharacterManifest = {};
    const discoveredLocations: GithubLocationManifest = {};

    for (const entry of payload.tree) {
      if (entry.type !== 'blob' || typeof entry.path !== 'string') continue;

      if (entry.path.startsWith(charPrefix)) {
        const relative = entry.path.slice(charPrefix.length);
        const parts = relative.split('/');
        if (parts.length !== 3) continue;

        const [npcId, slot, filename] = parts;
        if (slot !== 'profile' && slot !== 'neutral' && slot !== 'emotional') continue;
        if (!IMAGE_EXT_REGEX.test(filename)) continue;

        const bucket = discoveredCharacters[npcId] ?? {
          profile: [],
          neutral: [],
          emotional: [],
        };
        bucket[slot].push(filename);
        discoveredCharacters[npcId] = bucket;
      } else if (entry.path.startsWith(locPrefix)) {
        const relative = entry.path.slice(locPrefix.length);
        const parts = relative.split('/');
        if (parts.length < 2 || parts.length > 3) continue;

        const filename = parts[parts.length - 1];
        if (!IMAGE_EXT_REGEX.test(filename)) continue;

        const folderKey = parts.slice(0, -1).join('/');
        const list = discoveredLocations[folderKey] ?? [];
        list.push(filename);
        discoveredLocations[folderKey] = list;
      }
    }

    const combined: CombinedGithubManifest = {
      characters: mergeCharacters(SEEDED_CHARACTER_MANIFEST, discoveredCharacters),
      locations: discoveredLocations,
    };

    activeManifest = combined;
    writeCachedManifest({
      characters: discoveredCharacters,
      locations: discoveredLocations,
    });
    notifyListeners();
  } catch {
    // Keep seeded manifest on network errors or offline play
  }
}

export function ensureGithubAssetSync(): void {
  if (syncStarted || typeof window === 'undefined') return;
  syncStarted = true;
  void refreshGithubAssetManifest(false);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): number {
  return manifestRevision;
}

/**
 * Subscribes a React component to live GitHub asset discovery updates so newly
 * fetched portrait and backdrop URLs render immediately once the scan completes.
 */
export function useGithubAssetRevision(): number {
  ensureGithubAssetSync();
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
