import { clamp, sum, definitions, initDefs, def, presets, names, rng, state, transition, simulate, neutralFor } from "./engine.js";
const $=id=>document.getElementById(id), nf=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
const fmt=n=>nf.format(n), money=n=>'$'+fmt(n), signed=(n,dec=0)=>(n>=0?'+':'−')+Math.abs(n).toFixed(dec), btc=n=>fmt(n)+' BTC';
let p={...def}, presetKey="neutral", history=[], baseline=[], pinned=null, pinnedName="", changed=false;
function pathValue(s,key){return key==="inst"?s.holders.inst:s[key]}
function generateInputs(parent,groups){parent.innerHTML="";for(const [title,defs] of groups){const el=document.createElement("details");el.open=title==="Demand & supply"||title==="Liquidity & custody";el.innerHTML="<summary>"+title+"</summary>";for(const d of defs)el.append(slider(d));parent.append(el)}}
function slider(d){let [key,label,min,max,step,base,unit,hint]=d;const el=document.createElement("div");el.className="slider";el.innerHTML='<label for="'+key+'">'+label+' <output id="o_'+key+'"></output></label><input id="'+key+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+p[key]+'"><small>'+hint+'</small>';el.querySelector("input").addEventListener("input",e=>{p[key]=+e.target.value;updateReadout(key,d);changed=true;$("presetDesc").textContent=presets[presetKey].description+" • Modified";if(!$("liveMode").checked)run()});return el}
function valText(v,u){return (Number.isInteger(v)?fmt(v):v.toFixed(2).replace(/0+$/,"").replace(/\.$/,""))+(u?" "+u:"")}
function updateReadout(key,d){$("o_"+key).textContent=valText(p[key],d[6])}
function sync(){for(const d of [...definitions.flatMap(g=>g[1]),...initDefs]){$(d[0]).value=p[d[0]];updateReadout(d[0],d)}}
function selectPreset(k){presetKey=k;p={...def,...presets[k].values};changed=false;$("presetDesc").textContent=presets[k].description;sync();run()}
function run(){history=simulate(p);baseline=simulate(neutralFor(p));render()}
function render(){
 const a=history[0],s=history.at(-1);const percent=(s.price/a.price-1)*100;
 const items=[["Simulated price",money(s.price),signed(percent,1)+"% vs start"],["Realized capitalization","$"+(s.realcap/1e12).toFixed(3)+"T",signed((s.realcap/a.realcap-1)*100,2)+"% vs start"],["Institutional BTC",fmt(s.holders.inst),signed(s.holders.inst-a.holders.inst)+" BTC change"],["Spot depth","$"+fmt(s.depth)+"M","per 1% move; model"]];
 $("metrics").innerHTML=items.map(x=>'<div class="metric"><div class="label">'+x[0]+'</div><strong>'+x[1]+'</strong><small>'+x[2]+'</small></div>').join("");
 $("dayLabel").textContent="Day "+s.day;
 const max=Math.max(1,...s.flows.map(f=>Math.abs(f.value)));$("flows").innerHTML=s.flows.map(f=>{const w=Math.abs(f.value)/max*50,l=f.value<0?50-w:50;return '<div class="flowrow"><span>'+f.label+'</span><div class="bartrack"><div class="bar '+(f.value<0?"neg":"")+'" style="width:'+w+'%;left:'+l+'%"></div></div><span class="'+(f.value<0?"negtext":"pos")+'">'+signed(f.value,1)+' M</span></div>'}).join("");
 $("net").innerHTML='Actual modeled net spot pressure: <span class="'+(s.net<0?"negtext":"pos")+'">'+signed(s.net,1)+' $M</span><br><span class="sub">OTC ownership shift: '+signed(s.otcBTC,1)+' BTC · Same-owner rotations: '+btc(s.rotation)+'</span>';
 const colors=["#72d3be","#6ba9df","#f6bd75","#bcff85","#ae96e2"];
 $("holdings").innerHTML=Object.entries(s.holders).map(([k,v],i)=>'<div class="holdingrow"><span>'+names[k]+'</span><div class="stocktrack"><div class="stockbar" style="width:'+100*v/s.supply+'%;background:'+colors[i]+'"></div></div><strong>'+fmt(v)+'</strong></div>').join("");
 const mvrv=s.price/(s.realcap/s.supply||1);
 $("state").innerHTML='<div class="stategrid">'+[["Total issued",btc(s.supply)],["Exchange custody",btc(s.ex)],["Realized price",money(s.realcap/s.supply)],["MVRV",mvrv.toFixed(3)],["Modeled futures exposure","$"+(s.oi/1000).toFixed(2)+"B"],["Forced exits","$"+fmt(s.liqs)+"M"],["Last-day cap impact","$"+signed(s.capDelta/1e6,1)+"M"],["Long vulnerability",(s.vuln*100).toFixed(0)+"%"],["BTC ledger check",Math.abs(s.check)<.001?"✓ balanced":"CHECK"]].map(x=>'<div><small>'+x[0]+'</small><b>'+x[1]+'</b></div>').join("")+'</div>';
 const maxLiq=Math.max(...history.map(x=>x.liqs)), instDelta=s.holders.inst-a.holders.inst;
 let comment="In this experiment, price "+(percent>=0?"rose ":"fell ")+Math.abs(percent).toFixed(1)+"% while institutional balances "+(instDelta>=0?"grew ":"shrunk ")+fmt(Math.abs(instDelta))+" BTC. ";
 if(p.otc&&p.leak===0)comment+="The modeled OTC transfer itself did not hit the order book. ";
 if(maxLiq>100)comment+="Peak forced exits were $"+fmt(maxLiq)+"M; only the selected hedge fraction affected spot. ";
 if(qdiff(s.realcap,a.realcap)<0&&instDelta>0)comment+="The modeled realized cap fell despite institutional accumulation: moving coins below their previous basis can do that. ";
 comment+="These outcomes follow your assumptions, not observed market probabilities.";
 $("interpret").textContent=comment;
 chart();
}
function qdiff(a,b){return a-b}
function chart(){const canvas=$("chart"),dpr=Math.min(2,window.devicePixelRatio||1),w=Math.max(270,canvas.clientWidth),h=canvas.clientHeight;canvas.width=w*dpr;canvas.height=h*dpr;const ctx=canvas.getContext("2d");ctx.scale(dpr,dpr);
 const key=$("chartMode").value;const labels={price:"Price path",realcap:"Realized capitalization",depth:"Spot depth",oi:"Derivatives exposure",inst:"Institutional holdings"};$("chartTitle").textContent=labels[key];
 const series=[{data:baseline,color:"#718693",dash:[6,5]},{data:history,color:"#62d5d0",dash:[]}];if(pinned)series.splice(1,0,{data:pinned,color:"#f7b960",dash:[3,4]});
 const values=series.flatMap(x=>x.data.map(s=>pathValue(s,key)));let min=Math.min(...values),max=Math.max(...values);let pad=(max-min)*.12||Math.max(1,max*.02);min-=pad;max+=pad;const left=w<420?68:83,right=14,top=10,bottom=30,iw=w-left-right,ih=h-top-bottom;
 const y=v=>top+(max-v)/(max-min)*ih,dx=Math.max(1,...series.map(x=>x.data.length-1)),x=i=>left+i/dx*iw;
 const format=v=>key==="price"?"$"+(v/1000).toFixed(1)+"k":key==="realcap"?"$"+(v/1e12).toFixed(3)+"T":key==="inst"?(v/1e6).toFixed(3)+"M":"$"+(v/1000).toFixed(2)+"B";
 ctx.font="11px ui-monospace,monospace";ctx.textAlign="right";ctx.textBaseline="middle";ctx.fillStyle="#a1b4b7";for(let i=0;i<5;i++){const v=max-(max-min)*i/4,yy=y(v);ctx.strokeStyle="#2d3e47";ctx.beginPath();ctx.moveTo(left,yy);ctx.lineTo(w-right,yy);ctx.stroke();ctx.fillText(format(v),left-6,yy)}
 ctx.textAlign="center";ctx.textBaseline="top";for(let i=0;i<=4;i++){const day=Math.round(dx*i/4);ctx.fillText("D"+day,x(day),h-bottom+7)}
 for(const row of series){ctx.strokeStyle=row.color;ctx.lineWidth=row.dash.length?1.7:2.5;ctx.setLineDash(row.dash);ctx.beginPath();row.data.forEach((s,i)=>{let xx=x(i),yy=y(pathValue(s,key));i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)});ctx.stroke();ctx.setLineDash([])}
}
function csv(){const cols=["day","price","realcap","supply","exchange_custody","institutional_btc","active_btc","sticky_btc","miner_btc","dealer_btc","depth_usd_m","futures_oi_usd_m","forced_exit_usd_m","net_spot_pressure_usd_m","otc_btc","rotation_btc","ledger_error_btc"],rows=history.map(s=>[s.day,s.price,s.realcap,s.supply,s.ex,s.holders.inst,s.holders.active,s.holders.sticky,s.holders.miner,s.holders.dealer,s.depth,s.oi,s.liqs,s.net,s.otcBTC,s.rotation,s.check]);let b=new Blob([cols.join(",")+"\n"+rows.map(r=>r.join(",")).join("\n")],{type:"text/csv"});let link=document.createElement("a");link.href=URL.createObjectURL(b);link.download="bitcoin-scenario.csv";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)}
function setup(){for(let [k,v] of Object.entries(presets)){$("preset").append(new Option(v.label,k))}generateInputs($("sliders"),definitions);for(let d of initDefs)$("initial").append(slider(d));$("preset").addEventListener("change",e=>selectPreset(e.target.value));$("run").onclick=run;$("reset").onclick=()=>{history=[state(p)];baseline=simulate(neutralFor(p),0);render()};$("step").onclick=()=>{const last=history.at(-1);if(last.day>=180)return;const random=rng(p.seed);for(let i=0;i<last.day*3;i++)random();history.push(transition(last,p,random));baseline=simulate(neutralFor(p),history.at(-1).day);render()};$("pin").onclick=()=>{pinned=history.map(x=>({...x,holders:{...x.holders}}));pinnedName=presets[presetKey].label+(changed?" (modified)":"");$("pinnedLegend").hidden=false;$("pinnedLegend").innerHTML='<span class="line pinned"></span> '+pinnedName;chart()};$("clearPin").onclick=()=>{pinned=null;$("pinnedLegend").hidden=true;chart()};$("export").onclick=csv;$("chartMode").onchange=chart;window.addEventListener("resize",chart);selectPreset("neutral")}
if(typeof document!=="undefined")setup();
