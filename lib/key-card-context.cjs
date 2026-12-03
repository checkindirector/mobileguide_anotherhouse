const { normalizeGuestLanguage, isRoomKeyProblem, hasRoomKeyReference, propertyQuestionHint } = require('./guest-language.cjs');
const OTHER = /차키|자동차|집\s*열쇠|car key|house key|bike key|車の鍵|家の鍵|车钥匙|車鑰匙/iu;
const FOLLOWUP = /분실|잃|두고|놓고|안에|방\s*안|못\s*들어|안\s*(?:돼|되|열)|전화|비번|비밀번호|알려|재발급|받았|답장|연락|lost|missing|forget|forgot|left|inside|in\s+(?:the|my)\s+room|can.t\s*(?:enter|get\s*in|open)|cannot\s*(?:enter|get\s*in|open)|still\s*(?:locked|not)|no\s*(?:reply|response)|code|password|phone|received|again|紛失|忘れ|部屋.{0,6}(?:中|内)|入れない|開かない|返事|教えて|電話|电话|再発行|遺失|遗失|丢|丟|忘|房[间間].{0,6}(?:里|裡|内|內)|进不去|進不去|打不[开開]|没有回复|沒有回覆|密码|密碼|告诉|告訴|补办|補辦|补发|補發/iu;
const NO_REPLY=/답(?:장|변)?.{0,8}(?:없|안)|응답.{0,8}없|no\s*(?:reply|response|answer)|(?:返事|返信|応答).{0,8}(?:な|ありません)|没有回复|沒有回覆|没回应|沒回應/iu;
const RESOLVED=/찾았|찾았습니다|해결됐|해결되었|열렸|found\s+(?:it|my|the)|got\s+(?:it|my\s*key)|can\s*(?:enter|open)\s*now|見つか|解決|入れました|找到了|找回|已解决|已解決|可以進去了|可以进去了/iu;
const ALLOWED=new Set(['key','rooms','lost-property','contact','address']);

function recentKeyProblem(history=[]){
  for(const item of history.filter(x=>x?.role==='user').slice(-4).reverse()){
    const text=normalizeGuestLanguage(item.content||item.text||'');
    if(OTHER.test(text)||(RESOLVED.test(text)&&!isRoomKeyProblem(text)))return false;
    if(propertyQuestionHint(text)?.topics.some(t=>!ALLOWED.has(t)))return false;
    if(isRoomKeyProblem(text)||(hasRoomKeyReference(text)&&/문제|problem|問題|问题/iu.test(text)))return true;
    if(!FOLLOWUP.test(text)&&!NO_REPLY.test(text))return false;
  }
  return false;
}

// Context recognition only. The owner withdrew the historical one-time
// replacement exception on 2026-10-27; conversation history cannot revive it.
function keyCardSituation(message, history = []) {
  const current = normalizeGuestLanguage(message);
  const explicit = hasRoomKeyReference(current);
  const relevant=!OTHER.test(current)&&!propertyQuestionHint(current)?.topics.some(t=>!ALLOWED.has(t));
  const followup=relevant&&!(RESOLVED.test(current)&&!isRoomKeyProblem(current))&&recentKeyProblem(history)&&(FOLLOWUP.test(current)||NO_REPLY.test(current));
  return { related: explicit || followup, followup, replacementReceived: false };
}
module.exports = { keyCardSituation, recentKeyProblem };
