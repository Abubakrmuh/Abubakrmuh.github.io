/* Testimonials. API: the web app address from apps-script/Code.gs (it ends in /exec). Empty = the form sends by WhatsApp.
   PROJECTS: add a line for each project that can receive testimonials. The key is the project's id on the Work page. */
window.TESTIMONIALS={
API:'https://script.google.com/macros/s/AKfycbylGLfqpj_wKzzn57mYY4xh073W_Lc2mf4yXTG4P334UbS5hvNKsKH5CnVB4fapsKtb7A/exec',
PROJECTS:{
'st-pauls':{am:'ለቅዱስ ጳውሎስ ሆስፒታል ስላዘጋጀው የአይቲ ድጋፍ ሲስተም',en:'the IT help desk system Abubakr made for St. Paul’s Hospital'}
}};
/* Shows approved testimonials in every <div data-testimonials="project-id">. */
(function(){
var C=window.TESTIMONIALS,boxes=[].slice.call(document.querySelectorAll('[data-testimonials]'));
if(!C.API||!boxes.length)return;
fetch(C.API+'?action=list').then(function(r){return r.json()}).then(function(d){
(d.items||[]).forEach(function(t){
var b=boxes.filter(function(x){return x.getAttribute('data-testimonials')===t.project})[0];if(!b)return;
var f=document.createElement('figure'),q=document.createElement('blockquote'),c=document.createElement('figcaption'),n=document.createElement('b'),r=document.createElement('span');
q.textContent=t.quote;n.textContent=t.name;r.textContent=t.role;if(/[\u1200-\u137f]/.test(t.quote))q.lang='am';
c.appendChild(n);c.appendChild(r);f.appendChild(q);f.appendChild(c);b.appendChild(f);b.hidden=false;for(var e=b.parentNode;e&&e!==document.body;e=e.parentNode)e.hidden=false;var m=document.getElementById('tnav');if(m)m.hidden=false});
}).catch(function(){/* the page simply stays without testimonials */});
})();
