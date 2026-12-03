import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),handler=require('../api/chat.js');
const {isRoomKeyProblem}=require('../lib/guest-language.cjs');
const {keyCardSituation}=require('../lib/key-card-context.cjs');
const {COPY}=require('../lib/operational-support.cjs');
const {COPY:ACCESS_COPY}=require('../lib/key-access-followup.cjs');
const {reportingIntent,classifyEvent,VERSION}=require('../lib/report-intent.cjs');
const {buildReport}=require('../lib/weekly-report.cjs');
const cases=[
 ['ko',['키를 방에 두고 나왔어요','키를방에두고나왔어요','룸키를 놓고 나왔어요','객실키를 안에 놔드고 잠굼','열쇠를 안 가져나왔어요'],['방 안에 있어요','그래도 못 들어가요'], '전화번호 알려주세요','키를 찾았어요','얼리체크인','일찍 입실할 수 있나요?','차키를 잃어버렸어요'],
 ['en',['I forget to bring out the key card and door is locked','I left my room key inside','My hotel card is lost','I forgot my access card in my room','My key-card is not lost, I left it in my room'],["It is in my room","I still cannot get in"],'How can I contact the host?','I found my key','Early check-in','Can I check in early?','I lost my car key'],
 ['ja',['ルームキーを部屋に置いたまま出ました','部屋の鍵を忘れました','カードキーをなくした','客室の鍵を置いてドアを閉めた','ルームカードが開かない'],['部屋の中です','まだ入れない'],'オーナーの電話番号','鍵が見つかりました','アーリーチェックイン','早めにチェックインできますか？','車の鍵をなくした'],
 ['zh',['我忘了房卡在房间','房卡忘在房间里了','房间钥匙丢了','门禁卡忘拿出来','房卡没有丢只是留在房间'],['在房间里面','还是进不去'],'怎么联系房东？','房卡找到了','提前入住','可以早点入住吗？','我的车钥匙丢了'],
 ['zh-TW',['我忘了房卡在房間','房卡忘在房間裡了','房間鑰匙遺失','門禁卡忘拿出來','房卡沒有丟只是留在房間'],['就在房間裡','還是進不去'],'怎麼聯絡住宿方？','房卡找到了','提早入住','可以早點入住嗎？','我的車鑰匙不見了']
];
let seq=0;
async function ask(message,language,history=[]){
 const previousFetch=global.fetch,previousCode=process.env.ANOTHER_HOUSE_COMMON_ENTRANCE_CODE;
 process.env.ANOTHER_HOUSE_COMMON_ENTRANCE_CODE='TESTACCESSCODE';let calls=0;
 global.fetch=async()=>{calls++;throw Error('These verified replies must not call a model');};
 const res={statusCode:200,setHeader(){},status(s){this.statusCode=s;return this;},json(p){this.payload=p;return this;}};
 try{await handler({method:'POST',headers:{'x-forwarded-for':'key-report-'+seq++},body:{message,language,history,telemetry:{optOut:true}}},res);assert.equal(res.statusCode,200,message);assert.equal(calls,0,message);return res.payload;}
 finally{global.fetch=previousFetch;if(previousCode===undefined)delete process.env.ANOTHER_HOUSE_COMMON_ENTRANCE_CODE;else process.env.ANOTHER_HOUSE_COMMON_ENTRANCE_CODE=previousCode;}
}
for(const [lang,aliases,followups,contact,resolved,early,earlyAlias,otherKey]of cases){
 test(lang+': room-key synonyms and wording return the complete approved access advice',async()=>{
  for(const message of aliases){assert.equal(isRoomKeyProblem(message),true,message);const p=await ask(message,lang);assert.equal(p.meta.trainingIntent,'key-card-recovery',message);assert.match(p.answer,/TESTACCESSCODE/);assert.match(p.answer,/예약\s*채널|booking[ -](?:platform|channel)|予約サイト|预订平台|訂房平台/);assert.doesNotMatch(p.answer,/1회|1回|one.time|一次|원격.*열어|We will unlock/);assert.ok(p.links.every(l=>l.kind==='guide'));if(lang!=='ko')assert.doesNotMatch(p.answer,/[가-힣]/);}
 });
 test(lang+': unresolved follow-ups give contact steps without repeating the initial policy',async()=>{
  const h=[{role:'user',content:aliases[0]}];
  for(const message of followups){const p=await ask(message,lang,h);assert.equal(p.meta.trainingIntent,'key-card-recovery',message);assert.equal(p.meta.accessFollowupStage,'contact-first');assert.equal(p.answer,ACCESS_COPY[lang].first+'\n\n'+ACCESS_COPY[lang].limits);assert.doesNotMatch(p.answer,/TESTACCESSCODE|3장|three|3枚|3张|3張|재발급|reissu|再発行|补发|補發/);assert.ok(p.links.every(l=>l.kind==='guide'));h.push({role:'assistant',content:p.answer},{role:'user',content:message});}
  const p=await ask(contact,lang,h);assert.equal(p.meta.trainingIntent,'contact');assert.equal(p.answer,COPY[lang].contact);assert.doesNotMatch(p.answer,/TESTACCESSCODE/);
 });
 test(lang+': key context ends at a new topic, resolved issue or a different kind of key',()=>{
  const h=[{role:'user',content:aliases[0]}];assert.equal(keyCardSituation(followups[0],[]).followup,false);
  for(const last of ['Wi-Fi',resolved,otherKey]){const after=[...h,{role:'user',content:last}];assert.equal(keyCardSituation(followups[0],after).followup,false,last);assert.equal(handler._internals.anotherHouseAccessSupport(followups[0],after,lang),null,last);}
  assert.equal(keyCardSituation(resolved,h).followup,false);assert.equal(isRoomKeyProblem(otherKey),false);
 });
 test(lang+': plain early check-in and room lockout have language-independent reporting',()=>{
  for(const question of [early,earlyAlias])assert.equal(reportingIntent(question,'checkin'),'early-checkin',question);
  for(const question of aliases){const original={kind:'chat',question,intent:'checkin',answer:'Original sent answer'},before=JSON.stringify(original),classified=classifyEvent(original);assert.equal(classified.intent,'key-card-recovery');assert.equal(classified.recordedIntent,'checkin');assert.equal(classified.answer,original.answer);assert.equal(classified.classificationVersion,VERSION);assert.equal(JSON.stringify(original),before);assert.deepEqual(classifyEvent(classified),classified);}
 });
}
test('same-session English-to-Traditional-Chinese restatement never falls back to the generic card policy',async()=>{
 const first='I forget to bring out the key card and door is locked',p=await ask(first,'zh-TW');
 const next=await ask('我忘了房卡在房間','zh-TW',[{role:'user',content:first},{role:'assistant',content:p.answer}]);
 assert.equal(next.meta.trainingIntent,'key-card-recovery');assert.notEqual(next.answer,p.answer);assert.equal(next.meta.accessFollowupStage,'contact-first');assert.match(next.answer,/訂房網站.*聯絡/);assert.doesNotMatch(next.answer,/TESTACCESSCODE/);
});
const noReplies={ko:'연락했는데 답변이 없어요',en:'I contacted the host but no reply',ja:'連絡しましたが返信がありません',zh:'联系住宿方了但是没有回复','zh-TW':'聯絡住宿方了但是沒有回覆'};
for(const [lang,aliases,followups]of cases)test(lang+': no-reply follow-up changes the next step and preserves service limits',async()=>{
 const first=await ask(aliases[0],lang), h=[{role:'user',content:aliases[0]},{role:'assistant',content:first.answer}];
 const second=await ask(followups.at(-1),lang,h);h.push({role:'user',content:followups.at(-1)},{role:'assistant',content:second.answer});
 assert.notEqual(second.answer,first.answer);
 const third=await ask(noReplies[lang],lang,h);assert.equal(third.meta.accessFollowupStage,'contact-tried');assert.notEqual(third.answer,second.answer);assert.equal(third.answer,ACCESS_COPY[lang].tried+'\n\n'+ACCESS_COPY[lang].limits);assert.match(third.answer,/09:00/);assert.doesNotMatch(third.answer,/TESTACCESSCODE|3장|3枚|3张|3張|1회|one.time/);if(lang!=='ko')assert.doesNotMatch(third.answer,/[가-힣]/);
});

test('follow-up steps defer explicit code or policy requests and completed checkout',()=>{
 const {accessFollowup}=require('../lib/key-access-followup.cjs');
 for(const [lang,aliases,followups,,resolved,,,otherKey]of cases){const h=[{role:'user',content:aliases[0]}];for(const q of [resolved,otherKey,'Wi-Fi','공항 가는 길'])assert.equal(accessFollowup(q,h,lang),null,q);assert.equal(accessFollowup(followups[0],[],lang),null);}
 for(const q of ['공용현관 비밀번호 알려주세요','What is the entrance code?','暗証番号を教えて','公共入口密码','公共入口密碼','카드키 몇 장까지 받을 수 있나요?','키를 방에 두고 나왔고 공항 가는 길도 알려줘','이미 체크아웃했고 룸키는 방 안에 두고 왔어요'])assert.equal(accessFollowup(q,[{role:'user',content:cases[0][1][0]}],'ko'),null,q);
});

test('report corrections preserve compound questions, completed checkout and unrelated keys',()=>{
 for(const q of ['얼리체크인 방법','early check-in instructions','アーリーチェックイン方法','提前入住和寄存行李','提早入住和寄放行李','키를 두고 나왔고 공항가는 길도 알려줘','I left my key inside and need laundry help','カードキーを忘れました。それと荷物預かり','房卡忘在房间里了和洗衣机收费','房卡忘在房間裡了和退房時間'])assert.equal(reportingIntent(q,'original'),'original',q);
 for(const [lang,aliases,,,,,,other]of cases){assert.equal(reportingIntent(other,'original'),'original',lang);assert.equal(reportingIntent(aliases[0],'checkout-without-key'),'checkout-without-key');}
});
test('both weekly periods and daily details use corrected topics while originals and totals remain unchanged',()=>{
 const start='2026-11-01T00:00:00.000Z',range={from:'2026-11-22T15:00:00.000Z',to:'2026-11-29T15:00:00.000Z'},events=[];
 for(const [week,at]of ['2026-11-20T10:00:00Z','2026-11-27T10:00:00Z'].entries())for(const [lang,aliases,,,,early]of cases)for(const [i,question]of [early,aliases[0]].entries())events.push({id:week+lang+i,at,kind:'chat',question,answer:'Original',language:lang,intent:'checkin',session:week+lang,state:'complete',status:200,durationMs:10,internal:false});
 const before=JSON.stringify(events),report=buildReport(events,range,start,start,start);
 assert.equal(report.current.chatRequests,10);assert.equal(report.previous.chatRequests,10);
 for(const part of [report.current,report.previous,report.daily.find(d=>d.date==='2026-11-27')]){assert.equal(part.topics.find(t=>t.label==='early-checkin')?.count,5);assert.equal(part.topics.find(t=>t.label==='key-card-recovery')?.count,5);}
 assert.equal(JSON.stringify(events),before);
});
