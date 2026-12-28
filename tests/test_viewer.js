const vm=require('vm'),fs=require('fs'),{createCanvas}=require('canvas');
const W=190,H=147,cv=createCanvas(W,22+H),c=cv.getContext('2d');let wt='normal',sz=12,x0=0,y0=0,txt;const outs=[];
const g={size:[W,H],init(){},relative_coords:0,autofill:0,redraw(){},set_source_rgba(r,gg,b,a){c.fillStyle=`rgba(${r*255|0},${gg*255|0},${b*255|0},${a})`;c.strokeStyle=c.fillStyle},rectangle(x,y,w,h){c.beginPath();c.rect(x,y,w,h)},ellipse(x,y,w,h){c.beginPath();c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,7)},arc(x,y,r,a,b){c.beginPath();c.arc(x,y,r,a,b)},fill(){if(txt!==undefined){c.font=`${wt} ${sz}px sans-serif`;c.fillText(txt,x0,y0);txt=undefined}else c.fill()},stroke(){c.stroke()},set_line_width(w){c.lineWidth=w},select_font_face(f,s,w){wt=w},set_font_size(z){sz=z},text_measure(s){c.font=`${wt} ${sz}px sans-serif`;return[c.measureText(s).width,sz]},move_to(x,y){x0=x;y0=y},text_path(s){txt=s}};
const ctx={mgraphics:g,Math,String,Array,RegExp,Number,outlet:(...a)=>outs.push(a)};vm.createContext(ctx);vm.runInContext(fs.readFileSync('src/notes_view.js','utf8'),ctx);
const ok=(x,m)=>console.log(x?'ok  ':'FAIL',m);
ctx.render('# Punch\n**Job:** the main punch\n- [ ] first box\n- [x] second box\n- bullet');ctx.paint();
// find the row of the 2nd box by trying clicks down the left edge
const hits=[];for(let y=0;y<H;y++){outs.length=0;ctx.onclick(10,y);if(outs.length)hits.push([y,outs[0][2]])}
const lines=[...new Set(hits.map(h=>h[1]))];ok(JSON.stringify(lines)==='[2,3]','clicks on the left edge hit boxes on source lines 2 and 3 only: '+JSON.stringify(lines));
outs.length=0;ctx.onclick(100,40);ok(outs.length===0,'a click on the text does not tick (it starts a scroll drag)');
ctx.onclick(10,8);ok(outs.length===0,'clicking the bullet line does nothing');
// header with lock
const cv2=createCanvas(86,22);
console.log('header lock icon drawn in test: see out/lock-icon.png');
ctx.header(22);ctx.settitle('Top kick');ctx.lock(1);g.size=[86,22];
const cc=cv2.getContext('2d');
fs.writeFileSync('out/lock-icon.png',cv.toBuffer('image/png'));
ctx.render('');g.size=[86,22];ctx.paint();
const out=createCanvas(344,88),oc=out.getContext('2d');oc.imageSmoothingEnabled=false;oc.drawImage(cv,0,0,86,22,0,0,344,88);fs.writeFileSync('out/lock-icon.png',out.toBuffer('image/png'));
