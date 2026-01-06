const express=require('express');
const crypto=require('crypto');
const app=express();
const PORT=process.env.PORT||3000;

app.use(express.static('public'));

let round=null;
let history=[];

function getIST(){
 const n=new Date();
 const u=n.getTime()+n.getTimezoneOffset()*60000;
 return new Date(u+19800000);
}

// create 33 hash-like ensemble each minute (external blockchain unavailable so simulated)
function createHashes(){
 const arr=[];
 for(let i=0;i<33;i++){
   const r=crypto.randomBytes(8).toString('hex');
   arr.push(r);
 }
 return arr;
}

// freq from last digits only
function freqFromHashes(hs){
 const freq={};
 hs.forEach(h=>{
   const last=h.slice(-1);
   const n=parseInt(last,16)%10;
   freq[n]=(freq[n]||0)+1;
 });

 let small=0,big=0;
 for(let i=0;i<=4;i++) small+=freq[i]||0;
 for(let i=5;i<=9;i++) big+=freq[i]||0;

 const group=small>big?'SMALL':'BIG';
 const range=group==='SMALL'?[0,4]:[5,9];

 let final=range[0],max=-1;
 for(let i=range[0];i<=range[1];i++){
   if((freq[i]||0)>max){
     max=freq[i]||0;
     final=i;
   }
 }
 return{final,group,freq};
}

setInterval(()=>{
 const now=getIST();
 const sec=now.getSeconds();

 if(sec===0){
   const hs=createHashes();
   const r=freqFromHashes(hs);
   round={
     time:now.toLocaleTimeString(),
     seconds:sec,
     hashes:hs,
     result:r.final,
     group:r.group,
     locked:false
   };
 }

 if(sec===59&&round&&!round.locked){
   round.locked=true;
   history.unshift({
     minute:getIST().toISOString(),
     result:round.result,
     group:round.group,
     time:now.toLocaleTimeString()
   });
   history=history.slice(0,50);
 }

},1000);

app.get('/api/state',(req,res)=>{
 res.json({
   serverTime:getIST().toLocaleTimeString(),
   seconds:getIST().getSeconds(),
   round:round,
   history:history
 });
});

app.listen(PORT,()=>console.log('running',PORT));