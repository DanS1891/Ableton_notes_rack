// Draws the strip's notes area with the device's own drawing code and saves PNGs for the README.
// Run from the repo root: node tests/make_previews.js   (needs the `canvas` package)
const vm=require('vm'),fs=require('fs'),{createCanvas}=require('canvas');
const S=3,W=190,H=169;
function strip(text,title,file,accent){
  const cv=createCanvas(W*S,H*S),c=cv.getContext('2d');c.scale(S,S);let wt='normal',sz=12,x0=0,y0=0,txt;
  const g={size:[W,H],init(){},relative_coords:0,autofill:0,redraw(){},set_source_rgba(r,gg,b,a){c.fillStyle=`rgba(${r*255|0},${gg*255|0},${b*255|0},${a})`;c.strokeStyle=c.fillStyle},rectangle(x,y,w,h){c.beginPath();c.rect(x,y,w,h)},ellipse(x,y,w,h){c.beginPath();c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,7)},arc(x,y,r,a,b){c.beginPath();c.arc(x,y,r,a,b)},fill(){if(txt!==undefined){c.font=`${wt} ${sz}px sans-serif`;c.fillText(txt,x0,y0);txt=undefined}else c.fill()},stroke(){c.stroke()},set_line_width(w){c.lineWidth=w},select_font_face(f,s,w){wt=w},set_font_size(z){sz=z},text_measure(s){c.font=`${wt} ${sz}px sans-serif`;return[c.measureText(s).width,sz]},move_to(x,y){x0=x;y0=y},text_path(s){txt=s}};
  const ctx={mgraphics:g,Math,String,Array,RegExp,Number,outlet(){}};vm.createContext(ctx);vm.runInContext(fs.readFileSync('src/notes_view.js','utf8'),ctx);
  ctx.header(22);ctx.settitle(title);if(accent)ctx.accent(...accent);ctx.render(text);ctx.paint();
  fs.writeFileSync(file,cv.toBuffer('image/png'));
}
const sec=n=>fs.readFileSync('notes/layer-notes.md','utf8').split('=== ').slice(1).map(s=>s.split('\n')).find(l=>l[0].trim()===n).slice(1).join('\n').trim();
strip(sec('Punch'),'Punch','docs/strip-punch.png',[1,.30,.43]);
strip(sec('Mixing checklist').replace(/- \[ \]/g,(m,i)=>m).replace('- [ ]','- [x]').replace('- [ ]','- [x]'),'Mixing','docs/strip-mixing.png',[.36,.78,1]);
