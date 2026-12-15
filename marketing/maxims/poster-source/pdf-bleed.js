const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+__dirname+'/poster-bleed.html');await p.evaluate(()=>document.fonts.ready);
const ov=await p.evaluate(()=>{const ol=document.getElementById('list').getBoundingClientRect();const f=document.querySelector('.foot').getBoundingClientRect();return {listBottom:ol.bottom,footTop:f.top}});
console.log(JSON.stringify(ov));
await p.pdf({path:__dirname+'/poster-bleed.pdf',width:'8.75in',height:'11.25in',printBackground:true,preferCSSPageSize:true});
await p.setViewportSize({width:840,height:1080});await p.screenshot({path:__dirname+'/poster-bleed.png'});await b.close();})();
