"use strict";
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), sum=a=>a.reduce((x,y)=>x+y,0);
const definitions=[
 ["Demand & supply",[
 ["etf","ETF net spot demand", -600,600,10,0,"$M/day","Actual market-facing flow from funds; negative is redemptions/sales."],
 ["treasury","Treasury net spot demand",-300,300,5,0,"$M/day","Direct corporate / institutional spot orders, separate from ETF demand."],
 ["otc","Institutional OTC transfer",-600,600,10,0,"$M/day","Positive moves coins from sticky holders to institutions off-book."],
 ["leak","OTC spot leakage / hedging",0,100,5,15,"%","Portion of OTC demand routed to spot via dealers or hedges."],
 ["retail","Active participants' discretionary demand",-600,600,10,0,"$M/day","Negative represents active-owner sale pressure."],
 ["sticky","Sticky-holder net spot demand",-300,300,5,0,"$M/day","Positive is accumulation; negative is their spot distribution."],
 ["miner","Miner sell share of issuance",0,100,5,70,"%","New issuance sold each day; remaining issuance accumulates."],
 ["rotation","Same-owner wallet rotation",0,60000,1000,2000,"BTC/day","Reprices moved coins at today's price without changing ownership."]]],
 ["Liquidity & custody",[
 ["depth","Initial one-sided depth per 1% price move",25,5000,25,550,"$M","Local price-impact scale. Not a historical estimate."],
 ["deposit","Net exchange deposits / withdrawals",-30000,30000,500,0,"BTC/day","Moves coins into or out of custody; no automatic sale."],
 ["liquidity","Liquidity provision",10,200,5,100,"%","Market-maker willingness to maintain resting depth."],
 ["refill","Book replenishment",0,100,5,65,"%/day","How quickly stressed liquidity recovers."],
 ["fragility","Depth sensitivity to volatility",0,10,.25,3,"×","Higher means depth contracts after volatile returns."]]],
 ["Derivatives & expectations",[
 ["long","New long futures exposure",-1000,1000,20,0,"$M/day","Notional exposure, not a spot order."],
 ["short","New short futures exposure",-1000,1000,20,0,"$M/day","Notional exposure, not a spot sale."],
 ["hedge","Derivative hedging transmitted to spot",0,100,5,20,"%","Simplified fraction of opening exposure and forced exits affecting spot."],
 ["lev","Effective leverage",1,30,1,8,"×","Higher means smaller adverse moves cause modeled forced exits."],
 ["feedback","Momentum / expectation sensitivity",0,10,.25,2,"×","Positive returns attract demand; negative returns induce selling."],
 ["shock","External confidence shock",-100,100,5,0,"index","Decaying exogenous shock to demand expectations, not a price prediction."],
 ["noise","Daily random shock intensity",0,5,.1,.55,"%","Seeded symmetric shocks; set zero for deterministic experiments."]]]];
const initDefs=[
 ["price0","Starting price",10000,150000,500,45000,"USD","Editable common starting price."],
 ["rc0","Initial realized price",10000,120000,500,49500,"USD","Initial estimated average last-move price."],
 ["ex0","Exchange custody overlay",.5,6,.1,3.5,"M BTC","Separate custody layer; beneficial ownership unchanged."],
 ["oi0","Starting bilateral futures OI",1,75,1,20,"$B","Synthetic fixed-dollar bilateral exposure stock, not marked exchange open interest. Changes with modeled exposure creation/closure and forced exits, not price alone; distinct from BTC quantity and ownership."],
 ["net0","Vulnerable long-side share",10,90,5,50,"%","Relative vulnerability, not unequal outstanding futures notional."],
 ["issuance","New BTC issuance",0,600,25,450,"BTC/day","Simplified constant subsidy / block rate."],
 ["days","Scenario duration",1,180,1,30,"days","Run bounded discrete daily steps."],
 ["seed","Noise seed",1,999,1,42,"seed","Use identical seed to compare scenarios."]]
const def=Object.fromEntries([...definitions.flatMap(g=>g[1]),...initDefs].map(d=>[d[0],d[5]]));
const presets={
 neutral:{label:"Neutral / control",description:"No directional external flow. Ordinary issuance, liquidity, seeded noise.",values:{}},
 accumulation:{label:"Sustained spot accumulation",description:"Positive ETF and treasury flows with patient coin holders and replenishing books.",values:{etf:140,treasury:50,sticky:70,retail:10,liquidity:125,refill:85,feedback:1,noise:.3}},
 capitulation:{label:"Retail capitulation + OTC absorption",description:"Active sellers hit the order book while institutions acquire coins off-book. Ownership can shift even as price falls.",values:{retail:-230,otc:230,leak:5,sticky:-20,miner:85,depth:600,feedback:3,refill:60,noise:.5}},
 otc:{label:"OTC accumulation only",description:"Institutions absorb sticky holdings privately; zero direct order-book transmission. Compare with spot accumulation.",values:{otc:200,leak:0,miner:0,feedback:0,noise:0}},
 squeeze:{label:"Short squeeze / fading liquidity",description:"Vulnerable shorts, institutional flow and an initial confidence shock can trigger a forced hedge feedback.",values:{etf:80,depth:350,short:30,days:7,net0:25,lev:18,hedge:30,shock:45,liquidity:85,refill:60,fragility:3,feedback:2,noise:.35}},
 cascade:{label:"Leveraged liquidation cascade",description:"Thin liquidity and vulnerable longs amplify risk-off selling. Forced exits can accelerate the loss.",values:{retail:-95,etf:-65,days:7,depth:350,long:50,net0:75,lev:18,hedge:30,shock:-15,liquidity:75,refill:50,fragility:4,feedback:2,noise:.35}},
 vacuum:{label:"Liquidity vacuum",description:"A modest sell flow in a thin book has a larger effect than the same sell flow in the neutral book.",values:{days:10,depth:180,liquidity:70,refill:45,retail:-65,noise:.25,fragility:4,feedback:1}},
 rotation:{label:"Custody rotation / false signal",description:"Large withdrawals and same-owner moves; no discretionary or forced spot demand, demonstrating ownership versus on-chain movement.",values:{rotation:50000,deposit:-18000,miner:0,noise:0,feedback:0,hedge:0}},
 institutionalExit:{label:"ETF redemptions and dealer risk",description:"Institutional selling, weakened depth and defensive active owners.",values:{etf:-220,treasury:-25,retail:-80,depth:400,liquidity:75,feedback:2.5,fragility:4}}
};

const names={sticky:"Sticky long-horizon holders",active:"Active owners / hedgers",inst:"Institutional / fund owners",miner:"Miners",dealer:"Dealer / residual inventory"};
function rng(seed){let a=seed>>>0;return()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296}}
function state(q){const supply=20129417,holders={sticky:13000000,active:3800000,inst:2400000,miner:200000,dealer:729417};return {day:0,price:q.price0,realcap:supply*q.rc0,supply,holders,bases:{sticky:q.rc0,active:q.rc0,inst:q.rc0,miner:q.rc0,dealer:q.rc0},ex:q.ex0*1e6,depth:q.depth,oi:q.oi0*1000,vuln:q.net0/100,ret:0,liqs:0,flows:[],net:0,otcBTC:0,rotation:0,deposit:0,capDelta:0,check:0}}
function transition(old,q,random){
 const s={...old,holders:{...old.holders},bases:{...old.bases},day:old.day+1,flows:[]}; const start=s.price;
 s.supply+=Math.min(q.issuance,21000000-s.supply);const issue=s.supply-old.supply;
 let movedCap=issue*start;s.bases.miner=(s.bases.miner*s.holders.miner+issue*start)/(s.holders.miner+issue||1);s.holders.miner+=issue;
 const unit=1e6/start;
 const otc=clamp(q.otc*unit,-s.holders.inst,s.holders.sticky);
 function move(from,to,qty,px){
   qty=clamp(qty,0,s.holders[from]);
   const oldBase=s.bases[from], destN=s.holders[to];s.holders[from]-=qty;s.holders[to]+=qty;
   s.bases[to]=(s.bases[to]*destN+px*qty)/(s.holders[to]||1);movedCap+=qty*(px-oldBase);return qty;
 }
 if(otc>0)move("sticky","inst",otc,start);else if(otc<0)move("inst","sticky",-otc,start);
 s.otcBTC=otc;
 s.deposit=clamp(q.deposit,-s.ex,s.supply-s.ex);s.ex+=s.deposit;
 // Off-chain OI is matched exposure; net creation of demand changes total modeled notional and vulnerability.
 s.oi=clamp(s.oi+(q.long+q.short)*.5,100,150000);
 s.vuln=clamp(s.vuln+(q.long-q.short)/(Math.max(s.oi,500)*4),.05,.95);
 const shock=q.shock*Math.exp(-(s.day-1)/5)*6;
 const trend=q.feedback*old.ret*1200; // prior fractional move drives a dollar flow
 const randomFlow=((random()+random()+random())-1.5)*q.noise*old.depth;
 const baseFlows=[
 {key:"ETF spot",owner:"inst",v:q.etf},{key:"Treasury spot",owner:"inst",v:q.treasury},
 {key:"OTC hedge / leakage",owner:"active",v:q.otc*q.leak/100},
 {key:"Active-owner spot",owner:"active",v:q.retail},{key:"Sticky-holder spot",owner:"sticky",v:q.sticky},
 {key:"Miner sales",owner:"miner",v:-issue*q.miner/100/unit},
 {key:"New derivative hedge proxy",owner:"active",v:(q.long-q.short)*q.hedge/100},
 {key:"Expectation feedback",owner:"active",v:trend+shock},{key:"Random flow",owner:"active",v:randomFlow}
 ];
 const targetDepth=q.depth*q.liquidity/100*clamp(Math.sqrt((s.ex+250000)/(q.ex0*1e6+250000)),.45,1.8);
 const stressed=old.depth*Math.exp(-q.fragility*Math.abs(old.ret));
 s.depth=clamp(stressed+(targetDepth-stressed)*q.refill/100,20,15000);
 const impact=flow=>clamp(.01*flow/s.depth,-.25,.25);
 // Liquidation stress is determined by adverse move, leverage and a stylized liquidation-buffer distribution.
 let openFlow=sum(baseFlows.map(f=>f.v)), pre=impact(openFlow);
 let liquidation=0, liqSigned=0;
 for(let i=0;i<3;i++){
   const adverse=impact(openFlow+liqSigned);
   const vuln=adverse<0?s.vuln:1-s.vuln;
   const ratio=clamp((Math.abs(adverse)*q.lev-.15)/.85,0,.45);
   liquidation=s.oi*vuln*ratio;
   liqSigned=(adverse<0?-1:1)*liquidation*q.hedge/100;
 }
 s.liqs=liquidation;s.oi=Math.max(100,s.oi-liquidation);
 baseFlows.push({key:"Forced exits / hedge proxy",owner:"active",v:liqSigned});
 // Net pressure is computed by owner. All transfers settle against a residual dealer pool.
 const desired={};for(const f of baseFlows)desired[f.owner]=(desired[f.owner]||0)+f.v*unit;
 for(const key of Object.keys(desired))desired[key]=Math.max(desired[key],-s.holders[key]);
 const buys=sum(Object.values(desired).filter(v=>v>0)),sells=-sum(Object.values(desired).filter(v=>v<0)),buyScale=buys>0?Math.min(1,(s.holders.dealer+sells)/buys):1;
 for(const key of Object.keys(desired))if(desired[key]>0)desired[key]*=buyScale;
 let actualNet=sum(Object.values(desired))/unit;s.net=actualNet;
 const logret=impact(actualNet);s.price=Math.max(500,start*Math.exp(logret));s.ret=s.price/start-1;
 const executionPrice=(start+s.price)/2;
 for(const [key,qty] of Object.entries(desired))if(qty<0)move(key,"dealer",-qty,executionPrice);
 for(const [key,qty] of Object.entries(desired))if(qty>0)move("dealer",key,qty,executionPrice);
 // Raw last-move cap: reprice a subset of the sticky cohort without transfer of beneficial ownership.
 s.rotation=clamp(q.rotation,0,s.holders.sticky);
 if(s.holders.sticky>0){movedCap+=s.rotation*(s.price-s.bases.sticky);s.bases.sticky+=(s.rotation/s.holders.sticky)*(s.price-s.bases.sticky)}
 s.capDelta=movedCap;s.realcap=Math.max(0,old.realcap+movedCap);
 s.flows=baseFlows.map(f=>({label:f.key,value:f.v}));
 s.flows.push({label:"Inventory constraint adjustment",value:actualNet-sum(baseFlows.map(f=>f.v))});
 // OI is not ownership; vulnerability imbalance can shift after liquidation.
 s.vuln=clamp(s.vuln+(liqSigned<0?-1:1)*liquidation/(Math.max(old.oi,1000)*4),.05,.95);
 s.check=sum(Object.values(s.holders))-s.supply;
 return s;
}
function simulate(q,days=q.days){const random=rng(q.seed),a=[state(q)];for(let i=0;i<days;i++)a.push(transition(a[a.length-1],q,random));return a}
function neutralFor(q){const t={...def};for(const d of initDefs)t[d[0]]=q[d[0]];t.noise=q.noise;return t}
export { clamp, sum, definitions, initDefs, def, presets, names, rng, state, transition, simulate, neutralFor };
