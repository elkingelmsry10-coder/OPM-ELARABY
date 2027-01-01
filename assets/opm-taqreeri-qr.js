/* Offline QR Model 2. Fixed version 5, medium error correction, ASCII byte mode.
   A private sign-in page is the only permitted payload. No images or web APIs. */
window.opmAndroidQR = function (canvas, url) {
  "use strict";
  const release=window.OPM_TAQREERI;
  if (canvas) canvas.width=canvas.width; // discard a previous destination on denial
  const date=new Date(release?.date+"T00:00:00Z");
  if (!canvas || release?.approved!==true || release.originalSigner!==true ||
      release.packageName!=="com.taqreeri.work" || !/^\d{4}-\d{2}-\d{2}$/.test(release.date) ||
      !Number.isFinite(+date) || date.toISOString().slice(0,10)!==release.date || release.date<"2026-12-26" ||
      !/^https:\/\/(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(release.privateOrigin) || release.version!=="6.9.5" || release.versionCode!==695 ||
      release.privatePageApproved!==true || !release.privateOrigin || typeof url!=="string" ||
      url!==release.privateOrigin+"/taqreeri/android") return false;
  if (!/^https:\/\/[a-z0-9.-]+\/taqreeri\/android$/.test(url) || url.length>84) return false;
  const N=37, reserved=Array.from({length:N},()=>Array(N).fill(null));
  const set=(x,y,b)=>reserved[y][x]=+b;
  const square=(x,y,radius,whiteRing)=>{
    for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++) {
      if(x+i<0 || x+i>=N || y+j<0 || y+j>=N)continue;
      const dist=Math.max(Math.abs(i),Math.abs(j));
      set(x+i,y+j,dist!==whiteRing && dist<4);
    }
  };
  for(let n=0;n<N;n++){set(6,n,!(n&1));set(n,6,!(n&1));}
  square(3,3,4,2);square(3,33,4,2);square(33,3,4,2);square(30,30,2,1);
  set(8,N-8,true);
  function format(mask){
    // M has data bits 00. Two copies of the fifteen protected format bits.
    let check=mask;
    for(let i=0;i<10;i++)check=(check<<1)^((check>>9)*0x537);
    const bits=((mask<<10)|check)^0x5412;
    for(let i=0;i<15;i++){
      const bit=(bits>>i)&1;
      if(i<8)set(8,i+(i>=6?1:0),bit);
      else set(i===8?7:14-i,8,bit);
      if(i<8)set(N-1-i,8,bit);
      else set(8,N-15+i,bit);
    }
  }
  const data=[],put=(num,length)=>{for(let i=length-1;i>=0;i--)data.push((num>>i)&1);};
  put(4,4);put(url.length,8);
  for(const c of url)put(c.charCodeAt(0),8);
  put(0,4);
  for(let i=0;data.length<688;i++)put(i%2?17:236,8);
  const bytes=new Uint8Array(86);
  data.forEach((b,i)=>bytes[i>>3]|=b<<(7-i%8));
  // ISO/IEC 18004: two blocks of 43 data and 24 correction codewords.
  const mul=(x,y)=>{
    let r=0;
    for(let i=7;i>=0;i--)r=((r<<1)^((r>>7)*0x11d))^(((y>>i)&1)*x);
    return r;
  };
  const gen=new Uint8Array(24);
  gen[23]=1;
  for(let i=0,pow=1;i<24;i++,pow=mul(pow,2))
    for(let j=0;j<24;j++)gen[j]=mul(gen[j],pow)^(gen[j+1]||0);
  function parity(block) {
    const p=new Uint8Array(24);
    for(const byte of block){
      const lead=byte^p[0];
      p.copyWithin(0,1);p[23]=0;
      for(let j=0;j<24;j++)p[j]^=mul(gen[j],lead);
    }
    return p;
  }
  const left=bytes.slice(0,43),right=bytes.slice(43);
  data.length=0;
  for(const [a,b] of [[left,right],[parity(left),parity(right)]])
    for(let i=0;i<a.length;i++){put(a[i],8);put(b[i],8);}
  const masks=[
    (x,y)=>(x+y)%2,(x,y)=>y%2,(x,y)=>x%3,(x,y)=>(x+y)%3,
    (x,y)=>(Math.floor(y/2)+Math.floor(x/3))%2,(x,y)=>x*y%2+x*y%3,
    (x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2
  ];
  let best,score=Infinity;
  for(let k=0;k<8;k++){
    format(k);
    const mat=reserved.map(row=>row.slice());
    let bit=0;
    for(let col=N-1;col>0;col-=2){
      if(col===6)col--;
      for(let h=0;h<N;h++){
        const y=((col+1)&2)===0?N-1-h:h;
        for(let x=col;x>=col-1;x--)if(mat[y][x]===null)
          mat[y][x]=(data[bit++]||0)^(masks[k](x,y)===0);
      }
    }
    if(bit!==1079)return false;
    let merit=0,dark=0;
    for(let i=0;i<N;i++){
      const row=mat[i];
      for(let j=0;j<N;j++){
        dark+=row[j];
        if(i && j && row[j]===row[j-1] && row[j]===mat[i-1][j] && row[j]===mat[i-1][j-1])merit+=3;
      }
      for(const seq of [row,mat.map(line=>line[i])]){
        const s=seq.join("");
        for(const run of s.match(/0{5,}|1{5,}/g)||[])merit+=run.length-2;
        merit+=40*(s.match(/00001011101|10111010000/g)||[]).length;
      }
    }
    merit+=10*Math.floor(Math.abs(dark*20/(N*N)-10));
    if(merit<score){score=merit;best=mat;}
  }
  const ctx=canvas.getContext("2d");
  if(!ctx)return false;
  canvas.width=canvas.height=270;
  ctx.fillStyle="#fff";ctx.fillRect(0,0,270,270);
  ctx.fillStyle="#062f3c";
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(best[y][x])ctx.fillRect((x+4)*6,(y+4)*6,6,6);
  return true;
};
