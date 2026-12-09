/* Draws the app icons (web app, Android launcher and shortcuts): a talavera-blue tile with a speech bubble and ñ.
   Run: node tools/icons.js   (needs Playwright) */
const {chromium}=require(process.env.PW||'playwright');
const path=require('path'),fs=require('fs');
const root=path.join(__dirname,'..'),res=path.join(root,'android/app/src/main/res');
const font="@font-face{font-family:'Outfit';font-weight:700;src:url(data:font/woff2;base64,"+fs.readFileSync(path.join(root,'fonts/outfit-700.woff2')).toString('base64')+") format('woff2')}";
(async()=>{
  const b=await chromium.launch();const pg=await b.newPage({deviceScaleFactor:1});
  await pg.setContent('<html><head><style>'+font+'</style></head><body style="margin:0;background:transparent"><span style="font:700 20px Outfit">ñ</span></body></html>');
  await pg.evaluate(()=>document.fonts.load('700 40px Outfit'));
  await pg.evaluate(()=>{
    window.draw=(name,size,{bg=true,pad=.12,round=false,fgOnly=false})=>{
      document.body.innerHTML='';const c=document.createElement('canvas');c.width=c.height=size;document.body.appendChild(c);
      const x=c.getContext('2d'),S=size;
      if(round){x.beginPath();x.arc(S/2,S/2,S/2,0,7);x.clip()}
      const BG={app:['#2e63c4','#173a80'],review:['#f2a922','#c27a0c'],lesson:['#2e63c4','#173a80']}[name];
      if(bg){const g=x.createRadialGradient(S/2,S*.3,S*.05,S/2,S*.45,S*.78);g.addColorStop(0,BG[0]);g.addColorStop(1,BG[1]);x.fillStyle=g;x.fillRect(0,0,S,S);
        // talavera corner petals
        x.fillStyle='rgba(255,253,248,.18)';for(const[cx,cy]of[[0,0],[S,0],[0,S],[S,S]]){for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;x.beginPath();x.ellipse(cx+Math.cos(a)*S*.09,cy+Math.sin(a)*S*.09,S*.075,S*.04,a,0,7);x.fill()}}
      }
      const o=S*pad,w=S-2*o;
      if(name==='review'){ // circular arrow
        x.strokeStyle='#fffdf8';x.lineWidth=w*.12;x.lineCap='round';x.beginPath();x.arc(S/2,S/2,w*.3,-.5,Math.PI*1.55);x.stroke();
        x.fillStyle='#fffdf8';const ax=S/2+Math.cos(-.5)*w*.3,ay=S/2+Math.sin(-.5)*w*.3;x.beginPath();x.moveTo(ax+w*.13,ay-w*.02);x.lineTo(ax-w*.08,ay-w*.12);x.lineTo(ax-w*.02,ay+w*.12);x.closePath();x.fill();
        return c.toDataURL('image/png');
      }
      // speech bubble
      const bw=w*.86,bh=w*.66,bx=S/2-bw/2,by=o+w*.1,r=bh*.34;
      x.save();x.shadowColor='rgba(0,0,0,.28)';x.shadowBlur=S*.04;x.shadowOffsetY=S*.015;
      x.fillStyle='#fffdf8';x.beginPath();x.roundRect(bx,by,bw,bh,r);x.fill();
      x.beginPath();x.moveTo(bx+bw*.24,by+bh-2);x.lineTo(bx+bw*.16,by+bh+w*.17);x.lineTo(bx+bw*.46,by+bh-2);x.closePath();x.fill();x.restore();
      // ñ
      x.fillStyle='#1f4fa3';x.textAlign='center';x.textBaseline='alphabetic';x.font=`700 ${bh*1.02}px Outfit`;x.fillText('ñ',S/2-bw*.06,by+bh*.8);
      // marigold flower
      const fx=bx+bw*.82,fy=by+bh*.26,fr=bh*.13;x.fillStyle='#f2a922';for(let i=0;i<6;i++){const a=i*Math.PI/3;x.beginPath();x.arc(fx+Math.cos(a)*fr,fy+Math.sin(a)*fr,fr*.72,0,7);x.fill()}x.fillStyle='#e2552b';x.beginPath();x.arc(fx,fy,fr*.6,0,7);x.fill();
      return c.toDataURL('image/png');
    };
  });
  async function shot(name,size,file,opt={}){
    const url=await pg.evaluate(([n,s,o])=>draw(n,s,o),[name,size,opt]);
    fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,Buffer.from(url.split(',')[1],'base64'));
  }
  await shot('app',512,path.join(root,'icon-512.png'));
  await shot('app',192,path.join(root,'icon-192.png'));
  await shot('app',512,path.join(root,'icon-maskable-512.png'),{pad:.24});
  await shot('app',180,path.join(root,'apple-touch-icon.png'));
  const D={mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192};
  for(const[k,s]of Object.entries(D))await shot('app',s,path.join(res,'mipmap-'+k,'ic_launcher.png'),{pad:.14,round:false});
  // adaptive icon foreground: content inside the middle 66%
  await shot('app',432,path.join(res,'drawable-nodpi','ic_fg.png'),{bg:false,pad:.27});
  await shot('review',192,path.join(res,'drawable-nodpi','sc_review.png'),{pad:.2,round:true});
  await shot('lesson',192,path.join(res,'drawable-nodpi','sc_lesson.png'),{pad:.2,round:true});
  await b.close();console.log('icons drawn');
})();
