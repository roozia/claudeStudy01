import { useState } from 'react';
import { motion } from 'motion/react';
import { X, Sparkles, BookOpen, ExternalLink } from 'lucide-react';

const QUOTES = [
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs", keyword: "스티브잡스" },
  { text: "Innovation distinguishes between a leader and a follower.", author: "Steve Jobs", keyword: "스티브잡스" },
  { text: "Stay hungry, stay foolish.", author: "Steve Jobs", keyword: "스티브잡스" },
  { text: "Life is what happens when you're busy making other plans.", author: "John Lennon", keyword: "존레논" },
  { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt", keyword: "엘리너루스벨트" },
  { text: "It is during our darkest moments that we must focus to see the light.", author: "Aristotle", keyword: "아리스토텔레스" },
  { text: "The only impossible journey is the one you never begin.", author: "Tony Robbins", keyword: "토니로빈스" },
  { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill", keyword: "처칠" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt", keyword: "시어도어루스벨트" },
  { text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb", keyword: "인생명언" },
  { text: "Your time is limited, don't waste it living someone else's life.", author: "Steve Jobs", keyword: "스티브잡스" },
  { text: "The only thing we have to fear is fear itself.", author: "Franklin D. Roosevelt", keyword: "루스벨트" },
  { text: "In the middle of every difficulty lies opportunity.", author: "Albert Einstein", keyword: "아인슈타인" },
  { text: "Happiness is not something ready-made. It comes from your own actions.", author: "Dalai Lama", keyword: "달라이라마" },
  { text: "The greatest glory in living lies not in never falling, but in rising every time we fall.", author: "Nelson Mandela", keyword: "넬슨만델라" },
];

function getKyoboSearchUrl(keyword) {
  return `https://search.kyobobook.co.kr/search?keyword=${encodeURIComponent(keyword)}`;
}

function QuotesMenu({ onClose }) {
  const [quote, setQuote] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const selectQuote = () => {
    setIsAnimating(true);
    setQuote(null);

    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * QUOTES.length);
      setQuote(QUOTES[randomIndex]);
      setIsAnimating(false);
    }, 600);
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-dark-card rounded-2xl p-6 md:p-8 max-w-[600px] w-[92%] max-h-[90vh] overflow-y-auto text-white relative shadow-2xl"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-5 text-gray-400 hover:text-white transition-colors cursor-pointer"
        >
          <X size={28} />
        </button>

        <h2 className="text-center text-2xl font-light mb-8">인생 명언 & 도서</h2>

        <div className="text-center">
          <motion.button
            onClick={selectQuote}
            disabled={isAnimating}
            className="px-14 py-5 text-xl bg-gradient-to-r from-accent to-accent-end rounded-full text-white cursor-pointer transition-shadow hover:shadow-[0_15px_35px_rgba(102,126,234,0.4)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 mx-auto"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Sparkles size={22} />
            {isAnimating ? '선택 중...' : 'Select'}
          </motion.button>

          {isAnimating && (
            <motion.div
              className="mt-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto" />
            </motion.div>
          )}

          {quote && !isAnimating && (
            <motion.div
              className="mt-10"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* 명언 카드 */}
              <div className="p-8 bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1a] rounded-2xl border-l-4 border-accent text-left">
                <p className="text-xl md:text-2xl leading-relaxed italic text-gray-100 mb-6">
                  "{quote.text}"
                </p>
                <p className="text-right text-gray-400 text-lg">
                  - {quote.author}
                </p>
              </div>

              {/* 교보문고 도서 검색 링크 */}
              <motion.a
                href={getKyoboSearchUrl(quote.keyword)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-colors no-underline"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <BookOpen size={18} />
                교보문고에서 관련 도서 찾기
                <ExternalLink size={14} />
              </motion.a>
            </motion.div>
          )}

          <p className="mt-8 text-gray-500 text-sm">
            버튼을 클릭하면 랜덤 명언과 관련 도서 검색이 제공됩니다
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default QuotesMenu;
