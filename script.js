
let inkColor='#1a6bbf';

function hexToRgb(h){return{r:parseInt(h.slice(1,3),16),g:parseInt(h.slice(3,5),16),b:parseInt(h.slice(5,7),16)}}

function getStampCanvas(size){
  const cvs=document.createElement('canvas');
  cvs.width=size;cvs.height=size;
  const ctx=cvs.getContext('2d');
  const cx=size/2,cy=size/2;
  const outerR=size/2-4;
  const innerR=outerR-size*0.056;
  const bgType=document.getElementById('bgType').value;
  const line1=document.getElementById('line1').value||'ABC';
  const line2=document.getElementById('line2').value||'ENTERPRISES';
  const addr1=document.getElementById('addr1').value;
  const addr2=document.getElementById('addr2').value;
  const addr3=document.getElementById('addr3').value;
  const stars=parseInt(document.getElementById('starCount').value);
  const ink=inkColor;

  // BG
  if(bgType==='dark'){ctx.beginPath();ctx.arc(cx,cy,outerR,0,Math.PI*2);ctx.fillStyle='#0b1a3a';ctx.fill();}
  else if(bgType==='white'){ctx.beginPath();ctx.arc(cx,cy,outerR,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();}

  // Outer ring
  ctx.beginPath();ctx.arc(cx,cy,outerR,0,Math.PI*2);
  ctx.strokeStyle=ink;ctx.lineWidth=size*0.02;ctx.stroke();

  // Inner ring
  ctx.beginPath();ctx.arc(cx,cy,innerR,0,Math.PI*2);
  ctx.strokeStyle=ink;ctx.lineWidth=size*0.013;ctx.stroke();

  ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';

  // Stars
  if(stars>0){
    const starY=cy-size*0.285;
    const sp=size*0.082;
    const tw=(stars-1)*sp;
    ctx.font=`bold ${size*0.072}px serif`;
    for(let i=0;i<stars;i++) ctx.fillText('★',cx-tw/2+i*sp,starY);
  }

  // Name line 1
  const hasStars=stars>0;
  const ny1=cy-(hasStars?size*0.16:size*0.21);
  ctx.font=`900 ${size*0.15}px 'Cinzel',Georgia,serif`;
  ctx.fillText(line1,cx,ny1);

  // Name line 2
  const ny2=ny1+size*0.16;
  ctx.font=`900 ${size*0.115}px 'Cinzel',Georgia,serif`;
  ctx.fillText(line2,cx,ny2);

  // Divider
  const divY=ny2+size*0.1;
  ctx.beginPath();ctx.moveTo(cx-size*0.28,divY);ctx.lineTo(cx+size*0.28,divY);
  ctx.strokeStyle=ink;ctx.lineWidth=size*0.008;ctx.stroke();

  // Address
  ctx.font=`600 ${size*0.063}px 'Rajdhani',sans-serif`;
  if(addr1) ctx.fillText(addr1,cx,divY+size*0.1);
  ctx.font=`600 ${size*0.058}px 'Rajdhani',sans-serif`;
  if(addr2) ctx.fillText(addr2,cx,divY+size*0.175);
  if(addr3) ctx.fillText(addr3,cx,divY+size*0.245);

  return cvs;
}

function drawStamp(){
  const size=parseInt(document.getElementById('stampSize').value);
  const p=document.getElementById('stampCanvas');
  p.width=size;p.height=size;
  const ctx=p.getContext('2d');
  ctx.clearRect(0,0,size,size);
  ctx.drawImage(getStampCanvas(size),0,0);
}

function syncColor(v){inkColor=v;drawStamp();}
function setColor(c){
  inkColor=c;
  document.getElementById('stampColor').value=c;
  document.querySelectorAll('.preset-color').forEach(el=>{
    el.classList.toggle('selected',el.getAttribute('onclick').includes(c));
  });
  drawStamp();
}
function downloadStamp(){
  const size=parseInt(document.getElementById('stampSize').value);
  const a=document.createElement('a');
  a.download='company-stamp.png';
  a.href=getStampCanvas(size).toDataURL('image/png');
  a.click();
}
function resetDefaults(){
  document.getElementById('line1').value='ABC';
  document.getElementById('line2').value='ENTERPRISES';
  document.getElementById('addr1').value='123, Main Road, New Delhi - 110001';
  document.getElementById('addr2').value='Phone: +91 98765 43210';
  document.getElementById('addr3').value='www.abcenterprises.com';
  document.getElementById('starCount').value='3';
  document.getElementById('stampSize').value=300;
  document.getElementById('bgType').value='dark';
  document.getElementById('sizeVal').textContent=300;
  setColor('#1a6bbf');
}

// Apply stamp
const slotState={1:{img:null,x:100,y:100,dragging:false,ox:0,oy:0},2:{img:null,x:100,y:100,dragging:false,ox:0,oy:0}};

function loadImage(slot,input){
  const file=input.files[0];if(!file)return;
  const reader=new FileReader();
  reader.onload=e=>{
    const img=new Image();
    img.onload=()=>{
      slotState[slot].img=img;slotState[slot].x=100;slotState[slot].y=100;
      document.getElementById('drop'+slot).style.display='none';
      document.getElementById('canvasWrap'+slot).style.display='block';
      document.getElementById('ctrl'+slot).style.display='flex';
      setupSlotCanvas(slot);redrawSlot(slot);
    };img.src=e.target.result;
  };reader.readAsDataURL(file);
}
function changeImg(slot){
  document.getElementById('drop'+slot).style.display='block';
  document.getElementById('canvasWrap'+slot).style.display='none';
  document.getElementById('ctrl'+slot).style.display='none';
  slotState[slot].img=null;
  document.getElementById('file'+slot).value='';
}
function setupSlotCanvas(slot){
  const cvs=document.getElementById('applyCanvas'+slot);
  const img=slotState[slot].img;
  const maxW=cvs.parentElement.offsetWidth||360;
  const scale=Math.min(1,maxW/img.width,450/img.height);
  cvs.width=Math.round(img.width*scale);cvs.height=Math.round(img.height*scale);
  cvs.dataset.scale=scale;
  cvs.onmousedown=e=>{const r=cvs.getBoundingClientRect();slotState[slot].dragging=true;slotState[slot].ox=(e.clientX-r.left)-slotState[slot].x;slotState[slot].oy=(e.clientY-r.top)-slotState[slot].y;};
  cvs.onmousemove=e=>{if(!slotState[slot].dragging)return;const r=cvs.getBoundingClientRect();slotState[slot].x=(e.clientX-r.left)-slotState[slot].ox;slotState[slot].y=(e.clientY-r.top)-slotState[slot].oy;redrawSlot(slot);};
  cvs.onmouseup=cvs.onmouseleave=()=>slotState[slot].dragging=false;
  cvs.ontouchstart=e=>{const r=cvs.getBoundingClientRect(),t=e.touches[0];slotState[slot].dragging=true;slotState[slot].ox=(t.clientX-r.left)-slotState[slot].x;slotState[slot].oy=(t.clientY-r.top)-slotState[slot].y;e.preventDefault();};
  cvs.ontouchmove=e=>{if(!slotState[slot].dragging)return;const r=cvs.getBoundingClientRect(),t=e.touches[0];slotState[slot].x=(t.clientX-r.left)-slotState[slot].ox;slotState[slot].y=(t.clientY-r.top)-slotState[slot].oy;redrawSlot(slot);e.preventDefault();};
  cvs.ontouchend=()=>slotState[slot].dragging=false;
}
function redrawSlot(slot){
  const cvs=document.getElementById('applyCanvas'+slot);
  const ctx=cvs.getContext('2d');const s=slotState[slot];if(!s.img)return;
  const dScale=parseFloat(cvs.dataset.scale)||1;
  ctx.clearRect(0,0,cvs.width,cvs.height);
  ctx.drawImage(s.img,0,0,cvs.width,cvs.height);
  const rot=parseInt(document.getElementById('rot'+slot).value)*Math.PI/180;
  const sz=parseInt(document.getElementById('sz'+slot).value)*dScale;
  const op=parseInt(document.getElementById('op'+slot).value)/100;
  const sc=getStampCanvas(Math.max(40,Math.round(sz)));
  ctx.save();ctx.globalAlpha=op;ctx.translate(s.x,s.y);ctx.rotate(rot);
  ctx.drawImage(sc,-sz/2,-sz/2,sz,sz);ctx.restore();
}
function downloadSlot(slot){
  const dcvs=document.getElementById('applyCanvas'+slot);
  const s=slotState[slot];if(!s.img)return;
  const dScale=parseFloat(dcvs.dataset.scale)||1;
  const fc=document.createElement('canvas');fc.width=s.img.width;fc.height=s.img.height;
  const ctx=fc.getContext('2d');ctx.drawImage(s.img,0,0);
  const rot=parseInt(document.getElementById('rot'+slot).value)*Math.PI/180;
  const sz=parseInt(document.getElementById('sz'+slot).value);
  const op=parseInt(document.getElementById('op'+slot).value)/100;
  const sc=getStampCanvas(Math.max(40,sz));
  ctx.save();ctx.globalAlpha=op;ctx.translate(s.x/dScale,s.y/dScale);ctx.rotate(rot);
  ctx.drawImage(sc,-sz/2,-sz/2,sz,sz);ctx.restore();
  const a=document.createElement('a');a.download='stamped-image-'+slot+'.png';a.href=fc.toDataURL('image/png');a.click();
}
function switchTab(n){
  document.querySelectorAll('.tab-btn').forEach((b,i)=>b.classList.toggle('active',i===n));
  document.querySelectorAll('.tab-content').forEach((c,i)=>c.classList.toggle('active',i===n));
  if(n===1)[1,2].forEach(s=>{if(slotState[s].img)redrawSlot(s);});
}
window.onload=()=>drawStamp();