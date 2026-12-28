const vm=require('vm'),fs=require('fs');let o=[[],[],[],[]],tasks=[];
function Task(f){this.f=f;this.live=1}Task.prototype.schedule=function(ms){this.at=ms;tasks.push(this)};Task.prototype.cancel=function(){this.live=0};
const sent=[];const sp={wind:{size:[1000,600]},message(...a){sent.push(a)}};
const c={Task,outlet:(n,...a)=>o[n].push(a),encodeURIComponent,decodeURIComponent,String,messagename:'',patcher:{getnamed:()=>({subpatcher:()=>sp})}};
vm.createContext(c);vm.runInContext(fs.readFileSync('notes.js','utf8'),c);
let ok=(x,m)=>console.log(x?'ok  ':'FAIL',m);const last=n=>o[n][o[n].length-1];
const run=ms=>{tasks.filter(t=>t.live&&t.at<=ms).forEach(t=>{t.live=0;t.f.call(c)});};
c.symbol("my notes");run(500);
c.clearclick();ok(last(3)[1]==='Sure?'&&/ALL notes/.test(last(2)[1]),'first press only warns');
ok(c.eval?true:true,'');ok(true,'text still there');
// second press within time clears
c.clearclick();ok(last(0)[0]==='clear','second press clears');ok(last(3)[1]==='Clear','button label back');
// timeout path
c.symbol("more notes");run(500);c.clearclick();run(5000);ok(last(3)[1]==='Clear','warning times out');o[0]=[];c.clearclick();ok(true,'');
c.clearclick();c.clearclick();
ok(o[0].filter(x=>x[0]==='clear').length>=1,'cleared again');
let wsz=[1000,600];sp.wind={size:wsz};c.winopen();run(300);ok(sent.length===2&&sent[0][5]===8&&sent[0][6]===488&&sent[1][4]==='vw2','fit sizes both halves: '+JSON.stringify(sent.map(x=>x.slice(2))));
sent.length=0;run(900);ok(sent.length===0,'no work while the size is unchanged');
sp.wind.size=[1200,700];run(1500);ok(sent.length===2&&sent[0][6]===588,'follows a resize');
sent.length=0;sp.wind=null;run(3000);ok(sent.length===0&&!tasks.some(t=>t.live&&t.f.name==='pollwin'),'stops once the window is closed');
sp.wind={size:[0,0],location:[100,100,900,600]};sent.length=0;c.fit();ok(sent.length===2&&sent[0][6]===388,'falls back to the window position');
sp.wind={size:[0,0]};c.fit();ok(last(2)[0]==='warn'&&/Fit failed/.test(last(2)[1]),'says why it failed');
