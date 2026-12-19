import type { Language } from '../types/studio';

export interface FetchedKnowledge {
  title: string;
  summaryText: string;
  extractText: string;
  sourceUrl?: string;
}

const WIKI_UA = 'RestartAI-EduStudio/1.0 (https://eliyasha.netlify.app)';

const CONVERSATIONAL_ONLY_RE =
  /^(hi|hello|hey|ok|okay|thanks|thank\s*you|bye|good\s*morning|good\s*night|who\s*are\s*you|what\s*is\s*your\s*name|how\s*are\s*you|ami\s*ki\s*korbo|tumi\s*ke|kemon\s*acho|valo\s*acho|assalamu\s*alaikum|হাই|হ্যালো|কেমন\s*আছো|তুমি\s*কে|আমি\s*কী\s*করবো|আমি\s*কি\s*করবো|ধন্যবাদ|টাটা)[?!।.,\s]*$/i;

/**
 * Maps common Banglish queries and scientific symbols directly to accurate canonical
 * Wikipedia article titles so queries like "h2o ki" or "biddut kivabe hoy" never
 * return random unrelated articles.
 */
const CANONICAL_TOPIC_MAP: { re: RegExp; bn: string; en: string }[] = [
  { re: /\b(h2o|water|pani)\b|পানি(?!চক্র)/i, bn: 'পানি', en: 'Water' },
  { re: /\b(co2|carbon\s*dioxide)\b|কার্বন\s*ডাই\s*অক্সাইড/i, bn: 'কার্বন ডাই অক্সাইড', en: 'Carbon dioxide' },
  { re: /\b(o2|oxygen)\b|অক্সিজেন/i, bn: 'অক্সিজেন', en: 'Oxygen' },
  { re: /\b(nacl|salt)\b|খাদ্য\s*লবণ/i, bn: 'সোডিয়াম ক্লোরাইড', en: 'Sodium chloride' },
  { re: /\b(black\s*hole)\b|ব্ল্যাক\s*হোল|কৃষ্ণগহ্বর/i, bn: 'কৃষ্ণগহ্বর', en: 'Black hole' },
  { re: /\b(rainbow|ramdhonu|rongdhonu)\b|রামধনু|রংধনু/i, bn: 'রংধনু', en: 'Rainbow' },
  { re: /\b(dna)\b|ডিএনএ/i, bn: 'ডিএনএ', en: 'DNA' },
  { re: /\b(rna)\b|আরএনএ/i, bn: 'আরএনএ', en: 'RNA' },
  { re: /\b(ohm|ohms?\s*law)\b|ওহমের\s*সূত্র/i, bn: 'ওহমের সূত্র', en: "Ohm's law" },
  { re: /\b(newton|newtons?\s*law)\b|নিউটনের\s*গতিসূত্র|নিউটনের\s*সূত্র/i, bn: 'নিউটনের গতিসূত্র', en: "Newton's laws of motion" },
  { re: /\b(gravity|gravitation|ovikorsho|mohakorsho)\b|মহাকর্ষ|অভিকর্ষ/i, bn: 'মহাকর্ষ', en: 'Gravity' },
  { re: /\b(photosynthesis|saloksongshleshon)\b|সালোকসংশ্লেষণ/i, bn: 'সালোকসংশ্লেষণ', en: 'Photosynthesis' },
  { re: /\b(electricity|electric|biddut)\b|বিদ্যুৎ|তড়িৎ/i, bn: 'বিদ্যুৎ', en: 'Electricity' },
  { re: /\b(heart|hritpindo)\b|হৃৎপিণ্ড|হৃদপিণ্ড/i, bn: 'হৃৎপিণ্ড', en: 'Heart' },
  { re: /\b(brain|mostishko)\b|মস্তিষ্ক/i, bn: 'মস্তিষ্ক', en: 'Brain' },
  { re: /\b(atom|poromanu)\b|পরমাণু/i, bn: 'পরমাণু', en: 'Atom' },
  { re: /\b(rocket)\b|রকেট/i, bn: 'রকেট', en: 'Rocket' },
  { re: /\b(satellite)\b|স্যাটেলাইট|কৃত্রিম\s*উপগ্রহ/i, bn: 'কৃত্রিম উপগ্রহ', en: 'Satellite' },
  { re: /\b(solar\s*system|sourojogot)\b|সৌরজগৎ/i, bn: 'সৌরজগৎ', en: 'Solar System' },
  { re: /\b(water\s*cycle|panichokro|brishti|rain)\b|পানিচক্র|বৃষ্টি/i, bn: 'জলচক্র', en: 'Water cycle' },
  { re: /\b(computer)\b|কম্পিউটার/i, bn: 'কম্পিউটার', en: 'Computer' },
  { re: /\b(artificial\s*intelligence|\bai\b)\b|কৃত্রিম\s*বুদ্ধিমত্তা/i, bn: 'কৃত্রিম বুদ্ধিমত্তা', en: 'Artificial intelligence' },
  { re: /\b(internet)\b|ইন্টারনেট/i, bn: 'ইন্টারনেট', en: 'Internet' },
  { re: /\b(earthquake|bhumikompo)\b|ভূমিকম্প/i, bn: 'ভূমিকম্প', en: 'Earthquake' },
  { re: /\b(volcano|agneyogiri)\b|আগ্নেয়গিরি|আগ্নেয়গিরি/i, bn: 'আগ্নেয়গিরি', en: 'Volcano' },
  { re: /\b(cyclone|ghurnijhor)\b|ঘূর্ণিঝড়|ঘূর্ণিঝড়/i, bn: 'ঘূর্ণিঝড়', en: 'Cyclone' },
  { re: /\b(cell|kosh)\b|কোষ/i, bn: 'কোষ (জীববিজ্ঞান)', en: 'Cell (biology)' },
  { re: /\b(light|alo)\b|আলো(?!ক)/i, bn: 'আলো', en: 'Light' },
  { re: /\b(sound|shobdo)\b|শব্দ(?!তরঙ্গ)/i, bn: 'শব্দ', en: 'Sound' },
];

const NOISE_WORDS = new Set([
  'how', 'does', 'do', 'what', 'is', 'are', 'why', 'explain', 'tell', 'me', 'about',
  'work', 'works', 'simply', 'please', 'can', 'you', 'the', 'a', 'an', 'of', 'to', 'in',
  'kivabe', 'kibhabe', 'ki', 'keno', 'kemon', 'kore', 'hoy', 'hoye', 'ami', 'tumi', 'amar',
  'bol', 'bolo', 'dao', 'koro', 'korbo', 'ekta', 'ektu', 'sohoje', 'somporke', 'bujhao',
  'কীভাবে', 'কিভাবে', 'কী', 'কি', 'কেন', 'কোন', 'কেমন', 'হয়', 'হয়', 'করে', 'চলে',
  'উড়ে', 'উড়ে', 'কাজ', 'তৈরি', 'সম্পর্কে', 'ব্যাখ্যা', 'বোঝাও', 'বলো', 'আমাকে', 'করো',
  'একটু', 'সহজে', 'সহজভাবে', 'দাও', 'বলুন', 'জানতে', 'চাই', 'আমি', 'তুমি', 'আমরা',
]);

export function stripQuestionNoise(prompt: string): string {
  const tokens = prompt
    .toLowerCase()
    .replace(/[?!।.,;:"'“”‘’()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter((w) => w.length >= 2 && !NOISE_WORDS.has(w));
  return tokens.join(' ').trim();
}

export function isConversationalPrompt(prompt: string): boolean {
  return CONVERSATIONAL_ONLY_RE.test(prompt.trim());
}

/**
 * Verifies that a Wikipedia search result genuinely matches the student's question.
 * Prevents returning random articles (e.g., unrelated actors or mosques) when a query
 * is vague, misspelled, or Banglish.
 */
export function isRelevantWikiHit(query: string, hitTitle: string, summaryText = ''): boolean {
  const qCore = stripQuestionNoise(query);
  if (!qCore) return false;
  const titleNorm = hitTitle.toLowerCase().replace(/[()[\]{},.:;?!।]/g, ' ').replace(/\s+/g, ' ').trim();
  const qNorm = qCore.toLowerCase();

  // Exact or direct containment match on the title
  if (titleNorm === qNorm || titleNorm.includes(qNorm) || qNorm.includes(titleNorm)) {
    return true;
  }

  const qTokens = qNorm.split(' ').filter((t) => t.length >= 2);
  const titleTokens = titleNorm.split(' ').filter((t) => t.length >= 2);
  if (qTokens.length === 0 || titleTokens.length === 0) return false;

  let titleMatches = 0;
  for (const qt of qTokens) {
    if (titleTokens.some((tt) => tt === qt || (qt.length >= 4 && (tt.startsWith(qt) || qt.startsWith(tt))))) {
      titleMatches++;
    }
  }

  // Require at least 60% of the student's core query words to appear in the article title!
  if (titleMatches / qTokens.length >= 0.6) {
    return true;
  }

  // Strict fallback: if query has a single long exact word (>=4 chars) present in the first sentence
  const firstSentence = summaryText.slice(0, 140).toLowerCase();
  if (qTokens.length === 1 && qTokens[0].length >= 4 && firstSentence.includes(qTokens[0])) {
    return true;
  }

  return false;
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 4500): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': WIKI_UA,
        Accept: 'application/json',
      },
    });
    if (!resp.ok) return null;
    return (await resp.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchExactWikiPage(
  wikiLang: 'bn' | 'en',
  exactTitle: string
): Promise<FetchedKnowledge | null> {
  const summaryUrl = `https://${wikiLang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(exactTitle.replace(/\s+/g, '_'))}`;
  const introUrl = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&exsentences=9&titles=${encodeURIComponent(exactTitle)}&format=json&utf8=1`;

  const [summaryData, introData] = await Promise.all([
    fetchJsonWithTimeout<{
      title?: string;
      extract?: string;
      type?: string;
      content_urls?: { desktop?: { page?: string } };
    }>(summaryUrl, 4000),
    fetchJsonWithTimeout<{
      query?: { pages?: Record<string, { extract?: string }> };
    }>(introUrl, 4000),
  ]);

  if (summaryData?.type === 'disambiguation') return null;

  const pages = introData?.query?.pages ? Object.values(introData.query.pages) : [];
  const introText = pages[0]?.extract?.trim() || '';
  const summaryText = summaryData?.extract?.trim() || '';

  if (!summaryText && !introText) return null;

  return {
    title: summaryData?.title?.trim() || exactTitle,
    summaryText: summaryText || introText,
    extractText: introText || summaryText,
    sourceUrl: summaryData?.content_urls?.desktop?.page,
  };
}

async function lookupWikipediaVerified(
  wikiLang: 'bn' | 'en',
  query: string
): Promise<FetchedKnowledge | null> {
  const searchUrl = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&srlimit=3&utf8=1`;
  const searchData = await fetchJsonWithTimeout<{
    query?: { search?: { title?: string }[] };
  }>(searchUrl, 4500);

  const candidates = searchData?.query?.search ?? [];
  for (const cand of candidates) {
    const hitTitle = cand?.title?.trim();
    if (!hitTitle) continue;
    if (!isRelevantWikiHit(query, hitTitle)) continue;

    const page = await fetchExactWikiPage(wikiLang, hitTitle);
    if (page && isRelevantWikiHit(query, page.title, page.summaryText)) {
      return page;
    }
  }
  return null;
}

/**
 * Fetches verified, relevant encyclopedic knowledge for a student question with zero API keys.
 * Rejects conversational chatter and irrelevant search results so wrong topics are NEVER shown.
 */
export async function fetchLiveKnowledgeForPrompt(
  prompt: string,
  language: Language
): Promise<FetchedKnowledge | null> {
  const trimmed = prompt.trim();
  if (!trimmed || isConversationalPrompt(trimmed)) return null;

  // 1. Check canonical science/Banglish map first (100% precision for H2O, DNA, Rainbow, etc.)
  for (const entry of CANONICAL_TOPIC_MAP) {
    if (entry.re.test(trimmed)) {
      const targetTitle = language === 'bn' ? entry.bn : entry.en;
      const direct = await fetchExactWikiPage(language, targetTitle);
      if (direct) return direct;
      if (language === 'bn') {
        const directEn = await fetchExactWikiPage('en', entry.en);
        if (directEn) return directEn;
      }
      break;
    }
  }

  // 2. Otherwise search Wikipedia strictly with relevance validation
  const core = stripQuestionNoise(trimmed);
  if (!core || core.length < 2) return null;

  const primary = await lookupWikipediaVerified(language, core);
  if (primary) return primary;

  if (language === 'bn') {
    const enFallback = await lookupWikipediaVerified('en', core);
    if (enFallback) return enFallback;
  }

  return null;
}

/**
 * Optional free-tier OpenAI-compatible chat call (supports Groq / OpenRouter server-side secrets).
 */
export async function callOpenAiCompatJson(opts: {
  url: string;
  apiKey: string;
  model: string;
  systemPrompt: string;
  userPrompt: string;
  timeoutMs?: number;
  extraHeaders?: Record<string, string>;
}): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? 20000);
  try {
    const resp = await fetch(opts.url, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${opts.apiKey}`,
        ...(opts.extraHeaders || {}),
      },
      body: JSON.stringify({
        model: opts.model,
        temperature: 0.4,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: opts.systemPrompt },
          { role: 'user', content: opts.userPrompt },
        ],
      }),
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data?.choices?.[0]?.message?.content?.trim();
    return content || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
