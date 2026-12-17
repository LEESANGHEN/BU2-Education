/* ═══════════════════════════════════════════
   교육 자료 (materials.html) — 로그인한 사람만
   탭: 기초자료(일차별 강의 + 영상) · 설비자료(설비별 System Manual) · 매뉴얼(설비별 L1~L3, 한국어 원본)
   모든 자료는 뷰어(viewer.html)로 열람만 한다. 내려받기 버튼·원본 파일 경로는 없다.
   참고한 패턴: Coursera·LinkedIn Learning 의 "이어서 학습", 자료별 진도 막대, 커리큘럼 순서 목록
   (예전 모듈별 슬라이드·음성 자료 화면은 관리자 화면의 "교육 자료 보기"에 그대로 남아 있다)
═══════════════════════════════════════════ */
var MT_I18N={
ko:{title:'교육 자료',sub:'모든 자료는 화면에서 열람만 할 수 있습니다. 내려받기, 인쇄, 외부 공유는 할 수 없습니다.',
  basic:'기초자료',equip:'설비자료',manual:'매뉴얼',search:'자료 검색',cont:'이어서 보기',pages:'쪽',video:'영상',
  seen:'{n}/{t}쪽 봄',notStarted:'아직 안 봄',done:'다 봄',empty:'찾는 자료가 없습니다.',
  koOnly:'매뉴얼은 한국어 원본으로만 제공합니다.',basicNote:'일차 순서대로 강의 영상과 슬라이드를 볼 수 있습니다. 슬라이드와 영상 자막은 5개 언어 중에서 고를 수 있습니다.',
  equipNote:'설비별 System Manual 입니다.',level:'Level {n}',loading:'불러오는 중'},
en:{title:'Training materials',sub:'Materials can be viewed on screen only. Downloading, printing, and sharing are not available.',
  basic:'Basics',equip:'Equipment',manual:'Manuals',search:'Search materials',cont:'Continue learning',pages:'pages',video:'Video',
  seen:'{n}/{t} pages viewed',notStarted:'Not started',done:'Completed',empty:'No materials found.',
  koOnly:'Manuals are provided in the original Korean only.',basicNote:'Watch lectures and slides in day order. Slides and video subtitles are available in 5 languages.',
  equipNote:'System manuals by equipment.',level:'Level {n}',loading:'Loading'},
'zh-CN':{title:'培训资料',sub:'所有资料仅可在线查看，不能下载、打印或外部分享。',
  basic:'基础资料',equip:'设备资料',manual:'手册',search:'搜索资料',cont:'继续学习',pages:'页',video:'视频',
  seen:'已看 {n}/{t} 页',notStarted:'尚未开始',done:'已完成',empty:'没有找到资料。',
  koOnly:'手册仅提供韩文原版。',basicNote:'按天数顺序观看讲课视频和幻灯片。幻灯片与视频字幕均支持5种语言。',
  equipNote:'各设备的 System Manual。',level:'Level {n}',loading:'加载中'},
'zh-TW':{title:'教育資料',sub:'所有資料僅可線上查看，不能下載、列印或外部分享。',
  basic:'基礎資料',equip:'設備資料',manual:'手冊',search:'搜尋資料',cont:'繼續學習',pages:'頁',video:'影片',
  seen:'已看 {n}/{t} 頁',notStarted:'尚未開始',done:'已完成',empty:'找不到資料。',
  koOnly:'手冊僅提供韓文原版。',basicNote:'依天數順序觀看課程影片與投影片。投影片與影片字幕皆支援5種語言。',
  equipNote:'各設備的 System Manual。',level:'Level {n}',loading:'載入中'},
ja:{title:'教育資料',sub:'資料は画面での閲覧のみ可能です。ダウンロード、印刷、外部共有はできません。',
  basic:'基礎資料',equip:'設備資料',manual:'マニュアル',search:'資料を検索',cont:'続きから見る',pages:'ページ',video:'動画',
  seen:'{n}/{t}ページ閲覧',notStarted:'未閲覧',done:'閲覧完了',empty:'資料が見つかりません。',
  koOnly:'マニュアルは韓国語の原本のみ提供します。',basicNote:'日程順に講義動画とスライドを閲覧できます。スライドと動画字幕は5言語から選べます。',
  equipNote:'設備別の System Manual です。',level:'Level {n}',loading:'読み込み中'},
vi:{title:'Tài liệu đào tạo',sub:'Tài liệu chỉ xem trên màn hình. Không thể tải xuống, in hoặc chia sẻ ra ngoài.',
  basic:'Cơ bản',equip:'Thiết bị',manual:'Hướng dẫn',search:'Tìm tài liệu',cont:'Học tiếp',pages:'trang',video:'Video',
  seen:'Đã xem {n}/{t} trang',notStarted:'Chưa xem',done:'Đã xem hết',empty:'Không tìm thấy tài liệu.',
  koOnly:'Tài liệu hướng dẫn chỉ có bản gốc tiếng Hàn.',basicNote:'Xem bài giảng và slide theo thứ tự ngày. Slide và phụ đề video có 5 ngôn ngữ.',
  equipNote:'System Manual theo từng thiết bị.',level:'Level {n}',loading:'Đang tải'}
};
function mtx(k){var l=getLang();var d=MT_I18N[l]&&MT_I18N[l][k];return d!==undefined?d:MT_I18N.ko[k];}
function docLang(item){
  var want={'ko':'ko','en':'en','ja':'ja','vi':'vi','zh-CN':'zh','zh-TW':'zh'}[getLang()]||'ko';
  return item.langs[want]?want:'ko';
}
function fmtDur(s){var m=Math.floor(s/60),r=s%60;return m+':'+(r<10?'0':'')+r;}
function pad4(n){return ('000'+n).slice(-4);}

var MT={tab:'basic',q:'',cat:null,prog:{}};

function mtThumb(item,lang){
  var L=item.langs[lang]||item.langs.ko;
  if(!L||!L.pages.length)return '';
  return '/media/thumbs/'+item.id+'/'+lang+'/'+pad4(L.pages[0])+'.webp';
}
function mtProg(item,lang){
  var p=MT.prog[item.id+'|'+lang];
  var total=(item.langs[lang]||{pages:[]}).pages.length;
  if(!p||!total)return {pct:0,txt:mtx('notStarted')};
  var pct=Math.min(100,Math.round(p.seen*100/total));
  return {pct:pct,txt:pct>=100?mtx('done'):mtx('seen').replace('{n}',p.seen).replace('{t}',total)};
}
function mtDoc(item,opt){
  opt=opt||{};
  var lang=opt.lang||(item.tab==='basic'?docLang(item):'ko');
  var L=item.langs[lang]||item.langs.ko;
  var n=L?L.pages.length:0;
  var pr=mtProg(item,lang);
  var href='viewer.html?doc='+encodeURIComponent(item.id)+'&lang='+lang;
  var meta=[n+' '+mtx('pages')];
  if(item.video)meta.push(mtx('video')+' '+fmtDur(item.video.duration));
  if(item.tab==='basic'){var ls=Object.keys(item.langs);if(ls.length>1)meta.push(ls.map(function(x){return x.toUpperCase();}).join(' / '));}
  return '<a class="m-doc" href="'+href+'">'
    +'<div class="m-thumb"><img src="'+mtThumb(item,lang)+'" alt="" loading="lazy" draggable="false" oncontextmenu="return false">'
      +(item.tab==='basic'&&item.day?'<span class="day">'+eesc(item.day)+'</span>':'')
      +(item.video?'<span class="dur">▶ '+fmtDur(item.video.duration)+'</span>':'')+'</div>'
    +'<div class="m-doc-bd"><h3>'+eesc(opt.title||item.title)+'</h3>'
      +'<div class="m-meta">'+meta.map(eesc).join('<span>·</span>')+'</div>'
      +'<div class="m-prog" aria-hidden="true"><i style="width:'+pr.pct+'%"></i></div>'
      +'<div class="m-prog-txt">'+eesc(pr.txt)+'</div>'
    +'</div></a>';
}
function mtMatch(item){
  if(!MT.q)return true;
  var s=(item.title+' '+(item.model||'')+' '+(item.day||'')).toLowerCase();
  return MT.q.toLowerCase().split(/\s+/).every(function(w){return s.indexOf(w)>-1;});
}

function mtRender(){
  var root=document.getElementById('mtRoot');
  if(!root)return;
  if(!MT.cat){root.innerHTML='<div class="e-spin"><img src="Images/spinner.svg" alt="'+eesc(mtx('loading'))+'"></div>';return;}
  var items=MT.cat.items.filter(function(i){return i.ready!==false;});
  var by={basic:[],equip:[],manual:[]};
  items.forEach(function(i){if(by[i.tab])by[i.tab].push(i);});
  var tabs=['basic','equip','manual'].map(function(t){
    return '<button class="e-tab'+(MT.tab===t?' on':'')+'" role="tab" aria-selected="'+(MT.tab===t)+'" onclick="mtTab(\''+t+'\')">'+eesc(mtx(t))+'<span class="cnt">'+by[t].length+'</span></button>';
  }).join('');
  var list=by[MT.tab].filter(mtMatch);
  var body='';
  // 이어서 보기: 이 탭에서 최근에 보던 자료(끝까지 안 본 것) 최대 4개
  var recent=[];
  Object.keys(MT.prog).map(function(k){return MT.prog[k];}).sort(function(a,b){return a.updated_at<b.updated_at?1:-1;}).forEach(function(p){
    var it=by[MT.tab].filter(function(i){return i.id===p.doc;})[0];
    if(it&&it.langs[p.lang]&&p.seen<it.langs[p.lang].pages.length&&recent.length<4)recent.push({it:it,lang:p.lang});
  });
  if(recent.length&&!MT.q)body+='<div class="m-continue"><h2>'+eesc(mtx('cont'))+'</h2><div class="m-row">'+recent.map(function(r){return mtDoc(r.it,{lang:r.lang});}).join('')+'</div></div>';
  var empty='<div class="m-empty">'+eesc(mtx('empty'))+'</div>';
  if(MT.tab==='basic'){
    body+='<div class="m-notice">'+eesc(mtx('basicNote'))+'</div>';
    body+=list.length?'<div class="m-row">'+list.map(function(i){return mtDoc(i);}).join('')+'</div>':empty;
  }else if(MT.tab==='equip'){
    body+='<div class="m-notice">'+eesc(mtx('equipNote'))+'</div>';
    body+=list.length?'<div class="m-row">'+list.map(function(i){return mtDoc(i);}).join('')+'</div>':empty;
  }else{
    body+='<div class="m-notice">'+eesc(mtx('koOnly'))+'</div>';
    var models={};list.forEach(function(i){(models[i.model]=models[i.model]||[]).push(i);});
    var keys=Object.keys(models).sort();
    body+=keys.length?keys.map(function(m){
      var ds=models[m].sort(function(a,b){return a.level-b.level;});
      return '<div class="m-group"><h2>'+eesc(m)+'</h2><div class="m-levels">'+ds.map(function(i){return mtDoc(i,{title:mtx('level').replace('{n}',i.level)+' Training Manual'});}).join('')+'</div></div>';
    }).join(''):empty;
  }
  root.innerHTML='<div class="e-wrap m-head"><h1>'+eesc(mtx('title'))+'</h1><p>'+eesc(mtx('sub'))+'</p></div>'
    +'<div class="m-bar"><div class="e-wrap m-bar-in"><div class="e-tabs" role="tablist">'+tabs+'</div>'
      +'<label class="m-search"><span class="e-sr">'+eesc(mtx('search'))+'</span>'
      +'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'
      +'<input class="e-in" id="mtQ" placeholder="'+eesc(mtx('search'))+'" value="'+eesc(MT.q)+'" oninput="mtSearch(this.value)"></label></div></div>'
    +'<div class="e-wrap m-body">'+body+'</div>';
}
function mtTab(t){MT.tab=t;history.replaceState(null,'','#'+t);mtRender();}
var _mtT=null;
function mtSearch(v){MT.q=v.trim();clearTimeout(_mtT);_mtT=setTimeout(function(){mtRender();var q=document.getElementById('mtQ');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length);}},150);}

function mtLoad(){
  Promise.all([eduApi('/api/catalog'),eduApi('/api/progress')]).then(function(r){
    MT.cat=r[0];MT.prog={};
    r[1].items.forEach(function(p){MT.prog[p.doc+'|'+p.lang]=p;});
    mtRender();
  },function(e){
    if(e.status===401||e.status===403)location.replace('index.html?login=1&next=materials.html');
    else document.getElementById('mtRoot').innerHTML='<div class="m-empty">'+eesc(eduErr('net'))+'</div>';
  });
}
(function(){var prev=window.onSiteLang;window.onSiteLang=function(l){if(prev)prev(l);document.title=mtx('title')+' · '+shT('brand');mtRender();};})();
document.addEventListener('DOMContentLoaded',function(){
  var h=(location.hash||'').replace('#','');
  if(['basic','equip','manual'].indexOf(h)>-1)MT.tab=h;
  document.title=mtx('title')+' · '+shT('brand');
  mtRender();
  EDU.require(mtLoad);
});
window.addEventListener('pageshow',function(ev){if(ev.persisted&&MT.cat)mtLoad();});
