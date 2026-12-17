/* ═══════════════════════════════════════════
   자료 뷰어 (viewer.html?doc=<id>&lang=<ko|en|..>&p=<쪽>) — 열람 전용
   - 슬라이드는 서버가 로그인 확인 뒤 내주는 쪽 이미지다. 원본 파일(pptx·pdf)은 서버에 없다
   - 보는 사람 이름·이메일·시각을 화면 전체에 옅게 깔아(워터마크) 화면 캡처 유출을 억제한다
   - 오른쪽 클릭·끌어 놓기·인쇄·저장 단축키를 막는다(막을 수 있는 만큼)
   참고한 패턴: Google Slides·Speaker Deck(왼쪽 미리보기, 키보드 넘기기), DocSend(워터마크), YouTube(이어보기 알림)
═══════════════════════════════════════════ */
var VW_I18N={
ko:{back:'교육 자료',slides:'슬라이드',video:'영상',thumbs:'미리보기',fit:'화면 맞춤',fitw:'너비 맞춤',full:'전체 화면',
  page:'쪽',resume:'{n}쪽부터 이어서 봅니다.',fromStart:'처음부터',keys:'<kbd>←</kbd><kbd>→</kbd> 넘기기 <kbd>F</kbd> 전체 화면 <kbd>T</kbd> 미리보기',
  notFound:'자료를 찾을 수 없습니다.',loading:'불러오는 중',subs:'자막',basic:'기초자료',equip:'설비자료',manual:'매뉴얼',zoomIn:'확대',zoomOut:'축소'},
en:{back:'Materials',slides:'Slides',video:'Video',thumbs:'Thumbnails',fit:'Fit page',fitw:'Fit width',full:'Full screen',
  page:'page',resume:'Resuming from page {n}.',fromStart:'Start over',keys:'<kbd>←</kbd><kbd>→</kbd> navigate <kbd>F</kbd> full screen <kbd>T</kbd> thumbnails',
  notFound:'Material not found.',loading:'Loading',subs:'Subtitles',basic:'Basics',equip:'Equipment',manual:'Manuals',zoomIn:'Zoom in',zoomOut:'Zoom out'},
'zh-CN':{back:'培训资料',slides:'幻灯片',video:'视频',thumbs:'缩略图',fit:'适合页面',fitw:'适合宽度',full:'全屏',
  page:'页',resume:'从第 {n} 页继续。',fromStart:'从头开始',keys:'<kbd>←</kbd><kbd>→</kbd> 翻页 <kbd>F</kbd> 全屏 <kbd>T</kbd> 缩略图',
  notFound:'找不到资料。',loading:'加载中',subs:'字幕',basic:'基础资料',equip:'设备资料',manual:'手册',zoomIn:'放大',zoomOut:'缩小'},
'zh-TW':{back:'教育資料',slides:'投影片',video:'影片',thumbs:'縮圖',fit:'符合頁面',fitw:'符合寬度',full:'全螢幕',
  page:'頁',resume:'從第 {n} 頁繼續。',fromStart:'從頭開始',keys:'<kbd>←</kbd><kbd>→</kbd> 翻頁 <kbd>F</kbd> 全螢幕 <kbd>T</kbd> 縮圖',
  notFound:'找不到資料。',loading:'載入中',subs:'字幕',basic:'基礎資料',equip:'設備資料',manual:'手冊',zoomIn:'放大',zoomOut:'縮小'},
ja:{back:'教育資料',slides:'スライド',video:'動画',thumbs:'サムネイル',fit:'ページに合わせる',fitw:'幅に合わせる',full:'全画面',
  page:'ページ',resume:'{n}ページから続けて表示します。',fromStart:'最初から',keys:'<kbd>←</kbd><kbd>→</kbd> 移動 <kbd>F</kbd> 全画面 <kbd>T</kbd> サムネイル',
  notFound:'資料が見つかりません。',loading:'読み込み中',subs:'字幕',basic:'基礎資料',equip:'設備資料',manual:'マニュアル',zoomIn:'拡大',zoomOut:'縮小'},
vi:{back:'Tài liệu',slides:'Slide',video:'Video',thumbs:'Hình thu nhỏ',fit:'Vừa trang',fitw:'Vừa chiều rộng',full:'Toàn màn hình',
  page:'trang',resume:'Tiếp tục từ trang {n}.',fromStart:'Xem từ đầu',keys:'<kbd>←</kbd><kbd>→</kbd> chuyển trang <kbd>F</kbd> toàn màn hình <kbd>T</kbd> hình thu nhỏ',
  notFound:'Không tìm thấy tài liệu.',loading:'Đang tải',subs:'Phụ đề',basic:'Cơ bản',equip:'Thiết bị',manual:'Hướng dẫn',zoomIn:'Phóng to',zoomOut:'Thu nhỏ'}
};
function vx(k){var l=getLang();var d=VW_I18N[l]&&VW_I18N[l][k];return d!==undefined?d:VW_I18N.ko[k];}
var LANG_NAME={ko:'한국어',en:'English',ja:'日本語',vi:'Tiếng Việt',zh:'中文'};
function pad4(n){return ('000'+n).slice(-4);}

var VW={item:null,lang:'ko',pages:[],i:0,mode:'slides',rail:true,fit:'page',zoom:1,seen:{},saveT:null,ratio:0.5625};

function vwSrc(kind,i){return '/media/'+kind+'/'+VW.item.id+'/'+VW.lang+'/'+pad4(VW.pages[i])+'.webp';}

/* 워터마크: 이름 · 이메일 · 날짜를 기울여 반복한 SVG 를 배경으로 깐다 */
function vwWatermark(){
  var u=EDU.user||{};
  var d=new Date(),ts=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);
  var txt=(u.name||'')+' · '+(u.email||'')+' · '+ts;
  var svg='<svg xmlns="http://www.w3.org/2000/svg" width="460" height="220"><text x="20" y="130" transform="rotate(-22 230 110)" '
    +'font-family="Segoe UI,Malgun Gothic,sans-serif" font-size="15" fill="rgba(40,48,64,0.13)">'+eesc(txt)+'</text></svg>';
  return 'url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)+'")';
}

function vwApplyWm(wm){document.querySelectorAll('.v-wm').forEach(function(e){e.style.backgroundImage=wm;});}

function vwLayout(){
  var stage=document.getElementById('vwStage'),page=document.getElementById('vwPage');
  if(!stage||!page)return;
  var sw=stage.clientWidth-40,sh=stage.clientHeight-40,w;
  if(VW.fit==='width')w=sw;
  else w=Math.min(sw,sh/VW.ratio);
  w=Math.max(200,Math.round(w*VW.zoom));
  page.style.width=w+'px';page.style.height=Math.round(w*VW.ratio)+'px';
  var img=page.querySelector('img');if(img){img.style.width=w+'px';img.style.height=Math.round(w*VW.ratio)+'px';}
  stage.classList.toggle('fitw',VW.fit==='width'||VW.zoom>1);
}

function vwShow(i,opt){
  opt=opt||{};
  if(!VW.pages.length)return;
  i=Math.max(0,Math.min(VW.pages.length-1,i));
  VW.i=i;
  var img=document.getElementById('vwImg');
  if(img){img.src=vwSrc('slides',i);}
  var n=document.getElementById('vwNum');if(n&&document.activeElement!==n)n.value=i+1;
  var bar=document.getElementById('vwBarFill');if(bar)bar.style.width=((i+1)*100/VW.pages.length)+'%';
  document.querySelectorAll('.v-th').forEach(function(t,k){t.classList.toggle('on',k===i);});
  var on=document.querySelector('.v-th.on');
  if(on&&!opt.noScroll){var r=document.getElementById('vwRail');if(r&&(on.offsetTop<r.scrollTop||on.offsetTop>r.scrollTop+r.clientHeight-80))r.scrollTop=on.offsetTop-80;}
  var pv=document.getElementById('vwPrev'),nx=document.getElementById('vwNext');
  if(pv)pv.disabled=i===0;if(nx)nx.disabled=i===VW.pages.length-1;
  [i-1,i+1,i+2].forEach(function(k){if(k>=0&&k<VW.pages.length){var im=new Image();im.src=vwSrc('slides',k);}});
  var qs=new URLSearchParams(location.search);qs.set('p',i+1);history.replaceState(null,'','?'+qs.toString());
  VW.seen[i]=true;var th=document.querySelectorAll('.v-th')[i];if(th)th.classList.add('seen');
  clearTimeout(VW.saveT);
  VW.saveT=setTimeout(function(){eduApi('/api/progress',{doc:VW.item.id,lang:VW.lang,page:i+1,total:VW.pages.length}).catch(function(){});},700);
}

function vwRender(){
  var root=document.getElementById('vwRoot');
  var it=VW.item;
  var langs=Object.keys(it.langs);
  var tabName=vx(it.tab)||'';
  var top='<div class="v-top">'
    +'<a class="e-btn sm" href="materials.html#'+it.tab+'" title="'+eesc(vx('back'))+'">← '+eesc(vx('back'))+'</a>'
    +'<div class="v-title"><b>'+eesc(it.title)+'</b><span>'+eesc(tabName+(it.day?' · '+it.day:'')+(it.model?' · '+it.model:''))+'</span></div>';
  if(it.video)top+='<div class="e-seg" style="margin:0;background:#22262e;padding:3px"><button class="'+(VW.mode==='slides'?'on':'')+'" onclick="vwMode(\'slides\')">'+eesc(vx('slides'))+'</button><button class="'+(VW.mode==='video'?'on':'')+'" onclick="vwMode(\'video\')">'+eesc(vx('video'))+'</button></div>';
  if(langs.length>1&&VW.mode==='slides')top+='<select class="v-sel" onchange="vwLang(this.value)" aria-label="language">'+langs.map(function(l){return '<option value="'+l+'"'+(l===VW.lang?' selected':'')+'>'+eesc(LANG_NAME[l]||l)+'</option>';}).join('')+'</select>';
  if(VW.mode==='slides'){
    top+='<button class="e-btn sm'+(VW.rail?' on':'')+'" onclick="vwRail()" title="'+eesc(vx('thumbs'))+' (T)">▤</button>'
      +'<button class="e-btn sm" onclick="vwZoom(-1)" title="'+eesc(vx('zoomOut'))+'">−</button>'
      +'<button class="e-btn sm" onclick="vwZoom(1)" title="'+eesc(vx('zoomIn'))+'">+</button>'
      +'<button class="e-btn sm" onclick="vwFit()" id="vwFitBtn">'+eesc(VW.fit==='page'?vx('fitw'):vx('fit'))+'</button>';
  }
  top+='<button class="e-btn sm" onclick="vwFull()" title="'+eesc(vx('full'))+' (F)">⛶</button></div>';
  var wm=vwWatermark();
  if(VW.mode==='video'){
    var subs=it.video.subs||[];
    var want={'ko':'ko','en':'en','ja':'ja','vi':'vi','zh-CN':'zh','zh-TW':'zh'}[getLang()]||'ko';
    var tracks=subs.map(function(l){return '<track kind="subtitles" srclang="'+l+'" label="'+eesc(LANG_NAME[l]||l)+'" src="/media/video/'+it.id+'.'+l+'.vtt"'+(l===want?' default':'')+'>';}).join('');
    root.innerHTML=top+'<div class="v-main" style="height:calc(100vh - 56px)"><div class="v-stage" id="vwStage"><div class="v-page" style="background:#000;box-shadow:none;width:100%;max-width:1280px">'
      +'<video class="v-video" id="vwVideo" controls preload="metadata" controlsList="nodownload noremoteplayback" disablePictureInPicture oncontextmenu="return false" src="/media/video/'+it.id+'.mp4">'+tracks+'</video>'
      +'<div class="v-wm"></div></div></div></div>';
    var v=document.getElementById('vwVideo');
    var key='edu_vpos_'+it.id;
    try{var pos=parseFloat(localStorage.getItem(key)||'0');if(pos>5)v.addEventListener('loadedmetadata',function(){if(pos<v.duration-5)v.currentTime=pos;},{once:true});}catch(e){}
    vwApplyWm(wm);
    v.addEventListener('timeupdate',function(){try{localStorage.setItem(key,String(Math.floor(v.currentTime)));}catch(e){}});
    return;
  }
  var thumbs=VW.pages.map(function(p,k){
    return '<div class="v-th'+(VW.seen[k]?' seen':'')+'" onclick="vwShow('+k+',{noScroll:true})"><span>'+(k+1)+'</span><img loading="lazy" src="'+vwSrc('thumbs',k)+'" alt="" style="aspect-ratio:'+(1/VW.ratio)+'" draggable="false"></div>';
  }).join('');
  root.innerHTML=top
    +'<div class="v-main"><div class="v-rail'+(VW.rail?'':' hide')+'" id="vwRail">'+thumbs+'</div>'
    +'<div class="v-stage" id="vwStage"><div class="v-page" id="vwPage"><img id="vwImg" alt="" draggable="false"><div class="v-wm"></div></div>'
      +'<button class="v-nav prev" id="vwPrev" onclick="vwShow(VW.i-1)" aria-label="prev">‹</button><button class="v-nav next" id="vwNext" onclick="vwShow(VW.i+1)" aria-label="next">›</button></div></div>'
    +'<div class="v-bot"><input type="number" id="vwNum" min="1" max="'+VW.pages.length+'" onchange="vwShow(this.value-1)" aria-label="'+eesc(vx('page'))+'"><span>/ '+VW.pages.length+'</span>'
      +'<div class="v-bar" id="vwBar"><i id="vwBarFill"></i></div><span class="v-keys">'+vx('keys')+'</span></div>';
  vwApplyWm(wm);
  document.getElementById('vwBar').addEventListener('click',function(ev){var r=this.getBoundingClientRect();vwShow(Math.floor((ev.clientX-r.left)/r.width*VW.pages.length));});
  vwLayout();
  vwShow(VW.i);
}

function vwMode(m){VW.mode=m;vwRender();}
function vwRail(){VW.rail=!VW.rail;var r=document.getElementById('vwRail');if(r)r.classList.toggle('hide',!VW.rail);document.querySelectorAll('.v-top .e-btn')[0];vwLayout();}
function vwFit(){VW.fit=VW.fit==='page'?'width':'page';VW.zoom=1;var b=document.getElementById('vwFitBtn');if(b)b.textContent=VW.fit==='page'?vx('fitw'):vx('fit');vwLayout();}
function vwZoom(d){VW.zoom=Math.max(0.5,Math.min(3,Math.round((VW.zoom+d*0.25)*100)/100));vwLayout();}
function vwFull(){var el=document.documentElement;if(!document.fullscreenElement)el.requestFullscreen&&el.requestFullscreen();else document.exitFullscreen&&document.exitFullscreen();}
function vwLang(l){
  if(!VW.item.langs[l])return;
  var keepIdx=VW.i;
  VW.lang=l;VW.pages=VW.item.langs[l].pages;VW.ratio=VW.item.langs[l].ratio||VW.ratio;VW.seen={};
  VW.i=Math.min(keepIdx,VW.pages.length-1);
  var qs=new URLSearchParams(location.search);qs.set('lang',l);history.replaceState(null,'','?'+qs.toString());
  vwRender();
}

function vwToast(text,btn,fn){
  var t=document.createElement('div');t.className='v-toast';t.innerHTML='<span>'+eesc(text)+'</span>'+(btn?'<button>'+eesc(btn)+'</button>':'');
  document.body.appendChild(t);
  if(btn)t.querySelector('button').onclick=function(){fn();t.remove();};
  setTimeout(function(){t.remove();},6000);
}

function vwLoad(){
  var qs=new URLSearchParams(location.search);
  var id=qs.get('doc'),lang=qs.get('lang')||'ko',p=parseInt(qs.get('p')||'0',10);
  Promise.all([eduApi('/api/catalog'),eduApi('/api/progress')]).then(function(r){
    var it=r[0].items.filter(function(x){return x.id===id;})[0];
    if(!it||!it.langs||!Object.keys(it.langs).length){document.getElementById('vwRoot').innerHTML='<div class="m-empty" style="color:#9aa1ad">'+eesc(vx('notFound'))+'</div>';return;}
    if(!it.langs[lang])lang='ko';
    VW.item=it;VW.lang=lang;VW.pages=it.langs[lang].pages;VW.ratio=it.langs[lang].ratio||0.5625;
    document.title=it.title+' · '+shT('brand');
    var pr=r[1].items.filter(function(x){return x.doc===id&&x.lang===lang;})[0];
    var resumeTo=0;
    if(p>0)VW.i=p-1;
    else if(pr&&pr.last_page>1&&pr.last_page<=VW.pages.length){VW.i=pr.last_page-1;resumeTo=pr.last_page;}
    if(qs.get('mode')==='video'&&it.video)VW.mode='video';
    vwRender();
    if(resumeTo)vwToast(vx('resume').replace('{n}',resumeTo),vx('fromStart'),function(){vwShow(0);});
  },function(e){
    if(e.status===401||e.status===403)location.replace('index.html?login=1&next='+encodeURIComponent('viewer.html'+location.search));
    else document.getElementById('vwRoot').innerHTML='<div class="m-empty" style="color:#9aa1ad">'+eesc(eduErr('net'))+'</div>';
  });
}

/* 열람 전용: 오른쪽 클릭·끌기·저장·인쇄 단축키 막기 */
document.addEventListener('contextmenu',function(e){e.preventDefault();});
document.addEventListener('dragstart',function(e){e.preventDefault();});
document.addEventListener('keydown',function(e){
  var k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&(k==='s'||k==='p'||k==='u')){e.preventDefault();return;}
  if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'))return;
  if(!VW.item||VW.mode!=='slides')return;
  if(k==='arrowright'||k==='pagedown'||k===' '){e.preventDefault();vwShow(VW.i+1);}
  else if(k==='arrowleft'||k==='pageup'){e.preventDefault();vwShow(VW.i-1);}
  else if(k==='home'){vwShow(0);}else if(k==='end'){vwShow(VW.pages.length-1);}
  else if(k==='f'){vwFull();}else if(k==='t'){vwRail();}
});
window.addEventListener('resize',function(){vwLayout();});
document.addEventListener('fullscreenchange',function(){setTimeout(vwLayout,50);});
/* 터치: 좌우로 밀어 넘기기 */
(function(){var x0=null;document.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});
  document.addEventListener('touchend',function(e){if(x0===null||VW.mode!=='slides')return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>60)vwShow(VW.i+(dx<0?1:-1));x0=null;});})();
(function(){var prev=window.onSiteLang;window.onSiteLang=function(l){if(prev)prev(l);if(VW.item)vwRender();};})();

window.EDU_LANG_IN_HEADER=false;
document.addEventListener('DOMContentLoaded',function(){
  document.getElementById('vwRoot').innerHTML='<div class="e-spin" style="height:100vh"><img src="Images/spinner.svg" alt="'+eesc(vx('loading'))+'"></div>';
  EDU.require(vwLoad);
});
