export type VisualQuizPack = 'colors' | 'objects' | 'mixed';

export interface VisualQuizItem {
  id: string;
  category: 'colors' | 'objects';
  english: string;
  kana: string;
  kanji: string;
  romaji: string;
  speechSentence: string;
  accentColor: string;
  swatchHex?: string;
  emoji?: string;
}

export interface VisualQuizQuestion {
  item: VisualQuizItem;
  options: VisualQuizItem[];
}

export const COLOR_QUIZ_ITEMS: VisualQuizItem[] = [
  {
    id: 'col-red',
    category: 'colors',
    english: 'Red',
    kana: 'あか',
    kanji: '赤',
    romaji: 'aka',
    speechSentence: 'これはあかです',
    accentColor: '#D63B30',
    swatchHex: '#E8453C',
  },
  {
    id: 'col-blue',
    category: 'colors',
    english: 'Blue',
    kana: 'あお',
    kanji: '青',
    romaji: 'ao',
    speechSentence: 'これはあおです',
    accentColor: '#256DB0',
    swatchHex: '#3584E4',
  },
  {
    id: 'col-yellow',
    category: 'colors',
    english: 'Yellow',
    kana: 'きいろ',
    kanji: '黄色',
    romaji: 'kiiro',
    speechSentence: 'これはきいろです',
    accentColor: '#B87A00',
    swatchHex: '#F9C93A',
  },
  {
    id: 'col-green',
    category: 'colors',
    english: 'Green',
    kana: 'みどり',
    kanji: '緑',
    romaji: 'midori',
    speechSentence: 'これはみどりです',
    accentColor: '#247A47',
    swatchHex: '#42BE65',
  },
  {
    id: 'col-black',
    category: 'colors',
    english: 'Black',
    kana: 'くろ',
    kanji: '黒',
    romaji: 'kuro',
    speechSentence: 'これはくろです',
    accentColor: '#2E3431',
    swatchHex: '#1F2422',
  },
  {
    id: 'col-white',
    category: 'colors',
    english: 'White',
    kana: 'しろ',
    kanji: '白',
    romaji: 'shiro',
    speechSentence: 'これはしろです',
    accentColor: '#5B6761',
    swatchHex: '#FFFFFF',
  },
  {
    id: 'col-pink',
    category: 'colors',
    english: 'Pink',
    kana: 'ピンク',
    kanji: 'ピンク',
    romaji: 'pinku',
    speechSentence: 'これはピンクです',
    accentColor: '#C9447A',
    swatchHex: '#F48FB1',
  },
  {
    id: 'col-orange',
    category: 'colors',
    english: 'Orange',
    kana: 'オレンジ',
    kanji: 'オレンジ',
    romaji: 'orenji',
    speechSentence: 'これはオレンジです',
    accentColor: '#C85A17',
    swatchHex: '#FF8C3B',
  },
  {
    id: 'col-purple',
    category: 'colors',
    english: 'Purple',
    kana: 'むらさき',
    kanji: '紫',
    romaji: 'murasaki',
    speechSentence: 'これはむらさきです',
    accentColor: '#6B42B0',
    swatchHex: '#8E63D9',
  },
  {
    id: 'col-brown',
    category: 'colors',
    english: 'Brown',
    kana: 'ちゃいろ',
    kanji: '茶色',
    romaji: 'chairo',
    speechSentence: 'これはちゃいろです',
    accentColor: '#7A4C2B',
    swatchHex: '#9C6644',
  },
];

export const OBJECT_QUIZ_ITEMS: VisualQuizItem[] = [
  {
    id: 'obj-apple',
    category: 'objects',
    english: 'Apple',
    kana: 'りんご',
    kanji: 'りんご',
    romaji: 'ringo',
    speechSentence: 'これはりんごです',
    accentColor: '#C63D32',
    emoji: '🍎',
  },
  {
    id: 'obj-book',
    category: 'objects',
    english: 'Book',
    kana: 'ほん',
    kanji: '本',
    romaji: 'hon',
    speechSentence: 'これはほんです',
    accentColor: '#245C46',
    emoji: '📕',
  },
  {
    id: 'obj-water',
    category: 'objects',
    english: 'Water',
    kana: 'みず',
    kanji: '水',
    romaji: 'mizu',
    speechSentence: 'これはみずです',
    accentColor: '#256DB0',
    emoji: '💧',
  },
  {
    id: 'obj-cat',
    category: 'objects',
    english: 'Cat',
    kana: 'ねこ',
    kanji: '猫',
    romaji: 'neko',
    speechSentence: 'これはねこです',
    accentColor: '#C46427',
    emoji: '🐱',
  },
  {
    id: 'obj-dog',
    category: 'objects',
    english: 'Dog',
    kana: 'いぬ',
    kanji: '犬',
    romaji: 'inu',
    speechSentence: 'これはいぬです',
    accentColor: '#9E6B24',
    emoji: '🐶',
  },
  {
    id: 'obj-train',
    category: 'objects',
    english: 'Train',
    kana: 'でんしゃ',
    kanji: '電車',
    romaji: 'densha',
    speechSentence: 'これはでんしゃです',
    accentColor: '#256DB0',
    emoji: '🚆',
  },
  {
    id: 'obj-tea',
    category: 'objects',
    english: 'Green Tea',
    kana: 'おちゃ',
    kanji: 'お茶',
    romaji: 'ocha',
    speechSentence: 'これはおちゃです',
    accentColor: '#247A47',
    emoji: '🍵',
  },
  {
    id: 'obj-rice',
    category: 'objects',
    english: 'Rice',
    kana: 'ごはん',
    kanji: 'ご飯',
    romaji: 'gohan',
    speechSentence: 'これはごはんです',
    accentColor: '#5B6761',
    emoji: '🍚',
  },
  {
    id: 'obj-flower',
    category: 'objects',
    english: 'Flower',
    kana: 'はな',
    kanji: '花',
    romaji: 'hana',
    speechSentence: 'これははなです',
    accentColor: '#C9447A',
    emoji: '🌸',
  },
  {
    id: 'obj-umbrella',
    category: 'objects',
    english: 'Umbrella',
    kana: 'かさ',
    kanji: '傘',
    romaji: 'kasa',
    speechSentence: 'これはかさです',
    accentColor: '#6B42B0',
    emoji: '☂️',
  },
  {
    id: 'obj-clock',
    category: 'objects',
    english: 'Clock',
    kana: 'とけい',
    kanji: '時計',
    romaji: 'tokei',
    speechSentence: 'これはとけいです',
    accentColor: '#245C46',
    emoji: '⏰',
  },
  {
    id: 'obj-sun',
    category: 'objects',
    english: 'Sun',
    kana: 'たいよう',
    kanji: '太陽',
    romaji: 'taiyou',
    speechSentence: 'これはたいようです',
    accentColor: '#C85A17',
    emoji: '☀️',
  },
];

function shuffle<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generates shuffled 3-choice visual recognition questions.
 * Distractors are always drawn from the same category (colors vs objects)
 * so every question feels fair and natural.
 */
export function buildVisualQuizQuestions(pack: VisualQuizPack, maxCount = 10): VisualQuizQuestion[] {
  const source =
    pack === 'colors'
      ? COLOR_QUIZ_ITEMS
      : pack === 'objects'
        ? OBJECT_QUIZ_ITEMS
        : [...COLOR_QUIZ_ITEMS, ...OBJECT_QUIZ_ITEMS];

  const selected = shuffle(source).slice(0, Math.min(maxCount, source.length));
  return selected.map((item) => {
    const sameCategoryPool = (item.category === 'colors' ? COLOR_QUIZ_ITEMS : OBJECT_QUIZ_ITEMS).filter(
      (candidate) => candidate.id !== item.id,
    );
    const distractors = shuffle(sameCategoryPool).slice(0, 2);
    return {
      item,
      options: shuffle([item, ...distractors]),
    };
  });
}
