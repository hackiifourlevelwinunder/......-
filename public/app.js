async function u(){
 const r=await fetch('/api/state');
 const d=await r.json();
 document.getElementById('timer').innerText='00:'+String(59-d.seconds).padStart(2,'0');
 if(d.round&&d.seconds>=35){
   document.getElementById('num').innerText=d.round.result;
 }
 document.getElementById('clock').innerText=d.serverTime;
}
setInterval(u,1000);
u();