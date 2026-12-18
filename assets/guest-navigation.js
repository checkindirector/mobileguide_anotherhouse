(() => {
  'use strict';

  const total=window.ANOTHER_HOUSE_TOURS.places.length;
  const icons = {home:'<path d="m3 10 9-7 9 7v10H3Z"/><path d="M9 20v-7h6v7"/>',gallery:'<rect x="3" y="3" width="18" height="18" rx="1"/><path d="m3 16 6-6 5 5 3-3 4 4"/><circle cx="16" cy="8" r="1"/>',guide:'<path d="M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3Z"/><path d="M12 6v16M6 8h3M15 8h3M6 12h3M15 12h3"/>',nearby:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',book:'<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 2v6M16 2v6M8 14h3M13 17h3"/>',checkin:'<path d="M13 3h8v18h-8M3 12h13m-4-4 4 4-4 4"/>',wifi:'<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8 16a6 6 0 0 1 8 0"/><circle cx="12" cy="20" r="1"/>',transport:'<rect x="5" y="2" width="14" height="17" rx="4"/><path d="M5 10h14M9 19l-3 3M15 19l3 3"/><path d="M8 15h1M15 15h1"/>',appliances:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',tours:'<path d="m3 4 6-2 6 3 6-2v17l-6 2-6-3-6 2Z"/><path d="M9 2v17M15 5v17"/>'};
  const icon = key => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>';
  const labels = {
    ko: {
      tabs:['홈','공간','투숙 가이드','로컬 추천','예약하기'],
      nav:'빠른 메뉴', pick:'예약 플랫폼을 선택하세요.', direction:'어디로 가시나요?',
      from:'공항에서 숙소로', to:'숙소에서 공항으로', airport:'인천·김포공항',
      check:['짐 보관','체크인','체크아웃'], more:'이용 안내', back:'객실·시설 안내', local:'로컬 추천',
      items:[
        ['홈','어나더하우스 한눈에 보기'],['객실 둘러보기','객실·공용 공간·욕실 사진'],
        ['공항 교통편','인천·김포공항 왕복 경로 비교'],['숙소 찾아오기','주소·지하철 출구·입구 사진'],
        ['체크인·체크아웃·짐 보관','입실·퇴실 절차와 짐 보관 장소'],['와이파이','네트워크 연결과 비밀번호'],
        ['객실·시설 안내','객실·주방·비품·세탁·쓰레기·이용 규칙'],
        ['맛집·카페','숙소 주변 식당과 카페'],['관광지·추천 코스','서울 명소 '+total+'곳과 산책 코스']
      ]
    },
    en: {
      tabs:['Home','Spaces','Stay guide','Explore','Book'],
      nav:'Quick links', pick:'Choose a booking platform.', direction:'Which way are you going?',
      from:'Airport to Another House', to:'Another House to airport', airport:'Incheon & Gimpo airports',
      check:['Luggage','Check-in','Check-out'], more:'Stay information', back:'Rooms & facilities',local:'Explore',
      items:[
        ['Home','Another House at a glance'],['Room gallery','Rooms, shared spaces and bathrooms'],
        ['Airport transfers','Compare routes to and from Incheon and Gimpo'],['Find us','Address, subway exit and entrance photos'],
        ['Check-in, check-out & luggage','Arrival, departure and luggage storage'],['Wi-Fi','Network and password'],
        ['Rooms & facilities','Kitchen, amenities, laundry, waste and house rules'],
        ['Food & cafés','Where to eat and drink nearby'],['Sights & walks',total+' sights and walking routes in Seoul']
      ]
    },
    ja: {
      tabs:['ホーム','館内','宿泊ガイド','周辺情報','予約'],
      nav:'クイックメニュー', pick:'予約サイトをお選びください。', direction:'どちらへ向かいますか？',
      from:'空港から宿へ', to:'宿から空港へ', airport:'仁川・金浦空港',
      check:['荷物預かり','チェックイン','チェックアウト'], more:'ご利用案内', back:'客室・設備案内',local:'周辺情報',
      items:[
        ['ホーム','アナザーハウスのご紹介'],['客室を見る','客室・共用スペース・浴室の写真'],
        ['空港アクセス','仁川・金浦空港との往復ルート'],['宿への行き方','住所・地下鉄の出口・入口の写真'],
        ['チェックイン・アウトと荷物預かり','入退室の手順と荷物の保管場所'],['Wi-Fi','接続方法とパスワード'],
        ['客室・設備案内','キッチン・備品・洗濯・ごみ・宿泊ルール'],
        ['グルメ・カフェ','近くの飲食店とカフェ'],['観光・おすすめコース','ソウルの名所'+total+'か所と散策ルート']
      ]
    },
    zh: {
      tabs:['首页','空间','入住指南','周边推荐','预订'],
      nav:'快捷菜单', pick:'请选择预订平台。', direction:'您要去哪里？',
      from:'从机场到住宿', to:'从住宿到机场', airport:'仁川、金浦机场',
      check:['行李寄存','入住','退房'], more:'住宿信息', back:'客房与设施',local:'周边推荐',
      items:[
        ['首页','了解 Another House'],['客房照片','客房、公共空间和浴室'],
        ['机场交通','仁川及金浦机场往返路线'],['如何到达','地址、地铁出口和入口照片'],
        ['入住、退房与行李寄存','入住和退房流程及行李寄存处'],['无线网络','连接方式和密码'],
        ['客房与设施','厨房、用品、洗衣、垃圾分类及住宿规定'],
        ['美食与咖啡馆','附近的餐厅和咖啡馆'],['景点与推荐路线','首尔'+total+'处景点与散步路线']
      ]
    },
    'zh-TW': {
      tabs:['首頁','空間','入住指南','周邊推薦','預訂'],
      nav:'快捷選單', pick:'請選擇訂房平台。', direction:'您要去哪裡？',
      from:'從機場到住宿', to:'從住宿到機場', airport:'仁川、金浦機場',
      check:['行李寄放','入住','退房'], more:'住宿資訊', back:'客房與設施',local:'周邊推薦',
      items:[
        ['首頁','認識 Another House'],['客房照片','客房、公共空間與浴室'],
        ['機場交通','仁川及金浦機場往返路線'],['如何抵達','地址、地鐵出口與入口照片'],
        ['入住、退房與行李寄放','入住與退房流程及行李寄放處'],['無線網路','連線方式與密碼'],
        ['客房與設施','廚房、備品、洗衣、垃圾分類及住宿規定'],
        ['美食與咖啡廳','附近的餐廳與咖啡廳'],['景點與推薦路線','首爾'+total+'處景點與散步路線']
      ]
    }
  };
  const menu = ['home','gallery','airport-transfers','transport','checkin','wifi','appliances','restaurants','tours'];
  const tabs = ['home','gallery','guidebook','restaurants','booking'];
  const symbols = ['home','gallery','transport','transport','checkin','wifi','appliances','nearby','tours'];
  const tabIcons = ['home','gallery','guide','nearby','book'];
  const airportPages = ['airport','airport-departure'];
  const facilityPages = ['laundry','trash','rules'];

  function path(language, page) {
    const home = window.ANOTHER_HOUSE_SEARCH[language].path;
    if (page === 'home') return home;
    if (page === 'tours') return home.replace(/\/$/, '') + '/tours';
    return home + '?page=' + encodeURIComponent(page);
  }

  function mark(document, page) {
    const current = airportPages.includes(page) ? 'airport-transfers' : facilityPages.includes(page) ? 'appliances' : page;
    const tab = current === 'tours' ? 'restaurants' : tabs.includes(current) ? current : 'guidebook';
    for (const el of document.querySelectorAll('#menuPanel .menu-link, .bottom .tab')) {
      const on = el.dataset.go === (el.classList.contains('tab') ? tab : current);
      el.classList.toggle('active', el.classList.contains('tab') && on);
      if (on) el.setAttribute('aria-current','page');
      else el.removeAttribute('aria-current');
    }
  }

  function render(document, language) {
    const $ = selector => document.querySelector(selector);
    const l = labels[language];
    const link = (page,body,cls,extra='') =>
      '<a class="'+cls+'" data-go="'+page+'" data-nav href="'+path(language,page)+'"'+extra+'>'+body+'</a>';
    const row = (page,i,cls) => {
      const [name,description] = l.items[i];
      return link(page, '<span class="menu-icon">'+icon(symbols[i])+'</span><span class="menu-copy"><strong>'+name+'</strong><small>'+description+'</small></span><i aria-hidden="true"></i>',cls);
    };
    $('#menuPanel .menu-nav').innerHTML = menu.map((p,i)=>row(p,i,'menu-link')).join('');
    $('.bottom').setAttribute('aria-label',l.nav);
    $('.bottom').innerHTML = tabs.map((p,i)=>link(p,icon(tabIcons[i])+'<span>'+l.tabs[i]+'</span>','tab')).join('');
    $('#stayDirectory').innerHTML = menu.slice(2,7).map((p,i)=>row(p,i+2,'stay-row')).join('');
    $('#guidebookTitle').textContent = l.tabs[2];
    $('#bookingTitle').textContent = l.tabs[4];
    $('#bookingSummary').textContent = l.pick;
    $('#bookingOptions').setAttribute('aria-label', l.tabs[4]);
    $('#airportChoiceTitle').textContent = l.items[2][0];
    $('#airportQuestion').textContent = l.direction;
    $('#airportTitle').textContent = l.from;
    $('#airportChoices').innerHTML = airportPages.map((p,i)=>link(p,
      '<span>'+icon('transport')+'</span><span><strong>'+(i ? l.to : l.from)+'</strong><small>'+l.airport+'</small></span><i aria-hidden="true">→</i>','trip-link')).join('');
    for (const el of document.querySelectorAll('[data-back-airport]')) {
      el.innerHTML = link('airport-transfers','← '+l.items[2][0],'up-link');
    }
    for (const el of document.querySelectorAll('[data-back-facilities]')) {
      el.innerHTML = link('appliances','← '+l.back,'up-link');
    }
    for (const el of document.querySelectorAll('.local-tabs')) {
      const page = el.closest('.screen').dataset.screen;
      el.setAttribute('aria-label',l.local);
      el.innerHTML = menu.slice(7).map((p,i)=>link(p,l.items[7+i][0],'local-link',p===page?' aria-current="page"':'')).join('');
    }
    mark(document,document.querySelector('.screen.active').dataset.screen);
  }

  window.AnotherNavigation = {path, mark, render, labels};
})();
