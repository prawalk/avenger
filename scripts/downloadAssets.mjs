import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const IMAGES_DIR = path.join(ROOT, 'public', 'images', 'heroes');
const AUDIO_DIR = path.join(ROOT, 'public', 'audio');

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const HERO_TARGETS = [
  {
    id: 'black-panther',
    fandomTitles: ['Black_Panther', "T'Challa"],
    superheroName: 'Black Panther',
    superheroFullName: "T'Challa",
    audioQueries: ['wakanda forever', 'black panther'],
  },
  {
    id: 'iron-man',
    fandomTitles: ['Iron_Man', 'Tony_Stark'],
    superheroName: 'Iron Man',
    superheroFullName: 'Tony Stark',
    audioQueries: ['i am iron man', 'iron man'],
  },
  {
    id: 'thor',
    fandomTitles: ['Thor', 'Thor_Odinson'],
    superheroName: 'Thor',
    superheroFullName: 'Thor Odinson',
    audioQueries: ['bring me thanos', 'thor'],
  },
  {
    id: 'captain-america',
    fandomTitles: ['Captain_America', 'Steve_Rogers'],
    superheroName: 'Captain America',
    superheroFullName: 'Steve Rogers',
    audioQueries: ['avengers assemble', 'i can do this all day', 'captain america'],
  },
  {
    id: 'spider-man',
    fandomTitles: ['Spider-Man', 'Peter_Parker'],
    superheroName: 'Spider-Man',
    superheroFullName: 'Peter Parker',
    audioQueries: ["mr stark i don't feel so good", 'spider man'],
  },
  {
    id: 'doctor-strange',
    fandomTitles: ['Doctor_Strange', 'Stephen_Strange'],
    superheroName: 'Doctor Strange',
    superheroFullName: 'Stephen Strange',
    audioQueries: ["dormammu i've come to bargain", 'doctor strange'],
  },
  {
    id: 'scarlet-witch',
    fandomTitles: ['Scarlet_Witch', 'Wanda_Maximoff'],
    superheroName: 'Scarlet Witch',
    superheroFullName: 'Wanda Maximoff',
    audioQueries: ['you took everything from me', 'scarlet witch', 'wanda maximoff'],
  },
  {
    id: 'hulk',
    fandomTitles: ['Hulk', 'Bruce_Banner'],
    superheroName: 'Hulk',
    superheroFullName: 'Bruce Banner',
    audioQueries: ['hulk smash', 'always angry hulk', 'hulk'],
  },
  {
    id: 'black-widow',
    fandomTitles: ['Black_Widow', 'Natasha_Romanoff'],
    superheroName: 'Black Widow',
    superheroFullName: 'Natasha Romanoff',
    audioQueries: ['black widow', 'natasha romanoff'],
  },
  {
    id: 'ant-man',
    fandomTitles: ['Ant-Man', 'Scott_Lang'],
    superheroName: 'Ant-Man',
    superheroFullName: 'Scott Lang',
    audioQueries: ['ant man', 'scott lang'],
  },
  {
    id: 'captain-marvel',
    fandomTitles: ['Captain_Marvel', 'Carol_Danvers'],
    superheroName: 'Captain Marvel',
    superheroFullName: 'Carol Danvers',
    audioQueries: ['captain marvel', 'higher further faster'],
  },
  {
    id: 'star-lord',
    fandomTitles: ['Star-Lord', 'Peter_Quill'],
    superheroName: 'Star-Lord',
    superheroFullName: 'Peter Quill',
    audioQueries: ['star lord', 'come and get your love', 'guardians of the galaxy'],
  },
];

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': BROWSER_UA, Accept: 'application/json' },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': BROWSER_UA,
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

async function downloadBinary(url, referer = '') {
  const headers = { 'User-Agent': BROWSER_UA };
  if (referer) headers.Referer = referer;
  const res = await fetch(url, {
    headers,
    redirect: 'follow',
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const contentType = res.headers.get('content-type') || '';
  const buf = Buffer.from(await res.arrayBuffer());
  return { buf, contentType };
}

function isValidImageBuffer(buf, contentType) {
  if (!buf || buf.length <= 15360) return false; // Must be > 15KB
  if (contentType.includes('text/html') || contentType.includes('application/json')) return false;
  const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isWebp = buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP';
  return isJpg || isPng || isWebp || contentType.startsWith('image/');
}

function isValidAudioBuffer(buf, contentType) {
  if (!buf || buf.length <= 5120) return false; // Must be > 5KB
  if (contentType.includes('text/html') || contentType.includes('application/json')) return false;
  const headStr = buf.slice(0, 4).toString('ascii');
  const isId3 = headStr.startsWith('ID3');
  const isMpegFrame = buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
  const isRiff = headStr === 'RIFF';
  const isOgg = headStr === 'OggS';
  return isId3 || isMpegFrame || isRiff || isOgg || contentType.includes('audio');
}

async function getMcuFandomImageUrl(title) {
  const api = `https://marvelcinematicuniverse.fandom.com/api.php?action=query&prop=pageimages&format=json&piprop=original&redirects=1&titles=${encodeURIComponent(
    title
  )}`;
  const data = await fetchJson(api);
  const pages = data?.query?.pages || {};
  const page = Object.values(pages)[0];
  if (!page || page.missing !== undefined) return null;
  const src = page.original?.source || null;
  if (!src || src.toLowerCase().endsWith('.svg')) return null;
  // Strip Fandom scale-to-width suffix if present or keep clean high-res URL
  return src;
}

async function loadSuperheroApiCatalog() {
  try {
    const list = await fetchJson(
      'https://cdn.jsdelivr.net/gh/akabab/superhero-api@0.3.0/api/all.json'
    );
    return Array.isArray(list) ? list : [];
  } catch (err) {
    console.warn('Could not load Superhero API catalog:', err.message);
    return [];
  }
}

function findSuperheroApiUrl(catalog, hero) {
  const nameLower = hero.superheroName.toLowerCase();
  const fullLower = hero.superheroFullName.toLowerCase();
  const match =
    catalog.find(
      (c) =>
        c.name?.toLowerCase() === nameLower &&
        c.biography?.fullName?.toLowerCase().includes(fullLower.split(' ')[0])
    ) ||
    catalog.find(
      (c) =>
        c.name?.toLowerCase() === nameLower &&
        c.biography?.publisher === 'Marvel Comics'
    ) ||
    catalog.find((c) => c.name?.toLowerCase() === nameLower);
  return match?.images?.lg || null;
}

async function downloadHeroPhoto(hero, catalog) {
  const dest = path.join(IMAGES_DIR, `${hero.id}.jpg`);

  // 1. MCU Fandom Wiki MediaWiki API (actual in-suit MCU character poster/portrait)
  for (const title of hero.fandomTitles) {
    try {
      const imgUrl = await getMcuFandomImageUrl(title);
      if (!imgUrl) continue;
      const { buf, contentType } = await downloadBinary(
        imgUrl,
        'https://marvelcinematicuniverse.fandom.com/'
      );
      if (isValidImageBuffer(buf, contentType)) {
        await fs.writeFile(dest, buf);
        return { ok: true, source: `MCU Fandom (${title})`, kb: Math.round(buf.length / 1024) };
      }
    } catch {
      // try next title or fallback
    }
  }

  // 2. Fallback: akabab/superhero-api lg images (never Wikipedia actor pages)
  const fallbackUrl = findSuperheroApiUrl(catalog, hero);
  if (fallbackUrl) {
    try {
      const { buf, contentType } = await downloadBinary(fallbackUrl);
      if (isValidImageBuffer(buf, contentType)) {
        await fs.writeFile(dest, buf);
        return { ok: true, source: 'Superhero-API lg', kb: Math.round(buf.length / 1024) };
      }
    } catch {
      // fall through
    }
  }

  return { ok: false, source: 'FAILED', kb: 0 };
}

async function searchMyInstantsMp3Urls(query) {
  const url = `https://www.myinstants.com/en/search/?name=${encodeURIComponent(query)}`;
  const html = await fetchText(url);
  // Match /media/sounds/<file>.mp3 (from play('/media/sounds/...', ...) or data attributes)
  const regex = /(?:https?:\/\/www\.myinstants\.com)?\/media\/sounds\/[^'"\s)]+\.mp3/gi;
  const rawMatches = html.match(regex) || [];
  const unique = [];
  for (const raw of rawMatches) {
    const full = raw.startsWith('http') ? raw : `https://www.myinstants.com${raw}`;
    if (!unique.includes(full)) unique.push(full);
  }
  // Prefer clean movie clips over meme/bass-boosted/earrape variants
  unique.sort((a, b) => {
    const noisy = (u) => /(earrape|bass[-_ ]?boost|loud|remix|meme|trap)/i.test(u) ? 1 : 0;
    return noisy(a) - noisy(b);
  });
  return unique;
}

async function downloadHeroAudio(hero) {
  const dest = path.join(AUDIO_DIR, `${hero.id}.mp3`);

  for (const query of hero.audioQueries) {
    try {
      const candidates = await searchMyInstantsMp3Urls(query);
      for (const mp3Url of candidates.slice(0, 6)) {
        try {
          const { buf, contentType } = await downloadBinary(
            mp3Url,
            'https://www.myinstants.com/'
          );
          if (isValidAudioBuffer(buf, contentType)) {
            await fs.writeFile(dest, buf);
            return {
              ok: true,
              source: `MyInstants ("${query}")`,
              kb: Math.round(buf.length / 1024),
            };
          }
        } catch {
          // try next candidate
        }
      }
    } catch {
      // try next query
    }
  }

  return { ok: false, source: 'Radio-Comm Fallback', kb: 0 };
}

async function main() {
  await fs.mkdir(IMAGES_DIR, { recursive: true });
  await fs.mkdir(AUDIO_DIR, { recursive: true });

  console.log('Loading Superhero-API fallback catalog...');
  const catalog = await loadSuperheroApiCatalog();

  const summary = [];
  for (const hero of HERO_TARGETS) {
    process.stdout.write(`Processing ${hero.id}... `);
    const photo = await downloadHeroPhoto(hero, catalog);
    const audio = await downloadHeroAudio(hero);
    summary.push({
      Hero: hero.id,
      Photo: photo.ok ? `OK (${photo.kb} KB)` : 'FAIL',
      PhotoSource: photo.source,
      Audio: audio.ok ? `OK (${audio.kb} KB)` : 'MISS',
      AudioSource: audio.source,
    });
    console.log(
      `Photo: ${photo.ok ? photo.source : 'FAIL'} | Audio: ${audio.ok ? audio.source : 'MISS'}`
    );
  }

  console.log('\n=== ASSET DOWNLOAD SUMMARY ===');
  console.table(summary);

  const photoOkCount = summary.filter((r) => r.Photo.startsWith('OK')).length;
  const audioOkCount = summary.filter((r) => r.Audio.startsWith('OK')).length;
  console.log(
    `Totals -> Photos: ${photoOkCount}/${HERO_TARGETS.length} | MP3 Quotes: ${audioOkCount}/${HERO_TARGETS.length}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
