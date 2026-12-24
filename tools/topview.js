/* ============================================================
   K가든센터 정원 도구 v51 — 위에서 내려다본(탑뷰) 실물급 식물 심볼 · 잔디/바크 바닥 질감
   100% 인라인 SVG 문자열 생성 · 외부 라이브러리·이미지·네트워크 호출 없음
   - 잔디: 올리브·에메랄드·연두 미세 풀잎 수백 가닥(무작위 방향·굽힘) + 햇빛 명암 얼룩
   - 바크: 비정형 소나무 껍질/우드칩 조각(다중 갈색 톤) + 칩 사이 깊은 그림자 + 나뭇결
   - 탑뷰 수관 9종: 좌상단 햇빛 하이라이트 + 우하단 부드러운 지면 그림자
   사용: window.kgTopView.defs(uid, floor, scale) → <defs>…</defs>
        window.kgTopView.floorRect(w,h,uid,floor,rx,x,y)
        window.kgTopView.plant(kind,cx,cy,r,seed,uid)
        window.kgTopView.kindOf(cat) · toggle(floor)
   ============================================================ */
(function(){
  'use strict';

  /* ---------- 결정적 난수(그릴 때마다 같은 자연 질감) ---------- */
  function rng(seed){
    var s=(seed>>>0)||1;
    return function(){
      s=(s+0x6D2B79F5)|0;
      var t=Math.imul(s^(s>>>15),1|s);
      t=(t+Math.imul(t^(t>>>7),61|t))^t;
      return ((t^(t>>>14))>>>0)/4294967296;
    };
  }
  function f1(v){return (Math.round(v*10)/10).toFixed(1)}

  /* 잎 한 장: (x,y)에서 각도 a로 뻗는 쐐기형 잎. l 길이 · w 반폭 · bend 굽힘 (정수 좌표로 경량화) */
  function leafD(x,y,a,l,w,bend){
    var ca=Math.cos(a),sa=Math.sin(a),nx=-sa,ny=ca,b=bend||0;
    var tx=x+ca*l,ty=y+sa*l;
    var c1x=x+ca*l*0.5+nx*w*(1+b),c1y=y+sa*l*0.5+ny*w*(1+b);
    var c2x=x+ca*l*0.5-nx*w*(1-b),c2y=y+sa*l*0.5-ny*w*(1-b);
    return 'M'+Math.round(x)+' '+Math.round(y)+'Q'+Math.round(c1x)+' '+Math.round(c1y)+' '+Math.round(tx)+' '+Math.round(ty)+'Q'+Math.round(c2x)+' '+Math.round(c2y)+' '+Math.round(x)+' '+Math.round(y)+'Z';
  }
  /* 패턴용 잎 한 장(동일 · 정수 좌표) */
  function leafP(x,y,a,l,w,bend){return leafD(x,y,a,l,w,bend)}
  /* 타일 경계를 넘는 잎/칩은 반대편에 한 번 더 그려 seamless 타일링 */
  function tiled(T,x,y,rad,fn){
    var s='';
    for(var i=-1;i<=1;i++)for(var j=-1;j<=1;j++){
      var ox=i*T,oy=j*T;
      if(x+ox+rad<0||x+ox-rad>T||y+oy+rad<0||y+oy-rad>T)continue;
      s+=fn(ox,oy);
    }
    return s;
  }

  /* ============================================================
     바닥 질감 ① 실물급 잔디 (타일 48 · 여러 톤 미세 풀잎 수백 가닥)
     ============================================================ */
  function grassPattern(u,tr){
    var T=44,r=rng(20241224),out='';
    var layers=[
      {c:'#3f6f35',n:56,l:[3,7],w:[0.8,1.3],o:'.7'},    /* 그늘진 밑잎 */
      {c:'#4d8240',n:68,l:[3,7.5],w:[0.75,1.25],o:'.8'},
      {c:'#5f974c',n:68,l:[3,7.5],w:[0.7,1.2],o:'.84'}, /* 에메랄드·연두 중간 톤 */
      {c:'#71a658',n:56,l:[3,7],w:[0.65,1.1],o:'.8'},
      {c:'#8cbb66',n:40,l:[2.5,6.5],w:[0.6,1.0],o:'.74'},
      {c:'#a6cd7d',n:22,l:[2.5,5.5],w:[0.55,0.9],o:'.66'},  /* 햇빛 받은 잎끝 */
      {c:'#b4bd72',n:8,l:[3,5],w:[0.5,0.8],o:'.5'}         /* 마른 풀빛 포인트 */
    ];
    for(var li=0;li<layers.length;li++){
      var L=layers[li],d='';
      for(var i=0;i<L.n;i++){
        var x=r()*T,y=r()*T,a=r()*6.2832;
        var len=L.l[0]+r()*(L.l[1]-L.l[0]),w=L.w[0]+r()*(L.w[1]-L.w[0]),bend=(r()-0.5)*1.4;
        d+=tiled(T,x,y,len+2,function(ox,oy){return leafP(x+ox,y+oy,a,len,w,bend)});
      }
      out+='<path d="'+d+'" fill="'+L.c+'" opacity="'+L.o+'"/>';
    }
    return '<pattern id="tvP-grass-'+u+'" width="44" height="44" patternUnits="userSpaceOnUse"'+tr+'>'+out+'</pattern>';
  }

  /* ============================================================
     바닥 질감 ② 실물급 바크(우드칩) (타일 44 · 비정형 칩 다층)
     ============================================================ */
  function barkPattern(u,tr,scale){
    var T=46,r=rng(77051);
    var cols=['#84654a','#75573d','#684a33','#5a3e2a','#8f7152','#947858','#7a5945','#6c5c4d','#80634a'];
    var acc={},shadows='',hi='',gr='';
    for(var ci=0;ci<cols.length;ci++)acc[cols[ci]]='';
    /* 비정형 칩 다각형: 길쭉한 조각 + 끝이 뾰족하게 갈라진 나무 껍질 형태 */
    function chipD(cx,cy,len,wid,a,jit){
      var hl=len/2,hw=wid/2,cs=Math.cos(a),sn=Math.sin(a),j=jit||0;
      var pts=[
        [-hl,0.10*hw+0.1*hw*j],[-hl*0.52,-hw*(0.84+0.1*j)],[0.04*hl,-hw*(0.98-0.08*j)],
        [hl*0.54,-hw*(0.76+0.1*j)],[hl,0.06*hw-0.1*hw*j],[hl*0.5,hw*(0.72-0.08*j)],
        [-0.02*hl,hw*(0.98+0.08*j)],[-hl*0.56,hw*(0.82-0.1*j)]
      ];
      var p='';
      for(var k=0;k<pts.length;k++){
        var px=pts[k][0],py=pts[k][1];
        p+=(k?'L':'M')+Math.round(cx+px*cs-py*sn)+' '+Math.round(cy+px*sn+py*cs);
      }
      return p+'Z';
    }
    function drawChip(cx,cy,len,wid,a,c,detail){
      shadows+=chipD(cx+0.9,cy+1.2,len+1.0,wid+0.9,a,0);
      acc[c]+=chipD(cx,cy,len,wid,a,0);
      if(!detail)return;
      var cs=Math.cos(a),sn=Math.sin(a);
      function pt(lx,ly){var px=lx*len,py=ly*wid;return Math.round(cx+px*cs-py*sn)+' '+Math.round(cy+px*sn+py*cs);}
      /* 밝은 나무결 능선(위쪽 면) + 어두운 결선 2줄 */
      hi+='M'+pt(-0.66,-0.36)+'L'+pt(0.46,-0.44)+'M'+pt(0.02,-0.6)+'L'+pt(0.5,-0.26);
      gr+='M'+pt(-0.6,-0.04)+'L'+pt(0.54,-0.08)+'M'+pt(-0.24,0.34)+'L'+pt(0.4,0.3);
    }
    for(var i=0;i<64;i++){
      var x=r()*T,y=r()*T,len=4+r()*4.4,wid=1.9+r()*1.9,a=r()*6.2832,c=cols[Math.floor(r()*cols.length)];
      var ext=len*0.58+2;
      for(var ix=-1;ix<=1;ix++)for(var iy=-1;iy<=1;iy++){
        var cx=x+ix*T,cy=y+iy*T;
        if(cx+ext<0||cx-ext>T||cy+ext<0||cy-ext>T)continue;
        drawChip(cx,cy,len,wid,a,c,true);
      }
    }
    /* 잘게 부서진 작은 조각·부스러기로 빈틈 메우기 */
    for(var j=0;j<24;j++){
      var sx=r()*T,sy=r()*T,sl=1.6+r()*1.6,sw=1.0+r()*1.0,sa=r()*6.2832,sc=cols[Math.floor(r()*cols.length)];
      var sex=sl*0.6+1;
      for(var jx=-1;jx<=1;jx++)for(var jy=-1;jy<=1;jy++){
        var qx=sx+jx*T,qy=sy+jy*T;
        if(qx+sex<0||qx-sex>T||qy+sex<0||qy-sex>T)continue;
        drawChip(qx,qy,sl,sw,sa,sc,false);
      }
    }
    var out='<path d="'+shadows+'" fill="#180e07" opacity=".58"/>';
    for(var c2 in acc){if(acc[c2])out+='<path d="'+acc[c2]+'" fill="'+c2+'"/>';}
    out+='<path d="'+hi+'" fill="none" stroke="#d8b892" stroke-width=".9" opacity=".5" stroke-linecap="round"/>';
    out+='<path d="'+gr+'" fill="none" stroke="#2c1c11" stroke-width=".8" opacity=".46" stroke-linecap="round"/>';
    var first='<pattern id="tvP-bark-'+u+'" width="'+T+'" height="'+T+'" patternUnits="userSpaceOnUse"'+tr+'>'+out+'</pattern>';
    /* 두 번째 겹패턴: 다른 크기·각도로 타일 반복감을 풍기는 강조 조각 */
    var r2=rng(9137),acc2={},sh2='',hi2='';
    for(var q=0;q<cols.length;q++)acc2[cols[q]]='';
    for(var m=0;m<13;m++){
      var mx=r2()*T,my=r2()*T,ml=4.5+r2()*4.2,mw=2.0+r2()*1.8,ma=r2()*6.2832,mc=cols[Math.floor(r2()*cols.length)];
      sh2+=chipD(mx+0.9,my+1.2,ml+1.0,mw+0.9,ma,0);
      acc2[mc]+=chipD(mx,my,ml,mw,ma,0);
      var cs2=Math.cos(ma),sn2=Math.sin(ma);
      hi2+='M'+Math.round(mx+(-ml*0.5)*cs2-(-mw*0.36)*sn2)+' '+Math.round(my+(-ml*0.5)*sn2+(-mw*0.36)*cs2)+'L'+Math.round(mx+(ml*0.44)*cs2-(-mw*0.42)*sn2)+' '+Math.round(my+(ml*0.44)*sn2+(-mw*0.42)*cs2);
    }
    var o2='<path d="'+sh2+'" fill="#180e07" opacity=".5"/>';
    for(var c3 in acc2){if(acc2[c3])o2+='<path d="'+acc2[c3]+'" fill="'+c3+'"/>';}
    o2+='<path d="'+hi2+'" fill="none" stroke="#d8b892" stroke-width=".9" opacity=".45" stroke-linecap="round"/>';
    var tr2=scale?' patternTransform="scale('+String(Math.round(scale*1.43*10000)/10000)+') rotate(19)"':' patternTransform="rotate(19) scale(1.43)"';
    return first+'<pattern id="tvP-bark2-'+u+'" width="'+T+'" height="'+T+'" patternUnits="userSpaceOnUse"'+tr2+'>'+o2+'</pattern>';
  }

  /* ============================================================
     탑뷰 식물 심볼 9종 — 좌상단 햇빛 하이라이트 + 우하단 부드러운 지면 그림자
     ============================================================ */
  function shadow(u,s){
    s=s||1;
    return '<ellipse cx="'+f1(4*s)+'" cy="'+f1(6*s)+'" rx="'+f1(37*s)+'" ry="'+f1(34*s)+'" fill="url(#tvS-sh-'+u+')"/>';
  }
  /* 수관 안쪽에만 떨어지는 햇빛 하이라이트(바닥으로 번지지 않게 clipPath 사용) */
  function sun(u,kind,shapes){
    return '<clipPath id="tvK-'+kind+'-'+u+'">'+shapes+'</clipPath>'
      +'<g clip-path="url(#tvK-'+kind+'-'+u+')"><circle r="48" fill="url(#tvG-sun-'+u+')"/></g>';
  }
  function grad(u,name){return 'url(#tvR-'+name+'-'+u+')'}

  /* 침엽수·상록수: 비대칭으로 겹겹이 뻗은 5단 솔가지 층(진녹→은청→연두) */
  function symConifer(u){
    var r=rng(3101),body='';
    var tiers=[
      {n:13,L:[40,47],w:[7.6,10.0],c:['#143c29','#184731']},        /* 1단: 가장 바깥 진녹 */
      {n:12,L:[32,38],w:[6.6,8.8],c:['#1d5336','#245f40']},
      {n:10,L:[24,30],w:[5.6,7.4],c:['#296845','#317451','#2e7160']}, /* 은청 포인트 */
      {n:8, L:[16,21],w:[4.4,6.0],c:['#3b8056','#458d61','#478a76']},
      {n:6, L:[9,13],w:[3.4,4.6],c:['#5aa172','#6eb084']}          /* 5단: 중심 연두 */
    ];
    var base='<circle cx="0" cy="0" r="27" fill="#123a27"/><circle cx="1" cy="1" r="20" fill="#123a27"/>';
    for(var t=0;t<tiers.length;t++){
      var T=tiers[t],baseA=r()*6.2832,use={},order=[];
      for(var i=0;i<T.n;i++){
        var a=baseA+i*6.2832/T.n+(r()-0.5)*0.28;
        if(t>0&&r()<0.07)continue;
        var len=T.L[0]+r()*(T.L[1]-T.L[0]),w=T.w[0]+r()*(T.w[1]-T.w[0]),bend=(r()-0.5)*0.5;
        var c=T.c[Math.floor(r()*T.c.length)];
        if(!use[c]){use[c]='';order.push(c);}
        /* 솔가지: 주가지 + 양옆으로 갈라진 작은 잔가지 3개(깃털 모양) */
        use[c]+=leafD(0,0,a,len,w,bend);
        use[c]+=leafD(Math.cos(a)*len*0.4,Math.sin(a)*len*0.4,a+0.62,len*0.44,w*0.5,bend);
        use[c]+=leafD(Math.cos(a)*len*0.64,Math.sin(a)*len*0.64,a-0.6,len*0.4,w*0.48,-bend);
        use[c]+=leafD(Math.cos(a)*len*0.24,Math.sin(a)*len*0.24,a-0.7,len*0.4,w*0.46,bend);
      }
      for(var k=0;k<order.length;k++)body+='<path d="'+use[order[k]]+'" fill="'+order[k]+'"/>';
    }
    return '<symbol id="tv-conifer-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow(u)+base+body
      +'<circle r="2.6" fill="#b7dcc1"/><circle r="1.2" fill="#e8f5ea"/>'
      +sun(u,'conifer','<circle cx="-1" cy="-1" r="33"/>')+'</symbol>';
  }

  /* 공통 활엽 수관: 밑그림 실루엣 + 잎 클러스터 여러 겹(어두운 중심 → 햇빛 받은 밝은 잎) */
  function canopy(seed,opt){
    var r=rng(seed),out='',bases=opt.bases,i,bs=opt.baseScale||0.78;
    for(i=0;i<bases.length;i++)out+='<circle cx="'+f1(bases[i][0]*0.9+1.5)+'" cy="'+f1(bases[i][1]*0.9+2)+'" r="'+f1(bases[i][2]*bs)+'" fill="'+opt.base+'"/>';
    if(opt.twig)out+='<path d="'+opt.twig+'" fill="none" stroke="#143a26" stroke-width="1.1" opacity=".4" stroke-linecap="round"/>';
    for(var li=0;li<opt.layers.length;li++){
      var L=opt.layers[li],d='';if(L.core)d+=0;
      for(var j=0;j<L.n;j++){
        var a=r()*6.2832,rad=(L.core?L.core:L.R)*Math.sqrt(r());
        var x=Math.cos(a)*rad+L.bias[0],y=Math.sin(a)*rad+L.bias[1];
        var la=opt.radial?(a+(r()-0.5)*0.9):(a+(r()-0.5)*1.9);
        var ll=L.l[0]+r()*(L.l[1]-L.l[0]),lw=L.w[0]+r()*(L.w[1]-L.w[0]);
        d+=leafD(x,y,la,ll,lw,(r()-0.5)*0.6);
      }
      out+='<path d="'+d+'" fill="'+(L.col||L.c)+'"/>';
    }
    return out;
  }
  var BASES_6=[[0,0,24],[18,-6,15],[-18,-7,15],[10,16,14],[-11,15,14],[0,-19,13]];

  /* 활엽수: 수십 개 유기적 잎 클러스터가 층층이 겹친 정원수 수관 */
  function symBroadleaf(u){
    var body=canopy(1101,{bases:BASES_6,base:'#1a4a31',
      twig:'M0 0L-15 -10M0 0L15 -6M0 0L6 17M0 0L-9 14M0 0L-2 -17',
      layers:[
        {n:14,core:10,col:'#1d5137',R:27,l:[7,11],w:[3.2,4.6],bias:[0,0]},
        {n:36,col:'#225a3b',R:27,l:[9,13],w:[3.8,5.4],bias:[1.5,1.5]},
        {n:32,col:'#30744b',R:26,l:[9,13],w:[3.6,5.2],bias:[-0.5,-0.5]},
        {n:24,col:'#4b9765',R:23,l:[8,12],w:[3.2,4.6],bias:[-2.5,-2.5]},
        {n:14,col:'#75b88b',R:19,l:[7,11],w:[2.6,3.8],bias:[-4.5,-4.5]}
      ]});
    return '<symbol id="tv-broadleaf-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow(u)+body+'<circle r="2.6" fill="#5e4630"/>'
      +sun(u,'broadleaf','<circle cx="-2" cy="-2" r="30"/>')+'</symbol>';
  }

  /* 유실수: 풍성한 겹잎 수관 위 잘 익은 작은 열매(빨강·주황) */
  function symFruit(u){
    var r=rng(1202);
    var body=canopy(1201,{bases:BASES_6,base:'#1c4d32',
      layers:[
        {n:14,core:10,col:'#1f5639',R:27,l:[7,11],w:[3.2,4.6],bias:[0,0]},
        {n:34,col:'#27603f',R:27,l:[9,13],w:[3.8,5.4],bias:[1.5,1.5]},
        {n:30,col:'#357b50',R:26,l:[9,13],w:[3.6,5.2],bias:[-0.5,-0.5]},
        {n:22,col:'#509c69',R:23,l:[8,12],w:[3.2,4.6],bias:[-2.5,-2.5]},
        {n:13,col:'#7bbd90',R:19,l:[7,11],w:[2.6,3.8],bias:[-4.5,-4.5]}
      ]});
    var dots='';
    for(var i=0;i<9;i++){
      var a=i*0.698+r()*0.5,rad=8+r()*14;
      var x=Math.cos(a)*rad,y=Math.sin(a)*rad,fr=3.2+r()*1.0;
      dots+='<circle cx="'+f1(x)+'" cy="'+f1(y)+'" r="'+f1(fr)+'" fill="'+grad(u,i%3===2?'fruitO':'fruitR')+'"/>'
        +'<circle cx="'+f1(x-fr*0.34)+'" cy="'+f1(y-fr*0.36)+'" r="'+f1(fr*0.26)+'" fill="#fff" opacity=".55"/>';
    }
    return '<symbol id="tv-fruit-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow(u)+body+dots+'<circle r="2.2" fill="#5e4630"/>'
      +sun(u,'fruit','<circle cx="-2" cy="-2" r="30"/>')+'</symbol>';
  }

  /* 블루베리: 싱그러운 잎 클러스터 사이 보라·파란 열매 송이 */
  function symBlueberry(u){
    var r=rng(1303);
    var body=canopy(1301,{bases:[[0,0,20],[14,-5,12],[-14,-6,12],[8,13,11],[-8,12,11],[-1,-15,11]],base:'#1f4e3a',baseScale:0.76,
      twig:'M0 0L-12 -8M0 0L12 -5M0 0L4 13M0 0L-7 11',
      layers:[
        {n:12,core:8,col:'#28593f',R:22,l:[6,9],w:[2.4,3.4],bias:[0,0]},
        {n:34,col:'#2c6046',R:22,l:[7,10],w:[2.6,3.6],bias:[1.2,1.2]},
        {n:30,col:'#3a7556',R:21,l:[7,10],w:[2.4,3.4],bias:[-0.5,-0.5]},
        {n:22,col:'#4f8e66',R:18,l:[6,9],w:[2.2,3.2],bias:[-2.2,-2.2]},
        {n:14,col:'#79b28c',R:14,l:[5.5,8],w:[1.9,2.8],bias:[-4,-4]}
      ]});
    var ber='';
    for(var k=0;k<7;k++){
      var ang=k*0.897+0.35+((k%2)?0.2:-0.1),rad=13+((k%3)*2.4);
      var bx=Math.cos(ang)*rad,by=Math.sin(ang)*rad;
      for(var j=0;j<3;j++){
        var a=j*2.094+k*0.7,ox=Math.cos(a)*3.2,oy=Math.sin(a)*3.2;
        var br=2.3+r()*0.7;
        var unripe=(k===1&&j===2)||(k===5&&j===1);
        ber+='<circle cx="'+f1(bx+ox)+'" cy="'+f1(by+oy)+'" r="'+f1(br)+'" fill="'+(unripe?'#93a56e':grad(u,'berry'))+'"/>';
      }
    }
    return '<symbol id="tv-blueberry-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow(u,.72)+body+ber+'<circle r="2.4" fill="#2c6e49"/>'
      +sun(u,'blueberry','<circle r="24"/>')+'</symbol>';
  }

  /* 화목류: 잎 수관 위 둥글게 모여 핀 꽃송이 7개 */
  function symFlower(u){
    var r=rng(1404);
    var body=canopy(1401,{bases:[[0,0,22],[15,-6,13],[-15,-7,13],[9,14,12],[-10,13,12],[0,-16,12]],base:'#1e4b32',
      layers:[
        {n:12,core:9,col:'#20543a',R:24,l:[6,9],w:[2.8,3.8],bias:[0,0]},
        {n:28,col:'#256040',R:24,l:[8,12],w:[3.2,4.4],bias:[1.2,1.2]},
        {n:26,col:'#337a4e',R:23,l:[8,12],w:[3.0,4.2],bias:[-0.5,-0.5]},
        {n:18,col:'#4f9568',R:20,l:[7,11],w:[2.8,4.0],bias:[-2.2,-2.2]},
        {n:10,col:'#79b78e',R:16,l:[6,9],w:[2.4,3.4],bias:[-4,-4]}
      ]});
    var pos=[[0,-1,7.4],[15,-10,6.2],[-14,-9,6.4],[13,12,6.4],[-13,12,6.0],[1,-19,5.8],[-2,17,6.0]];
    var pa='',pb='',cen='';
    for(var i=0;i<pos.length;i++){
      var fx=pos[i][0],fy=pos[i][1],fl=pos[i][2];
      var d='';
      for(var k=0;k<5;k++){
        var a=k*1.2566+i*0.5;
        d+=leafD(fx,fy,a,fl*1.08,fl*0.62,0.12);
      }
      if(i%2)pb+=d;else pa+=d;
      cen+='<circle cx="'+f1(fx)+'" cy="'+f1(fy)+'" r="'+f1(fl*0.34)+'" fill="#f6cf55"/>'
         +'<circle cx="'+f1(fx-0.5)+'" cy="'+f1(fy-0.5)+'" r="'+f1(fl*0.16)+'" fill="#db9c2a"/>';
    }
    var buds='';
    for(var b=0;b<5;b++){
      var ba=b*1.2566+0.7,bx=Math.cos(ba)*21,by=Math.sin(ba)*21;
      buds+='<circle cx="'+f1(bx)+'" cy="'+f1(by)+'" r="1.7" fill="#ea7fa4"/>';
    }
    return '<symbol id="tv-flower-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow(u,.8)+body+'<path d="'+pa+'" fill="#f2a0bd"/><path d="'+pb+'" fill="#f8c6d8"/>'+cen+buds
      +sun(u,'flower','<circle r="25"/>')+'</symbol>';
  }

  /* 수국류: 수국 잎 위 작은 꽃잎이 송이송이 모여 핀 꽃볼 7개 */
  function symHydrangea(u){
    var r=rng(1505);
    var leaves=canopy(1501,{bases:[[0,0,24],[16,-6,14],[-16,-6,14],[10,15,13],[-10,14,13],[0,-17,13]],base:'#1e4f37',radial:true,
      layers:[
        {n:13,col:'#276244',R:27,l:[14,20],w:[5.2,7.2],bias:[1,1]},
        {n:11,col:'#357c54',R:26,l:[13,18],w:[4.8,6.6],bias:[-0.5,-0.5]},
        {n:8,col:'#4f9769',R:23,l:[11,16],w:[4.2,5.8],bias:[-2.2,-2.2]},
        {n:5,col:'#7ab68e',R:18,l:[9,13],w:[3.6,4.8],bias:[-4,-4]}
      ]});
    var balls=[[0,-1,11.2],[16,-10,8.4],[-15,-9,8.6],[14,11,8.8],[-13,12,8.4],[1,-20,8.0],[-2,19,8.2]];
    var pal=[
      {base:'#8b7cc4',a:'#c3b3ec',b:'#e8e0f9'},
      {base:'#7d9ad0',a:'#b1c8ef',b:'#dfeafb'},
      {base:'#b48cc2',a:'#dcb8e8',b:'#f5e4f9'}
    ];
    var under='',fl={},order=[];
    for(var i=0;i<balls.length;i++){
      var bx=balls[i][0],by=balls[i][1],br=balls[i][2],P=pal[i%3];
      under+='<circle cx="'+bx+'" cy="'+by+'" r="'+f1(br)+'" fill="'+P.base+'"/>';
      var fln=Math.round(br*0.66),pl=br*0.38;
      for(var j=0;j<fln;j++){
        var a=r()*6.2832,rad=br*0.68*Math.sqrt(r());
        var fx=bx+Math.cos(a)*rad,fy=by+Math.sin(a)*rad;
        var col=(j%2?P.a:P.b),d='';
        for(var p=0;p<4;p++)d+=leafD(fx,fy,p*1.5708+a+j*0.3,pl*(0.85+((j+p)%3)*0.07),pl*0.6,0.1);
        if(!fl[col]){fl[col]='';order.push(col);}
        fl[col]+=d;
      }
    }
    var fp='';
    for(var k=0;k<order.length;k++)fp+='<path d="'+fl[order[k]]+'" fill="'+order[k]+'"/>';
    return '<symbol id="tv-hydrangea-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow(u)+leaves+under+fp+sun(u,'hydrangea','<circle r="29"/>')+'</symbol>';
  }

  /* 관목류: 밀도 있는 잎다발 뭉치 */
  function symShrub(u){
    var body=canopy(1601,{bases:[[0,0,21],[15,-7,12],[-15,-6,12],[9,13,11],[-9,12,11],[0,-15,11]],base:'#1d4c34',baseScale:0.76,
      layers:[
        {n:12,core:8,col:'#1f5438',R:24,l:[6,9],w:[2.6,3.6],bias:[0,0]},
        {n:32,col:'#235a3c',R:24,l:[7,11],w:[2.8,4.0],bias:[1.2,1.2]},
        {n:28,col:'#31744b',R:23,l:[7,11],w:[2.7,3.8],bias:[-0.5,-0.5]},
        {n:20,col:'#4b9265',R:20,l:[6,10],w:[2.5,3.5],bias:[-2.2,-2.2]},
        {n:13,col:'#74b58b',R:16,l:[5.5,8.5],w:[2.0,3.0],bias:[-4,-4]}
      ]});
    return '<symbol id="tv-shrub-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow(u,.78)+body+'<circle r="1.8" fill="#9fd0a8"/>'
      +sun(u,'shrub','<circle r="23"/>')+'</symbol>';
  }

  /* 그라스·사초: 가늘고 유연한 수십 가닥의 황금·연녹 잎이 바람에 퍼지듯 */
  function symGrass(u){
    var r=rng(1701),out='';
    var layers=[
      {c:'#5c7a35',n:20,min:0.78,max:1.0,w:[1.7,2.3]},
      {c:'#70893a',n:20,min:0.62,max:0.9,w:[1.6,2.2]},
      {c:'#889d42',n:20,min:0.5,max:0.82,w:[1.5,2.1]},
      {c:'#a3b253',n:16,min:0.4,max:0.75,w:[1.4,2.0]},
      {c:'#bcc76e',n:12,min:0.3,max:0.62,w:[1.3,1.8]},
      {c:'#7fa64a',n:10,min:0.25,max:0.55,w:[1.5,2.0]}
    ];
    for(var li=0;li<layers.length;li++){
      var L=layers[li],d='';
      for(var i=0;i<L.n;i++){
        var a=i*6.2832/L.n+li*0.73+(r()-0.5)*0.24;
        var len=(L.min+r()*(L.max-L.min))*46;
        var w=L.w[0]+r()*(L.w[1]-L.w[0]);
        var bend=(r()<0.5?-1:1)*(0.45+r()*0.75);
        d+=leafD(0,0,a,len,w,bend);
      }
      out+='<path d="'+d+'" fill="'+L.c+'"/>';
    }
    return '<symbol id="tv-grass-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow(u,.82)+out+'<circle r="4.6" fill="#3d5a2c"/><circle r="2.2" fill="#6d8a42"/>'
      +sun(u,'grass','<circle r="30"/>')+'</symbol>';
  }

  /* 숙근초: 잎 로제트 + 작은 꽃 포인트 */
  function symPerennial(u){
    var r=rng(1801),out='';
    var layers=[
      {c:'#2c6843',n:9,min:0.72,max:1.0,w:4.8},
      {c:'#3f8358',n:9,min:0.52,max:0.82,w:4.4},
      {c:'#5fa274',n:8,min:0.34,max:0.62,w:3.8},
      {c:'#86bd97',n:6,min:0.2,max:0.42,w:3.2}
    ];
    for(var li=0;li<layers.length;li++){
      var L=layers[li],d='';
      for(var i=0;i<L.n;i++){
        var a=i*6.2832/L.n+li*0.5+(r()-0.5)*0.2;
        var len=(L.min+r()*(L.max-L.min))*44;
        var w=L.w*(0.85+r()*0.3),bend=(r()-0.5)*0.4;
        d+=leafD(0,0,a,len,w,bend);
      }
      out+='<path d="'+d+'" fill="'+L.c+'"/>';
    }
    var pet='',cen='';
    for(var f=0;f<6;f++){
      var fa=f*1.047+0.5,fr=8.5+((f%3)*3.2),fx=Math.cos(fa)*fr,fy=Math.sin(fa)*fr;
      for(var p=0;p<5;p++)pet+=leafD(fx,fy,p*1.2566+f,3.3,1.8,0.1);
      cen+='<circle cx="'+f1(fx)+'" cy="'+f1(fy)+'" r="1.6" fill="#f2c84e"/>';
    }
    return '<symbol id="tv-perennial-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow(u,.85)+out+'<circle r="5" fill="#2f6b46"/><path d="'+pet+'" fill="#fff4d8"/>'+cen
      +sun(u,'perennial','<circle r="27"/>')+'</symbol>';
  }

  var KINDS=['conifer','broadleaf','fruit','blueberry','flower','hydrangea','shrub','grass','perennial'];
  var CATMAP={'침엽수':'conifer','수국류':'hydrangea','화목류':'flower','관목류':'shrub','유실수':'fruit','활엽수':'broadleaf','사초·그라스':'grass','숙근초':'perennial','초화':'perennial','구근':'perennial','덩굴식물':'shrub','대나무':'grass'};

  function defs(u,floor,scale){
    var tr=scale?' patternTransform="scale('+scale+')"':'';
    return '<defs>'
      +'<radialGradient id="tvG-sun-'+u+'" cx="30%" cy="26%" r="58%"><stop offset="0" stop-color="#ffffff" stop-opacity=".38"/><stop offset=".45" stop-color="#ffffff" stop-opacity=".14"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>'
      +'<radialGradient id="tvS-sh-'+u+'"><stop offset="0" stop-color="#07210f" stop-opacity=".34"/><stop offset=".55" stop-color="#07210f" stop-opacity=".25"/><stop offset=".82" stop-color="#07210f" stop-opacity=".08"/><stop offset="1" stop-color="#07210f" stop-opacity="0"/></radialGradient>'
      +'<radialGradient id="tvM-hi-'+u+'"><stop offset="0" stop-color="#fff6d2" stop-opacity=".2"/><stop offset=".55" stop-color="#fff6d2" stop-opacity=".07"/><stop offset="1" stop-color="#fff6d2" stop-opacity="0"/></radialGradient>'
      +'<radialGradient id="tvM-lo-'+u+'"><stop offset="0" stop-color="#081d0e" stop-opacity=".24"/><stop offset=".6" stop-color="#081d0e" stop-opacity=".08"/><stop offset="1" stop-color="#081d0e" stop-opacity="0"/></radialGradient>'
      +'<radialGradient id="tvR-berry-'+u+'" cx="34%" cy="30%" r="65%"><stop offset="0" stop-color="#8ba0e4"/><stop offset=".5" stop-color="#4154ae"/><stop offset="1" stop-color="#263270"/></radialGradient>'
      +'<radialGradient id="tvR-fruitR-'+u+'" cx="34%" cy="30%" r="72%"><stop offset="0" stop-color="#ff9e84"/><stop offset=".5" stop-color="#d94a36"/><stop offset="1" stop-color="#8f2a1e"/></radialGradient>'
      +'<radialGradient id="tvR-fruitO-'+u+'" cx="34%" cy="30%" r="72%"><stop offset="0" stop-color="#ffd486"/><stop offset=".5" stop-color="#ea8c34"/><stop offset="1" stop-color="#a55a1a"/></radialGradient>'
      +'<linearGradient id="tvG-grass-'+u+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ea95e"/><stop offset=".55" stop-color="#6c9853"/><stop offset="1" stop-color="#5c8747"/></linearGradient>'
      +grassPattern(u,tr)
      +'<linearGradient id="tvG-bark-'+u+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5e4936"/><stop offset=".55" stop-color="#4f3c2c"/><stop offset="1" stop-color="#423124"/></linearGradient>'
      +barkPattern(u,tr,scale)
      +symConifer(u)+symBroadleaf(u)+symFruit(u)+symBlueberry(u)+symFlower(u)+symHydrangea(u)+symShrub(u)+symGrass(u)+symPerennial(u)
      +'</defs>';
  }
  function floorRect(w,h,u,floor,rx,x,y){
    x=x||0;y=y||0;rx=rx||0;
    floor=(floor==='bark')?'bark':'grass';
    var rect='x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'"';
    var s='<defs><clipPath id="tvC-'+u+'"><rect '+rect+'/></clipPath></defs>'
      +'<rect '+rect+' fill="url(#tvG-'+floor+'-'+u+')"/>'
      +'<g clip-path="url(#tvC-'+u+')">';
    if(floor==='grass'){
      /* 햇빛: 좌상단 밝은 얼룩 + 우하단 은은한 그늘(비반복 대형 그라데이션) */
      s+='<ellipse cx="'+(x+w*0.26)+'" cy="'+(y+h*0.2)+'" rx="'+(w*0.5)+'" ry="'+(h*0.62)+'" fill="url(#tvM-hi-'+u+')"/>'
        +'<ellipse cx="'+(x+w*0.72)+'" cy="'+(y+h*0.18)+'" rx="'+(w*0.26)+'" ry="'+(h*0.34)+'" fill="url(#tvM-hi-'+u+')" opacity=".7"/>'
        +'<ellipse cx="'+(x+w*0.82)+'" cy="'+(y+h*0.86)+'" rx="'+(w*0.52)+'" ry="'+(h*0.66)+'" fill="url(#tvM-lo-'+u+')"/>';
    }else{
      s+='<ellipse cx="'+(x+w*0.24)+'" cy="'+(y+h*0.18)+'" rx="'+(w*0.46)+'" ry="'+(h*0.58)+'" fill="url(#tvM-hi-'+u+')" opacity=".55"/>'
        +'<ellipse cx="'+(x+w*0.8)+'" cy="'+(y+h*0.84)+'" rx="'+(w*0.5)+'" ry="'+(h*0.62)+'" fill="url(#tvM-lo-'+u+')" opacity=".9"/>';
    }
    s+='</g>'
      +'<rect '+rect+' fill="url(#tvP-'+floor+'-'+u+')"/>';
    if(floor==='bark')s+='<rect '+rect+' fill="url(#tvP-bark2-'+u+')"/>';
    return s;
  }
  function plant(kind,cx,cy,r,seed,u){
    if(KINDS.indexOf(kind)<0)kind='shrub';
    var s0=Number(seed)||0;
    var rot=((Math.round(s0*37.7)%360)+360)%360;
    var sc=0.94+(((Math.round(s0*91.3)%7)+7)%7)*0.02;
    var rr=r*sc;
    return '<use href="#tv-'+kind+'-'+u+'\" x="'+(cx-rr).toFixed(2)+'" y="'+(cy-rr).toFixed(2)+'" width="'+(rr*2).toFixed(2)+'" height="'+(rr*2).toFixed(2)+'" transform="rotate('+rot+' '+cx.toFixed(2)+' '+cy.toFixed(2)+')"/>';
  }
  function kindOf(cat){return CATMAP[cat]||'shrub'}
  function toggle(floor){
    return '<div class="floor-tg" role="group" aria-label="바닥 색상"><button type="button" data-floor="grass" aria-pressed="'+(floor!=='bark')+'">잔디</button><button type="button" data-floor="bark" aria-pressed="'+(floor==='bark')+'">바크</button></div>';
  }
  window.kgTopView={defs:defs,floorRect:floorRect,plant:plant,kindOf:kindOf,toggle:toggle,kinds:KINDS};
})();
