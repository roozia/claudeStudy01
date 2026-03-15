/**
 * 위경도 -> 기상청 격자 좌표 변환 (Lambert Conformal Conic Projection)
 * 기상청 동네예보 API에서 사용하는 격자 좌표(nx, ny)로 변환합니다.
 */
export function convertToGrid(lat, lng) {
  const RE = 6371.00877;
  const GRID = 5.0;
  const SLAT1 = 30.0;
  const SLAT2 = 60.0;
  const OLON = 126.0;
  const OLAT = 38.0;
  const XO = 43;
  const YO = 136;

  const DEGRAD = Math.PI / 180.0;

  const re = RE / GRID;
  const slat1 = SLAT1 * DEGRAD;
  const slat2 = SLAT2 * DEGRAD;
  const olon = OLON * DEGRAD;
  const olat = OLAT * DEGRAD;

  let sn = Math.tan(Math.PI * 0.25 + slat2 * 0.5) / Math.tan(Math.PI * 0.25 + slat1 * 0.5);
  sn = Math.log(Math.cos(slat1) / Math.cos(slat2)) / Math.log(sn);
  let sf = Math.tan(Math.PI * 0.25 + slat1 * 0.5);
  sf = Math.pow(sf, sn) * Math.cos(slat1) / sn;
  let ro = Math.tan(Math.PI * 0.25 + olat * 0.5);
  ro = re * sf / Math.pow(ro, sn);

  let ra = Math.tan(Math.PI * 0.25 + lat * DEGRAD * 0.5);
  ra = re * sf / Math.pow(ra, sn);
  let theta = lng * DEGRAD - olon;
  if (theta > Math.PI) theta -= 2.0 * Math.PI;
  if (theta < -Math.PI) theta += 2.0 * Math.PI;
  theta *= sn;

  const x = Math.floor(ra * Math.sin(theta) + XO + 0.5);
  const y = Math.floor(ro - ra * Math.cos(theta) + YO + 0.5);

  return { nx: x, ny: y };
}

/**
 * 기온에 따른 쇼핑 추천 카테고리 및 키워드
 */
export function getShoppingRecommendation(temp) {
  const tempNum = parseFloat(temp);

  if (tempNum >= 28) {
    return {
      category: 'Hot',
      emoji: '🔥',
      label: '무더운 날씨',
      color: 'from-red-500 to-orange-500',
      items: [
        { name: '휴대용 선풍기', keyword: '휴대용선풍기' },
        { name: '냉감 의류', keyword: '냉감티셔츠' },
        { name: '아이스텀블러', keyword: '아이스텀블러' },
        { name: '자외선차단제', keyword: '선크림' },
      ],
    };
  } else if (tempNum >= 20) {
    return {
      category: 'Warm',
      emoji: '☀️',
      label: '따뜻한 날씨',
      color: 'from-yellow-400 to-orange-400',
      items: [
        { name: '반팔 티셔츠', keyword: '반팔티셔츠' },
        { name: '선글라스', keyword: '선글라스' },
        { name: '스니커즈', keyword: '스니커즈' },
        { name: '캡모자', keyword: '캡모자' },
      ],
    };
  } else if (tempNum >= 10) {
    return {
      category: 'Cool',
      emoji: '🍂',
      label: '선선한 날씨',
      color: 'from-emerald-500 to-teal-500',
      items: [
        { name: '가디건', keyword: '가디건' },
        { name: '니트', keyword: '니트' },
        { name: '긴바지', keyword: '슬랙스' },
        { name: '가을자켓', keyword: '가을자켓' },
      ],
    };
  } else {
    return {
      category: 'Cold',
      emoji: '❄️',
      label: '추운 날씨',
      color: 'from-blue-500 to-indigo-500',
      items: [
        { name: '패딩', keyword: '패딩점퍼' },
        { name: '히트텍', keyword: '히트텍' },
        { name: '장갑', keyword: '겨울장갑' },
        { name: '목도리', keyword: '머플러목도리' },
      ],
    };
  }
}

/**
 * 쿠팡 검색 URL 생성
 */
export function getCoupangSearchUrl(keyword) {
  return `https://www.coupang.com/np/search?q=${encodeURIComponent(keyword)}`;
}
