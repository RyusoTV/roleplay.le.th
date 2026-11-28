(()=>{const c=document.getElementById('bg'),x=c.getContext('2d');let w,h,p=[];function r(){w=c.width=innerWidth;h=c.height=innerHeight}r();onresize=r;
for(let i=0;i<70;i++)p.push({x:Math.random()*2e3,y:Math.random()*2e3,v:Math.random()*.6+.2});
(function f(){x.clearRect(0,0,w,h);p.forEach(a=>{a.y-=a.v;if(a.y<0)a.y=h;a.x%=w;x.fillStyle='#18c8ff88';x.fillRect(a.x,a.y,2,2)});requestAnimationFrame(f)})()})();
