/* AWS lab: shows three form steps moving between servers in three setups. */
(function(){
var stage=document.querySelector('.lbs');if(!stage)return;
var q=function(s){return stage.querySelector(s)},svg=q('.lbl'),dot=q('.dot'),out=document.querySelector('.lbo'),modes=document.querySelectorAll('.lbm button'),again=document.querySelector('.lbp');
var N={user:q('.n-user'),alb:q('.n-alb'),a:q('.n-a'),b:q('.n-b'),db:q('.n-db')},links=[['user','alb'],['alb','a'],['alb','b'],['a','db'],['b','db']],run=0;
var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* moves: the server for each step. stop: server A stops before this step. */
var SET={
 plain:{moves:['a','b'],bad:'Step 2 went to server B, which has never seen this visitor. The answers are lost and the form starts again.'},
 sticky:{moves:['a','a','a'],ok:'The visitor stays on server A, so the form is finished. But if server A stops, the answers are lost with it.'},
 dynamo:{moves:['a','b','b'],stop:2,ok:'Every server reads the same table, so the form is finished even after server A stops.'}};
function mid(el){var r=el.getBoundingClientRect(),s=stage.getBoundingClientRect();return [r.left-s.left+r.width/2,r.top-s.top+r.height/2,r.width/2,r.height/2]}
function edge(f,t){var a=mid(N[f]),b=mid(N[t]);var flat=innerWidth>820;
 return flat?[a[0]+a[2],a[1],b[0]-b[2],b[1]]:[a[0],a[1]+a[3],b[0],b[1]-b[3]]}
function draw(){var lit=[].map.call(svg.querySelectorAll('.on'),function(p){return p.dataset.l});svg.innerHTML=links.map(function(l){var e=edge(l[0],l[1]);var c=innerWidth>820?[(e[0]+e[2])/2,e[1],(e[0]+e[2])/2,e[3]]:[e[0],(e[1]+e[3])/2,e[2],(e[1]+e[3])/2];
 return '<path class="'+(l[1]==='db'?'l-db ':'')+(lit.indexOf(l.join('-'))>=0?'on':'')+'" data-l="'+l.join('-')+'" d="M'+e[0]+' '+e[1]+' C'+c.join(' ')+' '+e[2]+' '+e[3]+'"/>'}).join('')}
function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
function clear(){Object.keys(N).forEach(function(k){N[k].classList.remove('on','ok','bad','off')});svg.querySelectorAll('.on').forEach(function(p){p.classList.remove('on')});note('a','Ready');note('b','Ready')}
function note(k,t){N[k].querySelector('.st').textContent=t}
function hop(f,t){var back=!svg.querySelector('[data-l="'+f+'-'+t+'"]'),p=svg.querySelector('[data-l="'+(back?t+'-'+f:f+'-'+t)+'"]');p.classList.add('on');
 if(still)return wait(150);var L=p.getTotalLength(),t0=performance.now(),D=430;
 return new Promise(function(done){requestAnimationFrame(function go(now){var k=Math.max(0,Math.min(1,(now-t0)/D)),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,z=p.getPointAtLength(L*(back?1-e:e));
  dot.style.opacity=1;dot.style.transform='translate('+z.x+'px,'+z.y+'px)';k<1?requestAnimationFrame(go):done()})})}
async function play(mode){var id=++run,S=SET[mode],live=function(){return id===run};stage.dataset.mode=mode;
 modes.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.mode===mode)});clear();draw();dot.style.opacity=0;
 out.textContent='Watch the three steps of the form.';await wait(350);
 for(var i=0;i<S.moves.length;i++){if(!live())return;var s=S.moves[i];
  if(S.stop===i){N.a.classList.add('off','bad');note('a','Stopped');out.textContent='Server A stops.';await wait(1100);if(!live())return}
  svg.querySelectorAll('.on').forEach(function(p){p.classList.remove('on')});out.textContent='Step '+(i+1)+' of 3 goes to server '+s.toUpperCase()+'.';
  await hop('user','alb');if(!live())return;N.alb.classList.add('on');await hop('alb',s);if(!live())return;N[s].classList.add('on');
  if(mode==='plain'&&i===1){N.b.classList.add('bad');note('b','Unknown visitor');dot.style.opacity=0;out.textContent=S.bad;return}
  if(mode==='dynamo'){await hop(s,'db');if(!live())return;N.db.classList.add('on')}
  note(s,'Step '+(i+1)+' saved');await wait(520)}
 if(!live())return;dot.style.opacity=0;N[S.moves[S.moves.length-1]].classList.add('ok');note(S.moves[S.moves.length-1],'Form finished');if(mode==='dynamo')N.db.classList.add('ok');out.textContent=S.ok}
modes.forEach(function(b){b.addEventListener('click',function(){play(b.dataset.mode)})});
again.addEventListener('click',function(){play(stage.dataset.mode)});
draw();new ResizeObserver(draw).observe(stage);
if(!still&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();if(!run)play('dynamo')}},{threshold:.5});io.observe(stage)}
})();
