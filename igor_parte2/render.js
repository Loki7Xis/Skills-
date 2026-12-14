const {chromium}=require('playwright');
(async()=>{
  const [,,out,...ts]=process.argv;
  let times;
  if(ts[0]==='range'){const a=+ts[1],b=+ts[2];times=[];for(let f=Math.round(a*30);f<Math.round(b*30);f++)times.push(f/30);}
  else times=ts.map(Number);
  const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920}});
  p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('file://'+__dirname+'/cena.html'); await p.evaluate(()=>document.fonts.ready);
  await p.evaluate(()=>Promise.all([...document.fonts].map(f=>f.load())));
  for(let i=0;i<times.length;i++){await p.evaluate(([t,f])=>render(t,f),[times[i],Math.round(times[i]*30)]);
    await p.screenshot({path:`${out}/f${String(i).padStart(4,'0')}.png`});}
  await b.close();
})();
