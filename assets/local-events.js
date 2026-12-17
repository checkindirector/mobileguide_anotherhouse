// Select major citywide festivals only. The previous Winter Festa's daily attendance
// compares events of different lengths. 2025 Seoul Winter Festa report, table on p. 7:
// https://culture.seoul.go.kr/culture/cmmn/file/fileDown.do?atchFileId=11e0e675e01d4dca98ca05c1953d4b99&bbsId=&fileSn=2&menuNo=200051#page=7
// Dates and special hours: https://news.seoul.go.kr/culture/archives/535603
(() => {
  'use strict';
  const labels = (ko, en, ja, zh, tw) => ({ko, en, ja, zh, 'zh-TW':tw});
  const eve = '2026-12-31';
  const countdown = labels('새해맞이 카운트다운','New Year’s countdown','新年カウントダウン','跨年倒计时','跨年倒數');
  const events = [
    {
      id:'market', dailyVisitors:178567, start:'2026-12-11', end:'2027-01-10',
      title:labels('광화문 마켓','Gwanghwamun Market','光化門マーケット','光化门市集','光化門市集'),
      category:labels('겨울 마켓','Winter market','冬のマーケット','冬日市集','冬季市集'),
      venue:labels('광화문광장 남측','South end of Gwanghwamun Square','光化門広場南側','光化门广场南侧','光化門廣場南側'),
      note:labels('대형 트리와 산타마을','Giant tree and Santa’s Village','大きなツリーとサンタ村','巨型圣诞树与圣诞村','巨型耶誕樹與耶誕村'),
      url:'https://festival.seoul.go.kr/festival/main/festivalView.do?festacode=984',
      destination:'광화문광장, 서울특별시 종로구 세종대로 172',
      sessions(date, day) {
        const weekend = day === 5 || day === 6;
        return [['17:30',date === eve ? '00:30' : weekend ? '22:30' : '22:00']];
      }
    },
    {
      id:'lantern', dailyVisitors:135998, start:'2026-12-11', end:'2027-01-31',
      title:labels('서울빛초롱축제','Seoul Lantern Festival','ソウルランタンフェスティバル','首尔灯笼节','首爾燈籠節'),
      category:labels('빛 축제','Light festival','光の祭典','灯光节','燈光節'),
      venue:labels('청계천','Cheonggyecheon Stream','清渓川','清溪川','清溪川'),
      note:labels('청계광장 분수대부터 삼일교까지','Cheonggye Plaza fountain to Samil Bridge','清渓広場の噴水から三一橋まで','清溪广场喷泉至三一桥','清溪廣場噴泉至三一橋'),
      url:'https://festival.seoul.go.kr/festival/main/festivalView.do?festacode=983',
      destination:'청계광장, 서울특별시 중구 태평로1가',
      sessions:() => [['18:00','23:00']]
    },
    {
      id:'gate', dailyVisitors:131168, start:'2026-12-11', end:'2027-01-10',
      title:labels('서울라이트 광화문','Seoul Light Gwanghwamun','ソウルライト光化門','首尔之光·光化门','首爾之光・光化門'),
      category:labels('미디어아트','Media art','メディアアート','光影艺术','光影藝術'),
      venue:labels('광화문광장 북측','North end of Gwanghwamun Square','光化門広場北側','光化门广场北侧','光化門廣場北側'),
      note:labels('광화문 외벽 상영은 1월 3일까지','Gate projections through Jan 3','光化門への映像投影は1月3日まで','城门投影至1月3日','城門投影至 1 月 3 日'),
      url:'https://news.seoul.go.kr/culture/archives/535691',
      destination:'광화문, 서울특별시 종로구 사직로 161',
      sessions(date) {
        if (date === eve) return [['18:00','22:00'],['22:00','00:30',countdown]];
        if (date > '2027-01-03') return [['18:00','23:00',labels('빛 조형물 전시','Light installations','光のインスタレーション','灯光装置展','燈光裝置展')]];
        return [['18:00','23:00']];
      }
    },
    {
      id:'ddp', dailyVisitors:57026, start:'2026-12-17', end:'2026-12-31',
      title:labels('서울라이트 DDP 2026 겨울','Seoul Light DDP Winter 2026','ソウルライトDDP 2026 冬','首尔之光 DDP 2026 冬季','首爾之光 DDP 2026 冬季'),
      category:labels('미디어아트','Media art','メディアアート','光影秀','光影秀'),
      venue:labels('DDP 어울림광장','DDP Oullim Square','DDP オウリム広場','DDP 和谐广场','DDP 和諧廣場'),
      note:labels('30분 간격 상영','Shows every 30 min','30分ごとに上映','每30分钟一场','每30分鐘一場'),
      url:'https://festival.seoul.go.kr/festival/main/festivalView.do?festacode=452',
      destination:'동대문디자인플라자, 서울특별시 중구 을지로 281',
      // Main show and countdown: https://mediahub.seoul.go.kr/archives/2020369
      sessions(date, day) {
        if (date === eve) return [['18:00','22:00'],['23:00','01:00',countdown]];
        const extended = day === 5 || day === 6 || date === '2026-12-24';
        return [['18:00',extended ? '23:00' : '22:00']];
      }
    }
  ].sort((a,b) => b.dailyVisitors - a.dailyVisitors);

  // Include an overnight show until it ends. A closed event keeps its rank with its next date.
  function schedule(now = Date.now()) {
    const seoul = new Date(now + 9 * 3600000);
    const stamp = seoul.toISOString().slice(0,16);
    const today = stamp.slice(0,10);
    const cards = [];
    for (const event of events) {
      if (today < event.start) continue;
      for (const offset of [-1,0,1]) {
        const day = new Date(seoul.getTime() + offset * 86400000);
        const date = day.toISOString().slice(0,10);
        if (date < event.start || date > event.end) continue;
        const nextDay = new Date(day.getTime()+86400000).toISOString().slice(0,10);
        const sessions = event.sessions(date,day.getUTCDay()).map(([open,close,note]) => ({
          open,close,note,closeDate: close < open ? nextDay : date
        })).filter(s => s.closeDate + 'T' + s.close > stamp);
        if (!sessions.length) continue;
        cards.push({...event,date,offset,sessions,note:sessions[0].note || event.note});
        break;
      }
    }
    return cards;
  }
  window.anotherHouseEvents = {schedule};
})();
