/* Testimonials. API: the web app address from apps-script/Code.gs (it ends in /exec). Empty = the form sends by WhatsApp.
   Any project can receive testimonials: testimonial/links/ makes a link for each one.
   PROJECTS only gives a project its own wording. The key is the project's id on the Work page. A project that is not here is named after its link: gambella-school = Gambella School. */
window.TESTIMONIALS={
API:'https://script.google.com/macros/s/AKfycbylGLfqpj_wKzzn57mYY4xh073W_Lc2mf4yXTG4P334UbS5hvNKsKH5CnVB4fapsKtb7A/exec',
PROJECTS:{
'st-pauls':{title:'St. Paul’s Hospital IT Help Desk',am:'ለቅዱስ ጳውሎስ ሆስፒታል ስላዘጋጀው የአይቲ ድጋፍ ሲስተም',en:'the IT help desk system Abubakr made for St. Paul’s Hospital'}
},
title:function(id){var p=Object.prototype.hasOwnProperty.call(this.PROJECTS,id)&&this.PROJECTS[id];return p?p.title:id==='general'?'Working with Abubakr':id.split('-').filter(Boolean).map(function(w){return w[0].toUpperCase()+w.slice(1)}).join(' ')}
};
/* Shows approved testimonials in every <div data-testimonials="project-id">. */
(function(){
var C=window.TESTIMONIALS,boxes=[].slice.call(document.querySelectorAll('[data-testimonials]'));
if(!C.API||!boxes.length)return;
/* On the home page, a project without its own card gets a simple one with its name. */
function card(id){
var s=document.getElementById('testimonials');if(!s)return null;
var a=document.createElement('article'),p=document.createElement('div'),h=document.createElement('h3'),q=document.createElement('div'),b=document.createElement('div');
a.className='tc';p.className='tcp tcn';q.className='tcq';b.className='tcs';b.setAttribute('data-testimonials',id);h.textContent=C.title(id);
p.appendChild(h);q.appendChild(b);a.appendChild(p);a.appendChild(q);s.appendChild(a);boxes.push(b);return b}
fetch(C.API+'?action=list').then(function(r){return r.json()}).then(function(d){
(d.items||[]).forEach(function(t){
var b=boxes.filter(function(x){return x.getAttribute('data-testimonials')===t.project})[0]||card(t.project);if(!b)return;
var f=document.createElement('figure'),q=document.createElement('blockquote'),c=document.createElement('figcaption'),n=document.createElement('b'),r=document.createElement('span');
q.textContent=t.quote;n.textContent=t.name;r.textContent=t.role;if(/[\u1200-\u137f]/.test(t.quote))q.lang='am';
c.appendChild(n);c.appendChild(r);f.appendChild(q);f.appendChild(c);b.appendChild(f);b.hidden=false;for(var e=b.parentNode;e&&e!==document.body;e=e.parentNode)e.hidden=false;var m=document.getElementById('tnav');if(m)m.hidden=false});
}).catch(function(){/* the page simply stays without testimonials */});
})();
