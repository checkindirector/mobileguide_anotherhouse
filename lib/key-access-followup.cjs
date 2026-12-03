const { normalizeGuestLanguage, hasMultipleGuestQuestions } = require('./guest-language.cjs');
const { keyCardSituation } = require('./key-card-context.cjs');

// These steps use the approved booking-channel contact procedure. They do not
// promise a replacement card, remote unlocking, or a message sent by this chat.
const COPY = {
  ko: {
    first: '예약한 사이트의 메시지로 숙소에 연락해주세요. 숙소와의 대화에서 “아직 객실에 들어가지 못하고 있습니다”라고 현재 상황을 알려주세요.',
    tried: '예약한 사이트의 숙소 메시지에 “아직 객실에 들어가지 못하고 있습니다”라고 현재 상황을 추가로 남겨주세요. 이 AI 채팅에서는 직원에게 문의를 전달하거나 문을 열어드릴 수 없습니다.',
    limits: '공용 출입구 비밀번호는 객실 문을 여는 번호가 아닙니다. 직원 응대시간은 09:00~18:00이며, 시간 외에는 바로 답변받기 어려울 수 있습니다.'
  },
  en: {
    first: 'Contact the property through the messaging service of the site you booked with. In your conversation with the property, explain: “I still cannot get into the room.”',
    tried: 'Add an update to your booking-site conversation with the property: “I still cannot get into my room.” This AI chat cannot forward a request to staff or unlock the door.',
    limits: 'The shared entrance code does not open your room door. Staff respond from 09:00 to 18:00; an immediate reply outside those hours may not be available.'
  },
  ja: {
    first: '予約サイトのメッセージで宿へご連絡ください。宿とのメッセージに「まだ客室に入れません」と現在の状況をお知らせください。',
    tried: '予約サイトの宿とのメッセージに「まだ客室に入れません」と現在の状況を追記してください。このAIチャットではスタッフへの問い合わせの転送や解錠はできません。',
    limits: '共用入口の暗証番号では客室のドアは開きません。スタッフ対応時間は09:00〜18:00です。時間外はすぐに返信できない場合があります。'
  },
  zh: {
    first: '请通过预订网站的消息功能联系住宿方。在与住宿方的对话中说明：“我现在仍然无法进入客房。”',
    tried: '请在预订网站与住宿方的对话中补充说明：“我现在仍然无法进入客房。”这个AI聊天无法向工作人员转达请求，也无法开门。',
    limits: '公共入口密码不能打开客房门。工作人员回复时间为09:00–18:00，其他时间可能无法立即回复。'
  },
  'zh-TW': {
    first: '請透過訂房網站的訊息功能聯絡住宿方。在與住宿方的對話中說明：「目前仍然無法進入客房。」',
    tried: '請在訂房網站與住宿方的對話中補充說明：「目前仍然無法進入客房。」這個AI聊天無法向工作人員轉達請求，也無法開門。',
    limits: '公共入口密碼不能打開客房門。工作人員回覆時間為09:00–18:00，其他時間可能無法立即回覆。'
  }
};

const CONTACT_TRIED = /(?:답(?:장|변)?|응답).{0,8}(?:없|안)|연락.{0,8}(?:했|했는|안\s*돼|안\s*되)|전화.{0,10}(?:안|못)|(?:no|without)\s*(?:reply|response|answer)|(?:not|isn.t|aren.t)\s*(?:reply|answer|working)|(?:contacted|messaged|called).{0,20}(?:host|property|staff)|(?:返事|返信|応答).{0,8}(?:な|ありません)|電話.{0,8}(?:つながら|出な)|(?:没有|沒有|没|沒).{0,4}(?:回复|回覆|回应|回應)|電?话不通|電話不通|(?:联系|聯絡|聯繫).{0,5}(?:了|过|過)/iu;
const SPECIFIC_POLICY = /비번|비밀번호|출입\s*번호|알려\s*주|재발급|몇\s*장|최대|code|password|reissu|replac|how\s*many|暗証|パスワード|再発行|何枚|密码|密碼|补发|補發|补办|補辦|几张|幾張/iu;
const CHECKED_OUT = /체크\s*아웃|퇴실|check.?out|チェックアウト|退房/iu;

function accessFollowup(message, history = [], language = 'ko') {
  const text = normalizeGuestLanguage(message);
  if (!keyCardSituation(message, history).followup || hasMultipleGuestQuestions(message) || CHECKED_OUT.test(text) || SPECIFIC_POLICY.test(text)) return null;
  const tried = CONTACT_TRIED.test(text), copy = COPY[language] || COPY.ko;
  return { answer: [tried ? copy.tried : copy.first, copy.limits].join('\n\n'), route: 'checkin', intent: 'key-card-recovery', accessFollowupStage: tried ? 'contact-tried' : 'contact-first', sourceRows: [24,27,29,35,40,47,76,31] };
}

module.exports = { accessFollowup, COPY };
