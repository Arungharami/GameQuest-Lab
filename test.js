const assert=require('node:assert/strict'),E=require('./public/engine.js');require('./public/curriculum.js');let count=0;
for(let m of CURRICULUM){assert.equal(m.activities.length,5);for(let a of m.activities)assert.equal(a.id.slice(0,2),m.id);for(let p of m.projects){let s=E.create(p.mode,p);E.start(s);for(let i=0;i<100;i++)E.update(s,.016,{ArrowRight:true});assert(Number.isFinite(s.player.x));count++}}
assert.equal(count,30);assert.equal(CURRICULUM.length,20);assert.equal(new Set(CURRICULUM.flatMap(m=>m.activities.map(a=>a.id))).size,100);
let s=E.start(E.create('maze'));for(let i=0;i<8;i++)E.command(s,'ArrowRight');for(let i=0;i<5;i++)E.command(s,'ArrowDown');assert.equal(s.status,'won');
s=E.start(E.create('collect'));s.player={...s.objects[0]};E.update(s,.01);assert.equal(s.score,1);
s=E.start(E.create('paint'));E.click(s,150,50);assert.equal(s.grid[0][0],1);
s=E.start(E.create('aim'));E.click(s,300,200);assert.equal(s.score,1);
s=E.start(E.create('puzzle'));let before=JSON.stringify(s.grid);E.click(s,150,50);E.click(s,150,50);assert.equal(JSON.stringify(s.grid),before);
s=E.start(E.create('dodge'));E.pause(s);E.update(s,.05);assert.equal(s.elapsed,0);
s=E.start(E.create('race'));s.elapsed=s.seconds-.01;E.update(s,.05);assert.equal(s.status,'won');
s=E.start(E.create('platform'));for(let i=0;i<20;i++)E.update(s,.016);assert(s.player.grounded);E.command(s,'ArrowUp');assert(s.player.vy<0);
s=E.start(E.create('animation'));E.update(s,.05);assert(s.frame>0);
console.log('20 missions, 100 unique activities, 30 template initialization checks, 9 mechanics checks passed');
