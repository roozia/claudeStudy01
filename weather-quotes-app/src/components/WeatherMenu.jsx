import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { X, MapPin, Search, ShoppingBag, ExternalLink } from 'lucide-react';
import { convertToGrid, getShoppingRecommendation, getCoupangSearchUrl } from '../utils/gridConverter';

function WeatherMenu({ onClose }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  const [selectedLat, setSelectedLat] = useState(null);
  const [selectedLng, setSelectedLng] = useState(null);
  const [weatherDate, setWeatherDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [weatherTime, setWeatherTime] = useState('12:00');
  const [loading, setLoading] = useState(false);
  const [weather, setWeather] = useState(null);
  const [forecasts, setForecasts] = useState([]);
  const [error, setError] = useState('');
  const [addressQuery, setAddressQuery] = useState('');
  const [addressError, setAddressError] = useState('');

  const initMap = useCallback(() => {
    if (mapInstanceRef.current || !mapRef.current) return;
    if (typeof naver === 'undefined' || !naver.maps) return;

    const map = new naver.maps.Map(mapRef.current, {
      center: new naver.maps.LatLng(37.5665, 126.9780),
      zoom: 10,
    });

    naver.maps.Event.addListener(map, 'click', (e) => {
      const lat = e.coord.lat();
      const lng = e.coord.lng();
      setSelectedLat(lat);
      setSelectedLng(lng);
      if (markerRef.current) {
        markerRef.current.setPosition(e.coord);
      } else {
        markerRef.current = new naver.maps.Marker({
          position: e.coord,
          map: map,
        });
      }
    });

    mapInstanceRef.current = map;
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      initMap();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.refresh();
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [initMap]);

  const moveToPosition = (lat, lng) => {
    const coord = new naver.maps.LatLng(lat, lng);
    setSelectedLat(lat);
    setSelectedLng(lng);
    mapInstanceRef.current.setCenter(coord);
    mapInstanceRef.current.setZoom(14);
    if (markerRef.current) {
      markerRef.current.setPosition(coord);
    } else {
      markerRef.current = new naver.maps.Marker({
        position: coord,
        map: mapInstanceRef.current,
      });
    }
  };

  const searchAddress = () => {
    if (!addressQuery.trim()) return;
    setAddressError('');

    if (typeof naver === 'undefined' || !naver.maps?.Service?.geocode) {
      setAddressError('주소 검색 서비스를 사용할 수 없습니다.');
      return;
    }

    naver.maps.Service.geocode({ query: addressQuery }, (status, response) => {
      if (status !== naver.maps.Service.Status.OK) {
        setAddressError('주소를 찾을 수 없습니다.');
        return;
      }
      const addresses = response.v2?.addresses;
      if (!addresses || addresses.length === 0) {
        setAddressError('검색 결과가 없습니다.');
        return;
      }
      const result = addresses[0];
      moveToPosition(parseFloat(result.y), parseFloat(result.x));
    });
  };

  const fetchWeather = async () => {
    if (!weatherDate || !weatherTime) {
      setError('날짜와 시간을 선택해주세요.');
      return;
    }
    if (selectedLat === null || selectedLng === null) {
      setError('지도에서 위치를 선택해주세요.');
      return;
    }

    setLoading(true);
    setError('');
    setWeather(null);
    setForecasts([]);

    try {
      const grid = convertToGrid(selectedLat, selectedLng);
      const baseDate = weatherDate.replace(/-/g, '');
      const hour = parseInt(weatherTime.split(':')[0]);

      const baseTimes = [2, 5, 8, 11, 14, 17, 20, 23];
      let baseTime = '0200';
      for (let i = baseTimes.length - 1; i >= 0; i--) {
        if (hour >= baseTimes[i]) {
          baseTime = String(baseTimes[i]).padStart(2, '0') + '00';
          break;
        }
      }

      const url = `/api/weather?baseDate=${baseDate}&baseTime=${baseTime}&nx=${grid.nx}&ny=${grid.ny}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.response?.header?.resultCode !== '00') {
        throw new Error(data.response?.header?.resultMsg || 'API 오류');
      }

      const items = data.response?.body?.items?.item || [];

      const parseSky = (v) => {
        const c = parseInt(v);
        if (c === 1) return { text: '맑음', emoji: '☀️' };
        if (c === 3) return { text: '구름많음', emoji: '⛅' };
        return { text: '흐림', emoji: '☁️' };
      };
      const parsePty = (v) => {
        const c = parseInt(v);
        if (c === 0) return null;
        if (c === 1) return { text: '비', emoji: '🌧️' };
        if (c === 2) return { text: '비/눈', emoji: '🌨️' };
        if (c === 3) return { text: '눈', emoji: '❄️' };
        if (c === 4) return { text: '소나기', emoji: '🌦️' };
        return null;
      };

      // 시간대별로 그룹핑
      const slotMap = {};
      items.forEach((item) => {
        const key = `${item.fcstDate}${item.fcstTime}`;
        if (!slotMap[key]) slotMap[key] = { date: item.fcstDate, time: item.fcstTime };
        if (item.category === 'TMP') slotMap[key].temp = item.fcstValue;
        if (item.category === 'SKY') slotMap[key].sky = parseSky(item.fcstValue);
        if (item.category === 'PTY') slotMap[key].pty = parsePty(item.fcstValue);
        if (item.category === 'REH') slotMap[key].reh = item.fcstValue;
        if (item.category === 'WSD') slotMap[key].wsd = item.fcstValue;
        if (item.category === 'POP') slotMap[key].pop = item.fcstValue;
      });

      const sortedSlots = Object.values(slotMap)
        .filter((s) => s.temp)
        .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));

      // 선택 시간과 가장 가까운 슬롯을 현재 날씨로
      const targetKey = `${baseDate}${String(hour).padStart(2, '0')}00`;
      let currentIdx = 0;
      for (let i = 0; i < sortedSlots.length; i++) {
        if (`${sortedSlots[i].date}${sortedSlots[i].time}` >= targetKey) {
          currentIdx = i;
          break;
        }
      }

      const cur = sortedSlots[currentIdx];
      setWeather({
        grid,
        baseDate,
        temp: cur?.temp ?? null,
        sky: cur?.pty ? cur.pty.text : (cur?.sky?.text ?? '-'),
        pty: cur?.pty ? cur.pty.text : '없음',
        reh: cur?.reh ? cur.reh + '%' : '-',
        wsd: cur?.wsd ? cur.wsd + 'm/s' : '-',
        recommendation: cur?.temp ? getShoppingRecommendation(cur.temp) : null,
      });
      setForecasts(sortedSlots.slice(currentIdx + 1, currentIdx + 7));
    } catch (err) {
      setError(`날씨 정보를 가져오는데 실패했습니다: ${err.message}`);
    } finally {
      setLoading(false);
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
        className="bg-dark-card rounded-2xl p-6 md:p-8 max-w-[900px] w-[92%] max-h-[90vh] overflow-y-auto text-white relative shadow-2xl"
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

        <h2 className="text-center text-2xl font-light mb-6">날씨 & 쇼핑 추천</h2>

        {/* 날짜/시간 입력 */}
        <div className="flex gap-4 mb-5 flex-wrap justify-center">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-gray-400">날짜</label>
            <input
              type="date"
              value={weatherDate}
              onChange={(e) => setWeatherDate(e.target.value)}
              className="px-4 py-3 border border-gray-600 rounded-lg bg-gray-800 text-white focus:outline-none focus:border-accent"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-gray-400">시간</label>
            <input
              type="time"
              value={weatherTime}
              onChange={(e) => setWeatherTime(e.target.value)}
              className="px-4 py-3 border border-gray-600 rounded-lg bg-gray-800 text-white focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        {/* 주소 검색 */}
        <div className="mb-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={addressQuery}
              onChange={(e) => setAddressQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchAddress()}
              placeholder="주소를 입력하세요 (예: 서울시 강남구)"
              className="flex-1 px-4 py-3 border border-gray-600 rounded-lg bg-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-accent"
            />
            <button
              onClick={searchAddress}
              className="px-5 py-3 bg-accent rounded-lg text-white hover:opacity-90 transition-opacity cursor-pointer flex items-center gap-1"
            >
              <Search size={18} />
            </button>
          </div>
          {addressError && (
            <p className="mt-1.5 text-sm text-red-400">{addressError}</p>
          )}
        </div>

        {/* 지도 안내 */}
        <p className="text-center text-sm text-gray-400 mb-3 flex items-center justify-center gap-2">
          <MapPin size={16} />
          지도를 클릭하여 위치를 선택하세요
        </p>

        {/* 네이버 지도 */}
        <div
          ref={mapRef}
          className="w-full h-[400px] md:h-[500px] rounded-xl mb-4 bg-gray-700"
        />

        {/* 선택된 좌표 */}
        {selectedLat !== null && (
          <motion.div
            className="text-center p-3 bg-accent/20 rounded-lg mb-4 text-sm"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            선택 위치: 위도 {selectedLat.toFixed(4)}, 경도 {selectedLng.toFixed(4)}
          </motion.div>
        )}

        {/* 조회 버튼 */}
        <button
          onClick={fetchWeather}
          disabled={loading}
          className="w-full py-3.5 text-lg font-medium bg-gradient-to-r from-accent to-accent-end rounded-xl text-white cursor-pointer transition-all hover:opacity-90 hover:-translate-y-0.5 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
        >
          <Search size={20} />
          {loading ? '조회 중...' : '날씨 조회'}
        </button>

        {/* 에러 */}
        {error && (
          <motion.div
            className="mt-4 p-4 bg-red-500/10 text-red-400 rounded-lg text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {error}
          </motion.div>
        )}

        {/* 날씨 결과 */}
        {weather && (
          <motion.div
            className="mt-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* 날씨 정보 카드 */}
            <div className="p-6 bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl text-center">
              <h3 className="text-lg mb-1 text-gray-300">
                격자 좌표: ({weather.grid.nx}, {weather.grid.ny})
              </h3>
              <div className="text-5xl font-bold my-3">
                {weather.temp !== null ? `${weather.temp}°C` : '-'}
              </div>
              <div className="flex justify-center gap-3 flex-wrap mt-4">
                <span className="px-4 py-2 bg-white/10 rounded-full text-sm">하늘: {weather.sky}</span>
                <span className="px-4 py-2 bg-white/10 rounded-full text-sm">강수: {weather.pty}</span>
                <span className="px-4 py-2 bg-white/10 rounded-full text-sm">습도: {weather.reh}</span>
                <span className="px-4 py-2 bg-white/10 rounded-full text-sm">풍속: {weather.wsd}</span>
              </div>
            </div>

            {/* 시간별 예보 */}
            {forecasts.length > 0 && (
              <motion.div
                className="mt-5 p-5 bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <h3 className="text-sm text-gray-400 mb-4">시간별 예보</h3>
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {forecasts.map((slot) => {
                    const isNextDay = slot.date !== weather.baseDate;
                    const timeLabel = `${slot.time.slice(0, 2)}:00`;
                    const dateLabel = isNextDay
                      ? `${slot.date.slice(4, 6)}/${slot.date.slice(6, 8)}`
                      : '오늘';
                    const emoji = slot.pty ? slot.pty.emoji : (slot.sky?.emoji ?? '🌤️');
                    return (
                      <div
                        key={`${slot.date}${slot.time}`}
                        className="flex flex-col items-center gap-1.5 min-w-[64px] p-3 bg-white/5 rounded-xl text-center"
                      >
                        <span className="text-xs text-gray-400">{dateLabel}</span>
                        <span className="text-xs text-gray-300">{timeLabel}</span>
                        <span className="text-2xl">{emoji}</span>
                        <span className="text-sm font-semibold">{slot.temp}°</span>
                        {slot.pop && parseInt(slot.pop) > 0 && (
                          <span className="text-xs text-blue-400">{slot.pop}%</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* 쇼핑 추천 */}
            {weather.recommendation && (
              <motion.div
                className="mt-5 p-6 bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1a] rounded-2xl"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h3 className="text-lg mb-4 flex items-center justify-center gap-2">
                  <ShoppingBag size={20} />
                  {weather.recommendation.emoji} {weather.recommendation.label} 쇼핑 추천
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {weather.recommendation.items.map((item) => (
                    <a
                      key={item.keyword}
                      href={getCoupangSearchUrl(item.keyword)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center justify-between p-3 bg-gradient-to-r ${weather.recommendation.color} rounded-xl text-white text-sm font-medium hover:scale-105 transition-transform no-underline`}
                    >
                      {item.name}
                      <ExternalLink size={14} />
                    </a>
                  ))}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}

export default WeatherMenu;
