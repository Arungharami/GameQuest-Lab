(function(root){
const W=600,H=400,MODES=['collect','maze','race','puzzle','dodge','paint','animation','aim','platform'];
const palettes={mint:['#122c3e','#84e5be','#ffd36f','#f59d9b'],space:['#201f44','#b9a4ff','#71d9f8','#ff8ea8'],sun:['#393023','#ffd36f','#98d5af','#f29c7a']};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)); const hit=(a,b,r=22)=>Math.hypot(a.x-b.x,a.y-b.y)<r;
function rand(seed){let v=seed>>>0;return()=>{v=(v*1664525+1013904223)>>>0;return v/4294967296}}
function create(mode,settings={}){if(!MODES.includes(mode))throw Error('Unknown mode');const s={mode,speed:clamp(+settings.speed||3,1,6),goal:clamp(+settings.goal||4,3,8),seconds:clamp(+settings.seconds||35,15,90),seed:+settings.seed||1,theme:palettes[settings.theme]?settings.theme:'mint',score:0,elapsed:0,status:'ready',player:{x:50,y:200,vy:0},objects:[],grid:[],frame:0,keys:{},cooldown:0,lane:1,paint:1};const r=rand(s.seed);if(mode==='collect'){for(let i=0;i<s.goal;i++)s.objects.push({x:110+r()*430,y:50+r()*290});}
if(mode==='dodge'||mode==='race'){for(let i=0;i<5;i++)s.objects.push({x:80+r()*440,y:-i*95-30,v:50+r()*65});s.player={x:300,y:340,vy:0};}
if(mode==='maze'){s.grid=Array.from({length:6},()=>Array(9).fill(0));for(let y=0;y<6;y++)for(let x=0;x<9;x++)if(y!==0&&x!==8&&r()<.25)s.grid[y][x]=1;s.player={x:0,y:0};}
if(mode==='paint')s.grid=Array.from({length:8},()=>Array(8).fill(0));
if(mode==='puzzle'){s.grid=Array.from({length:4},()=>Array(4).fill(0));for(let i=0;i<4+s.seed%4;i++)flip(s,i%4,Math.floor(r()*4));if(s.grid.flat().every(v=>v===0))flip(s,1,1);}
if(mode==='platform'){s.player={x:25,y:350,vy:0};s.objects=[{x:0,y:375,w:600},{x:120,y:310,w:125},{x:290,y:245,w:120},{x:455,y:180,w:125}];}
if(mode==='aim')s.objects=[{x:300,y:200}];return s}
function flip(s,x,y){for(let [a,b] of [[x,y],[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(a>=0&&a<4&&b>=0&&b<4)s.grid[b][a]^=1}
function start(s){s.status='playing';return s}function pause(s){if(s.status==='playing')s.status='paused';else if(s.status==='paused')s.status='playing';return s}
function command(s,key){if(s.status!=='playing')return;if(s.mode==='maze'){let [dx,dy]=({ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]})[key]||[0,0];let x=clamp(s.player.x+dx,0,8),y=clamp(s.player.y+dy,0,5);if(!s.grid[y][x]){s.player.x=x;s.player.y=y;}if(x===8&&y===5)s.status='won';}if(s.mode==='platform'&&(key==='ArrowUp'||key===' ')){if(s.player.grounded)s.player.vy=-335-s.speed*25;s.player.grounded=false;}if(s.mode==='paint'&&key===' ')s.paint=s.paint%3+1;}
function click(s,x,y){if(s.status!=='playing')return;if(s.mode==='puzzle'){let a=Math.floor((x-140)/80),b=Math.floor((y-40)/80);if(a>=0&&a<4&&b>=0&&b<4){flip(s,a,b);s.score++;if(s.grid.flat().every(v=>v===0))s.status='won'}}if(s.mode==='paint'){let a=Math.floor((x-140)/40),b=Math.floor((y-40)/40);if(a>=0&&a<8&&b>=0&&b<8)s.grid[b][a]=(s.grid[b][a]+1)%4;}if(s.mode==='aim'&&hit({x,y},s.objects[0],35)){s.score++;s.objects[0]={x:50+(s.score*137+s.seed*19)%500,y:55+(s.score*89+s.seed*13)%290};if(s.score>=s.goal)s.status='won'}}
function update(s,dt,keys={}){if(s.status!=='playing')return s;dt=clamp(dt,0,.05);s.elapsed+=dt;s.frame+=dt;let p=s.player,dx=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),dy=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0),speed=s.speed*48;
if(!['paint','animation','puzzle','maze'].includes(s.mode)&&s.elapsed>=s.seconds){s.status=s.mode==='dodge'||s.mode==='race'?'won':'time';return s}
if(['collect','dodge','race'].includes(s.mode)){p.x=clamp(p.x+dx*speed*dt,17,W-17);if(s.mode!=='race')p.y=clamp(p.y+dy*speed*dt,17,H-17);}
if(s.mode==='collect'){s.objects=s.objects.filter(o=>{if(hit(p,o)){s.score++;return false}return true});if(s.score>=s.goal)s.status='won'}
if(s.mode==='dodge'||s.mode==='race'){for(let o of s.objects){o.y+=(o.v+s.speed*12)*dt;if(s.mode==='dodge'&&s.seed%2===0)o.x=clamp(o.x+Math.sign(p.x-o.x)*20*dt,20,580);if(o.y>H+25){o.y=-40;o.x=40+(o.x*17+s.seed*31)%520;s.score++}if(hit(p,o,25))s.status='retry'}}
if(s.mode==='platform'){p.x=clamp(p.x+dx*speed*dt,12,W-12);let old=p.y;p.vy+=700*dt;p.y+=p.vy*dt;p.grounded=false;for(let o of s.objects){if(p.x>=o.x-8&&p.x<=o.x+o.w+8&&old+16<=o.y&&p.y+16>=o.y&&p.vy>=0){p.y=o.y-16;p.vy=0;p.grounded=true;break}}if(p.y<175&&p.x>470)s.status='won';if(p.y>H+60)s.status='retry'}
return s}
function draw(s,g){let [bg,accent,gold,coral]=palettes[s.theme];g.fillStyle=bg;g.fillRect(0,0,W,H);let rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},circle=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()},txt=(v,x,y,c='#fff',size=14)=>{g.fillStyle=c;g.font='bold '+size+'px system-ui';g.fillText(v,x,y)};
for(let x=0;x<W;x+=40)for(let y=0;y<H;y+=40)rect(x,y,1,1,'#ffffff27');
if(s.mode==='maze'){let z=54,ox=57,oy=38;for(let y=0;y<6;y++)for(let x=0;x<9;x++)rect(ox+x*z,oy+y*z,z-3,z-3,s.grid[y][x]?coral:'#28495e');rect(ox+8*z,oy+5*z,z-3,z-3,gold);circle(ox+s.player.x*z+25,oy+s.player.y*z+25,16,accent);}
else if(s.mode==='puzzle'||s.mode==='paint'){let n=s.grid.length,z=s.mode==='paint'?40:80;for(let y=0;y<n;y++)for(let x=0;x<n;x++)rect(140+x*z,40+y*z,z-3,z-3,[ '#29465a',accent,gold,coral][s.grid[y][x]]);}
else if(s.mode==='animation'){let phase=Math.floor(s.frame*s.speed*2)%4,rad=50+phase*10;circle(300,200,rad,accent);circle(280,190,6,bg);circle(320,190,6,bg);txt('POSE '+(phase+1),265,315,gold,15);}
else if(s.mode==='platform'){for(let o of s.objects)rect(o.x,o.y,o.w,14,accent);circle(550,140,15,gold);circle(s.player.x,s.player.y,14,coral);}
else if(s.mode==='aim'){let o=s.objects[0];circle(o.x,o.y,30,gold);circle(o.x,o.y,16,accent);}
else{if(s.mode==='race'){for(let x=150;x<600;x+=150)for(let y=0;y<400;y+=65)rect(x,y,3,30,'#b9d1d0')}for(let o of s.objects)circle(o.x,o.y,14,s.mode==='collect'?gold:coral);rect(s.player.x-14,s.player.y-14,28,28,accent);}
txt('Score '+s.score,14,23,accent,14);if(!['paint','animation','maze','puzzle'].includes(s.mode))txt(Math.max(0,Math.ceil(s.seconds-s.elapsed))+' s',530,23,'#fff',14);if(s.status!=='playing'){rect(110,165,380,70,'#10263ade');txt(({ready:'Ready to create?',paused:'Paused — take a break',won:'Great work! Goal reached',retry:'Try again — learn from it',time:'Time is up — try again'})[s.status]||s.status,155,207,'#fff',18)}}
const api={create,start,pause,command,click,update,draw,MODES,palettes};if(typeof module!=='undefined')module.exports=api;else root.GameEngine=api})(globalThis);
