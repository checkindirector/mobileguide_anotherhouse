const {parseHTML}=require('linkedom'),vm=require('node:vm'),fs=require('node:fs');
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
function mount(file,search=''){
 const {document,window:w}=parseHTML(read(file));
 const fn=()=>{};
 const location=new URL('https://anotherhouse-guide.vercel.app/'+(file==='index.html'?'':file.replace('.html',''))+search);
 const history={state:null,pushState(s,_,p){this.state=s;location.href=new URL(p,location).href},replaceState(s,_,p){this.pushState(s,_,p)}};
 const window={document,location,history,localStorage:{getItem:fn,setItem:fn},URL,URLSearchParams,performance,matchMedia:()=>({matches:true,addEventListener:fn}),navigator:{},scrollTo:fn,requestAnimationFrame:callback=>callback(),setTimeout:fn,setInterval:fn,clearTimeout:fn,clearInterval:fn,addEventListener:fn,removeEventListener:fn,MutationObserver:w.MutationObserver,Image:class{decode(){return Promise.resolve()}},getComputedStyle:()=>({}),CSS:{escape:s=>s},print:fn,console};
 window.window=window;
 w.HTMLElement.prototype.scrollTo=fn;
 w.HTMLElement.prototype.scrollIntoView=fn;
 const context=vm.createContext(window);
 for(const s of document.querySelectorAll('script[src]')){
 const filePath=s.getAttribute('src').split('?')[0].replace(/^\//,'');
 if(!filePath.startsWith('assets/')||/telemetry|visitor-analytics|marketing-journey/.test(filePath))continue;
 vm.runInContext(read(filePath),context,{filename:filePath});
 }
 const one = selector=>document.querySelector(selector);
 const click = selector=>{const el=one(selector);assert.ok(el,selector);el.click()};
 const active = id=>{
   assert.equal(one('.screen.active').dataset.screen,id);
   assert.equal(document.querySelectorAll('.screen.active').length,1);
   assert.equal(one('.screen.active .guide-heading')?.style.backgroundImage||'','');
 };
 return {document,window,history,location,click,one,active};
}

const order=['home','gallery','airport-transfers','transport','checkin','wifi','appliances','restaurants','tours'];
for (const base of ['','en','ja','zh-cn','zh-tw']) {
 const home=base ? base+'.html':'index.html';
 const tour=base ? base+'/tours.html':'tours.html';
 test(home+' | menus, directions, check-in, room help, booking and language links',()=>{
   const {document,one,click,active,window,location,history}=mount(home);
   const all=selector=>[...document.querySelectorAll(selector)];
   active('home');
   assert.deepEqual(all('#menuPanel .menu-link').map(a=>a.dataset.go),order);
   assert.deepEqual(all('.bottom .tab').map(a=>a.dataset.go),['home','gallery','guidebook','restaurants','booking']);
   assert.equal(all('[data-home-question]').length,6);
   assert.equal(all('.suggestion').length,6);
   assert.equal(all('.guide-heading[style*="background-image"]').length,0);
   assert.equal(one('#menuPanel .menu-link[data-go=tours]').getAttribute('href'),'/'+tour.replace('.html',''));
   for (const name of order.slice(0,-1)) {
     click('#menuTop');
     assert.equal(one('#menuTop').getAttribute('aria-expanded'),'true');
     click('#menuPanel [data-go="'+name+'"]');active(name);
     assert.equal(one('#menuPanel [aria-current]').dataset.go,name);
     assert.equal(one('#menuTop').getAttribute('aria-expanded'),'false');
     for(const a of all('.home-language-option'))assert.equal(new URL(a.href,location).searchParams.get('page'),name==='home'?null:name);
     if(name==='airport-transfers'){
       click('#airportChoices [data-go=airport]');active('airport');
       assert.ok(one('#airportArrivalContent details'));
       click('.screen.active [data-back-airport] a');
       click('#airportChoices [data-go=airport-departure]');active('airport-departure');
       assert.ok(one('#airportDepartureContent .airport-departure-card'));
     }
     if(name==='transport')assert.ok(one('#transportContent .transport-station-card')&&one('#transportContent details:not(.transport-station-card)'));
     if(name==='checkin'){
       assert.deepEqual(all('#checkinShortcuts strong').map(x=>x.textContent),[window.ANOTHER_HOUSE_DATA.luggage.value[document.documentElement.dataset.siteLanguage],'15:00','11:00']);
       click('#checkinShortcuts button:last-child');
       assert.equal(one('#stay-checkout').open,true);
       assert.equal(history.state.focus,'checkout');
       assert.ok(one('#stay-self-checkin img'));
     }
   }
   click('.bottom [data-go=guidebook]');active('guidebook');
   assert.equal(all('#stayDirectory .stay-row').length,5);
   click('#stayDirectory [data-go=appliances]');
   assert.equal(all('.appliance-category-grid > *').length,6);
   for(const page of ['laundry','trash','rules']){
     click('.facility-more[data-go="'+page+'"]');active(page);
     assert.equal(one('.bottom [aria-current]').dataset.go,'guidebook');
     click('.screen.active [data-back-facilities] a');active('appliances');
   }
   click('[data-appliance-category=kitchen]');
   assert.equal(history.state.area,'kitchen');
   assert.ok(all('.home-language-option').every(a=>a.href.includes('area=kitchen')));
   click('.bottom [data-go=booking]');active('booking');
   const approved=all('.home-support-card [data-ota]').map(a=>a.getAttribute('href'));
   assert.equal(approved.length,3);
   assert.deepEqual(all('#bookingOptions [data-ota]').map(a=>a.getAttribute('href')),approved);
   click('.bottom [data-go=restaurants]');active('restaurants');
   assert.equal(one('.screen.active .local-tabs [data-go=tours]').getAttribute('href'),'/'+tour.replace('.html',''));
 });
 test(tour+' | localized local guide and navigation back to stay pages',()=>{
   const {document,one,active}=mount(tour);
   active('tours');
   assert.equal(one('.bottom [aria-current]').dataset.go,'restaurants');
   assert.equal(one('#menuPanel [aria-current]').dataset.go,'tours');
   assert.equal(document.querySelectorAll('#tourCards .tour-card').length,21);
   assert.equal(one('.screen.active .local-tabs [data-go=restaurants]').getAttribute('href'),'/'+base+'?page=restaurants');
 });
}
