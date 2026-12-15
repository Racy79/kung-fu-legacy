const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+__dirname+'/poster.html');await p.evaluate(()=>document.fonts.ready);
const ov=await p.evaluate(()=>{const ol=document.getElementById('list').getBoundingClientRect();const f=document.querySelector('.foot').getBoundingClientRect();return {listBottom:ol.bottom,footTop:f.top}});
console.log(JSON.stringify(ov));
await p.pdf({path:__dirname+'/poster.pdf',width:'8.5in',height:'11in',printBackground:true,preferCSSPageSize:true});
await p.setViewportSize({width:816,height:1056});await p.screenshot({path:__dirname+'/poster.png'});await b.close();})();
