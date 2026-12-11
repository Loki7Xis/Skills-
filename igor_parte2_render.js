const {chromium}=require('playwright');
(async()=>{
  const [,,mode,out]=process.argv;
  const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920}});
  await p.goto('file://'+__dirname+'/igor_parte2_cena.html'); await p.evaluate(()=>document.fonts.ready);
  const times= mode==='stills'?[0.8,2.2,3.4,4.8,5.9,7.0,8.15,9.3]:[...Array(300).keys()].map(i=>i/30);
  for(let i=0;i<times.length;i++){await p.evaluate(t=>render(t),times[i]);
    await p.screenshot({path:`${out}/f${String(i).padStart(4,'0')}.png`});}
  await b.close();
})();
