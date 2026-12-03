const { normalizeGuestLanguage, propertyQuestionHint, hasMultipleGuestQuestions } = require('./guest-language.cjs');
const inventory = require('../assets/amenity-inventory.js');

// Facts from 어나더 요약 D12, D14, D17:D19, D31, and D43.
const TEXT = {
  ko: {
    beforeLeaving: '공용공간에서 사용한 물품은 제자리에 놓고, 객실 쓰레기는 공용주방 쓰레기통에 분리배출해주세요. 퇴실 시 숙소 출입문도 꼭 닫아주세요.',
    roomTowels: '객실에 수건이 비치되어 있습니다.',
    towelCount: '1인당 제공 수량은 운영 매뉴얼에 명시되어 있지 않습니다.',
    towels: '수건이 부족하면 공용주방 냉장고 옆 GUEST BOX 또는 샤워실 선반에서 여분을 이용해주세요. 사용한 수건은 샤워실 앞 바구니에 넣어주세요.',
    freeDrying: '공용 라운지의 건조기 겸용 세탁기는 무료로 이용하실 수 있고, 세탁세제와 섬유 유연제도 제공됩니다.',
    parking: '건물 내 주차장은 없습니다. 인근 동대문 관광호텔 유료주차장을 이용하실 수 있습니다. 주차 시 “선일빌딩 방문”이라고 말씀해주세요. 하루 요금은 약 20,000원이며 이용 전 현장에 확인해주세요.',
    parcel: '숙소는 무인 운영으로 택배를 대신 받아드리기 어렵습니다. 택배가 엘리베이터 앞이나 문 앞에 놓이면 분실 위험이 있으니 직접 수령하거나 위탁수령 서비스를 이용해주세요.',
    iron: '의류용 다리미의 비치 여부는 확인되지 않습니다. 헤어고데기는 공용주방 냉장고 옆 GUEST BOX에 있습니다.',
    kitchenFloor: '공용주방은 숙소 안 라운지에 있습니다. 운영 매뉴얼에는 공용주방의 층수가 따로 명시되어 있지 않습니다.'
  },
  en: {
    beforeLeaving: 'Return items used in shared spaces to their places, and sort the trash from your room in the shared kitchen bins. Make sure the property entrance door is closed when you leave.',
    roomTowels: 'Towels are provided in the room.',
    towelCount: 'The property guide does not specify a number per guest.',
    towels: 'Spare towels are in the GUEST BOX beside the kitchen refrigerator or on the shower-room shelf. Put used towels in the basket outside the showers.',
    freeDrying: 'The washer-dryer in the shared lounge is free to use. Laundry detergent and fabric softener are provided.',
    parking: 'There is no on-site parking. You can use the nearby paid Dongdaemun Hotel car park. Tell the attendant you are visiting Sunil Building. The daily rate is about KRW 20,000. Please confirm the rate on site before parking.',
    parcel: 'The property is unmanned and cannot accept parcels for you. Parcels may be left by the lift or at the door, where they could be lost. Please receive them in person or use a parcel-acceptance service.',
    iron: 'The property guide does not confirm whether a clothes iron is available. A hair straightener is available in the GUEST BOX beside the shared-kitchen refrigerator.',
    kitchenFloor: 'The shared kitchen is in the lounge inside the property. The operating guide does not list a separate floor for the kitchen.'
  },
  ja: {
    beforeLeaving: '共用スペースで使った物は元の場所に戻し、客室のごみは共用キッチンのごみ箱で分別してください。退館時は宿の入口ドアをしっかり閉めてください。',
    roomTowels: '客室にはタオルを用意しています。',
    towelCount: 'お一人あたりの枚数は宿の案内に記載されていません。',
    towels: '予備のタオルは共用キッチンの冷蔵庫横のGUEST BOX、またはシャワー室の棚にあります。使用済みのタオルはシャワー室前のかごに入れてください。',
    freeDrying: '共用ラウンジの洗濯乾燥機は無料でご利用いただけます。洗濯洗剤と柔軟剤も用意しています。',
    parking: '建物内に駐車場はありません。近くの東大門ホテルの有料駐車場をご利用いただけます。駐車時は「ソニルビルを訪問します」とお伝えください。1日約20,000ウォンで、ご利用前に現地で料金をご確認ください。',
    parcel: '宿は無人運営のため、宅配便を代理で受け取ることはできません。荷物がエレベーター前や入口の前に置かれると紛失のおそれがあるため、ご自身で受け取るか、受取代行サービスをご利用ください。',
    iron: '衣類用アイロンの有無は宿の案内では確認できません。ヘアアイロンは共用キッチンの冷蔵庫横のGUEST BOXにあります。',
    kitchenFloor: '共用キッチンは宿のラウンジにあります。案内には共用キッチンの階数は別途記載されていません。'
  },
  zh: {
    beforeLeaving: '请把在公共区域使用过的物品放回原处，并将客房垃圾在公共厨房的垃圾桶内分类投放。离开时请确认住宿入口门已关好。',
    roomTowels: '客房备有毛巾。',
    towelCount: '住宿指南未注明每位住客的供应数量。',
    towels: '备用毛巾在公共厨房冰箱旁的 GUEST BOX 或淋浴间的架子上。请将用过的毛巾放进淋浴间外的篮子。',
    freeDrying: '公共休息区的洗烘一体机可免费使用，并提供洗衣液和柔顺剂。',
    parking: '楼内没有停车场。您可以使用附近东大门酒店的付费停车场。停车时请告知工作人员您要前往 Sunil 大厦。每日约 20,000 韩元，请在使用前现场确认。',
    parcel: '住宿为无人运营，无法代收快递。快递可能被放在电梯前或门口，存在遗失风险，请本人接收或使用代收服务。',
    iron: '住宿指南未确认是否备有衣物熨斗。直发器放在公共厨房冰箱旁的 GUEST BOX。',
    kitchenFloor: '公共厨房设在住宿内的休息区。住宿指南未单独标明公共厨房的楼层。'
  },
  'zh-TW': {
    beforeLeaving: '請把在公共區域使用過的物品放回原處，並將客房垃圾在公共廚房的垃圾桶內分類投放。離開時請確認住宿入口門已關好。',
    roomTowels: '客房備有毛巾。',
    towelCount: '住宿指南未註明每位住客的供應數量。',
    towels: '備用毛巾在公共廚房冰箱旁的 GUEST BOX 或淋浴間的架子上。請將用過的毛巾放進淋浴間外的籃子。',
    freeDrying: '公共休息區的洗脫烘洗衣機可免費使用，並提供洗衣精和柔軟精。',
    parking: '樓內沒有停車場。您可以使用附近東大門飯店的付費停車場。停車時請告知工作人員您要前往 Sunil 大廈。每日約 20,000 韓元，請在使用前向現場確認。',
    parcel: '住宿為無人營運，無法代收快遞。包裹可能被放在電梯前或門口，有遺失風險，請親自收件或使用代收服務。',
    iron: '住宿指南未確認是否備有衣物熨斗。直髮器放在公共廚房冰箱旁的 GUEST BOX。',
    kitchenFloor: '公共廚房設在住宿內的休息區。住宿指南未另外標明公共廚房的樓層。'
  }
};

const CHECKOUT_METHOD = /^(?:체크\s*아웃\s*(?:하는\s*)?(?:방법|절차|어떻게(?:\s*(?:하나요|해요|해|하면\s*되나요))?)|(?:how (?:do|can|should) (?:i|we) check[ -]?out|check[ -]?out (?:method|procedure|instructions|steps))|チェックアウト(?:の)?(?:方法|手順|はどう(?:すればいいですか|しますか))|(?:怎么|怎麼|如何)(?:办理|辦理)?退房|退房(?:方法|流程|手续|手續))[?.!。？\s]*$/iu;
const BEFORE_LEAVING = /(?:체크\s*아웃|퇴실)\s*전.{0,24}(?:정리|청소|확인|해야|할\s*일)|(?:tidy|clean|check|do).{0,18}before checking out|(?:before checking out|before (?:check[ -]?out|leaving)).{0,18}(?:tidy|clean|check|do)|(?:退館|チェックアウト)前.{0,16}(?:片付|掃除|確認|すべき)|退房前.{0,12}(?:整理|收拾|注意|检查|檢查)/iu;
const STAFF_HOURS = /(?:직원|호스트)\s*(?:응대|업무|답변|근무)\s*시간|(?:staff|host).{0,14}(?:response|working|support|office).{0,7}hours|スタッフ.{0,8}(?:対応|応対|勤務)時間|(?:工作人員|工作人员|房东|房東).{0,6}(?:回覆|回复|應答|应答|服務|服务|上班|工作)\s*(?:时间|時間|时段|時段)/iu;
const CLIMATE = /냉난방|에어컨|냉방|난방|air[ -]?condition(?:er|ing)|\bheat(?:ing|er)?\b|エアコン|冷暖房|冷房|暖房|空调|空調|冷暖氣|暖气|暖氣/iu;
const CONTROLS = /켜|키(?:는|나요)|끄|사용(?:법|\s*방법)|조작|어떻게.{0,8}(?:키|켜|작동)|turn.{0,16}(?:on|off)|switch.{0,16}(?:on|off)|how.{0,18}(?:use|operat)|つけ|付け|消し|使い方|どう.{0,5}(?:使|操作)|怎么[开关用]|怎麼[開關用]|如何[开開关關使用]|操作/iu;
const CLIMATE_CONDITION = /안\s*(?:켜|돼|되)|고장|제한\s*시간|몇\s*도|못\s*켜|broken|won.t|not working|can.t turn|degrees?|temperature range|故障|つかない|効かない|何度|打不开|打不開|不工作|坏了|壞了|几度|幾度/iu;
const TOWEL_COUNT = /몇\s*장|1\s*인|한\s*사람당|how many|per person|per guest|何枚|一人|每人|[几幾]条|[几幾]條/iu;
const FEE = /무료|유료|요금|비용|얼마|\b(?:free|fee|cost|price|charge|pay)\b|無料|料金|有料|免费|免費|收费|收費|费用|費用/iu;
const COST_CONDITION = /예약|사용법|고장|용량|모델|몇\s*시|reserv|\bbook\b|hours|how.*use|broken|capacity|model|予約|操作|故障|何時|容量|预约|預約|几点|幾點|怎么用|怎麼用/iu;
const IRON = /(?<!헤어\s)다리미|\b(?:clothes|clothing|garment|steam)\s+iron\b|衣類用.{0,3}アイロン|熨斗/iu;
const FLOOR = /몇\s*층|어느\s*층|(?:which|what) floor|何階|[几幾][楼樓层層]/iu;
const SHARED_KITCHEN = /공용\s*주방|shared kitchen|communal kitchen|共用キッチン|(?:公共|共用)[厨廚]房/iu;
const EXTERNAL = /근처|주변|다른\s*숙소|nearby|near me|other hotel|買|附近|哪里买|哪裡買/iu;
const PARKING = /주차|\bpark(?:ing)?\b|駐車|[停泊][车車]/iu;
const PARKING_CONDITION = /무료|장애인|전기차|몇\s*시|실시간|시간당|예약|스쿠터|motorcycle|scooter|electric|charging|reserved|opening|\bfree\b|per hour|accessible|障害|無料|電気|何時|予約|预约|預約|每小时|每小時|免费|免費|电动|電動|残疾|無障礙|无障碍/iu;
const PARCEL = /택배|소포|\bparcel(?:s)?\b|\bpackage(?:s)?\b|宅配便|快[递遞]|包裹/iu;
const ACCEPT_PARCEL = /받|수령|대리|accept|receiv|取[り受]|受[け取]|代收|收件/iu;
const SOLO_MINOR = /(?:만\s*)?(?:1[0-8])\s*(?:살|세)|未成年|미성년|under (?:18|19)|\b1[0-8](?:[ -]year[s -]*old|\s*years old)|1[0-8]\s*[歳岁歲]|未满19|未滿19/iu;
const SOLO = /혼자|단독|alone|unaccompanied|一人|ひとり|单独|單獨/iu;
const MORE_REQUESTS = /\b(?:and|or|also)\b|그리고|또한|하고|それと|あと|还有|還有|另外/iu;

function reply(knowledge, message, language, contact) {
  const text = normalizeGuestLanguage(message);
  if (EXTERNAL.test(text)) return null;
  const copy = TEXT[language] || TEXT.ko;
  const items = inventory.matching(text).items.map(({id}) => id);
  const topics = propertyQuestionHint(text)?.topics || [];
  const result = (answer, route, intent, summaryRows) => ({answer, route, intent, summaryRows});
  const onlyTopics = (...allowed) => topics.every(topic => allowed.includes(topic));
  if (CHECKOUT_METHOD.test(text)) {
    const answer = language === 'ko'
      ? "체크인 시 이용한 키오스크에서 '체크아웃'을 선택한 뒤 안내에 따라 카드키를 천천히 반납해주세요. 카드를 억지로 밀어 넣으면 기기 고장의 원인이 될 수 있습니다."
      : knowledge.stay[language].checkout.sections[0].steps[4];
    return result(answer, 'checkin', 'checkout-method', [12]);
  }
  if (BEFORE_LEAVING.test(text) && onlyTopics('checkout','rooms','cleaning','waste')) {
    return result(copy.beforeLeaving, 'checkin', 'checkout-before-leaving', [14]);
  }
  if (STAFF_HOURS.test(text) && onlyTopics('contact','booking')) {
    return result(contact, 'home', 'staff-hours', [31]);
  }
  if (PARKING.test(text) && !PARKING_CONDITION.test(text) && onlyTopics('parking','address')) {
    return result(copy.parking, 'checkin', 'parking', [27]);
  }
  if (PARCEL.test(text) && ACCEPT_PARCEL.test(text) && !/음식|식사|food| meal|食事|外[卖賣送]|餐点|餐點|hours|時間|时间/iu.test(text) && onlyTopics('parcel','contact')) {
    return result(copy.parcel, 'rules', 'parcel-receipt', [28]);
  }
  if (SOLO_MINOR.test(text) && SOLO.test(text) && onlyTopics('rooms','booking','checkin')) {
    return result(knowledge.stay[language].rules.sections[1].steps[0], 'rules', 'minor-stay', [29]);
  }
  const hasLaundry = items.some(id => id === 'washer' || id === 'dryer');
  if (hasLaundry && FEE.test(text) && !COST_CONDITION.test(text) && items.every(id => ['washer','dryer','detergent','softener'].includes(id)) && onlyTopics('laundry','amenities')) {
    return result(copy.freeDrying, 'laundry', 'laundry-fee', [19]);
  }
  if (items.includes('towel') && hasLaundry && inventory.analyze(text).complete && items.every(id => ['towel','washer','dryer'].includes(id))) {
    return result([copy.roomTowels,copy.towels,copy.freeDrying].join('\n\n'), 'appliances', 'towels-dryer', [17,18,19]);
  }
  if (hasMultipleGuestQuestions(message)) return null;
  if (items.length === 1 && items[0] === 'towel' && TOWEL_COUNT.test(text) && !MORE_REQUESTS.test(text) && onlyTopics('towels','rooms')) {
    return result([copy.roomTowels,copy.towelCount,copy.towels].join(' '), 'appliances', 'towels', [17,18]);
  }
  if (CLIMATE.test(text) && CONTROLS.test(text) && !CLIMATE_CONDITION.test(text) && onlyTopics('climate','rooms','amenities')) {
    return result(knowledge.appliances[language].devices[0].steps.join('\n'), 'appliances', 'climate-controls', [43]);
  }
  if (IRON.test(text) && !items.length && onlyTopics('electric-items','amenities','rooms')) {
    return result(copy.iron, 'appliances', 'clothes-iron', [19]);
  }
  if (SHARED_KITCHEN.test(text) && FLOOR.test(text) && !items.length && onlyTopics('kitchen','rooms','address')) {
    return result(copy.kitchenFloor, 'appliances', 'shared-kitchen-location', [19]);
  }
  return null;
}

module.exports = { reply };
