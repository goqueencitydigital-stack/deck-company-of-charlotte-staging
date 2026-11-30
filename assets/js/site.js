(function(){
  var d=document, btn=d.querySelector('.menu-btn'), dr=d.getElementById('drawer');
  function setOpen(o){ if(!dr) return; dr.classList.toggle('open',o); btn&&btn.setAttribute('aria-expanded',o); d.documentElement.style.overflow=o?'hidden':''; if(o){var c=dr.querySelector('.drawer-close'); c&&c.focus();} else btn&&btn.focus(); }
  btn&&btn.addEventListener('click',function(){setOpen(true)});
  dr&&dr.querySelector('.drawer-close').addEventListener('click',function(){setOpen(false)});
  dr&&dr.addEventListener('click',function(e){ if(e.target.closest('a')) setOpen(false); });
  d.addEventListener('keydown',function(e){ if(e.key==='Escape'){ setOpen(false); d.querySelectorAll('.nav li.open').forEach(function(li){li.classList.remove('open')}); } });
  d.addEventListener('click',function(e){ d.querySelectorAll('.nav li.open').forEach(function(li){ if(!li.contains(e.target)) li.classList.remove('open'); }); });
  // Preselect the service on every estimate form from ?service= (falls back to the page's own service)
  var q=new URLSearchParams(location.search).get('service');
  d.querySelectorAll('.lead-form select[name=service]').forEach(function(s){ var v=q||s.form.getAttribute('data-default-service'); if(v && s.querySelector('option[value="'+v.replace(/"/g,'')+'"]')) s.value=v; });
  // First-touch attribution for lead emails
  try{ var k='dcc_attr', a=JSON.parse(localStorage.getItem(k)||'null'); var p=new URLSearchParams(location.search);
    var t={landing:location.pathname,referrer:d.referrer||'(direct)',utm_source:p.get('utm_source')||'',utm_medium:p.get('utm_medium')||'',utm_campaign:p.get('utm_campaign')||'',utm_term:p.get('utm_term')||'',gclid:p.get('gclid')||'',fbclid:p.get('fbclid')||''};
    if(!a) localStorage.setItem(k,JSON.stringify({first:t,last:t})); else if(t.utm_source||t.gclid||t.fbclid){a.last=t;localStorage.setItem(k,JSON.stringify(a));}
  }catch(e){}
  window.dccTrack=function(ev,params){ try{ window.dataLayer=window.dataLayer||[]; window.dataLayer.push(Object.assign({event:ev},params||{})); if(typeof gtag==='function') gtag('event',ev,params||{}); }catch(e){} };
  d.addEventListener('click',function(e){ var a=e.target.closest('a[href^="tel:"]'); if(a) window.dccTrack('click_to_call',{link_url:a.href,page:location.pathname}); });
})();
// Mobile menu: one dropdown open at a time
(function(){var dd=document.querySelectorAll('.m-nav details');dd.forEach(function(x){x.addEventListener('toggle',function(){if(x.open)dd.forEach(function(y){if(y!==x)y.open=false})})})})();
// Header shadow once the page scrolls
(function(){var h=document.querySelector('.hdr');if(!h)return;function f(){h.classList.toggle('scrolled',scrollY>8)}f();addEventListener('scroll',f,{passive:true})})();
