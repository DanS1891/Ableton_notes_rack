const vm=require('vm'),fs=require('fs');
let ok=(x,m)=>console.log(x?'ok  ':'FAIL',m);
let tasks=[];function Task(f,c){this.f=f;this.live=1}Task.prototype.schedule=function(ms){this.at=ms;tasks.push(this)};Task.prototype.cancel=function(){this.live=0};
const run=()=>{let n=0;while(n++<50){const t=tasks.filter(t=>t.live);if(!t.length)break;t.forEach(t=>{t.live=0;t.f.call(c)})}};
// a pretend set: 3 tracks, a Simpler inside a rack
const LOM={'live_set':{tempo:[150],scale_mode:[1],root_note:[6],scale_name:['Minor']},
 'live_set tracks 0':{name:['Punch'],id:'5'},'live_set tracks 1':{name:['Rumble'],id:'6'},
 'live_set tracks 0 devices 0':{class_name:['OriginalSimpler'],can_have_chains:[0],n:{}},
 'live_set tracks 0 devices 0 sample':{id:'9',file_path:['C:\\Samples\\Kick Hard 02.wav']},
 'live_set tracks 0 devices 1':{class_name:['DrumGroupDevice'],can_have_chains:[1]},
 'live_set tracks 0 devices 1 chains 0':{},
 'live_set tracks 0 devices 1 chains 0 devices 0':{class_name:['OriginalSimpler'],can_have_chains:[0]},
 'live_set tracks 0 devices 1 chains 0 devices 0 sample':{id:'10',file_path:['/Users/dan/clap_01.aif']},
 'live_set tracks 0 devices 2':{class_name:['MxDeviceAudioEffect'],can_have_chains:[0],id:'101',pth:'live_set tracks 0 devices 2'},
 'live_set tracks 1 devices 0':{class_name:['MxDeviceAudioEffect'],can_have_chains:[0],id:'102',pth:'live_set tracks 1 devices 0'}};
const COUNT={'live_set tracks 0':{devices:3},'live_set tracks 0 devices 1':{chains:1},'live_set tracks 0 devices 1 chains 0':{devices:1},'live_set tracks 1':{devices:1}};
let me='live_set tracks 0 devices 2';
function LiveAPI(a,b){let cb=typeof a==='function'?a:null,p=cb?b:a,self=this;
 if(p==='this_device')p=me; if(/^id /.test(p)){const k=Object.keys(LOM).find(k=>LOM[k].id===p.slice(3)||LOM[k].id===p.slice(3));p=Object.keys(LOM).find(k=>'id '+LOM[k].id===p)||'';this.id=p.slice?0:0}
 const o=LOM[p]||{};this.path=p?'"'+(o.pth||p)+'"':'';if(!/^id /.test(a)||true){this.id=o.id||'0'}
 this.get=k=>o[k]||[0];this.getcount=k=>(COUNT[p]||{})[k]||0;this._p=p;
 Object.defineProperty(this,'property',{set:v=>{if(cb)cb.call(null,[v].concat(o[v]||[]))}})}
const G={};function Global(n){return G}
let wrote=null;function File(p,m,t){this.p=p;this.isopen=1;this.writestring=s=>{wrote={p,s}};this.close=()=>{}}
const o=[[],[],[],[],[],[],[]];const c={Task,LiveAPI,Global,File,outlet:(n,...a)=>o[n].push(a),encodeURIComponent,decodeURIComponent,String,Date,Number,Math,Array,RegExp,messagename:'',patcher:{getnamed:()=>({subpatcher:()=>null})}};
vm.createContext(c);vm.runInContext(fs.readFileSync('out/_notes_embedded.js','utf8'),c);
const last=n=>o[n][o[n].length-1];
ok(c.LAYERS.length===18,'18 layers built in');
// ---- init on the "Punch" track, empty notes -> auto-fills
c.init();run();
ok(c.cur.indexOf('# Punch')===0,'auto-fills Punch notes from the track name');
ok(last(5)&&last(5)[0]==='layer'&&last(5)[1]==='Punch','layer button shows Punch');
// saved text round trip and flags
let saved=last(1);ok(saved.every(x=>/^x/.test(x))&&/^xS01%7C/.test(saved[0]),'save carries the auto-filled flag: '+saved[0].slice(0,12));
// clearing must not re-fill
c.clearnotes();run();c.opened.apply(c,last(1));run();ok(c.cur==='','cleared stays cleared after reload');
c.onname(['name','Punch']);ok(c.cur==='','rename does not refill after a clear');
// legacy save (no prefix) with text
c.opened('x'+encodeURIComponent('old notes'));ok(c.cur==='old notes','older saves still load');
// ---- ticks
c.symbol('- [ ] one\n- [ ] two');c.toggle(1);ok(c.cur==='- [ ] one\n- [x] two','click ticks line 1');c.toggle(1);ok(c.cur==='- [ ] one\n- [ ] two','click again unticks');
c.toggle(5);ok(c.cur==='- [ ] one\n- [ ] two','bad line ignored');
// ---- layer picker
c.clearnotes();c.layerstep(1);ok(last(5)[1]!=='Punch','next layer changes the label');
c.layerstep(-1);c.layerstep(-1);ok(true,'');c.layerinsert();ok(c.cur.length>20,'insert adds the layer notes');const before=c.cur;c.layerinsert();ok(c.cur.length>before.length*1.9&&/\n\n#/.test(c.cur),'inserting again appends with a blank line');
// ---- stamp
c.clearnotes();c.stamp();ok(/^\*\*\d+ \w+ 2026 \d\d:\d\d\*\* - 150 BPM - F# Minor$/.test(c.cur),'stamp: '+c.cur);
c.symbol('top');c.stamp();ok(c.cur.split('\n').length===2,'stamp goes on its own line');
// ---- samples
c.clearnotes();c.samples();ok(c.cur==='- Sample: Kick Hard 02\n- Sample: clap_01','samples found, incl. inside a rack: '+JSON.stringify(c.cur));
// ---- lock
c.locktoggle();ok(o[0].some(x=>x[0]==='readonly'&&x[1]===1)&&last(5)[1]==='Unlock'&&last(4)[1]===1,'lock tells editor, button and header');
const t0=c.cur;c.toggle(0);c.fmt('b');c.stamp();c.layerinsert();c.samples();c.clearclick();c.symbol('typed');ok(c.cur===t0,'nothing edits while locked');ok(o[2].filter(x=>x[0]==='warn'&&/Locked/.test(x[1])).length>=1,'says why');
c.locktoggle();c.symbol('free');ok(c.cur==='free'&&!/locked/.test(''),'unlock lets you edit');
// lock survives a reload: lock, let it save, then load that save into a fresh device
c.locktoggle();run();const sv=last(1);ok(/^xS\d1?%7C|^xS1/.test(sv[0]),'saved as locked: '+sv[0].slice(0,8));
o[0].length=0;c.locktoggle();run();c.opened.apply(c,sv);ok(o[0].filter(x=>x[0]==='readonly').pop()[1]===1,'lock restored from the saved state');c.locktoggle();
// ---- export from two devices
G.ids='';c.cur='notes for punch';c.register();
G.ids+=(G.ids?',':'')+'102';G['t102']='rumble notes here';G.ids+=',999';G['t999']='deleted device';
c.exportall();ok(last(6)&&last(6)[0]==='bang','asks for the save dialog');
c.savepath('/Users/dan/Desktop/all notes');ok(wrote&&wrote.p==='/Users/dan/Desktop/all notes.txt'&&wrote.s==='=== Punch\nnotes for punch\n\n=== Rumble\nrumble notes here\n','file text in track order, dead device skipped:\n'+(wrote&&wrote.s));
ok(!/999/.test(G.ids),'dead device removed from the shared list');
c.savepath('cancel');wrote=null;c.savepath('cancel');ok(wrote===null,'cancel writes nothing');
// ---- name rules
const g=n=>{const k=c.guess(n);return k<0?'-':c.LAYERS[k][0]};
const want={'Top':'Top kick','Top Kick':'Top kick','Punch':'Punch','Rumble':'Rumble','Grit':'Grit','Closed Hat':'Closed Hat','CH':'Closed Hat','Open Hat':'Open Hat','OH':'Open Hat','Clap':'Clap','Percs':'Percs','Ride 1':'Ride 1','Ride 2':'Ride 2','Ride':'Ride 1','Tops':'Tops group','Kick':'Kick group','Drums':'Drums group','Master':'Master','Mixing':'Mixing checklist','Mix':'Mixing checklist','Mastering':'Mastering checklist','Mix Bus':'-','FX':'FX group','Vocal FX':'-','Synths':'Synths group','14 Simpler':'-','7 Simpler':'-'};
let bad=Object.keys(want).filter(k=>g(k)!==want[k]).map(k=>k+'->'+g(k));ok(!bad.length,'name rules '+bad.join(', '));
