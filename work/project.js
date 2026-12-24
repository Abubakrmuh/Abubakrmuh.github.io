(function(){
var $=function(i){return document.getElementById(i)},zm=$('zm'),zi=$('zi');
if(!zm)return;
document.querySelectorAll('[data-zoom]').forEach(function(b){b.addEventListener('click',function(){
var m=b.querySelector('img');zi.src=b.dataset.zoom;zi.alt=m.alt;zi.className=+m.getAttribute('height')>+m.getAttribute('width')?'tall':'';zm.showModal()})});
$('zx').addEventListener('click',function(){zm.close()});
zm.addEventListener('click',function(e){if(e.target===zm)zm.close()});
})();
document.querySelectorAll('[data-copy]').forEach(function(b){var t=b.textContent;b.addEventListener('click',function(){
navigator.clipboard.writeText(b.dataset.copy).then(function(){b.textContent='Copied'},function(){b.textContent='Select the text to copy'}).then(function(){setTimeout(function(){b.textContent=t},2000)})})});
/* On a phone, open the WhatsApp, dialer and email apps directly. The Claude viewer blocks app links, so there the web links stay. */
(function(){
var framed;try{framed=self!==top}catch(e){framed=true}
if(/claude/i.test(location.hostname))framed=true;
var android=/Android/i.test(navigator.userAgent),phone=android||/iPhone|iPad|iPod/i.test(navigator.userAgent);
function app(url){
  var u=new URL(url),q='phone='+u.pathname.slice(1)+'&text='+encodeURIComponent(u.searchParams.get('text')||'');
  return android?'intent://send?'+q+'#Intent;scheme=whatsapp;S.browser_fallback_url='+encodeURIComponent(url)+';end':'whatsapp://send?'+q;
}
function direct(a,href){a.href=href;a.removeAttribute('target')}
if(framed){
  document.querySelectorAll('a[href^="tel:"]').forEach(function(a){a.addEventListener('click',function(){
    navigator.clipboard.writeText(a.getAttribute('href').slice(4)).then(function(){a.textContent='Number copied';setTimeout(function(){a.textContent='Call'},2500)},function(){})})});
  return;
}
if(!phone)return;
document.querySelectorAll('.way a[href^="https://wa.me/"]').forEach(function(a){direct(a,app(a.href))});
document.querySelectorAll('.way a[href^="https://mail.google.com/"]').forEach(function(a){
  var u=new URL(a.href);direct(a,'mailto:'+u.searchParams.get('to')+'?subject='+encodeURIComponent(u.searchParams.get('su')||''));a.textContent='Send email'});
var cs=document.getElementById('cs');
if(cs)cs.addEventListener('click',function(e){if(!e.defaultPrevented&&cs.href.indexOf('https://wa.me/')===0)direct(cs,app(cs.href))});
})();
