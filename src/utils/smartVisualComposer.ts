import type { LiveSketchLesson, SketchPrimitive, SketchStep } from '../types/liveSketch';
import type { Language } from '../types/studio';
import type { VideoScene, VideoSceneObject, VideoFlowPath } from '../types/videoLesson';

export type TopicDomain =
  | 'space'
  | 'electricity'
  | 'biology'
  | 'chemistry'
  | 'optics_wave'
  | 'earth_weather'
  | 'tech_ai'
  | 'physics_motion'
  | 'general';

const BN_TERM_START = '(?:^|[\\s,.;:!?()।"\'“”‘’/\\-])';
const BN_TERM_END = '(?:ের|র|টি|টা|গুলো|সমূহ)?(?:$|[\\s,.;:!?()।"\'“”‘’/\\-])';

function termRe(terms: string[]): RegExp {
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\ /g, '\\s+'));
  return new RegExp(`${BN_TERM_START}(?:${escaped.join('|')})${BN_TERM_END}`, 'i');
}

const DOMAIN_RULES: { domain: TopicDomain; re: RegExp }[] = [
  {
    domain: 'space',
    re: termRe([
      'ব্ল্যাক হোল', 'কৃষ্ণগহ্বর', 'মহাকাশ', 'গ্রহ', 'নক্ষত্র', 'সূর্য', 'চাঁদ', 'সৌরজগৎ',
      'গ্যালাক্সি', 'ছায়াপথ', 'ছায়াপথ', 'স্যাটেলাইট', 'কৃত্রিম উপগ্রহ', 'রকেট', 'কক্ষপথ',
      'মহাকর্ষ', 'অভিকর্ষ', 'black hole', 'space', 'planet', 'star', 'sun', 'moon', 'solar',
      'solar system', 'galaxy', 'satellite', 'rocket', 'orbit', 'gravity', 'gravitation',
      'nebula', 'supernova', 'comet', 'asteroid', 'astronomy',
    ]),
  },
  {
    domain: 'optics_wave',
    re: termRe([
      'রামধনু', 'রংধনু', 'আলো', 'আলোক', 'প্রতিফলন', 'প্রতিসরণ', 'বিচ্ছুরণ', 'তরঙ্গ', 'শব্দ',
      'প্রিজম', 'লেন্স', 'ফ্রিকোয়েন্সি', 'ফ্রিকোয়েন্সি', 'লেজার', 'দর্পণ', 'rainbow', 'light',
      'optics', 'reflection', 'refraction', 'dispersion', 'prism', 'lens', 'wave', 'sound',
      'laser', 'spectrum', 'mirror', 'frequency', 'photon',
    ]),
  },
  {
    domain: 'electricity',
    re: termRe([
      'বিদ্যুৎ', 'তড়িৎ', 'তড়িৎ', 'কারেন্ট', 'ভোল্টেজ', 'ব্যাটারি', 'সার্কিট', 'বর্তনী',
      'ওহম', 'ওহমের সূত্র', 'চুম্বক', 'ডায়নামো', 'ডায়নামো', 'জেনারেটর', 'ট্রান্সফরমার',
      'electricity', 'electric', 'current', 'voltage', 'battery', 'circuit', 'ohm', 'magnet',
      'generator', 'dynamo', 'motor', 'charge', 'capacitor', 'resistance',
    ]),
  },
  {
    domain: 'biology',
    re: termRe([
      'কোষ', 'হৃৎপিণ্ড', 'হৃদপিণ্ড', 'রক্ত', 'রক্ত সঞ্চালন', 'মস্তিষ্ক', 'ডিএনএ', 'আরএনএ',
      'জিন', 'সালোকসংশ্লেষণ', 'উদ্ভিদ', 'প্রাণী', 'ফুসফুস', 'শ্বসন', 'ব্যাকটেরিয়া', 'ব্যাকটেরিয়া',
      'ভাইরাস', 'এনজাইম', 'প্রোটিন', 'জীববিজ্ঞান', 'cell', 'heart', 'blood', 'brain', 'dna',
      'rna', 'gene', 'photosynthesis', 'plant', 'lung', 'respiration', 'bacteria', 'virus',
      'enzyme', 'organ', 'protein', 'evolution', 'immune', 'biology',
    ]),
  },
  {
    domain: 'chemistry',
    re: termRe([
      'পরমাণু', 'অণু', 'রাসায়নিক', 'রাসায়নিক', 'রসায়ন', 'রসায়ন', 'এসিড', 'অ্যাসিড', 'ক্ষার',
      'লবণ', 'বিক্রিয়া', 'বিক্রিয়া', 'মৌল', 'যৌগ', 'পানি', 'অক্সিজেন', 'হাইড্রোজেন', 'কার্বন',
      'ইলেকট্রন', 'প্রোটন', 'নিউট্রন', 'পর্যায় সারণি', 'পর্যায় সারণি', 'h2o', 'co2', 'o2', 'nacl',
      'atom', 'molecule', 'chemistry', 'chemical', 'acid', 'base', 'salt', 'reaction', 'element',
      'compound', 'water', 'oxygen', 'hydrogen', 'carbon', 'electron', 'proton', 'neutron',
      'periodic table',
    ]),
  },
  {
    domain: 'earth_weather',
    re: termRe([
      'বৃষ্টি', 'পানিচক্র', 'জলচক্র', 'মেঘ', 'বায়ুমণ্ডল', 'বায়ুমণ্ডল', 'আবহাওয়া', 'আবহাওয়া',
      'জলবায়ু', 'জলবায়ু', 'ভূমিকম্প', 'আগ্নেয়গিরি', 'আগ্নেয়গিরি', 'সমুদ্র', 'নদী', 'ঘূর্ণিঝড়',
      'ঘূর্ণিঝড়', 'বন্যা', 'rain', 'water cycle', 'cloud', 'weather', 'climate', 'earthquake',
      'volcano', 'ocean', 'river', 'wind', 'cyclone', 'hurricane', 'atmosphere', 'soil', 'glacier',
    ]),
  },
  {
    domain: 'tech_ai',
    re: termRe([
      'কম্পিউটার', 'ইন্টারনেট', 'এআই', 'কৃত্রিম বুদ্ধিমত্তা', 'স্মার্টফোন', 'প্রোগ্রামিং',
      'সফটওয়্যার', 'সফটওয়্যার', 'অ্যালগরিদম', 'নেটওয়ার্ক', 'নেটওয়ার্ক', 'ডেটা', 'রোবট',
      'মাইক্রোচিপ', 'computer', 'internet', 'artificial intelligence', 'ai', 'software',
      'algorithm', 'network', 'data', 'robot', 'code', 'programming', 'cpu', 'chip', 'blockchain',
      'wifi',
    ]),
  },
  {
    domain: 'physics_motion',
    re: termRe([
      'নিউটন', 'নিউটনের', 'গতিসূত্র', 'বলবিদ্যা', 'গতি', 'বেগ', 'ত্বরণ', 'শক্তি', 'ক্ষমতা',
      'ভরবেগ', 'চাপ', 'তাপ', 'তাপগতিবিদ্যা', 'ঘর্ষণ', 'newton', 'force', 'motion', 'velocity',
      'speed', 'acceleration', 'energy', 'momentum', 'pressure', 'heat', 'thermodynamics',
      'friction', 'pendulum', 'lever', 'mechanics', 'physics',
    ]),
  },
];

export function detectTopicDomain(query: string): TopicDomain {
  const clean = query.trim();
  if (!clean) return 'general';
  for (const rule of DOMAIN_RULES) {
    if (rule.re.test(clean)) return rule.domain;
  }
  return 'general';
}

export function cleanKnowledgeText(raw: string): string {
  return raw
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\([^()]{1,120}\)/g, (m) => (m.length > 48 ? '' : m))
    .replace(/\{\{[^}]*\}\}/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([।.!?,;:])/g, '$1')
    .trim();
}

export function splitFactsIntoSentences(raw: string, maxSentences = 8): string[] {
  const cleaned = cleanKnowledgeText(raw);
  if (!cleaned) return [];
  const parts = cleaned
    .split(/(?<=[।!?]|\.(?=\s|$))\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 16);
  const out: string[] = [];
  for (const p of parts) {
    const trimmed = p.length > 220 ? `${p.slice(0, 217).trim()}...` : p;
    if (!out.includes(trimmed)) out.push(trimmed);
    if (out.length >= maxSentences) break;
  }
  return out;
}

function shortenLabel(text: string, maxChars = 18): string {
  const clean = text
    .replace(/[?!।.,;:"'“”‘’()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return 'মূল বিষয়';
  if (clean.length <= maxChars) return clean;
  const words = clean.split(' ');
  let acc = '';
  for (const w of words) {
    if ((acc ? `${acc} ${w}` : w).length <= maxChars) {
      acc = acc ? `${acc} ${w}` : w;
    } else break;
  }
  return acc || clean.slice(0, maxChars);
}

interface DomainStyleMeta {
  tagBn: string;
  tagEn: string;
  backdropColor: string;
  primaryInk: string;
  secondaryInk: string;
  accentInk: string;
  flowColor: string;
  shapes: {
    center: VideoSceneObject['shape'];
    left: VideoSceneObject['shape'];
    right: VideoSceneObject['shape'];
    ring?: VideoSceneObject['shape'];
  };
  formula?: { expression: string; meaningBn: string; meaningEn: string };
}

const DOMAIN_META: Record<TopicDomain, DomainStyleMeta> = {
  space: {
    tagBn: 'মহাকাশ ও পদার্থবিজ্ঞান',
    tagEn: 'Space & Physics',
    backdropColor: '#090D16',
    primaryInk: '#312E81',
    secondaryInk: '#0284C7',
    accentInk: '#F59E0B',
    flowColor: '#38BDF8',
    shapes: { center: 'sphere', left: 'sun', right: 'satellite', ring: 'orbit_ring' },
    formula: {
      expression: 'F = G · m₁m₂ / r²',
      meaningBn: 'মহাকর্ষ বলের সম্পর্ক',
      meaningEn: 'Universal gravitation law',
    },
  },
  optics_wave: {
    tagBn: 'আলো ও তরঙ্গ বিজ্ঞান',
    tagEn: 'Optics & Waves',
    backdropColor: '#0F172A',
    primaryInk: '#7C3AED',
    secondaryInk: '#0284C7',
    accentInk: '#F59E0B',
    flowColor: '#A78BFA',
    shapes: { center: 'cone', left: 'sun', right: 'wave', ring: 'ring' },
    formula: {
      expression: 'v = f · λ',
      meaningBn: 'তরঙ্গের বেগ, কম্পাঙ্ক ও তরঙ্গদৈর্ঘ্য',
      meaningEn: 'Wave speed equation',
    },
  },
  electricity: {
    tagBn: 'তড়িৎ ও চুম্বকত্ব',
    tagEn: 'Electricity & Circuits',
    backdropColor: '#0F172A',
    primaryInk: '#1D4ED8',
    secondaryInk: '#B45309',
    accentInk: '#DC2626',
    flowColor: '#FACC15',
    shapes: { center: 'cylinder', left: 'octahedron', right: 'box', ring: 'orbit_ring' },
    formula: {
      expression: 'V = I · R',
      meaningBn: 'ওহমের সূত্র (বিভব, প্রবাহ ও রোধ)',
      meaningEn: "Ohm's Law",
    },
  },
  biology: {
    tagBn: 'জীববিজ্ঞান',
    tagEn: 'Biology',
    backdropColor: '#0D211B',
    primaryInk: '#15803D',
    secondaryInk: '#9D174D',
    accentInk: '#0284C7',
    flowColor: '#34D399',
    shapes: { center: 'leaf', left: 'sphere', right: 'capsule', ring: 'ring' },
    formula: {
      expression: 'Input → Process → Output',
      meaningBn: 'জৈবিক ধাপ ও শক্তির প্রবাহ',
      meaningEn: 'Biological energy cycle',
    },
  },
  chemistry: {
    tagBn: 'রসায়ন বিজ্ঞান',
    tagEn: 'Chemistry',
    backdropColor: '#090D16',
    primaryInk: '#7C3AED',
    secondaryInk: '#0284C7',
    accentInk: '#DC2626',
    flowColor: '#60A5FA',
    shapes: { center: 'atom', left: 'sphere', right: 'octahedron', ring: 'orbit_ring' },
    formula: {
      expression: 'Reactants → Products',
      meaningBn: 'মৌল ও শক্তির রাসায়নিক পরিবর্তন',
      meaningEn: 'Conservation in reactions',
    },
  },
  earth_weather: {
    tagBn: 'পৃথিবী ও পরিবেশ',
    tagEn: 'Earth & Weather',
    backdropColor: '#EFF6FF',
    primaryInk: '#0284C7',
    secondaryInk: '#15803D',
    accentInk: '#B45309',
    flowColor: '#0EA5E9',
    shapes: { center: 'earth', left: 'sun', right: 'cloud', ring: 'ring' },
    formula: {
      expression: 'তাপ → পরিবর্তন → চক্র',
      meaningBn: 'প্রাকৃতিক পরিবেশীয় ভারসাম্য',
      meaningEn: 'Natural environmental cycle',
    },
  },
  tech_ai: {
    tagBn: 'প্রযুক্তি ও কম্পিউটিং',
    tagEn: 'Technology & Computing',
    backdropColor: '#0F172A',
    primaryInk: '#1D4ED8',
    secondaryInk: '#7C3AED',
    accentInk: '#15803D',
    flowColor: '#38BDF8',
    shapes: { center: 'box', left: 'cylinder', right: 'octahedron', ring: 'orbit_ring' },
    formula: {
      expression: 'Input → Processing → Output',
      meaningBn: 'ডেটা প্রক্রিয়াকরণের মূল ধাপ',
      meaningEn: 'Core computing pipeline',
    },
  },
  physics_motion: {
    tagBn: 'গতি ও বলবিদ্যা',
    tagEn: 'Motion & Mechanics',
    backdropColor: '#111827',
    primaryInk: '#DC2626',
    secondaryInk: '#1D4ED8',
    accentInk: '#B45309',
    flowColor: '#F97316',
    shapes: { center: 'rocket', left: 'box', right: 'cone', ring: 'orbit_ring' },
    formula: {
      expression: 'F = m · a',
      meaningBn: 'বল, ভর ও ত্বরণের সম্পর্ক',
      meaningEn: "Newton's second law",
    },
  },
  general: {
    tagBn: 'জ্ঞান ও ধারণা',
    tagEn: 'Core Concept',
    backdropColor: '#0F172A',
    primaryInk: '#1D4ED8',
    secondaryInk: '#15803D',
    accentInk: '#B45309',
    flowColor: '#38BDF8',
    shapes: { center: 'octahedron', left: 'sphere', right: 'box', ring: 'orbit_ring' },
  },
};

function buildDomainCenterStrokes(
  domain: TopicDomain,
  stepIdx: number,
  meta: DomainStyleMeta,
  shortTopic: string,
  lang: Language
): SketchPrimitive[] {
  const isBn = lang === 'bn';
  if (stepIdx === 0) {
    // Clean, iconic central illustration only (anti-clutter textbook opening)
    const strokes: SketchPrimitive[] = [];
    if (domain === 'space') {
      strokes.push(
        { id: `s1-ring`, kind: 'ellipse', cx: 300, cy: 220, r: 132, ry: 54, color: '#F59E0B', strokeWidth: 3.5, dashed: true, flow: true },
        { id: `s1-core`, kind: 'circle', cx: 300, cy: 220, r: 58, color: '#1E293B', fill: 'rgba(15,23,42,0.88)', strokeWidth: 3 },
        { id: `s1-halo`, kind: 'circle', cx: 300, cy: 220, r: 68, color: '#38BDF8', strokeWidth: 1.8, dashed: true, flow: true }
      );
    } else if (domain === 'optics_wave') {
      strokes.push(
        { id: `s1-prism`, kind: 'polygon', points: [[300, 128], [230, 290], [370, 290]], color: '#7C3AED', fill: 'rgba(124,58,237,0.12)', strokeWidth: 3 },
        { id: `s1-ray`, kind: 'arrow', x1: 118, y1: 185, x2: 262, y2: 215, color: '#F59E0B', strokeWidth: 3, flow: true }
      );
    } else if (domain === 'electricity') {
      strokes.push(
        { id: `s1-loop`, kind: 'ellipse', cx: 300, cy: 220, r: 122, ry: 78, color: '#1D4ED8', strokeWidth: 3, dashed: true, flow: true },
        { id: `s1-src`, kind: 'rect', x: 245, y: 175, width: 110, height: 90, rx: 14, color: '#B45309', fill: 'rgba(180,83,9,0.12)', strokeWidth: 3 },
        { id: `s1-bolt`, kind: 'polyline', points: [[308, 190], [286, 222], [306, 222], [292, 254]], color: '#DC2626', strokeWidth: 3 }
      );
    } else if (domain === 'chemistry') {
      strokes.push(
        { id: `s1-nuc`, kind: 'circle', cx: 300, cy: 220, r: 26, color: '#DC2626', fill: 'rgba(220,38,38,0.18)', strokeWidth: 2.8 },
        { id: `s1-o1`, kind: 'ellipse', cx: 300, cy: 220, r: 116, ry: 48, color: '#0284C7', strokeWidth: 2.2, flow: true },
        { id: `s1-o2`, kind: 'ellipse', cx: 300, cy: 220, r: 58, ry: 108, color: '#7C3AED', strokeWidth: 2.2, dashed: true, flow: true }
      );
    } else if (domain === 'earth_weather') {
      strokes.push(
        { id: `s1-earth`, kind: 'circle', cx: 300, cy: 224, r: 68, color: '#0284C7', fill: 'rgba(2,132,199,0.14)', strokeWidth: 3 },
        { id: `s1-land`, kind: 'path', d: 'M268,195 Q292,182 318,200 Q332,222 308,242 Q280,254 268,232 Z', color: '#15803D', fill: 'rgba(21,128,61,0.22)', strokeWidth: 2.2 },
        { id: `s1-arc`, kind: 'ellipse', cx: 300, cy: 224, r: 132, ry: 82, color: '#0EA5E9', strokeWidth: 2, dashed: true, flow: true }
      );
    } else if (domain === 'biology') {
      strokes.push(
        { id: `s1-cell`, kind: 'ellipse', cx: 300, cy: 220, r: 110, ry: 82, color: '#15803D', fill: 'rgba(21,128,61,0.12)', strokeWidth: 3 },
        { id: `s1-nuc`, kind: 'circle', cx: 300, cy: 218, r: 34, color: '#9D174D', fill: 'rgba(157,23,77,0.16)', strokeWidth: 2.6 },
        { id: `s1-wave`, kind: 'ellipse', cx: 300, cy: 220, r: 74, ry: 52, color: '#0284C7', strokeWidth: 1.8, dashed: true }
      );
    } else if (domain === 'physics_motion') {
      strokes.push(
        { id: `s1-body`, kind: 'rect', x: 245, y: 175, width: 110, height: 86, rx: 14, color: '#1D4ED8', fill: 'rgba(29,78,216,0.12)', strokeWidth: 3 },
        { id: `s1-vec`, kind: 'arrow', x1: 358, y1: 218, x2: 432, y2: 218, color: '#DC2626', strokeWidth: 3.5, flow: true }
      );
    } else {
      strokes.push(
        { id: `s1-core`, kind: 'circle', cx: 300, cy: 218, r: 68, color: meta.primaryInk, fill: 'rgba(29,78,216,0.10)', strokeWidth: 3 },
        { id: `s1-orb`, kind: 'ellipse', cx: 300, cy: 218, r: 130, ry: 66, color: meta.secondaryInk, strokeWidth: 2, dashed: true, flow: true }
      );
    }
    strokes.push({
      id: `s1-title`,
      kind: 'label',
      x: 300,
      y: 82,
      text: shortTopic,
      color: '#1E293B',
      fontSize: 17,
      align: 'center',
    });
    return strokes;
  }

  if (stepIdx === 1) {
    // Left & Right margin callouts pointing to center (max 2 labels, zero clutter!)
    const leftLbl =
      domain === 'space'
        ? isBn ? 'তীব্র আকর্ষণ' : 'Strong Pull'
        : domain === 'optics_wave'
          ? isBn ? 'আপতিত আলো' : 'Incident Ray'
          : domain === 'electricity'
            ? isBn ? 'শক্তির উৎস' : 'Power Source'
            : domain === 'biology'
              ? isBn ? 'মূল কোষ/অংশ' : 'Core Structure'
              : domain === 'chemistry'
                ? isBn ? 'কেন্দ্র / নিউক্লিয়াস' : 'Nucleus'
                : isBn ? 'শুরুর ধাপ' : 'Key Input';
    const rightLbl =
      domain === 'space'
        ? isBn ? 'চারপাশের কক্ষপথ' : 'Outer Orbit'
        : domain === 'optics_wave'
          ? isBn ? 'বিচ্ছুরিত বর্ণ' : 'Spectrum Out'
          : domain === 'electricity'
            ? isBn ? 'প্রবাহিত কারেন্ট' : 'Current Flow'
            : domain === 'biology'
              ? isBn ? 'কার্যকর প্রক্রিয়া' : 'Active Process'
              : domain === 'chemistry'
                ? isBn ? 'ইলেকট্রন স্তর' : 'Electron Shell'
                : isBn ? 'মূল প্রভাব' : 'Main Effect';
    return [
      { id: 's2-l-arr', kind: 'arrow', x1: 158, y1: 156, x2: 234, y2: 192, color: meta.secondaryInk, strokeWidth: 2.2 },
      { id: 's2-l-lbl', kind: 'label', x: 150, y: 152, text: leftLbl, color: '#1E293B', fontSize: 14, align: 'right' },
      { id: 's2-r-arr', kind: 'arrow', x1: 442, y1: 156, x2: 368, y2: 192, color: meta.accentInk, strokeWidth: 2.2 },
      { id: 's2-r-lbl', kind: 'label', x: 450, y: 152, text: rightLbl, color: '#1E293B', fontSize: 14, align: 'left' },
    ];
  }

  if (stepIdx === 2) {
    // Cause -> Effect directional flow in lower-mid margins
    const leftText = isBn ? 'মূল কারণ' : 'Core Cause';
    const rightText = isBn ? 'প্রকৃত ফলাফল' : 'Result';
    return [
      { id: 's3-flow-1', kind: 'curve', x1: 170, y1: 270, cx: 236, cy: 318, x2: 300, y2: 288, color: meta.secondaryInk, strokeWidth: 2.6, dashed: true, flow: true },
      { id: 's3-flow-2', kind: 'arrow', x1: 302, y1: 288, x2: 432, y2: 270, color: meta.accentInk, strokeWidth: 2.6, flow: true },
      { id: 's3-l-lbl', kind: 'label', x: 158, y: 266, text: leftText, color: '#1E293B', fontSize: 14, align: 'right' },
      { id: 's3-r-lbl', kind: 'label', x: 446, y: 266, text: rightText, color: '#1E293B', fontSize: 14, align: 'left' },
    ];
  }

  if (stepIdx === 3) {
    // Neat docked formula / logic box (bottom-right) + key takeaway label
    const formulaText = meta.formula?.expression || (isBn ? 'কারণ → প্রক্রিয়া → ফল' : 'Cause → Process → Result');
    return [
      { id: 's4-box', kind: 'rect', x: 392, y: 344, width: 186, height: 52, rx: 10, color: meta.primaryInk, fill: 'rgba(29,78,216,0.08)', strokeWidth: 2.2 },
      { id: 's4-eq', kind: 'label', x: 485, y: 372, text: formulaText.slice(0, 22), color: '#1E293B', fontSize: 13, align: 'center' },
      { id: 's4-link', kind: 'arrow', x1: 330, y1: 292, x2: 400, y2: 342, color: meta.primaryInk, strokeWidth: 2, dashed: true },
    ];
  }

  // Step 5: Summary takeaway anchored cleanly at bottom-left
  return [
    { id: 's5-box', kind: 'rect', x: 22, y: 344, width: 210, height: 52, rx: 10, color: '#15803D', fill: 'rgba(21,128,61,0.09)', strokeWidth: 2.2 },
    { id: 's5-lbl', kind: 'label', x: 127, y: 372, text: isBn ? 'মূল সারাংশ ও প্রয়োগ' : 'Summary & Real Use', color: '#14532D', fontSize: 13, align: 'center' },
    { id: 's5-ok', kind: 'arrow', x1: 234, y1: 356, x2: 274, y2: 288, color: '#15803D', strokeWidth: 2, dashed: true },
  ];
}

function buildStepScene3D(
  domain: TopicDomain,
  stepIdx: number,
  meta: DomainStyleMeta,
  stepTitle: string,
  narration: string,
  shortTopic: string,
  lang: Language
): VideoScene {
  const isBn = lang === 'bn';
  const cameraAngles: VideoScene['cameraAngle'][] = ['hero', 'orbit', 'side', 'top', 'hero'];
  const coreColor =
    domain === 'space'
      ? '#0F172A'
      : domain === 'optics_wave'
        ? '#8B5CF6'
        : domain === 'electricity'
          ? '#2563EB'
          : domain === 'biology'
            ? '#10B981'
            : domain === 'chemistry'
              ? '#6366F1'
              : domain === 'earth_weather'
                ? '#0284C7'
                : '#3B82F6';

  const objects: VideoSceneObject[] = [
    {
      id: 'core',
      label: shortTopic,
      shape: meta.shapes.center,
      color: coreColor,
      position: [0, 0.1, 0],
      scale: domain === 'space' ? [0.9, 0.9, 0.9] : [0.98, 0.98, 0.98],
      animation: domain === 'space' ? 'pulse' : 'spin',
      emissive: domain === 'space' || domain === 'optics_wave',
    },
  ];

  if (meta.shapes.ring && stepIdx >= 0) {
    objects.push({
      id: 'ring',
      label: isBn ? 'বলয় / প্রবাহ' : 'Orbit / Field',
      shape: meta.shapes.ring,
      color: meta.flowColor,
      position: [0, 0.1, 0],
      scale: [1.85, 1.85, 1.85],
      animation: 'spin',
      emissive: true,
      opacity: 0.85,
    });
  }

  if (stepIdx >= 1) {
    objects.push({
      id: 'input-obj',
      label: isBn ? 'মূল উৎস' : 'Source',
      shape: meta.shapes.left,
      color: '#F59E0B',
      position: [-1.95, 0.35, 0.15],
      scale: [0.68, 0.68, 0.68],
      animation: 'float',
      emissive: meta.shapes.left === 'sun',
    });
  }

  if (stepIdx >= 2) {
    objects.push({
      id: 'output-obj',
      label: isBn ? 'ফলাফল / প্রভাব' : 'Effect',
      shape: meta.shapes.right,
      color: '#34D399',
      position: [1.95, 0.25, -0.15],
      scale: [0.72, 0.72, 0.72],
      animation: stepIdx % 2 === 0 ? 'orbit' : 'rise',
    });
  }

  const flows: VideoFlowPath[] = [];
  if (stepIdx >= 1) {
    flows.push({
      id: 'f-in',
      fromId: 'input-obj',
      toId: 'core',
      color: '#FBBF24',
      particleCount: 16,
      speed: 0.9,
      arcHeight: 0.5,
    });
  }
  if (stepIdx >= 2) {
    flows.push({
      id: 'f-out',
      fromId: 'core',
      toId: 'output-obj',
      color: meta.flowColor,
      particleCount: 18,
      speed: 1.0,
      arcHeight: 0.55,
    });
  }

  return {
    id: `k3d-${stepIdx + 1}`,
    title: stepTitle,
    narration,
    durationSec: 8,
    backdropColor: meta.backdropColor,
    cameraAngle: cameraAngles[stepIdx % cameraAngles.length],
    equation: stepIdx >= 3 ? meta.formula?.expression : undefined,
    keyPoints: [shortTopic, narration.slice(0, 72)],
    objects,
    flows,
  };
}

export interface KnowledgeLessonInput {
  question: string;
  language: Language;
  title?: string;
  summaryText?: string;
  extractText?: string;
  sourceUrl?: string;
}

/**
 * Pure, deterministic, zero-API-key visual lesson composer.
 * Transforms real fetched knowledge text (e.g. Bengali/English Wikipedia summary & extract)
 * into a clean 5-step interactive 2D whiteboard + 3D Three.js lesson.
 */
export function buildKnowledgeSketchLesson(input: KnowledgeLessonInput): LiveSketchLesson {
  const isBn = input.language === 'bn';
  const cleanQ = input.question.trim() || (isBn ? 'বিজ্ঞান ও ধারণা' : 'Core Science Concept');
  const primaryDomain = detectTopicDomain(`${cleanQ} ${input.title || ''}`);
  const domain =
    primaryDomain !== 'general'
      ? primaryDomain
      : detectTopicDomain(input.summaryText || '');
  const meta = DOMAIN_META[domain];

  const displayTitle = (input.title && input.title.trim()) || cleanQ;
  const shortTopic = shortenLabel(displayTitle, isBn ? 20 : 20);

  const rawCombined = [input.summaryText || '', input.extractText || ''].filter(Boolean).join(' ');
  const facts = splitFactsIntoSentences(rawCombined, 8);

  const fallbackFactsBn = [
    `${displayTitle} হলো ${meta.tagBn}-এর একটি অত্যন্ত গুরুত্বপূর্ণ ধারণা যা আমাদের চারপাশের প্রকৃতি ও প্রযুক্তিকে বুঝতে সাহায্য করে।`,
    `প্রথমে এই বিষয়ের মূল উপাদান ও কাঠামোটি পরিষ্কারভাবে চিনে নেওয়া দরকার, কারণ প্রতিটি অংশ একে অপরের সাথে যুক্ত।`,
    `দ্বিতীয়ত, কারণ ও প্রভাবের সম্পর্ক ধরে ধাপে ধাপে লক্ষ্য করলে বোঝা যায় ঘটনাটি কীভাবে শুরু হয় ও পরিবর্তিত হয়।`,
    `যুক্তি ও মূল সূত্র মনে রাখলে মুখস্থ ছাড়াই পরীক্ষায় বা বাস্তব জীবনে এই ধারণাটি সহজে প্রয়োগ করা যায়।`,
    `সংক্ষেপে, ${shortTopic} বোঝার সবচেয়ে সহজ উপায় হলো মূল চিত্র, কারণ এবং বাস্তব উদাহরণ একসাথে মিলিয়ে পড়া।`,
  ];

  const fallbackFactsEn = [
    `${displayTitle} is a foundational concept in ${meta.tagEn} that helps explain how the world around us works.`,
    `Start by identifying the core structure and main components, since each part interacts with the others.`,
    `Follow the cause-and-effect sequence step by step to see what triggers the process and what happens next.`,
    `Understanding the underlying principle makes it easy to apply this idea without rote memorization.`,
    `In short, connecting the diagram, core rule, and a real-world example makes ${shortTopic} stick effortlessly.`,
  ];

  const fallbacks = isBn ? fallbackFactsBn : fallbackFactsEn;
  const stepSentences = [0, 1, 2, 3, 4].map((i) => facts[i] || fallbacks[i]);

  const stepTitles = isBn
    ? ['সহজ পরিচয়', 'মূল কাঠামো', 'কীভাবে ঘটে?', 'যুক্তি ও মূল নিয়ম', 'বাস্তব সারাংশ']
    : ['Introduction', 'Core Structure', 'How It Works', 'Key Principle', 'Takeaway'];

  const teacherTips = isBn
    ? [
        'প্রথমে চিত্রের কেন্দ্রীয় অংশটি ভালোভাবে মনে রাখো।',
        'বাম ও ডান দিকের লেবেলগুলো মিলিয়ে পড়লে দ্রুত মনে থাকে।',
        'তীরচিহ্নের দিক লক্ষ্য করে কারণ → ফলাফল ক্রমটি সাজিয়ে নাও।',
        'পরীক্ষার আগে মূল সূত্র বা নিয়মটি একবার খাতায় লিখে অনুশীলন করো।',
        'নিজের ভাষায় ২ লাইনে সারাংশ বলতে পারলেই টপিকটি পাকা হয়ে গেছে!',
      ]
    : [
        'Focus on the central shape first before reading the side labels.',
        'Pair the left and right labels mentally to lock in the structure.',
        'Follow the arrows to trace cause and effect in order.',
        'Write down the core principle once from memory before exams.',
        'If you can summarize it in two sentences, you truly understand it.',
      ];

  const steps: SketchStep[] = stepTitles.map((stepTitle, idx) => {
    const primaryLine = stepSentences[idx];
    const lead =
      idx === 0
        ? isBn
          ? `চলো আজ সহজভাবে বুঝে নিই, ${shortTopic} আসলে কী।`
          : `Let's understand ${shortTopic} clearly step by step.`
        : idx === 4
          ? isBn
            ? `সবশেষে চটজলদি মনে রাখার মতো মূল কথাটি দেখে নাও।`
            : `Let's wrap up with the key takeaway to remember.`
          : isBn
            ? `এবার ${idx + 1} নম্বর ধাপে মনোযোগ দাও।`
            : `Now let's look closely at step ${idx + 1}.`;

    const beats = [lead, primaryLine];
    const strokes = buildDomainCenterStrokes(domain, idx, meta, shortTopic, input.language);
    const scene3d = buildStepScene3D(domain, idx, meta, stepTitle, primaryLine, shortTopic, input.language);

    return {
      id: `k-step-${idx + 1}`,
      stepTitle,
      captionBeats: beats,
      noteText: primaryLine,
      keyConcept: idx === 3 && meta.formula ? meta.formula.expression : shortTopic,
      detailText: facts[idx + 1] ? `${primaryLine} ${facts[idx + 1]}` : primaryLine,
      exampleText: input.sourceUrl
        ? isBn
          ? `নির্ভরযোগ্য তথ্যসূত্র থেকে সংগৃহীত: ${displayTitle}`
          : `Grounded in live reference knowledge for: ${displayTitle}`
        : undefined,
      formula: idx === 3 ? meta.formula?.expression : undefined,
      teacherTip: teacherTips[idx],
      durationSec: 8,
      scene3d,
      clearPrevious: false,
      strokes,
    };
  });

  const summary = stepSentences[0];
  const noteBullets = stepSentences.slice(0, 4).map((s) => (s.length > 140 ? `${s.slice(0, 137)}...` : s));
  const formulas = meta.formula
    ? [
        {
          expression: meta.formula.expression,
          meaning: isBn ? meta.formula.meaningBn : meta.formula.meaningEn,
        },
      ]
    : [];

  const flashcards = [
    {
      front: isBn ? `${displayTitle} কী?` : `What is ${displayTitle}?`,
      back: stepSentences[0],
    },
    {
      front: isBn ? `${shortTopic}-এর মূল ধাপ বা কারণ কী?` : `How does ${shortTopic} work?`,
      back: stepSentences[2] || stepSentences[1],
    },
  ];

  return {
    id: `kb-${domain}-${Date.now()}`,
    question: cleanQ,
    title: displayTitle,
    subjectTag: isBn ? meta.tagBn : meta.tagEn,
    language: input.language,
    summary,
    steps,
    noteBullets,
    formulas,
    flashcards,
  };
}

export function buildKnowledgeTutorPayload(input: KnowledgeLessonInput) {
  const lesson = buildKnowledgeSketchLesson(input);
  const modelMap: Partial<Record<TopicDomain, string>> = {
    space: 'solar_system',
    biology: 'human_heart',
    chemistry: 'bohr_atom',
    earth_weather: 'earth_layers',
  };
  const domain = detectTopicDomain(input.question);
  const isBn = input.language === 'bn';

  return {
    title: lesson.title,
    reply: lesson.steps
      .slice(0, 2)
      .map((s) => s.noteText || s.captionBeats.join(' '))
      .join(' '),
    suggestedModel: modelMap[domain],
    boardCommands: [
      { type: 'heading', id: 'h1', text: lesson.title.slice(0, 40) },
      { type: 'node', id: 'n1', text: isBn ? 'মূল ধারণা' : 'Core Idea', subtext: lesson.subjectTag, color: '#1D4ED8' },
      { type: 'node', id: 'n2', text: isBn ? 'প্রক্রিয়া' : 'Process', subtext: isBn ? 'ধাপে ধাপে' : 'Step by step', color: '#B45309' },
      { type: 'node', id: 'n3', text: isBn ? 'ফলাফল' : 'Outcome', subtext: isBn ? 'প্রয়োগ' : 'Application', color: '#15803D' },
      { type: 'arrow', id: 'a1', fromId: 'n1', toId: 'n2' },
      { type: 'arrow', id: 'a2', fromId: 'n2', toId: 'n3' },
    ],
    noteTitle: lesson.title,
    noteBullets: lesson.noteBullets,
    formulas: lesson.formulas,
    flashcards: lesson.flashcards,
    provider: 'knowledge',
  };
}
