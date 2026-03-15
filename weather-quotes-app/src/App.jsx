import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CloudSun, BookOpen, Clover } from 'lucide-react';
import WeatherMenu from './components/WeatherMenu';
import QuotesMenu from './components/QuotesMenu';
import LottoMenu from './components/LottoMenu';

function App() {
  const [activeModal, setActiveModal] = useState(null);

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/forest.jpg')" }}
    >
      {/* 메인 화면 */}
      <div className="min-h-screen flex flex-col items-center justify-center relative">
        {/* 타이틀 */}
        <motion.div
          className="absolute top-10 text-center text-white"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-4xl md:text-5xl font-light tracking-[0.25em] drop-shadow-[2px_2px_8px_rgba(0,0,0,0.7)]">
            Life Hub
          </h1>
          <p className="text-sm md:text-base opacity-90 mt-2 drop-shadow-[1px_1px_4px_rgba(0,0,0,0.5)]">
            당신의 일상을 더 특별하게
          </p>
        </motion.div>

        {/* 갈림길 메뉴 */}
        <div className="flex flex-col md:flex-row gap-8 md:gap-16 mt-24">
          <motion.button
            onClick={() => setActiveModal('weather')}
            className="group px-8 py-6 text-lg bg-glass backdrop-blur-lg border-2 border-glass-border rounded-2xl text-white cursor-pointer min-w-[180px] shadow-lg md:-rotate-3"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            whileHover={{ y: -8, backgroundColor: 'rgba(255,255,255,0.22)', borderColor: 'rgba(255,255,255,0.5)', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}
          >
            <CloudSun className="mx-auto mb-3 opacity-80 group-hover:opacity-100 transition-opacity" size={32} />
            <span className="drop-shadow-[1px_1px_4px_rgba(0,0,0,0.5)]">날씨 & 쇼핑</span>
          </motion.button>

          <motion.button
            onClick={() => setActiveModal('quotes')}
            className="group px-8 py-6 text-lg bg-glass backdrop-blur-lg border-2 border-glass-border rounded-2xl text-white cursor-pointer min-w-[180px] shadow-lg"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            whileHover={{ y: -8, backgroundColor: 'rgba(255,255,255,0.22)', borderColor: 'rgba(255,255,255,0.5)', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}
          >
            <BookOpen className="mx-auto mb-3 opacity-80 group-hover:opacity-100 transition-opacity" size={32} />
            <span className="drop-shadow-[1px_1px_4px_rgba(0,0,0,0.5)]">인생 명언</span>
          </motion.button>

          <motion.button
            onClick={() => setActiveModal('lotto')}
            className="group px-8 py-6 text-lg bg-glass backdrop-blur-lg border-2 border-glass-border rounded-2xl text-white cursor-pointer min-w-[180px] shadow-lg md:rotate-3"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            whileHover={{ y: -8, backgroundColor: 'rgba(255,255,255,0.22)', borderColor: 'rgba(255,255,255,0.5)', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}
          >
            <Clover className="mx-auto mb-3 opacity-80 group-hover:opacity-100 transition-opacity" size={32} />
            <span className="drop-shadow-[1px_1px_4px_rgba(0,0,0,0.5)]">행운의 로또</span>
          </motion.button>
        </div>
      </div>

      {/* 모달들 */}
      <AnimatePresence>
        {activeModal === 'weather' && (
          <WeatherMenu onClose={() => setActiveModal(null)} />
        )}
        {activeModal === 'quotes' && (
          <QuotesMenu onClose={() => setActiveModal(null)} />
        )}
        {activeModal === 'lotto' && (
          <LottoMenu onClose={() => setActiveModal(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
