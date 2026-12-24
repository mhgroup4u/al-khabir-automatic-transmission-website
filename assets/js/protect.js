/* حماية المحتوى من النسخ العابر */
(function(){
  /* رقم الهاتف وحده مسموح بنسخه */
  function isPhone(el){return !!(el&&el.closest&&el.closest('a[href^="tel:"],.copyable'));}
  function phoneSelected(){
    var s=String(window.getSelection?getSelection():'').replace(/[^\d]/g,'').replace(/^20/,'0');
    return s===((window.ALKHABIR_CONFIG||{}).phoneDisplay||'01118535821')&&String(getSelection()).trim().length<40;
  }
  document.addEventListener('contextmenu',function(e){if(!isPhone(e.target))e.preventDefault();});
  document.addEventListener('copy',function(e){if(!phoneSelected()&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName))e.preventDefault();});
  document.addEventListener('cut',function(e){if(!/INPUT|TEXTAREA/.test(document.activeElement.tagName))e.preventDefault();});
  document.addEventListener('dragstart',function(e){e.preventDefault();});
  document.addEventListener('selectstart',function(e){
    var t=e.target.nodeType===3?e.target.parentElement:e.target;
    if(!/INPUT|TEXTAREA/.test(t.tagName)&&!isPhone(t)) e.preventDefault();
  });
  document.addEventListener('keydown',function(e){
    var k=(e.key||'').toLowerCase();
    if(k==='c'&&!e.shiftKey&&phoneSelected())return;
    if((e.ctrlKey||e.metaKey)&&['c','x','s','p','u','a'].indexOf(k)>-1&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();}
    if(e.key==='F12'||((e.ctrlKey||e.metaKey)&&e.shiftKey&&['i','j','c'].indexOf(k)>-1)){e.preventDefault();}
    if(e.key==='PrintScreen'){e.preventDefault();flash();}
  });
  document.addEventListener('keyup',function(e){
    if(e.key==='PrintScreen'){flash();if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText('').catch(function(){});}}
  });
  function flash(){
    var o=document.createElement('div');
    o.style.cssText='position:fixed;inset:0;background:#07080a;z-index:99999;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:1.2rem;text-align:center;padding:2rem';
    o.textContent='محتوى هذا الموقع محمي — مركز الخبير للفتيس الأوتوماتيك';
    document.body.appendChild(o);
    setTimeout(function(){o.remove();},1200);
  }
})();
