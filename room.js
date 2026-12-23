const $ = s => document.querySelector(s);
const dialog = $('dialog'), content = $('#content'), statusLine = $('#status');
const read = key => localStorage.getItem('sara.' + key) || '';
const save = (key,value) => localStorage.setItem('sara.' + key,value);
function note(message){statusLine.textContent=message}
function button(label,fn,parent=content){const b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b}
function panel(title,html=''){ $('#title').textContent=title;content.innerHTML=html;note('');if(!dialog.open)dialog.showModal() }
function link(label,url){const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';content.append(a)}
function prize(key,name){const found=JSON.parse(read('charms')||'{}');found[key]=name;save('charms',JSON.stringify(found));note('Handbag charm collected · '+name)}
function gallery(group,i=0){
 const list=album[group];panel(group==='Sara'?'Camera roll':'Jackie');
 const img=new Image();img.className='photo';img.src=list[i];img.alt=group+' photograph '+(i+1);content.append(img);
 const controls=document.createElement('div');controls.className='actions';content.append(controls);
 const turn=n=>gallery(group,(i+n+list.length)%list.length);
 button('← Previous',()=>turn(-1),controls);controls.append((i+1)+' / '+list.length);button('Next →',()=>turn(1),controls);
 let start;img.ontouchstart=e=>start=e.touches[0].clientX;img.ontouchend=e=>{const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>40)turn(dx<0?1:-1)};
 if(group==='Jackie')button('Pet Jackie ♡',()=>{const n=Number(read('pats'))+1;save('pats',n);if(n>=3)prize('paw','Jackie’s paw print');else note('A tail wag for you. ♡')});
 const strip=document.createElement('div');strip.className='thumbs';content.append(strip);list.forEach((src,j)=>{const b=button('',()=>gallery(group,j),strip);const t=new Image();t.src=src;t.alt='View '+group+' '+(j+1);b.append(t)});
}
function radio(){
 panel('Side A');const frame=document.createElement('iframe');frame.src='https://open.spotify.com/embed/playlist/'+personal.playlist;frame.title='Sara’s Spotify playlist';frame.height=352;frame.allow='encrypted-media; fullscreen; clipboard-write; picture-in-picture';content.append(frame);
 const flip=button('B-side ↶',()=>{const back=sleeve.hidden;sleeve.hidden=!back;flip.setAttribute('aria-expanded',String(back));flip.textContent=back?'Side A ↶':'B-side ↶'});flip.className='sleeve-tab';flip.setAttribute('aria-expanded','false');
 const sleeve=document.createElement('aside');sleeve.className='sleeve-back';sleeve.hidden=true;sleeve.innerHTML='<small>ON THE BACK OF THE SLEEVE</small><p>Sara, I was going to let you pick the next song, but you’d put Lana on and I’d forget what I was about to say. So I wrote it here. I wolf you.</p><em>Walkwasi</em>';content.append(sleeve);
 button('Find the letter in the drawer',()=>drawer()).className='drawer-shortcut';
 button('Lana liner notes',()=>linerNotes());link('Open Spotify ↗','https://open.spotify.com/playlist/'+personal.playlist)
}
function desk(){panel('Desktop','<p>Desktop shortcuts</p>');pinboard();button('Music player',radio);button('Camera roll',()=>gallery('Sara'));button('Open diary',diary);button('Drawing app',sketch);button('Sticker collection',bag);button('Arcade',arcade)}
function diary(){panel('Notebook','<label for="entry">A page for today</label><textarea id="entry"></textarea>');$('#entry').value=read('diary');button('Save page on this device',()=>{save('diary',$('#entry').value);note('Page saved.')})}
function bag(){panel('Charm bag');if(read('print'))button('View photo print',()=>{const [i,n]=read('print').split(',').map(Number);mischief(i,Boolean(n))});const charms=Object.values(JSON.parse(read('charms')||'{}'));const p=document.createElement('p');p.textContent=charms.length?charms.join('  ·  '):'An empty charm ring. Visit Jackie, the café and the arcade to fill it.';content.append(p)}
function drawer(n=0){panel('The secret drawer','<div class="paper">'+['A pink ribbon peeks through the drawer.','Inside lies a parcel tied with a double bow.','A little envelope, addressed to Sara.','For Sara'][n]+'</div>');if(n<3)button(['Slide open','Untie the ribbon','Open envelope'][n],()=>drawer(n+1));else{if(personal.letter){const p=document.createElement('p');p.className='letter';p.textContent=personal.letter;content.append(p)}prize('bow','Envelope ribbon')}}
function cafe(){
 panel('At the cake table','<figure class="cakephoto"><img src="images/18.webp" alt="Jackie beside the cake and dolls"><figcaption>Jackie, on cake duty.</figcaption></figure><label>One wish for another ordinary day <input id="wish" maxlength="120" placeholder="Write it here"></label>');$('#wish').value=read('wish');button('Fold into the photo',()=>{const wish=$('#wish').value.trim();if(!wish){note('Write a wish first.');return}save('wish',wish);panel('Behind the photograph','<div class="paper"></div>');$('.paper').textContent=wish;button('Turn photo over',cafe)});button('See Jackie’s album',()=>gallery('Jackie'))
}
function mischief(i=0,night=false){
 const list=album.Sara;
 if(!Number.isInteger(i)||i<0||i>=list.length)i=0;
 panel('Kuromi photo booth','<div class="booth '+(night?'noir':'')+'"><span>KUROMI PHOTO CLUB</span><img alt="Sara’s portrait"><b>୨୧</b></div>');$('.booth img').src=list[i];
 button('Change shot',()=>mischief((i+1)%list.length,night));button(night?'Soft flash':'Night flash',()=>mischief(i,!night));button('Keep this print',()=>{save('print',[i,Number(night)]);prize('moon','Kuromi photo print')});
}
function arcade(){panel('The arcade','<p>Choose a game.</p>');button('Ribbon pairs',pairs);button('Cherry sequence',sequence);button('Capsule machine',capsule);button('Catch the cherries',catchGame);button('Red flag quiz',()=>quiz());button('Build a bouquet',bouquet)}
function pairs(){panel('Ribbon pairs','<p>Turn two cards at a time and match all four pairs.</p><div class="cards"></div>');let deck=['🎀','🍒','🌙','🌸','🎀','🍒','🌙','🌸'];for(let i=7;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}let first=null,lock=false,count=0;deck.forEach((symbol,i)=>{const b=button('♡',()=>{if(lock||b===first)return;b.textContent=symbol;if(!first){first=b;return}const a=first;first=null;if(a.textContent===symbol){a.disabled=b.disabled=true;if(++count===4){prize('pairs','Twin ribbons');button('Play again',pairs)}}else{lock=true;setTimeout(()=>{a.textContent=b.textContent='♡';lock=false},650)}},$('.cards'));b.setAttribute('aria-label','Card '+(i+1))})}
function sequence(){panel('Cherry sequence','<p>Memorise the order, then cover the card and repeat it.</p>');const choices=['Cherry','Rose','Pearl'];const order=Array.from({length:5},()=>choices[Math.floor(Math.random()*3)]);const card=document.createElement('div');card.className='paper';card.textContent=order.join(' · ');content.append(card);button('Cover card',e=>{e.currentTarget.remove();card.textContent='Your turn';let i=0;for(const x of choices)button(x,()=>{if(x!==order[i]){sequence();note('Try the new sequence.');return}card.textContent=++i+' / 5';if(i===5){content.querySelectorAll('button').forEach(b=>b.disabled=true);prize('cherry','Cherry drop');button('Play again',sequence)}})})}
function verdict(){panel('Screening notes','<div class="paper">Case file 001<br><strong>Joe Goldberg</strong><br>The book recommendation was excellent. The follow-up questions were oddly specific.</div>');for(const s of ['Stamp: under review','Stamp: absolutely not'])button(s,()=>{save('verdict',s);note(s)});note(read('verdict'))}
const chapters=[['The Very Important Dog','A cake went missing from the dollhouse bakery. Jackie volunteered to inspect every crumb.','The detective returned with icing on his whiskers. The bakery offered him a permanent position.'],['Another Picture of the Sky','The evening sky demanded a sitting. Sara raised the camera. A cloud drifted into the frame.','The cloud asked for a second print. It had never seen itself in pink before.']];
function book(i=0,page=0){panel('Pocket books','<small>MINIATURE FICTION · PAGE '+(page+1)+'</small><div class="paper">'+chapters[i][page]+'</div>');if(page<2)button('Turn page →',()=>book(i,page+1));button('Other book',()=>book(1-i));button('Bookmark',()=>{save('bookmark',[i,page]);note('Bookmark tucked in.')})}
function fashion(){panel('Fashion studio','<p>Style a ribbon for an outfit.</p><div class="preview" style="font:italic bold 78px Georgia">୨୧</div>');for(const [n,c] of [['Cherry','#982545'],['Lilac','#73538e'],['Midnight','#282233']])button(n,()=>{$('.preview').style.color=c;save('ribbon',c);note(n+' ribbon saved.')});$('.preview').style.color=read('ribbon')||'#982545';button('Open sketchbook',sketch);pinboard()}
function archive(n=0){const ids=[7,15,6,21];panel('The Contact sheets','<small>STYLE ISSUE &nbsp; 0'+(n+1)+' / 04</small><div class="issue"><img class="photo" src="images/'+ids[n]+'.webp" alt="Sara fashion portrait"><em>'+['Cherry red','After sunset','Soft focus','Evening dress'][n]+'</em></div>');button('Turn the page →',()=>archive((n+1)%4))}
function greet(){panel('Hello, you.','<div class="paper">Or Sara, as I prefer to call you.<br><br>Your room is ready. Jackie got here first.</div>');button('Enter Sara’s room',()=>dialog.close())}
function theme(toggle=true){const dark=toggle?!document.body.classList.contains('dark'):read('dark')==='yes';document.body.classList.toggle('dark',dark);save('dark',dark?'yes':'no');$('#mode').textContent=dark?'☀ Strawberry milk':'☾ After dark'}
function windowView(){
 panel('Window seat','<div class="windowseat" role="img" aria-label="The arched bedroom window at changing hours"></div><label>Light study <input id="hour" type="range" min="0" max="100"><output id="clockface"></output></label>');
 const slider=$('#hour');slider.value=read('light')||35;const paint=()=>{const t=Number(slider.value)/100;$('.windowseat').style.filter='brightness('+(1.08-.68*t)+') hue-rotate('+(-46*t)+'deg) saturate('+(1.2-.5*t)+')';$('#clockface').textContent=['Afternoon','Golden hour','Blue hour','After dark'][Math.min(3,Math.floor(t*4))];save('light',slider.value)};slider.oninput=paint;paint();button('Use this light in the room',()=>{const dark=Number(slider.value)>=60;if(dark!==document.body.classList.contains('dark'))theme();dialog.close()})
}
const places=[
 ['Jackie',17,85,()=>gallery('Jackie')],['Side A',68,48,radio],['Personal computer',84,45,desk],['Cake table',52,61,cafe],['Arcade',94,68,arcade],['Secret drawer',87,72,()=>drawer()],['Kuromi photo booth',24,56,()=>mischief()],['At the window',52,28,windowView],['Pocket books',87,24,()=>book(...(read('bookmark')||'0,0').split(',').map(Number))],['Camera roll',30,18,()=>gallery('Sara')],['Fashion studio',null,null,fashion],['Contact sheets',null,null,()=>archive()],['Charm bag',null,null,bag],['Notebook',null,null,diary],['Screening notes',null,null,verdict]];
for(const [name,x,y,fn] of places){button(name+'  ↗',fn,$('#links'));if(x){const b=button('',fn,$('#scene'));b.className='pin';b.style.left=x+'%';b.style.top=y+'%';b.setAttribute('aria-label',name);const s=document.createElement('span');s.textContent=name;b.append(s)}}
$('#hints').onclick=e=>{const on=$('#scene').classList.toggle('labels');e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.textContent=on?'Hide labels':'Show labels'};
$('#close').onclick=()=>dialog.close();$('#intro').onclick=greet;$('#mode').onclick=()=>theme();theme(false);
$('#birthday').textContent=new Date(personal.birthday+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
function capsule(){
 panel('Capsule machine','<div class="machine"><div class="globe">✿　♡<br>✦　୨୧</div><div class="slot"></div></div>');
 const prizes=['Pearl button','Rose pin','Silver bell','Velvet bow'];
 button('Turn the knob',e=>{const name=prizes[Math.floor(Math.random()*prizes.length)];$('.slot').textContent='◓';e.currentTarget.remove();button('Open capsule',()=>{prize(name,name);$('.slot').textContent='♡'});button('Turn again',capsule)})
}
function quiz(i=0,flags=0){
 const cases=['A bookseller bookmarks your novel with a hand-drawn map to your house.','Your date brings a library card and returns every book on time.','He has organised your bookshelf. You have never given him a key.'];
 if(i===cases.length){panel('The red flag quiz','<div class="paper">'+['Your benefit-of-the-doubt department is working overtime.','One eyebrow raised. The other is considering it.','Two flags filed. The library card checks out.','Even the library card is going in the evidence folder.'][flags]+'</div>');button('Try again',()=>quiz());return}
 panel('The red flag quiz','<small>CASE '+(i+1)+' / 3</small><div class="paper">'+cases[i]+'</div>');
 button('Raise a red flag',()=>quiz(i+1,flags+1));button('Let it slide',()=>quiz(i+1,flags))
}
function catchGame(){
 panel('Catch the cherries','<p>Slide across the basket lane or use the arrow keys. Catch twelve falling cherries. Each catch earns a point.</p><canvas id="lane" width="480" height="280" tabindex="0" aria-label="Cherry basket lane"></canvas>');const c=$('#lane'),ctx=c.getContext('2d');let basket=240,x=240,y=0,score=0,round=0,paused=false,last=0;
 function draw(now){if(!dialog.open||!c.isConnected)return;const dt=last?Math.min(50,now-last):0;last=now;if(!paused)y+=dt*(.1+round*.012);ctx.fillStyle='#f6e1e5';ctx.fillRect(0,0,480,280);ctx.font='30px Georgia';ctx.fillText('🍒',x-15,y);ctx.fillText('🧺',basket-15,267);ctx.font='15px system-ui';ctx.fillStyle='#542a3b';ctx.fillText('Cherries '+score+'  ·  '+(round+1)+'/12',12,23);
 if(y>=245){if(Math.abs(x-basket)<36)score++;round++;y=0;x=20+Math.random()*440;if(round===12){const best=Math.max(score,Number(read('best')));save('best',best);note('Caught '+score+' / 12 · Best '+best);return}}requestAnimationFrame(draw)}
 c.onpointerdown=c.onpointermove=e=>{const r=c.getBoundingClientRect();basket=Math.max(18,Math.min(462,(e.clientX-r.left)*480/r.width))};c.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();basket=Math.max(18,Math.min(462,basket+(e.key==='ArrowLeft'?-22:22)))}};requestAnimationFrame(draw);c.focus();button('Pause',e=>{paused=!paused;e.currentTarget.textContent=paused?'Resume':'Pause'});button('Restart',catchGame)
}
function bouquet(){
 panel('Build a bouquet','<canvas id="flowers" width="480" height="420"></canvas><div><label>Flower <select id="bloom"><option>🌹</option><option>🌷</option><option>🌸</option></select></label> <label>Wrap <select id="wrap"><option value="#dbaabb">Rose</option><option value="#bea5d7">Lilac</option></select></label> <label>Ribbon <input id="tie" type="color" value="#963b59"></label></div><label>Message <input id="card" maxlength="42" value="For Sara"></label>');const c=$('#flowers'),ctx=c.getContext('2d');
 function draw(){ctx.fillStyle='#fff4e9';ctx.fillRect(0,0,480,420);ctx.strokeStyle='#758360';ctx.lineWidth=4;ctx.font='49px serif';for(const [x,y] of [[135,130],[190,85],[247,72],[297,98],[340,140],[211,137],[266,133]]){ctx.beginPath();ctx.moveTo(240,310);ctx.lineTo(x,y);ctx.stroke();ctx.fillText($('#bloom').value,x-22,y)}ctx.fillStyle=$('#wrap').value;ctx.beginPath();ctx.moveTo(128,164);ctx.lineTo(345,164);ctx.lineTo(257,340);ctx.closePath();ctx.fill();ctx.fillStyle=$('#tie').value;ctx.font='bold 48px Georgia';ctx.fillText('୨୧',211,275);ctx.font='italic 23px Georgia';ctx.textAlign='center';ctx.fillText($('#card').value,240,390,450);ctx.textAlign='left'}
 content.oninput=()=>{if(c.isConnected)draw()};draw();button('Save bouquet PNG',()=>{const a=document.createElement('a');a.download='saras-bouquet.png';a.href=c.toDataURL();a.click()})
}

function sketch(){
 panel('Fashion sketchbook','<canvas id="sketch" width="640" height="440" aria-label="Draw on the sketchbook with a finger or pointer"></canvas><label>Ink <input id="ink" type="color" value="#a33257"></label>');
 const c=$('#sketch'),ctx=c.getContext('2d'),history=[];ctx.fillStyle='#fff8ee';ctx.fillRect(0,0,c.width,c.height);
 function pos(e){const r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]}
 c.onpointerdown=e=>{history.push(ctx.getImageData(0,0,c.width,c.height));if(history.length>12)history.shift();c.setPointerCapture(e.pointerId);ctx.lineWidth=4;ctx.lineCap='round';ctx.strokeStyle=$('#ink').value;ctx.beginPath();ctx.moveTo(...pos(e))};
 c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId)){ctx.lineTo(...pos(e));ctx.stroke()}};c.onpointerup=e=>c.releasePointerCapture(e.pointerId);
 button('Undo stroke',()=>{if(history.length)ctx.putImageData(history.pop(),0,0)});button('Save sketch PNG',()=>{const a=document.createElement('a');a.download='saras-sketch.png';a.href=c.toDataURL();a.click()})
}

function screening(step=0){
 const shots=[['The bookshop','Joe remembers a perfect conversation. The till receipt says the whole encounter lasted forty seconds.','The receipt','His narration'],['The diary','A page looks freshly torn. Its ink is dry, but the date in the margin is in pencil. Which detail could someone change most easily?','The date','The ink'],['The edit','Cut from a woman glancing left to a closed door. Did the first shot actually show what she was looking at?','No','Yes']];
 if(step===shots.length){panel('Final cut','<article class="screening"><h3>Trust the cut?</h3><p>Joe supplies the voice. Amy supplies the page. You found the gap between the story and the evidence.</p></article>');button('Rewind',()=>screening());return}
 const [title,clue,right,wrong]=shots[step];panel('The unreliable narrator','<article class="screening"><small>EDITING ROOM · TAKE '+(step+1)+' / 3</small><h3>'+title+'</h3><p>'+clue+'</p></article>');if(!step){const q=document.createElement('p');q.textContent='Which source would you check first?';content.append(q)};for(const answer of (step===1?[wrong,right]:[right,wrong]))button(answer,()=>answer===right?screening(step+1):note('Look at what the scene can actually prove.'))
}
$('#listen').onclick=radio;$('#casebook').onclick=()=>screening();$('#envelope').onclick=()=>drawer(3);
function linerNotes(side=0){
 const notes=[
 ['Norman Fucking Rockwell!','Venice Bitch','Give this one the whole side. At first there’s a voice and a guitar to follow. By the time the guitars start wandering, the song has quietly changed the scale of the room.'],
 ['Honeymoon','Music to Watch Boys To','Listen once for the voice and once for the space around it. That little flute line seems to drift in from another room.']
 ];
 const [record,track,copy]=notes[side];panel('Liner notes','<article class="liner"><small>LANA DEL REY &nbsp; / &nbsp; LISTENING NOTES</small><h3>'+track+'</h3><em>'+record+'</em><p>'+copy+'</p></article>');
 button('Flip the sleeve',()=>linerNotes(1-side));button('Back to Sara’s playlist',radio)
}


const boardPreview={"id": "636133516166483505", "src": "https://i.pinimg.com/564x/95/b3/a5/95b3a531d4e05645bcc393bfb3069515.jpg"};

let boardItems=[boardPreview];
const boardViews=new Set();
function pinboard(host=content){
 const board=document.createElement('article');board.className='film-board';host.append(board);
 board.innerHTML='<div class="board-head"><div><small>PINTEREST BOARD</small><h3>Amy<span>✳</span></h3></div><a class="visit">Open board ↗</a></div><div class="pin-gallery"></div>';
 const visit=board.querySelector('.visit');visit.href=personal.pinterest;visit.target='_blank';visit.rel='noopener';
 const gallery=board.querySelector('.pin-gallery');
 gallery.className='film-viewer';
 gallery.innerHTML='<div class="film-stage"><img alt="Selected pin from Amy"></div><div class="film-controls"><button aria-label="Previous pin">←</button><output aria-live="polite"></output><button aria-label="Next pin">→</button><a target="_blank" rel="noopener">Original pin ↗</a></div><div class="film-strip" aria-label="Choose a pin"></div>';
 const stage=gallery.querySelector('.film-stage'),image=stage.querySelector('img'),strip=gallery.querySelector('.film-strip'),controls=gallery.querySelector('.film-controls'),arrows=controls.querySelectorAll('button');
 let current=0;
 function select(index){
  current=(index+boardItems.length)%boardItems.length;const pin=boardItems[current];image.src=pin.src;
  controls.querySelector('output').textContent=(current+1)+' / '+boardItems.length;controls.querySelector('a').href='https://www.pinterest.com/pin/'+pin.id+'/';
  [...strip.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
  const active=strip.children[current];if(active)strip.scrollLeft=active.offsetLeft-strip.offsetLeft-(strip.clientWidth-active.offsetWidth)/2;
 }
 arrows[0].onclick=()=>select(current-1);arrows[1].onclick=()=>select(current+1);
 stage.tabIndex=0;stage.setAttribute('aria-label','Pin viewer. Use left and right arrows to browse.');
 stage.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();select(current+(e.key==='ArrowRight'?1:-1))}};
 let start;stage.ontouchstart=e=>{start=e.touches[0].clientX};stage.ontouchend=e=>{const delta=e.changedTouches[0].clientX-start;if(Math.abs(delta)>45)select(current+(delta<0?1:-1))};
 function render(){
  const selected=strip.children.length>1?image.getAttribute('src'):null;strip.replaceChildren();
  boardItems.forEach((pin,i)=>{const thumb=button('',()=>select(i),strip);thumb.setAttribute('aria-label','Show pin '+(i+1));const t=new Image();t.src=pin.src;t.alt='';thumb.append(t)});
  arrows.forEach(b=>b.disabled=boardItems.length<2);select(Math.max(0,boardItems.findIndex(pin=>pin.src===selected)));
 }
 render();for(const view of boardViews)if(!view.board.isConnected)boardViews.delete(view);boardViews.add({board,render});
}
pinboard($('#boardWall'));
fetch('https://widgets.pinterest.com/v3/pidgets/boards/dingdongding____/amy/pins/').then(r=>r.json()).then(({data})=>{
 if(!Array.isArray(data?.pins))return;
 const next=data.pins.filter(p=>p.id&&p.images?.['564x']?.url).map(p=>({id:p.id,src:p.images['564x'].url}));
 if(next.length){boardItems=next;for(const view of boardViews)if(view.board.isConnected)view.render()}
}).catch(()=>{});

$('#birthdayCard').onclick=()=>{
 panel('Happy birthday, Sara','<article class="card-inside"><small>28 DECEMBER</small><p>Sara,</p><p>I hope this year gives you the kind of evenings you try to photograph before the light changes. I hope Jackie sits still for exactly one picture, and that the blurry one ends up being your favourite anyway.</p><p>I have a feeling it’s going to be beautiful. Partly because there’s so much ahead of you. Mostly because you’ll be there, finding the one pink cloud everyone else walked past. Beautiful, just like you.</p><p>I wolf you.</p><em>Walkwasi</em></article>');
};

