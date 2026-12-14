import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const IMAGES_DIR = path.join(ROOT, 'public', 'images', 'heroes');
const AUDIO_DIR = path.join(ROOT, 'public', 'audio');

const USER_AGENT = 'MCUArchivesApp/1.0 (https://github.com/local/avenger_assemble)';

const HERO_TARGETS = [
  {
    id: 'black-panther',
    wikiTitles: [
      "T'Challa_(Marvel_Cinematic_Universe)",
      'Chadwick_Boseman',
    ],
    superheroName: 'Black Panther',
    superheroFullName: "T'Challa",
    audioQueries: ['wakanda forever', 'black panther wakanda'],
  },
  {
    id: 'iron-man',
    wikiTitles: [
      'Tony_Stark_(Marvel_Cinematic_Universe)',
      'Robert_Downey_Jr.',
    ],
    superheroName: 'Iron Man',
    superheroFullName: 'Tony Stark',
    audioQueries: ['i am iron man', 'jarvis iron man'],
  },
  {
    id: 'thor',
    wikiTitles: [
      'Thor_(Marvel_Cinematic_Universe)',
      'Chris_Hemsworth',
    ],
    superheroName: 'Thor',
    superheroFullName: 'Thor Odinson',
    audioQueries: ['bring me thanos', 'thor lightning'],
  },
  {
    id: 'captain-america',
    wikiTitles: [
      'Steve_Rogers_(Marvel_Cinematic_Universe)',
      'Chris_Evans_(actor)',
    ],
    superheroName: 'Captain America',
    superheroFullName: 'Steve Rogers',
    audioQueries: ['avengers assemble', 'i can do this all day'],
  },
  {
    id: 'spider-man',
    wikiTitles: [
      'Peter_Parker_(Marvel_Cinematic_Universe)',
      'Tom_Holland',
    ],
    superheroName: 'Spider-Man',
    superheroFullName: 'Peter Parker',
    audioQueries: ['spider man thwip', 'peter parker'],
  },
  {
    id: 'doctor-strange',
    wikiTitles: [
      'Stephen_Strange_(Marvel_Cinematic_Universe)',
      'Benedict_Cumberbatch',
    ],
    superheroName: 'Doctor Strange',
    superheroFullName: 'Stephen Strange',
    audioQueries: ['doctor strange endgame', 'dormammu'],
  },
  {
    id: 'scarlet-witch',
    wikiTitles: [
      'Wanda_Maximoff_(Marvel_Cinematic_Universe)',
      'Elizabeth_Olsen',
    ],
    superheroName: 'Scarlet Witch',
    superheroFullName: 'Wanda Maximoff',
    audioQueries: ['scarlet witch', 'wanda maximoff'],
  },
  {
    id: 'hulk',
    wikiTitles: [
      'Bruce_Banner_(Marvel_Cinematic_Universe)',
      'Mark_Ruffalo',
    ],
    superheroName: 'Hulk',
    superheroFullName: 'Bruce Banner',
    audioQueries: ['hulk smash', 'always angry hulk'],
  },
  {
    id: 'black-widow',
    wikiTitles: [
      'Natasha_Romanoff_(Marvel_Cinematic_Universe)',
      'Scarlett_Johansson',
    ],
    superheroName: 'Black Widow',
    superheroFullName: 'Natasha Romanoff',
    audioQueries: ['black widow', 'natasha romanoff'],
  },
  {
    id: 'ant-man',
    wikiTitles: [
      'Scott_Lang_(Marvel_Cinematic_Universe)',
      'Paul_Rudd',
    ],
    superheroName: 'Ant-Man',
    superheroFullName: 'Scott Lang',
    audioQueries: ['ant man', 'scott lang'],
  },
  {
    id: 'captain-marvel',
    wikiTitles: [
      'Carol_Danvers_(Marvel_Cinematic_Universe)',
      'Brie_Larson',
    ],
    superheroName: 'Captain Marvel',
    superheroFullName: 'Carol Danvers',
    audioQueries: ['captain marvel', 'higher further faster'],
  },
  {
    id: 'star-lord',
    wikiTitles: [
      'Peter_Quill_(Marvel_Cinematic_Universe)',
      'Chris_Pratt',
    ],
    superheroName: 'Star-Lord',
    superheroFullName: 'Peter Quill',
    audioQueries: ['star lord', 'guardians of the galaxy'],
  },
];

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function downloadBinary(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
    redirect: 'follow',
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const contentType = res.headers.get('content-type') || '';
  const buf = Buffer.from(await res.arrayBuffer());
  return { buf, contentType };
}

function isValidImageBuffer(buf, contentType) {
  if (!buf || buf.length < 4000) return false;
  if (contentType.includes('text/html') || contentType.includes('application/json')) return false;
  // JPEG (FF D8 FF), PNG (89 50 4E 47), WEBP (RIFF....WEBP)
  const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isWebp = buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP';
  return isJpg || isPng || isWebp || contentType.startsWith('image/');
}

async function getWikipediaPortraitUrl(title) {
  const api = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
    title
  )}&prop=pageimages&piprop=thumbnail|original&pithumbsize=900&format=json&origin=*`;
  const data = await fetchJson(api);
  const pages = data?.query?.pages || {};
  const page = Object.values(pages)[0];
  if (!page || page.missing !== undefined) return null;
  const thumb = page.thumbnail?.source || page.original?.source || null;
  if (!thumb) return null;
  // Avoid generic SVG logos/icons
  if (thumb.toLowerCase().endsWith('.svg')) return null;
  return thumb;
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

async function tryDownloadHeroPhoto(hero, catalog) {
  const dest = path.join(IMAGES_DIR, `${hero.id}.jpg`);

  // 1. Try Wikipedia MediaWiki API (MCU character page first, then MCU actor portrait)
  for (const title of hero.wikiTitles) {
    try {
      const imgUrl = await getWikipediaPortraitUrl(title);
      if (!imgUrl) continue;
      const { buf, contentType } = await downloadBinary(imgUrl);
      if (isValidImageBuffer(buf, contentType)) {
        await fs.writeFile(dest, buf);
        return { source: `wikipedia:${title}`, size: buf.length };
      }
    } catch {
      // try next title
    }
  }

  // 2. Fallback to akabab/superhero-api lg images
  const fallbackUrl = findSuperheroApiUrl(catalog, hero);
  if (fallbackUrl) {
    const { buf, contentType } = await downloadBinary(fallbackUrl);
    if (isValidImageBuffer(buf, contentType)) {
      await fs.writeFile(dest, buf);
      return { source: 'superhero-api', size: buf.length };
    }
  }

  throw new Error(`No valid image found for ${hero.id}`);
}

async function searchMyInstantsMp3(query) {
  try {
    const searchUrl = `https://www.myinstants.com/api/v1/instants/?name=${encodeURIComponent(
      query
    )}`;
    const data = await fetchJson(searchUrl);
    const results = data?.results || [];
    for (const item of results.slice(0, 5)) {
      if (item?.sound && item.sound.endsWith('.mp3')) {
        return item.sound.startsWith('http')
          ? item.sound
          : `https://www.myinstants.com${item.sound}`;
      }
    }
  } catch {
    // ignore if unavailable
  }
  return null;
}

async function tryDownloadHeroAudio(hero) {
  const dest = path.join(AUDIO_DIR, `${hero.id}.mp3`);

  for (const q of hero.audioQueries) {
    const mp3Url = await searchMyInstantsMp3(q);
    if (!mp3Url) continue;
    try {
      const { buf, contentType } = await downloadBinary(mp3Url);
      const isMp3 =
        buf.length > 3000 &&
        (contentType.includes('audio') ||
          buf.slice(0, 3).toString('ascii') === 'ID3' ||
          (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0));
      if (isMp3) {
        await fs.writeFile(dest, buf);
        return { source: mp3Url, size: buf.length };
      }
    } catch {
      // continue
    }
  }
  return null;
}

async function main() {
  await fs.mkdir(IMAGES_DIR, { recursive: true });
  await fs.mkdir(AUDIO_DIR, { recursive: true });

  console.log('Loading Superhero API fallback catalog...');
  const catalog = await loadSuperheroApiCatalog();

  console.log('\nDownloading MCU Hero Portraits & Audio Quotes...\n');
  let photoSuccess = 0;
  let audioSuccess = 0;

  for (const hero of HERO_TARGETS) {
    try {
      const info = await tryDownloadHeroPhoto(hero, catalog);
      photoSuccess++;
      console.log(
        `[PHOTO OK] ${hero.id.padEnd(16)} <- ${info.source} (${Math.round(
          info.size / 1024
        )} KB)`
      );
    } catch (err) {
      console.error(`[PHOTO FAIL] ${hero.id}: ${err.message}`);
    }

    const audioInfo = await tryDownloadHeroAudio(hero);
    if (audioInfo) {
      audioSuccess++;
      console.log(
        `[AUDIO OK] ${hero.id.padEnd(16)} <- ${audioInfo.source} (${Math.round(
          audioInfo.size / 1024
        )} KB)`
      );
    } else {
      console.log(
        `[AUDIO FALLBACK] ${hero.id.padEnd(10)} -> Web Audio Radio-Comm Synth`
      );
    }
  }

  console.log(
    `\nDone! Photos: ${photoSuccess}/${HERO_TARGETS.length}, MP3 Quotes: ${audioSuccess}/${HERO_TARGETS.length}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
