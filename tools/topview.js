/* ============================================================
   K가든센터 정원 도구 v50 — 위에서 내려다본(탑뷰) 식물 심볼 · 바닥(잔디/바크) 패턴
   100% 인라인 SVG 문자열 생성 · 외부 라이브러리·이미지·네트워크 호출 없음
   사용: window.kgTopView.defs(uid, floor, scale) → <defs>…</defs>
        window.kgTopView.floorRect(w,h,uid,floor,rx,x,y)
        window.kgTopView.plant(kind,cx,cy,r,seed,uid)
        window.kgTopView.kindOf(cat) · toggle(floor)
   ============================================================ */
(function(){
  'use strict';
  function star(n,R,r,rot){
    var d='';
    for(var i=0;i<n*2;i++){
      var a=Math.PI/n*i+(rot||0),rad=(i%2?r:R);
      d+=(i?'L':'M')+(Math.cos(a)*rad).toFixed(1)+' '+(-Math.sin(a)*rad).toFixed(1);
    }
    return d+'Z';
  }
  function shadow(o){
    return '<ellipse cx="4" cy="6" rx="34" ry="31" fill="#07210f" opacity="'+(o||'.24')+'"/>';
  }
  /* 침엽수·상록수: 위에서 본 방사형 솔잎/측백 겹별 (3겹 + 하이라이트) */
  function symConifer(u){
    return '<symbol id="tv-conifer-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow('.28')
      +'<path d="'+star(14,46,21)+'" fill="#1a5237" stroke="#123e2e" stroke-width="1" stroke-linejoin="round"/>'
      +'<path d="'+star(12,37,15,.16)+'" fill="#2c744f"/>'
      +'<path d="'+star(10,27,11,.08)+'" fill="#58a176"/>'
      +'<path d="'+star(8,16,6,.2)+'" fill="#9ad0ab"/>'
      +'<circle r="3.6" fill="#e3f3e8"/>'
      +'<circle r="48" fill="url(#tvG-sun-'+u+')"/>'
      +'</symbol>';
  }
  /* 활엽수: 풍성한 둥근 수관 겹잎 */
  function symBroadleaf(u){
    return '<symbol id="tv-broadleaf-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow('.24')
      +'<g fill="#245f41"><circle cx="0" cy="0" r="24"/><circle cx="20" cy="-6" r="17"/><circle cx="-19" cy="-8" r="17"/><circle cx="11" cy="17" r="16"/><circle cx="-12" cy="16" r="17"/><circle cx="0" cy="-21" r="15"/></g>'
      +'<g fill="#34805a"><circle cx="-3" cy="-2" r="18"/><circle cx="11" cy="-3" r="12"/><circle cx="-12" cy="-4" r="11"/><circle cx="4" cy="11" r="12"/><circle cx="-6" cy="11" r="10"/><circle cx="-1" cy="-14" r="9"/></g>'
      +'<g fill="#69b589"><circle cx="-7" cy="-7" r="9"/><circle cx="4" cy="-9" r="6.5"/><circle cx="-1" cy="3" r="6.5"/><circle cx="8" cy="4" r="5"/></g>'
      +'<path d="M0 0L0 -15M0 0L13 6M0 0L-12 7" stroke="#17452d" stroke-width="1.3" opacity=".3" stroke-linecap="round" fill="none"/>'
      +'<circle r="3" fill="#6b4f35"/>'
      +'<circle r="48" fill="url(#tvG-sun-'+u+')"/>'
      +'</symbol>';
  }
  /* 유실수: 활엽 수관 + 탐스러운 열매 점 */
  function symFruit(u){
    var dots='';
    var pos=[[-12,-11],[9,-13],[15,6],[-6,12],[-18,3],[2,1]];
    for(var i=0;i<pos.length;i++){
      var c=(i%2?'#e8604c':'#f2a33c');
      dots+='<circle cx="'+pos[i][0]+'" cy="'+pos[i][1]+'" r="3.6" fill="'+c+'"/><circle cx="'+(pos[i][0]-1.1)+'" cy="'+(pos[i][1]-1.1)+'" r="1.1" fill="#fff" opacity=".65"/>';
    }
    return '<symbol id="tv-fruit-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow('.24')
      +'<g fill="#2a6a3e"><circle cx="0" cy="0" r="24"/><circle cx="20" cy="-6" r="17"/><circle cx="-19" cy="-8" r="17"/><circle cx="11" cy="17" r="16"/><circle cx="-12" cy="16" r="17"/><circle cx="0" cy="-21" r="15"/></g>'
      +'<g fill="#418a58"><circle cx="-3" cy="-2" r="18"/><circle cx="11" cy="-3" r="12"/><circle cx="-12" cy="-4" r="11"/><circle cx="4" cy="11" r="12"/><circle cx="-6" cy="11" r="10"/><circle cx="-1" cy="-14" r="9"/></g>'
      +'<g fill="#84bf84"><circle cx="-7" cy="-7" r="9"/><circle cx="4" cy="-9" r="6.5"/><circle cx="-1" cy="3" r="6.5"/><circle cx="8" cy="4" r="5"/></g>'
      +dots
      +'<circle r="48" fill="url(#tvG-sun-'+u+')"/>'
      +'</symbol>';
  }
  /* 블루베리: 둥근 잎 방사 + 열매 톡톡 */
  function symBlueberry(u){
    var leaves='',veins='',ber='';
    for(var i=0;i<9;i++){
      var a=i*40;
      leaves+='<ellipse cx="0" cy="-21" rx="9.5" ry="19" fill="'+(i%2?'#5aa572':'#478f60')+'" stroke="#245f41" stroke-width=".8" transform="rotate('+a+')"/>';
      veins+='<path d="M0 -6L0 -37" stroke="#245f41" stroke-width="1" opacity=".45" transform="rotate('+a+')"/>';
    }
    for(var j=0;j<7;j++){
      var ang=(-90+j*(360/7))*Math.PI/180,bx=(Math.cos(ang)*14).toFixed(1),by=(Math.sin(ang)*14).toFixed(1);
      ber+='<circle cx="'+bx+'" cy="'+by+'" r="3.9" fill="#4d63bd"/><circle cx="'+(bx-1.1)+'" cy="'+(by-1.1)+'" r="1.2" fill="#cfd9ff" opacity=".85"/>';
    }
    return '<symbol id="tv-blueberry-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow('.24')+leaves+veins
      +'<circle r="6" fill="#2c6e49"/>'+ber
      +'<circle r="48" fill="url(#tvG-sun-'+u+')"/>'
      +'</symbol>';
  }
  /* 화목류: 꽃봉오리 포인트 5장 꽃잎 + 잎 */
  function symFlower(u){
    var back='',p1='',p2='';
    for(var i=0;i<4;i++)back+='<ellipse cx="0" cy="-17" rx="8.5" ry="16" fill="'+(i%2?'#2f7a52':'#3d8c60')+'" transform="rotate('+(45+i*90)+')"/>';
    for(var j=0;j<5;j++){
      p1+='<ellipse cx="0" cy="-20" rx="12" ry="19" fill="#eea3bd" stroke="#d97c9d" stroke-width=".8" transform="rotate('+(j*72)+')"/>';
      p2+='<ellipse cx="0" cy="-12" rx="7" ry="12" fill="#f9cfdc" transform="rotate('+(j*72+36)+')"/>';
    }
    return '<symbol id="tv-flower-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow('.22')+back+'<g>'+p1+'</g>'+p2
      +'<circle r="7.5" fill="#f4cb52"/><circle r="3.4" fill="#db9c2a"/>'
      +'<g fill="#ffe9a8"><circle cx="-11" cy="-2" r="1.5"/><circle cx="9" cy="-8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="-8" cy="8" r="1.5"/></g>'
      +'<circle r="48" fill="url(#tvG-sun-'+u+')"/>'
      +'</symbol>';
  }
  /* 수국류: 꽃다발 7송이 (연보라·연하늘·연분홍) */
  function symHydrangea(u){
    var leaves='',fl='';
    for(var i=0;i<4;i++)leaves+='<ellipse cx="0" cy="-21" rx="9" ry="18" fill="'+(i%2?'#2f7a52':'#3f8c62')+'" stroke="#245f41" stroke-width=".8" transform="rotate('+(40+i*90)+')"/>';
    var cols=['#b6a3e8','#9fbceb','#d9b4e4','#b6a3e8','#9fbceb','#d9b4e4'];
    var pos=[[0,0]];
    for(var k=0;k<6;k++){var a=(k*60-90)*Math.PI/180;pos.push([Math.cos(a)*18.5,Math.sin(a)*18.5]);}
    for(var p=0;p<pos.length;p++){
      var c=cols[p%cols.length],x=pos[p][0].toFixed(1),y=pos[p][1].toFixed(1);
      fl+='<g transform="translate('+x+' '+y+')"><circle cx="-5.2" cy="0" r="5.7" fill="'+c+'"/><circle cx="5.2" cy="0" r="5.7" fill="'+c+'"/><circle cx="0" cy="-5.2" r="5.7" fill="'+c+'"/><circle cx="0" cy="5.2" r="5.7" fill="'+c+'"/><circle r="3" fill="#fff6dd"/></g>';
    }
    return '<symbol id="tv-hydrangea-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow('.22')+leaves+fl
      +'<circle r="48" fill="url(#tvG-sun-'+u+')"/>'
      +'</symbol>';
  }
  /* 관목류: 낮게 퍼진 둥근 잎 뭉치 */
  function symShrub(u){
    return '<symbol id="tv-shrub-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow('.22')
      +'<g fill="#2a6a47"><circle cx="0" cy="0" r="21"/><circle cx="15" cy="-8" r="13"/><circle cx="-15" cy="-7" r="13"/><circle cx="9" cy="13" r="12"/><circle cx="-9" cy="13" r="12"/><circle cx="0" cy="-16" r="11"/></g>'
      +'<g fill="#469268"><circle cx="0" cy="-2" r="14"/><circle cx="-8" cy="-8" r="8"/><circle cx="7" cy="-6" r="8"/><circle cx="1" cy="8" r="9"/></g>'
      +'<g fill="#86c49c"><circle cx="-4" cy="-6" r="5"/><circle cx="4" cy="-2" r="4"/></g>'
      +'<circle r="48" fill="url(#tvG-sun-'+u+')"/>'
      +'</symbol>';
  }
  /* 그라스·사초: 가느다란 방사 잎 */
  function symGrass(u){
    var bl='',cols=['#3f7d47','#4f8f50','#6aa85a','#8bbf6c'];
    for(var i=0;i<18;i++){
      var a=i*20,len=36+((i*7)%7)*1.2;
      bl+='<ellipse cx="0" cy="'+(-len*0.32).toFixed(1)+'" rx="3.1" ry="'+(len*0.68).toFixed(1)+'" fill="'+cols[i%4]+'" transform="rotate('+a+')"/>';
    }
    return '<symbol id="tv-grass-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow('.2')+bl
      +'<circle r="5" fill="#2f6b3c"/>'
      +'<circle r="48" fill="url(#tvG-sun-'+u+')"/>'
      +'</symbol>';
  }
  /* 숙근초: 잎 로제트 + 작은 꽃 포인트 */
  function symPerennial(u){
    var lv='',vn='',fl='';
    for(var i=0;i<9;i++){
      var a=i*40;
      lv+='<ellipse cx="0" cy="-19" rx="8" ry="19" fill="'+(i%2?'#4a8f62':'#63a675')+'" stroke="#245f41" stroke-width=".7" transform="rotate('+a+')"/>';
      vn+='<path d="M0 -6L0 -34" stroke="#245f41" stroke-width="1" opacity=".4" transform="rotate('+a+')"/>';
    }
    for(var j=0;j<5;j++){
      var ang=(j*72-90)*Math.PI/180;
      fl+='<circle cx="'+(Math.cos(ang)*7).toFixed(1)+'" cy="'+(Math.sin(ang)*7).toFixed(1)+'" r="2.9" fill="#fff2c4"/>';
    }
    return '<symbol id="tv-perennial-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
      +shadow('.2')+lv+vn
      +'<circle r="6" fill="#2f6b46"/>'+fl+'<circle r="3" fill="#f2c94c"/>'
      +'<circle r="48" fill="url(#tvG-sun-'+u+')"/>'
      +'</symbol>';
  }
  var KINDS=['conifer','broadleaf','fruit','blueberry','flower','hydrangea','shrub','grass','perennial'];
  var CATMAP={'침엽수':'conifer','수국류':'hydrangea','화목류':'flower','관목류':'shrub','유실수':'fruit','활엽수':'broadleaf','사초·그라스':'grass','숙근초':'perennial','초화':'perennial','구근':'perennial','덩굴식물':'shrub','대나무':'grass'};

  function defs(u,floor,scale){
    var tr=scale?' patternTransform="scale('+scale+')"':'';
    return '<defs>'
      +'<radialGradient id="tvG-sun-'+u+'" cx="32%" cy="28%" r="78%"><stop offset="0" stop-color="#ffffff" stop-opacity=".32"/><stop offset=".55" stop-color="#ffffff" stop-opacity=".06"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>'
      +'<linearGradient id="tvG-grass-'+u+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#96bc80"/><stop offset=".55" stop-color="#87b172"/><stop offset="1" stop-color="#78a364"/></linearGradient>'
      +'<pattern id="tvP-grass-'+u+'" width="26" height="26" patternUnits="userSpaceOnUse"'+tr+'>'
      +'<path d="M4 21l2-6 2 6M12 10l2-5 2 5M20 22l2-6 2 6M7 13l1.6-4 1.6 4M22 11l1.6-4 1.6 4" fill="none" stroke="#6f9e5b" stroke-width="1.25" stroke-linecap="round" opacity=".5"/>'
      +'<path d="M14 23l1.6-4.5 1.6 4.5M24 18l1.4-3.6 1.4 3.6M2 9l1.4-3.6 1.4 3.6" fill="none" stroke="#b0d197" stroke-width="1.1" stroke-linecap="round" opacity=".55"/>'
      +'</pattern>'
      +'<linearGradient id="tvG-bark-'+u+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#987555"/><stop offset=".55" stop-color="#876649"/><stop offset="1" stop-color="#755742"/></linearGradient>'
      +'<pattern id="tvP-bark-'+u+'" width="30" height="30" patternUnits="userSpaceOnUse"'+tr+'>'
      +'<rect x="3" y="4" width="10" height="4.2" rx="2.1" fill="#b09376" opacity=".55" transform="rotate(-18 8 6)"/>'
      +'<rect x="17" y="9" width="8.5" height="3.6" rx="1.8" fill="#5e4634" opacity=".5" transform="rotate(24 21 11)"/>'
      +'<rect x="6" y="18" width="10.5" height="4.2" rx="2.1" fill="#6b4f3a" opacity=".5" transform="rotate(12 11 20)"/>'
      +'<rect x="19" y="22" width="7.5" height="3.4" rx="1.7" fill="#b99c80" opacity=".5" transform="rotate(-28 23 24)"/>'
      +'</pattern>'
      +symConifer(u)+symBroadleaf(u)+symFruit(u)+symBlueberry(u)+symFlower(u)+symHydrangea(u)+symShrub(u)+symGrass(u)+symPerennial(u)
      +'</defs>';
  }
  function floorRect(w,h,u,floor,rx,x,y){
    x=x||0;y=y||0;rx=rx||0;
    floor=(floor==='bark')?'bark':'grass';
    return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="url(#tvG-'+floor+'-'+u+')"/>'
      +'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="url(#tvP-'+floor+'-'+u+')"/>';
  }
  function plant(kind,cx,cy,r,seed,u){
    if(KINDS.indexOf(kind)<0)kind='shrub';
    var s0=Number(seed)||0;
    var rot=((Math.round(s0*37.7)%360)+360)%360;
    var sc=0.94+(((Math.round(s0*91.3)%7)+7)%7)*0.02;
    var rr=r*sc;
    return '<use href="#tv-'+kind+'-'+u+'" x="'+(cx-rr).toFixed(2)+'" y="'+(cy-rr).toFixed(2)+'" width="'+(rr*2).toFixed(2)+'" height="'+(rr*2).toFixed(2)+'" transform="rotate('+rot+' '+cx.toFixed(2)+' '+cy.toFixed(2)+')"/>';
  }
  function kindOf(cat){return CATMAP[cat]||'shrub'}
  function toggle(floor){
    return '<div class="floor-tg" role="group" aria-label="바닥 색상"><button type="button" data-floor="grass" aria-pressed="'+(floor!=='bark')+'">잔디</button><button type="button" data-floor="bark" aria-pressed="'+(floor==='bark')+'">바크</button></div>';
  }
  window.kgTopView={defs:defs,floorRect:floorRect,plant:plant,kindOf:kindOf,toggle:toggle,kinds:KINDS};
})();
