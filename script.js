"use strict";
const $=id=>document.getElementById(id);
let level=1,score=0,lives=3,pattern=new Set(),found=new Set(),phase="idle";
let timeLeft=0,timeTotal=0,tick=null,showTimer=null;

function gridSize(){return Math.min(3+Math.floor((level-1)/2),6);}
function patternCount(){const n=gridSize();return Math.min(3+level,Math.floor(n*n*0.6));}
function hud(){
  $("level").textContent=level;
  $("score").textContent=score;
  $("lives").textContent="♥".repeat(Math.max(0,lives))+"♡".repeat(Math.max(0,3-lives));
  $("time").textContent=phase==="recall"?Math.ceil(timeLeft)+"s":"—";
  $("progress").textContent=`Found ${found.size} / ${pattern.size}`;
  $("timerFill").style.width=(timeTotal?Math.max(0,timeLeft/timeTotal*100):100)+"%";
}
function buildGrid(){
  const n=gridSize(),grid=$("grid");
  grid.style.gridTemplateColumns=`repeat(${n},1fr)`;
  grid.innerHTML="";
  for(let i=0;i<n*n;i++){
    const b=document.createElement("button");
    b.className="cell";b.dataset.i=i;b.disabled=true;
    b.setAttribute("aria-label","Cell "+(i+1));
    b.addEventListener("click",()=>tap(i,b));
    grid.appendChild(b);
  }
}
function cells(){return [...$("grid").children];}
function setStatus(icon,text){$("phaseIcon").textContent=icon;$("status").textContent=text;}

function startLevel(){
  clearInterval(tick);clearTimeout(showTimer);
  buildGrid();found=new Set();pattern=new Set();
  const total=gridSize()*gridSize,count=patternCount();
  while(pattern.size<count)pattern.add(Math.floor(Math.random()*total));
  phase="show";timeTotal=0;timeLeft=0;
  setStatus("◉",`Level ${level} — memorise ${count} glowing cells…`);
  hud();
  const cs=cells();
  pattern.forEach(i=>cs[i].classList.add("show"));
  const showMs=Math.max(1600,3200-level*150);
  showTimer=setTimeout(()=>{
    cs.forEach(c=>{c.classList.remove("show");c.disabled=false;});
    phase="recall";
    timeTotal=timeLeft=12+count*2;
    setStatus("◎","Now tap the cells you remember. Wrong tap costs a life!");
    hud();
    tick=setInterval(()=>{
      timeLeft-=0.1;hud();
      if(timeLeft<=0){clearInterval(tick);loseLife("Time up!");}
    },100);
  },showMs);
}
function tap(i,btn){
  if(phase!=="recall"||found.has(i)||btn.classList.contains("wrong"))return;
  if(pattern.has(i)){
    found.add(i);btn.classList.add("correct");btn.disabled=true;
    score+=10*level;hud();
    if(found.size===pattern.size){
      clearInterval(tick);phase="won";
      const bonus=Math.ceil(timeLeft)*2;score+=bonus;
      cells().forEach(c=>c.disabled=true);
      setStatus("✓",`Level ${level} cleared! Time bonus +${bonus}. Next level loading…`);
      hud();level++;
      setTimeout(startLevel,1600);
    }
  }else{
    btn.classList.add("wrong");btn.disabled=true;
    loseLife("Wrong cell!");
  }
}
function loseLife(reason){
  clearInterval(tick);lives--;hud();
  if(lives<=0){
    phase="over";cells().forEach(c=>c.disabled=true);
    pattern.forEach(i=>{if(!found.has(i))cells()[i].classList.add("show");});
    setStatus("✕",`Game over — ${reason} Final score ${score}, reached level ${level}. Press Restart to play again.`);
    $("startBtn").textContent="▶ Play Again";
  }else{
    phase="retry";cells().forEach(c=>c.disabled=true);
    pattern.forEach(i=>cells()[i].classList.add("show"));
    setStatus("♥",`${reason} ${lives} ${lives===1?"life":"lives"} left — here is the pattern, retrying level ${level}…`);
    setTimeout(startLevel,2200);
  }
}
function restart(){
  level=1;score=0;lives=3;
  $("startBtn").textContent="▶ Start Challenge";
  startLevel();
}
$("startBtn").addEventListener("click",restart);
$("restartBtn").addEventListener("click",restart);
buildGrid();hud();
