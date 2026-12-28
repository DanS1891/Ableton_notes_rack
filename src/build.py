import json,struct,time,sys,os
d=os.path.dirname(os.path.abspath(__file__)); out=sys.argv[1] if len(sys.argv)>1 else '.'; os.makedirs(out,exist_ok=True)
JS="notes.js"; VJ="notes_view.js"
lp=[p for p in (os.path.join(d,"layers.md"),os.path.join(d,"..","notes","layer-notes.md")) if os.path.exists(p)][0]
LAY=[]
for sec in open(lp,encoding="utf-8").read().split("=== ")[1:]:
    nm,_,body=sec.partition("\n"); LAY.append([nm.strip(),body.strip()])
js=open(os.path.join(d,JS),encoding="utf-8").read(); assert "var LAYERS = [];  // @LAYERS@" in js
js=js.replace("var LAYERS = [];  // @LAYERS@","var LAYERS = "+json.dumps(LAY,ensure_ascii=True,separators=(",",":"))+";").encode("ascii"); open(os.path.join(out,"_notes_embedded.js"),"wb").write(js)
vjs=open(os.path.join(d,VJ),'rb').read()
def kit():
    B=[];L=[]
    def box(id,cls,rect,pres=None,**k):
        b={"id":id,"maxclass":cls,"patching_rect":rect}
        if pres: b["presentation"]=1; b["presentation_rect"]=pres
        b.update(k); B.append({"box":b})
    def obj(id,text,x,y,ni,no,types=None,**k): box(id,"newobj",[x,y,120.,22.],None,text=text,numinlets=ni,numoutlets=no,outlettype=types or [""]*no,**k)
    def msg(id,t,x,y): box(id,"message",[x,y,90.,22.],None,text=t,numinlets=2,numoutlets=1,outlettype=[""])
    def wire(a,o,b,i=0): L.append({"patchline":{"source":[a,o],"destination":[b,i]}})
    return B,L,box,obj,msg,wire
def check(B,L):
    ids={b["box"]["id"]:b["box"] for b in B}; assert len(ids)==len(B)
    for l in L: (a,o),(c,n)=l["patchline"]["source"],l["patchline"]["destination"]; assert o<ids[a]["numoutlets"] and n<ids[c]["numinlets"],l
ver={"major":9,"minor":1,"revision":5,"architecture":"x64","modernui":1}
def textedit(box,id,rect,pres,**k): box(id,"textedit",rect,pres,numinlets=1,numoutlets=4,outlettype=["","int","",""],outputmode=1,keymode=0,wordwrap=1,readonly=0,border=1.,bgcolor=[0.07,0.07,0.07,1.],textcolor=[0.94,0.93,0.9,1.],fontsize=11.,parameter_enable=0,**k)
# ---- the big window: editor on the left, live preview on the right
WW,HH=900.,520.; B,L,box,obj,msg,wire=kit()
box("i1","inlet",[20.,20.,30.,30.],None,numinlets=0,numoutlets=1,outlettype=[""],index=1,comment="to editor"); box("i2","inlet",[300.,20.,30.,30.],None,numinlets=0,numoutlets=1,outlettype=[""],index=2,comment="to preview"); box("i3","inlet",[600.,20.,30.,30.],None,numinlets=0,numoutlets=1,outlettype=[""],index=3,comment="window"); box("i4","inlet",[800.,20.,30.,30.],None,numinlets=0,numoutlets=1,outlettype=[""],index=4,comment="toolbar labels")
textedit(box,"te2",[20.,100.,430.,380.],[8.,54.,438.,456.],varname="te2"); box("vw2","jsui",[470.,100.,420.,380.],[454.,54.,438.,456.],filename=VJ,varname="vw2",numinlets=1,numoutlets=1,outlettype=[""],parameter_enable=0,border=0)
wire("i1",0,"te2"); wire("i2",0,"vw2"); obj("tb2","t b",20.,500.,1,1,["bang"]); wire("te2",1,"tb2"); wire("tb2",0,"te2")
box("o1","outlet",[20.,600.,30.,30.],None,numinlets=1,numoutlets=0,index=1,comment="text"); wire("te2",0,"o1")
box("o2","outlet",[80.,600.,30.,30.],None,numinlets=1,numoutlets=0,index=2,comment="buttons"); wire("vw2",0,"o2")
x=8.
for k,lab,w,tip in (("h1","H1",32.,"Header: makes your last line a big header"),("h2","H2",32.,"Smaller header"),("b","B",28.,"Bold"),("li","•",28.,"Bullet"),("box","☐",28.,"Tick box"),("code","Type",40.,"Words to type or search (amber)"),("hl","Mark",40.,"Highlight"),("plain","Plain",40.,"Remove the formatting from your last line")):
    box("f_"+k,"live.text",[300.,200.+x,60.,20.],[x,4.,w,20.],numinlets=1,numoutlets=2,outlettype=["",""],mode=0,parameter_enable=0,text=lab,texton=lab,fontsize=10.,fontface=1 if k in("b","h1","h2") else 0,annotation=tip)
    msg("m_"+k,"fmt "+k,500.,200.+x); wire("f_"+k,0,"m_"+k); wire("m_"+k,0,"o2"); x+=w+4
box("fitb","live.text",[300.,300.,60.,20.],[x+12,4.,78.,20.],numinlets=1,numoutlets=2,outlettype=["",""],mode=0,parameter_enable=0,text="Fit window",texton="Fit window",fontsize=9.)
box("clr2","live.text",[300.,340.,60.,20.],[x+94,4.,50.,20.],numinlets=1,numoutlets=2,outlettype=["",""],mode=0,parameter_enable=0,text="Clear",texton="Clear",fontsize=9.,varname="clr2")
msg("mfit","fit",300.,370.); msg("mclr","clearclick",400.,370.); wire("fitb",0,"mfit"); wire("clr2",0,"mclr"); wire("mfit",0,"o2"); wire("mclr",0,"o2")
box("hint","live.comment",[600.,300.,300.,18.],[x+152,6.,300.,16.],text="Buttons format your last line",numinlets=1,numoutlets=0,textjustification=0,fontsize=9.)

# ---- second toolbar row: layer notes, stamp, samples, lock, export
def tbtn(id,lab,rect,msgtext,y,tip="",fs=9.):
    box(id,"live.text",[300.,y,60.,20.],rect,numinlets=1,numoutlets=2,outlettype=["",""],mode=0,parameter_enable=0,text=lab,texton=lab,fontsize=fs,annotation=tip)
    msg("m_"+id,msgtext,500.,y); wire(id,0,"m_"+id); wire("m_"+id,0,"o2")
tbtn("lprev","<",[8.,28.,20.,20.],"layerstep -1",420.,"Previous layer notes")
tbtn("lyr","Layer",[32.,28.,140.,20.],"layerstep 1",440.,"Click for the next layer. Insert adds its notes")
tbtn("lnext",">",[176.,28.,20.,20.],"layerstep 1",460.,"Next layer notes")
tbtn("lins","Insert",[200.,28.,48.,20.],"layerinsert",480.,"Adds this layer's notes at the end")
tbtn("stp","Stamp",[264.,28.,48.,20.],"stamp",500.,"Adds the date, tempo and key")
tbtn("smp","Samples",[316.,28.,60.,20.],"samples",520.,"Lists the Simpler sample names on this track")
tbtn("lck","Lock",[380.,28.,48.,20.],"locktoggle",540.,"Stops edits, so you can't change notes by accident")
tbtn("exp","Export all",[432.,28.,76.,20.],"exportall",560.,"Saves the notes from every Notes device in this set to one text file")
obj("rt","route layer lock",800.,100.,1,3); obj("pl1","prepend text",800.,130.,1,1); obj("pl2","prepend texton",900.,130.,1,1); obj("pk1","prepend text",800.,170.,1,1); obj("pk2","prepend texton",900.,170.,1,1)
wire("i4",0,"rt"); wire("rt",0,"pl1"); wire("rt",0,"pl2"); wire("pl1",0,"lyr"); wire("pl2",0,"lyr"); wire("rt",1,"pk1"); wire("rt",1,"pk2"); wire("pk1",0,"lck"); wire("pk2",0,"lck")
obj("lb","loadbang",600.,60.,1,1,["bang"]); msg("flags","window flags float, window flags grow, window title Notes, window exec",600.,90.); obj("tp","thispatcher",600.,130.,1,2); wire("lb",0,"flags"); wire("flags",0,"tp"); wire("i3",0,"tp")
sub={"fileversion":1,"appversion":ver,"classnamespace":"box","rect":[90.,90.,WW,HH],"openinpresentation":1,"default_fontsize":12.,"default_fontname":"Arial","gridonopen":1,"gridsize":[8.,8.],"toolbarvisible":0,"lefttoolbarpinned":2,"toptoolbarpinned":2,"righttoolbarpinned":2,"bottomtoolbarpinned":2,"statusbarvisible":0,"enablehscroll":0,"enablevscroll":0,"title":"Notes","boxes":B,"lines":L}
check(B,L)
def make(MINI):
    NAME="Notes Mini" if MINI else "Notes"; W=112 if MINI else 190; TW=64 if MINI else 86
    # ---- the device: a small strip
    B,L,box,obj,msg,wire=kit()
    obj("pi","plugin~",30.,30.,1,2,["signal","signal"]); obj("po","plugout~",30.,90.,2,0); wire("pi",0,"po",0); wire("pi",1,"po",1)
    box("vw","jsui",[480.,160.,190.,147.],[0.,22.,float(W),147.],filename=VJ,varname="vw",numinlets=1,numoutlets=1,outlettype=[""],parameter_enable=0,border=0)
    box("ttl","jsui",[480.,320.,86.,22.],[0.,0.,float(TW),22.],filename=VJ,varname="ttl",numinlets=1,numoutlets=1,outlettype=[""],parameter_enable=0,border=0)
    box("open","live.text",[400.,40.,60.,20.],[float(TW+2),3.,44.,16.],numinlets=1,numoutlets=2,outlettype=["",""],mode=0,parameter_enable=0,text="Big",texton="Big",fontsize=9.,annotation="Opens the big window to write and format")
    if not MINI: box("clr","live.text",[400.,60.,60.,20.],[136.,3.,50.,16.],numinlets=1,numoutlets=2,outlettype=["",""],mode=0,parameter_enable=0,text="Clear",texton="Clear",fontsize=9.,varname="clr")
    obj("js","js "+JS,200.,300.,1,7,[""]*7,filename=JS)

    wire("js",2,"vw"); wire("js",4,"ttl"); wire("vw",0,"js")
    if not MINI: wire("js",3,"clr"); msg("mc","clearclick",400.,90.); wire("clr",0,"mc"); wire("mc",0,"js")
    box("board","newobj",[640.,330.,120.,22.],None,text="p board",numinlets=4,numoutlets=2,outlettype=["",""],varname="board",patcher=sub,saved_object_attributes={"description":"","digest":"","globalpatchername":"","tags":""})
    wire("js",0,"board",0); wire("js",2,"board",1); wire("board",0,"js"); wire("board",1,"js"); wire("js",5,"board",3)
    obj("sd","savedialog",300.,400.,1,2,["",""]); obj("pp","prepend savepath",300.,430.,1,1); wire("js",6,"sd"); wire("sd",0,"pp"); wire("pp",0,"js")
    obj("tbo","t b b b",640.,160.,1,3,["bang","bang","bang"]); msg("front","front",640.,190.); msg("opn","open",740.,190.); obj("pc","pcontrol",740.,220.,1,1); msg("mwin","winopen",840.,190.)
    wire("open",0,"tbo"); wire("tbo",2,"opn"); wire("opn",0,"pc"); wire("pc",0,"board",0); wire("tbo",1,"front"); wire("front",0,"board",2); wire("tbo",0,"mwin"); wire("mwin",0,"js")
    obj("this","live.thisdevice",480.,20.,1,3,["bang","int","int"]); obj("st","pattr notes_state",480.,90.,1,3,["","",""],parameter_enable=1,varname="notes_state",saved_object_attributes={"parameter_enable":1,"parameter_mappable":0},saved_attribute_attributes={"valueof":{"parameter_longname":"notes_state","parameter_shortname":"state","parameter_type":3,"parameter_invisible":1,"parameter_initial_enable":1,"parameter_initial":["none"]}})
    obj("ps","prepend opened",480.,120.,1,1); wire("this",0,"st"); msg("minit","init",480.,60.); wire("this",0,"minit"); wire("minit",0,"js"); wire("st",0,"ps"); wire("ps",0,"js"); wire("js",1,"st")
    check(B,L)
    AUD=int.from_bytes(b"aaaa","big")
    p={"fileversion":1,"appversion":ver,"classnamespace":"box","rect":[60.,100.,900.,600.],"openrect":[0.,0.,float(W),169.],"openinpresentation":1,"default_fontsize":10.,"default_fontname":"Arial","gridsize":[8.,8.],"devicewidth":float(W),"description":"A notes box that stays with the track, with formatting and a big window","boxes":B,"lines":L,
     "dependency_cache":[{"name":JS,"bootpath":".","patcherrelativepath":".","type":"TEXT","implicit":1},{"name":VJ,"bootpath":".","patcherrelativepath":".","type":"TEXT","implicit":1}],"latency":0,"is_mpe":0,"external_mpe_tuning_enabled":0,"minimum_live_version":"","minimum_max_version":"","platform_compatibility":0,
     "project":{"version":1,"creationdate":3590052493,"modificationdate":3590052493,"viewrect":[0.,0.,300.,500.],"autoorganize":1,"hideprojectwindow":1,"showdependencies":1,"autolocalize":0,"contents":{"patchers":{},"code":{JS:{"kind":"javascript","local":1},VJ:{"kind":"javascript","local":1}}},"layout":{},"searchpath":{},"detailsvisible":0,"amxdtype":AUD,"readonly":0,"devpathtype":0,"devpath":".","sortmode":0,"viewmode":0,"includepackages":0},"autosave":0}
    p["parameters"]={"notes_state":["notes_state","state",0],"parameterbanks":{"0":{"index":0,"name":"","parameters":["-"]*8}},"inherited_shortname":1}
    pat=json.dumps({"patcher":p},indent=1).encode(); be=lambda n:struct.pack(">I",n); le=lambda n:struct.pack("<I",n); fld=lambda t,x:t+be(8+len(x))+x; pad=lambda s:s+b"\0"*(-len(s)%4); now=int(time.time())+2082844800; data=b""; ents=b""
    for typ,name,x,flag in ((b"JSON",(NAME+".amxd").encode(),pat,0x11),(b"TEXT",JS.encode(),js,0),(b"TEXT",VJ.encode(),vjs,0)):
        f=fld(b"type",typ)+fld(b"fnam",pad(name+b"\0"))+fld(b"sz32",be(len(x)))+fld(b"of32",be(16+len(data)))+fld(b"vers",be(0))+fld(b"flag",be(flag))+fld(b"mdat",be(now)); ents+=b"dire"+be(8+len(f))+f; data+=x
    blob=b"mx@c"+be(16)+struct.pack(">Q",16+len(data))+data+b"dlst"+be(8+len(ents))+ents
    open(os.path.join(out,NAME+".amxd"),"wb").write(b"ampf"+le(4)+b"aaaa"+b"meta"+le(4)+le(7)+b"ptch"+le(len(blob))+blob); print("built",len(blob))

make(False)
