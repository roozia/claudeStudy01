import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { X, Clover, RotateCw } from 'lucide-react';

function generateLottoNumbers() {
  const numbers = new Set();
  while (numbers.size < 6) {
    numbers.add(Math.floor(Math.random() * 45) + 1);
  }
  return [...numbers].sort((a, b) => a - b);
}

function getBallColor(num) {
  if (num <= 10) return 'bg-yellow-400 text-yellow-900';
  if (num <= 20) return 'bg-blue-500 text-white';
  if (num <= 30) return 'bg-red-500 text-white';
  if (num <= 40) return 'bg-gray-400 text-gray-900';
  return 'bg-emerald-500 text-white';
}

function LottoMenu({ onClose }) {
  const [numbers, setNumbers] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [adCountdown, setAdCountdown] = useState(0);
  const [showAd, setShowAd] = useState(false);
  const attemptRef = useRef(0);

  const generate = () => {
    attemptRef.current += 1;

    if (attemptRef.current === 1) {
      setIsGenerating(true);
      setTimeout(() => {
        setNumbers(generateLottoNumbers());
        setIsGenerating(false);
      }, 500);
    } else {
      const adDuration = Math.floor(Math.random() * 3) + 3; // 3~5초
      setShowAd(true);
      setAdCountdown(adDuration);
      setNumbers(null);

      const interval = setInterval(() => {
        setAdCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setShowAd(false);
            setNumbers(generateLottoNumbers());
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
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
        className="bg-dark-card rounded-2xl p-6 md:p-8 max-w-[500px] w-[92%] max-h-[90vh] overflow-y-auto text-white relative shadow-2xl"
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

        <h2 className="text-center text-2xl font-light mb-8">행운의 로또</h2>

        <div className="text-center">
          {/* 생성 버튼 */}
          <motion.button
            onClick={generate}
            disabled={isGenerating || showAd}
            className="px-10 py-5 text-xl bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full text-white cursor-pointer transition-shadow hover:shadow-[0_15px_35px_rgba(16,185,129,0.4)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 mx-auto"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {numbers ? <RotateCw size={22} /> : <Clover size={22} />}
            {isGenerating ? '생성 중...' : numbers ? '다시 뽑기' : '번호 생성'}
          </motion.button>

          {/* 가상 광고 타이머 */}
          {showAd && (
            <motion.div
              className="mt-10 p-6 bg-gradient-to-br from-amber-900/30 to-amber-700/20 rounded-2xl border border-amber-600/30"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <p className="text-amber-300 text-lg mb-3">잠시 후 번호가 공개됩니다</p>
              <div className="w-20 h-20 rounded-full border-4 border-amber-400 flex items-center justify-center mx-auto mb-3">
                <span className="text-3xl font-bold text-amber-300">{adCountdown}</span>
              </div>
              <p className="text-amber-500/70 text-sm">행운을 빌어주세요...</p>
            </motion.div>
          )}

          {/* 생성 중 로딩 */}
          {isGenerating && (
            <motion.div
              className="mt-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto" />
            </motion.div>
          )}

          {/* 로또 번호 결과 */}
          {numbers && !showAd && (
            <motion.div
              className="mt-10"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="p-6 bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl">
                <p className="text-gray-400 mb-5 text-sm">이번 행운의 번호</p>
                <div className="flex justify-center gap-3 flex-wrap">
                  {numbers.map((num, i) => (
                    <motion.div
                      key={`${num}-${i}`}
                      className={`w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold shadow-lg ${getBallColor(num)}`}
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: i * 0.1, type: 'spring', stiffness: 300 }}
                    >
                      {num}
                    </motion.div>
                  ))}
                </div>

                {/* 번호 범위 범례 */}
                <div className="mt-6 flex justify-center gap-2 flex-wrap text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-full bg-yellow-400 inline-block" /> 1~10
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-full bg-blue-500 inline-block" /> 11~20
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-full bg-red-500 inline-block" /> 21~30
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-full bg-gray-400 inline-block" /> 31~40
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" /> 41~45
                  </span>
                </div>
              </div>

              <p className="mt-4 text-gray-500 text-xs">
                {attemptRef.current > 1 && `${attemptRef.current}번째 시도`}
              </p>
            </motion.div>
          )}

          {!numbers && !showAd && !isGenerating && (
            <p className="mt-8 text-gray-500 text-sm">
              1~45 사이의 행운의 번호 6개를 뽑아보세요
            </p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default LottoMenu;
