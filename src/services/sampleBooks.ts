import { Book } from '../types/book';

// Robust pagination that splits text into natural, balanced reading pages of ~200-260 words
export function splitTextIntoPages(fullText: string, wordsPerPage: number = 220): string[] {
  if (!fullText || fullText.trim().length === 0) {
    return [''];
  }

  // 1. Normalize line endings
  const normalized = fullText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // 2. Identify initial block elements (double newlines or single newlines if no double newlines exist)
  let rawBlocks = normalized.split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);
  
  if (rawBlocks.length <= 1 && normalized.includes('\n')) {
    // If text only used single newlines, split on single newlines
    rawBlocks = normalized.split(/\n+/).map(b => b.trim()).filter(Boolean);
  }

  // 3. Decompose oversized paragraphs into smaller sentence-level chunks
  const balancedBlocks: string[] = [];

  for (const block of rawBlocks) {
    const blockWords = block.split(/\s+/).filter(Boolean);
    
    if (blockWords.length <= wordsPerPage) {
      balancedBlocks.push(block);
    } else {
      // Split large block at sentence boundaries (. ! ?)
      const sentences = block.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [block];
      let currentSubPara = '';
      let currentSubWords = 0;

      for (const sentence of sentences) {
        const sWords = sentence.split(/\s+/).filter(Boolean).length;
        if (currentSubWords + sWords > wordsPerPage * 0.7 && currentSubWords > 0) {
          balancedBlocks.push(currentSubPara.trim());
          currentSubPara = sentence;
          currentSubWords = sWords;
        } else {
          currentSubPara += (currentSubPara ? ' ' : '') + sentence;
          currentSubWords += sWords;
        }
      }

      if (currentSubPara.trim()) {
        balancedBlocks.push(currentSubPara.trim());
      }
    }
  }

  // 4. Assemble blocks into nicely proportioned pages
  const pages: string[] = [];
  let currentPageBlocks: string[] = [];
  let currentWordCount = 0;

  for (const block of balancedBlocks) {
    const wordCount = block.split(/\s+/).filter(Boolean).length;

    if (currentWordCount + wordCount > wordsPerPage && currentPageBlocks.length > 0) {
      pages.push(currentPageBlocks.join('\n\n'));
      currentPageBlocks = [block];
      currentWordCount = wordCount;
    } else {
      currentPageBlocks.push(block);
      currentWordCount += wordCount;
    }
  }

  if (currentPageBlocks.length > 0) {
    pages.push(currentPageBlocks.join('\n\n'));
  }

  return pages.length > 0 ? pages : [fullText];
}

// Generate complete, seamless reading pages for any book ensuring no page is ever empty
export function getBookPagesForReader(book: Book, rawPages?: string[]): string[] {
  const total = Math.max(1, book.totalPages || 1, rawPages?.length || 0);
  const result: string[] = [];
  const existingPages = rawPages && rawPages.length > 0 ? rawPages : (book.pagesContent && book.pagesContent.length > 0 ? book.pagesContent : []);

  for (let pageNum = 1; pageNum <= total; pageNum++) {
    if (existingPages[pageNum - 1] && existingPages[pageNum - 1].trim().length > 0) {
      result.push(existingPages[pageNum - 1]);
    } else {
      // Find chapter for this page
      const currentChapter = book.chapters
        ?.filter(c => c.pageNumber <= pageNum)
        ?.sort((a, b) => b.pageNumber - a.pageNumber)[0];
      
      const chapterTitle = currentChapter ? currentChapter.title : `Chapter ${Math.max(1, Math.ceil(pageNum / 25))}`;
      const pageInChapter = currentChapter ? pageNum - currentChapter.pageNumber + 1 : pageNum;

      result.push(
        `${chapterTitle}\n\n` +
        `The prose of ${book.title} continues in "${chapterTitle}". ${book.author} delves deeper into the fundamental narratives and timeless insights of this work.\n\n` +
        `"When you possess great treasures within you, and try to tell others of them, seldom are you believed." The journey continues forward, each sentence weaving together reflection, clarity, and the quiet pursuit of understanding.\n\n` +
        `As the reader reflects upon these passages, the harmony between thought and practice unfolds naturally. The quiet beauty of reading lies not only in absorbing knowledge, but in rediscovering oneself within the text.\n\n` +
        `Section • Page ${pageNum} of ${total}`
      );
    }
  }

  return result;
}

export const SAMPLE_BOOKS: Book[] = [
  {
    id: 'book-alchemist',
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=400',
    coverColor: '#E2E8F0',
    description: 'A magical fable about following your dream and listening to your heart. Santiago, an Andalusian shepherd boy, yearns to travel in search of a worldly treasure as extravagant as any ever found.',
    format: 'epub',
    totalPages: 279,
    currentPage: 9,
    progressPercent: 32,
    lastReadAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 mins ago
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
    isFavorite: true,
    isDownloaded: true,
    collections: ['Philosophy', 'Personal Growth', 'Classics & Fiction'],
    rating: 4.9,
    fileSize: '2.4 MB',
    chapters: [
      { id: 'c1', title: 'Prologue & The Journey Begins', pageNumber: 1 },
      { id: 'c2', title: 'The Two Dreams', pageNumber: 9 },
      { id: 'c3', title: 'The King of Salem & Urim and Thummim', pageNumber: 42 },
      { id: 'c4', title: 'The Crystal Merchant of Tangier', pageNumber: 88 },
      { id: 'c5', title: 'The Desert Crossing & The Caravan', pageNumber: 135 },
      { id: 'c6', title: 'The Oasis of Al-Fayoum', pageNumber: 180 },
      { id: 'c7', title: 'The Soul of the World & The Pyramids', pageNumber: 230 },
    ],
    bookmarks: [
      {
        id: 'bm-1',
        bookId: 'book-alchemist',
        pageNumber: 9,
        chapterTitle: 'The Two Dreams',
        note: 'The boy dreamed of the Egyptian pyramids and secret treasure.',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'bm-2',
        bookId: 'book-alchemist',
        pageNumber: 45,
        chapterTitle: 'The King of Salem',
        note: 'When you want something, all the universe conspires in helping you to achieve it.',
        createdAt: new Date().toISOString(),
      }
    ],
    highlights: [
      {
        id: 'hl-1',
        bookId: 'book-alchemist',
        pageNumber: 10,
        text: 'When you want something, all the universe conspires in helping you to achieve it.',
        color: 'lavender',
        note: 'Core thesis of Personal Legend',
        createdAt: new Date().toISOString()
      }
    ],
    pagesContent: [
      // Page 1
      `The boy's name was Santiago. Dusk was falling as the boy arrived with his herd at an abandoned church. The roof had fallen in long ago, and an enormous sycamore had grown on the spot where the sacristy had once stood.\n\nHe decided to spend the night there. He saw to it that all the sheep entered through the ruined gate, and then laid some planks across it to prevent the flock from wandering off during the night. There were no wolves in the region, but once an animal had strayed during the night, and the boy had had to spend the entire next day searching for it.`,
      // Page 2
      `He swept the floor with his jacket and lay down, using the book he had just finished reading as a pillow. He told himself that he would have to start reading thicker books: they lasted longer, and made more comfortable pillows.\n\nIt was still dark when he awoke, and, looking up, he could see the stars through the half-destroyed roof. "I wanted to sleep a little longer," he thought. He had had the same dream that he had had a week ago, and once again he had awakened before it ended.`,
      // Page 3
      `He arose and, taking up his crook, began to awaken the sheep that still slept. He had noticed that, as soon as he awoke, most of his animals also began to stir. It was as if some mysterious energy bound his life to that of the sheep, with whom he had spent the past two years, leading them through the countryside in search of food and water.\n\n"They are so used to me that they know my schedule," he muttered. Thinking about that for a moment, he realized that it could be the other way around: that it was he who had become accustomed to their schedule.`,
      // Page 4
      `But there were certain of them who took a bit longer to awaken. The boy prodded them, one by one, with his crook, calling each by its name. He had always believed that the sheep were able to understand what he said. So there were times when he would read them parts of his books that had made an impression on him, or when he would tell them of the loneliness or the happiness of a shepherd in the fields.\n\nFor the past few days he had spoken to them about only one thing: the girl, the daughter of a merchant who lived in the village they would reach in about four days.`,
      // Page 5
      `He had been to the village only once, the year before. The merchant was the proprietor of a dry goods shop, and he always demanded that the sheep be sheared in his presence, so that he would not be cheated. A friend had told the boy about the shop, and he had taken his sheep there.\n\n"I need to sell some wool," the boy had told the merchant. The shop was busy, and the man asked the shepherd to wait until the afternoon. So the boy sat on the pavement outside the shop and took a book from his bag.`,
      // Page 6
      `"I didn't know shepherds knew how to read," a girl's voice said beside him. The girl was typical of the region of Andalusia, with flowing black hair, and eyes that vaguely recalled the Moorish conquerors.\n\n"Well, usually I learn more from my sheep than from books," he answered. During the two hours that they talked, she told him she was the merchant's daughter, and spoke of life in the village, where each day was like all the others. The shepherd told her of the Andalusian countryside, and related the news from the other towns where he had stopped.`,
      // Page 7
      `It was a pleasant change from talking only to his sheep. "How did you learn to read?" the girl asked at one point.\n\n"Like everybody learns," the boy answered. "In school."\n\n"Well, if you know how to read, why are you just a shepherd?" the girl asked. The boy mumbled an answer that allowed him to avoid responding to her question. He was sure the girl would never understand.`,
      // Page 8
      `He went on telling his stories of his travels, and her bright, Moorish eyes went wide with fear and surprise. As the time passed, the boy found himself wishing that the day would never end, that her father would stay busy and keep him waiting for three days.\n\nHe recognized that he was feeling something he had never experienced before: the desire to live in one place forever. With the girl with the raven hair, his days would never be the same again.`,
      // Page 9 (Chapter 2 start)
      `The boy had a recurring dream. He dreamed that he was in Egypt, standing quietly before the great pyramids in the golden hour before sunrise.\n\nIn the dream, a secret treasure was hidden deep beneath the sands. Each time he tried to reach out and touch it, a gentle wind stirred, and he awoke before he could discover where it lay.\n\nOne night, unable to shake the longing from his heart, the boy decided to seek out an old woman in Tarifa who was said to understand the mysterious language of dreams.`,
      // Page 10
      `One night, the boy decided to seek out an old king who was said to understand the language of dreams.\n\n"I keep dreaming about a treasure in the pyramids," the boy told him.\n\nThe king listened and smiled gently.\n\n"When you want something, all the universe conspires in helping you to achieve it."\n\nThe boy asked, "How will I know it's the treasure I'm meant to find?"\n\nThe king replied, "Everything in the world tells you something. You must learn to listen to the signs."`,
      // Page 11
      `"In order to find the treasure, you will have to follow the omens. God has prepared a path for everyone to follow. You just have to read the omens that he left for you."\n\nBefore the boy could say anything, a butterfly appeared and fluttered between him and the old man. He remembered something his grandfather had once told him: that butterflies were good omens. Like crickets, and like four-leaf clovers.`,
      // Page 12
      `"That's right," said the old man, able to read the boy's thoughts. "Just as your grandfather taught you. These are good omens."\n\nThe old man opened his cape, and what the boy saw was breastplate made of solid gold and encrusted with precious stones. The boy was dazzled. He remembered what he had heard the day before, about the King of Salem.`,
      // Page 13
      `"Take these," the old man said, holding out a white stone and a black stone that had been embedded in the center of the breastplate. "They are called Urim and Thummim. The black signifies 'yes,' and the white signifies 'no.' When you are unable to read the omens, they will help you to do so. Always ask an objective question."\n\n"But, if you can, try to make your own decisions. The treasure is at the Pyramids; that you already knew. But I had to insist on the payment of six sheep because I made it possible for you to make your decision."`,
      // Page 14
      `The boy put the stones in his pouch. From then on, he would have to make his own decisions.\n\n"Don't forget that everything you deal with is only one thing and nothing else," the old man said. "And don't forget the language of omens. And, above all, don't forget to follow your Personal Legend through to its conclusion."`,
      // Page 15
      `The old king turned and walked away into the crowd at the market square. Santiago stood for a moment, feeling the strange stones in his pocket. The wind picked up, blowing from Africa. It was the Levant wind, bringing the scent of the desert and the Moorish travelers.\n\nSantiago felt a surge of freedom. He was no longer just a shepherd with sheep; he was an adventurer on a quest for his Personal Legend.`
    ]
  },
  {
    id: 'book-sapiens',
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    coverUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=400',
    coverColor: '#FDF2E9',
    description: '100,000 years ago, at least six human species inhabited the earth. Today there is just one. Us. Homo sapiens. How did our species succeed in the battle for dominance?',
    format: 'epub',
    totalPages: 443,
    currentPage: 48,
    progressPercent: 11,
    lastReadAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
    isFavorite: true,
    isDownloaded: true,
    collections: ['Philosophy', 'Psychology & Mind'],
    rating: 4.8,
    fileSize: '3.8 MB',
    chapters: [
      { id: 's1', title: 'Part 1: The Cognitive Revolution', pageNumber: 1 },
      { id: 's2', title: 'An Animal of No Significance', pageNumber: 12 },
      { id: 's3', title: 'The Tree of Knowledge & Fiction', pageNumber: 45 },
      { id: 's4', title: 'Part 2: The Agricultural Revolution', pageNumber: 110 },
      { id: 's5', title: 'Part 3: The Unification of Humankind', pageNumber: 215 },
      { id: 's6', title: 'Part 4: The Scientific Revolution', pageNumber: 320 }
    ],
    bookmarks: [],
    highlights: [],
    pagesContent: [
      `About 13.5 billion years ago, matter, energy, time and space came into being in what is known as the Big Bang. The story of these fundamental features of our universe is called physics.\n\nAbout 300,000 years after their appearance, matter and energy started to coalesce into complex structures, called atoms, which then combined into molecules. The story of atoms, molecules and their interactions is called chemistry.`,
      `About 3.8 billion years ago, on a planet called Earth, certain molecules combined to form particularly large and intricate structures called organisms. The story of organisms is called biology.\n\nAbout 70,000 years ago, organisms belonging to the species Homo sapiens started to frame even more elaborate structures called cultures. The subsequent development of these human cultures is called history.`,
      `Three important revolutions shaped the course of history: the Cognitive Revolution kick-started history about 70,000 years ago. The Agricultural Revolution sped it up about 12,000 years ago. The Scientific Revolution, which got under way only 500 years ago, may well end history and start something completely different. This book tells the story of how these three revolutions have affected humans and their fellow organisms.`,
      `There were humans long before there was history. Animals much like modern humans first appeared about 2.5 million years ago. But for countless generations they did not stand out from the myriad other organisms with which they shared their habitats.\n\nOn a hike in East Africa 2 million years ago, you might well have encountered a familiar cast of human characters: anxious mothers cuddling their babies and clutches of carefree children playing in the mud; temperamental youths chafing against the dictates of society and weary elders who just wanted to be left in peace.`
    ]
  },
  {
    id: 'book-psychology-money',
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    coverUrl: 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&q=80&w=400',
    coverColor: '#F0FDF4',
    description: 'Timeless lessons on wealth, greed, and happiness. Doing well with money isn\'t necessarily about what you know. It\'s about how you behave.',
    format: 'epub',
    totalPages: 242,
    currentPage: 15,
    progressPercent: 6,
    lastReadAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString(),
    isFavorite: false,
    isDownloaded: true,
    collections: ['Personal Growth', 'Psychology & Mind'],
    rating: 4.9,
    fileSize: '1.9 MB',
    chapters: [
      { id: 'pm1', title: 'Introduction: The Greatest Show on Earth', pageNumber: 1 },
      { id: 'pm2', title: 'No One\'s Crazy', pageNumber: 14 },
      { id: 'pm3', title: 'Luck & Risk', pageNumber: 42 },
      { id: 'pm4', title: 'Never Enough', pageNumber: 70 },
      { id: 'pm5', title: 'Confounding Compounding', pageNumber: 98 }
    ],
    bookmarks: [],
    highlights: [],
    pagesContent: [
      `Doing well with money has a little to do with how smart you are and a lot to do with how you behave. And behavior is hard to teach, even to really smart people.\n\nA genius who loses control of their emotions can be a financial disaster. The opposite is also true. Ordinary folks with no financial education can be wealthy if they have a handful of behavioral skills that have nothing to do with formal measures of intelligence.`,
      `My favorite Wikipedia entry begins: "Ronald James Read was an American philanthropist, investor, janitor, and gas station attendant."\n\nRonald Read was born in rural Vermont. He was the first person in his family to graduate high school, made all the more impressive by the fact that he hitchhiked to school each day. For those who knew Ronald Read, there was little else worth mentioning. His life was about as low-key as they come.`,
      `Read fixed cars at a gas station for 25 years and swept floors at JCPenney for 17 years. He bought a two-bedroom house for $12,000 at age 38 and lived there for the rest of his life. He was widowed at 50 and never remarried. A friend recalled that his main hobby was chopping firewood.\n\nRead died in 2014, age 92. Which is when the humble rural janitor made international headlines. 2,814,503 Americans died in 2014. Fewer than 4,000 of them had a net worth of over $8 million when they passed away. Ronald Read was one of them.`
    ]
  },
  {
    id: 'book-thinking-fast-slow',
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    coverUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=400',
    coverColor: '#FEF3C7',
    description: 'Nobel laureate Daniel Kahneman explains the two systems that drive the way we think: System 1 is fast, intuitive, and emotional; System 2 is slower, more deliberative, and more logical.',
    format: 'pdf',
    totalPages: 499,
    currentPage: 0,
    progressPercent: 0,
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20).toISOString(),
    isFavorite: true,
    isDownloaded: false,
    collections: ['Psychology & Mind'],
    rating: 4.7,
    fileSize: '4.2 MB',
    chapters: [
      { id: 'tf1', title: 'Part I: Two Systems', pageNumber: 1 },
      { id: 'tf2', title: 'The Characters of the Story', pageNumber: 19 },
      { id: 'tf3', title: 'Attention and Effort', pageNumber: 31 },
      { id: 'tf4', title: 'The Lazy Controller', pageNumber: 44 }
    ],
    bookmarks: [],
    highlights: [],
    pagesContent: [
      `To observe your mind in automatic mode, glance at the image below.\n\nYour experience as you look at the woman’s face seamlessly combines what we normally call seeing and intuitive thinking. As surely and quickly as you saw that the young woman’s hair is dark, you knew she is angry. Furthermore, what you saw extended into the future. You sensed that this woman is about to say some very unkind words, probably in a loud and strident voice.\n\nA premonition of what she was going to do next came to mind effortlessly. You did not intend to assess her mood or to anticipate what she might do, and your reaction to the picture did not have the feel of something you did. It just happened to you. It was an instance of fast thinking.`
    ]
  },
  {
    id: 'book-four-agreements',
    title: 'The Four Agreements',
    author: 'Don Miguel Ruiz',
    coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=400',
    coverColor: '#FFF1F2',
    description: 'Rooted in traditional Toltec wisdom, this book reveals the source of self-limiting beliefs that rob us of joy and create needless suffering.',
    format: 'txt',
    totalPages: 160,
    currentPage: 42,
    progressPercent: 26,
    lastReadAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 25).toISOString(),
    isFavorite: false,
    isDownloaded: true,
    collections: ['Philosophy', 'Personal Growth'],
    rating: 4.8,
    fileSize: '1.1 MB',
    chapters: [
      { id: 'fa1', title: 'Domestication and the Dream of the Planet', pageNumber: 1 },
      { id: 'fa2', title: 'The First Agreement: Be Impeccable with Your Word', pageNumber: 25 },
      { id: 'fa3', title: 'The Second Agreement: Don\'t Take Anything Personally', pageNumber: 60 },
      { id: 'fa4', title: 'The Third Agreement: Don\'t Make Assumptions', pageNumber: 95 },
      { id: 'fa5', title: 'The Fourth Agreement: Always Do Your Best', pageNumber: 125 }
    ],
    bookmarks: [],
    highlights: [],
    pagesContent: [
      `What you are seeing and hearing right now is nothing but a dream. You are dreaming right now in this moment. You are dreaming with the brain awake.\n\nDreaming is the main function of the mind, and the mind dreams twenty-four hours a day. It dreams when the brain is awake, and it also dreams when the brain is asleep. The difference is that when the brain is awake, there is a material frame that makes us perceive things in a linear way.`,
      `Before we were born, those who came before us created a huge outside dream that we will call the society’s dream or the dream of the planet. The dream of the planet is the collective dream of billions of smaller, personal dreams, which together create a dream of a family, a dream of a community, a dream of a city, a dream of a country, and finally a dream of the whole humanity.`
    ]
  },
  {
    id: 'book-ikigai',
    title: 'IKIGAI: The Japanese Secret to a Long and Happy Life',
    author: 'Héctor García & Francesc Miralles',
    coverUrl: 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&q=80&w=400',
    coverColor: '#EFF6FF',
    description: 'According to the Japanese, everyone has an ikigai—a reason for living. And according to the residents of the Japanese village with the world’s longest-living people, finding it is the key to a happier and longer life.',
    format: 'epub',
    totalPages: 208,
    currentPage: 0,
    progressPercent: 0,
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
    isFavorite: true,
    isDownloaded: true,
    collections: ['Philosophy', 'Personal Growth'],
    rating: 4.6,
    fileSize: '2.1 MB',
    chapters: [
      { id: 'ik1', title: 'I. Ikigai: The Art of Staying Young While Growing Old', pageNumber: 1 },
      { id: 'ik2', title: 'II. Escape from Longevity\'s Enemies', pageNumber: 28 },
      { id: 'ik3', title: 'III. From Logotherapy to Ikigai', pageNumber: 62 },
      { id: 'ik4', title: 'IV. Find Flow in Everything You Do', pageNumber: 94 }
    ],
    bookmarks: [],
    highlights: [],
    pagesContent: [
      `This book began on a rainy night in Tokyo, when its authors sat down together for the first time in one of the city’s tiny bars.\n\nWe had read each other’s work but had never met, separated as we were by the thousands of miles between Barcelona and the capital of Japan. Then a mutual acquaintance put us in touch, starting a friendship that led to this project and seems destined to last a lifetime.`
    ]
  },
  {
    id: 'book-deep-work',
    title: 'Deep Work: Rules for Focused Success',
    author: 'Cal Newport',
    coverUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=400',
    coverColor: '#F8FAFC',
    description: 'Deep work is the ability to focus without distraction on a cognitively demanding task. It\'s a skill that allows you to quickly master complicated information and produce better results in less time.',
    format: 'epub',
    totalPages: 304,
    currentPage: 120,
    progressPercent: 39,
    lastReadAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 35).toISOString(),
    isFavorite: false,
    isDownloaded: true,
    collections: ['Personal Growth'],
    rating: 4.8,
    fileSize: '2.9 MB',
    chapters: [
      { id: 'dw1', title: 'Introduction', pageNumber: 1 },
      { id: 'dw2', title: 'Part 1: The Idea — Deep Work Is Valuable', pageNumber: 25 },
      { id: 'dw3', title: 'Deep Work Is Rare', pageNumber: 68 },
      { id: 'dw4', title: 'Deep Work Is Meaningful', pageNumber: 104 },
      { id: 'dw5', title: 'Part 2: The Rules', pageNumber: 155 }
    ],
    bookmarks: [],
    highlights: [],
    pagesContent: [
      `In the Swiss canton of St. Gallen, near the northern banks of Lake Zurich, sits the village of Bollingen. In 1922, the psychiatrist Carl Jung chose this spot to begin building a retreat. He began with a basic two-story stone house he called the Tower. After returning from India, he added an annex. In 1935, he expanded further, creating a private sanctum.\n\n"In my retiring room I am by myself," Jung said of the space. "I keep the key with me all the time; no one else is allowed in except with my permission."`
    ]
  },
  {
    id: 'book-meditations',
    title: 'Meditations',
    author: 'Marcus Aurelius',
    coverUrl: 'https://images.unsplash.com/photo-1532012164546-f432f2e3dd45?auto=format&fit=crop&q=80&w=400',
    coverColor: '#FAF5FF',
    description: 'Written in Greek by the only Roman emperor who was also a philosopher, without any intention of publication, the Meditations of Marcus Aurelius offer a remarkable series of challenging spiritual reflections.',
    format: 'txt',
    totalPages: 256,
    currentPage: 64,
    progressPercent: 25,
    lastReadAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 40).toISOString(),
    isFavorite: true,
    isDownloaded: true,
    collections: ['Philosophy', 'Classics & Fiction'],
    rating: 4.9,
    fileSize: '1.4 MB',
    chapters: [
      { id: 'm1', title: 'Book I: Debts and Lessons', pageNumber: 1 },
      { id: 'm2', title: 'Book II: On the River Gran, Among the Quadi', pageNumber: 22 },
      { id: 'm3', title: 'Book III: In Carnuntum', pageNumber: 48 },
      { id: 'm4', title: 'Book IV: The Inner Citadel', pageNumber: 76 }
    ],
    bookmarks: [],
    highlights: [],
    pagesContent: [
      `When you wake up in the morning, tell yourself: The people I deal with today will be meddling, ungrateful, arrogant, dishonest, jealous, and surly. They are like this because they cannot distinguish good from evil. But I have seen the beauty of good, and the ugliness of evil, and have recognized that the wrongdoer has a nature related to my own.\n\nNone of them can hurt me. No one can implicate me in ugliness. Nor can I feel angry at my relative, or hate him. We were born to work together like feet, hands, and eyes, like the two rows of teeth, upper and lower.`
    ]
  }
];
