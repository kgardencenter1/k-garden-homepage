/* ============================================================
   K가든센터 정원 도구 v53 — 실사 잔디·바크 사진 타일 + 명품 탑뷰 수관 투명 WebP
   100% 정적 SVG 문자열 생성 · 외부 라이브러리·네트워크 호출 없음
   - 바닥: images/tex_grass.jpg · images/tex_bark.jpg (실제 잔디·바크 사진에서 추출한 seamless 타일) 반복
           + 좌상단 햇빛 / 우하단 그늘 라디얼 그라데이션으로 비반복 명암
   - 식물: images/top_*.webp (실사 컬러 탑뷰 견본 7종을 흰 배경 투명 추출 256×256)
           종류별 11개 symbol — 같은 계열은 같은 견본 공유(활엽·유실·블루베리 / 화목·수국 / 관목·숙근초)
           + 은은한 drop-shadow(filter feDropShadow) + 부드러운 지면 그림자
   - hedge · farm · bed 3곳 공용 (각 도구 페이지 /tools/<name>/ 기준 상대 경로 ../../images/)
   사용: window.kgTopView.defs(uid, floor, scale) → <defs>…</defs>
        window.kgTopView.floorRect(w,h,uid,floor,rx,x,y)
        window.kgTopView.plant(kind,cx,cy,r,seed,uid)
        window.kgTopView.kindOf(cat, name) · toggle(floor)
   ============================================================ */
(function(){
  'use strict';

  var IMG='../../images/';

  /* 탑뷰 수관 11종 → 실제 견본 사진 7장 */
  var SRC={
    conifer:'top_conifer.webp',
    broadleaf:'top_broadleaf.webp',
    fruit:'top_broadleaf.webp',
    blueberry:'top_broadleaf.webp',
    flower:'top_flower.webp',
    hydrangea:'top_flower.webp',
    shrub:'top_purple_shrub.webp',
    perennial:'top_purple_shrub.webp',
    grass:'top_grass.webp',
    autumn:'top_autumn.webp',
    variegated:'top_variegated.webp'
  };
  var KINDS=['conifer','broadleaf','fruit','blueberry','flower','hydrangea','shrub','grass','perennial','autumn','variegated'];
  var CATMAP={'침엽수':'conifer','수국류':'hydrangea','화목류':'flower','관목류':'shrub','유실수':'fruit','활엽수':'broadleaf','사초·그라스':'grass','숙근초':'perennial','초화':'perennial','구근':'perennial','덩굴식물':'shrub','대나무':'grass'};
  /* 이름 기반 특별 매핑: 단풍·가을 포인트 수종 → autumn / 사철·무늬 관목 → variegated */
  var NAMEMAP=[
    [/수양단풍|계수나무|말채나무|산수유나무/,'autumn'],
    [/사철|무늬/,'variegated']
  ];
  function kindOf(cat,name){
    if(name){
      for(var i=0;i<NAMEMAP.length;i++){
        if(!NAMEMAP[i][0].test(name))continue;
        if(NAMEMAP[i][1]==='variegated'&&cat==='사초·그라스')continue; /* 무늬억새·무늬사초는 그라스 유지 */
        return NAMEMAP[i][1];
      }
    }
    return CATMAP[cat]||'shrub';
  }

  /* 타일 크기: bed(미터 단위)는 scale 인자, hedge·farm(픽셀 단위)은 44×2.18≈96px 타일 */
  function scaleVal(scale,mul){
    var s=(scale?scale*1:(2.18))*mul;
    return String(Math.round(s*100000)/100000);
  }
  function imgPattern(id,file,tr){
    return '<pattern id="'+id+'" width="44" height="44" patternUnits="userSpaceOnUse" '+tr+'>'
      +'<image href="'+IMG+file+'" x="0" y="0" width="44" height="44" preserveAspectRatio="none"/>'
      +'</pattern>';
  }

  function defs(u,floor,scale){
    /* 잔디·바크: 실사 seamless 타일 패턴 (바크는 1.43배·19° 겹패턴으로 반복감 완화) */
    var tg='patternTransform="scale('+scaleVal(scale,1)+')"';
    var tb='patternTransform="scale('+scaleVal(scale,1.12)+')"';
    var tb2='patternTransform="rotate(19) scale('+scaleVal(scale,1.12*1.43)+')"';
    var s='<defs>'
      +'<radialGradient id="tvG-sun-'+u+'" cx="30%" cy="26%" r="58%"><stop offset="0" stop-color="#ffffff" stop-opacity=".22"/><stop offset=".45" stop-color="#ffffff" stop-opacity=".08"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>'
      +'<radialGradient id="tvS-sh-'+u+'"><stop offset="0" stop-color="#04170b" stop-opacity=".44"/><stop offset=".55" stop-color="#04170b" stop-opacity=".26"/><stop offset=".82" stop-color="#04170b" stop-opacity=".08"/><stop offset="1" stop-color="#04170b" stop-opacity="0"/></radialGradient>'
      +'<radialGradient id="tvM-hi-'+u+'"><stop offset="0" stop-color="#fff6d2" stop-opacity=".2"/><stop offset=".55" stop-color="#fff6d2" stop-opacity=".07"/><stop offset="1" stop-color="#fff6d2" stop-opacity="0"/></radialGradient>'
      +'<radialGradient id="tvM-lo-'+u+'"><stop offset="0" stop-color="#04140a" stop-opacity=".3"/><stop offset=".6" stop-color="#04140a" stop-opacity=".1"/><stop offset="1" stop-color="#04140a" stop-opacity="0"/></radialGradient>'
      +'<linearGradient id="tvG-grass-'+u+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6f9c55"/><stop offset=".55" stop-color="#5f8c48"/><stop offset="1" stop-color="#517d3e"/></linearGradient>'
      +'<linearGradient id="tvG-bark-'+u+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a5a45"/><stop offset=".55" stop-color="#68493a"/><stop offset="1" stop-color="#583b2e"/></linearGradient>'
      +'<filter id="tvF-sh-'+u+'" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0.9" dy="1.6" stdDeviation="1.3" flood-color="#04170b" flood-opacity=".36"/></filter>'
      +imgPattern('tvP-grass-'+u,'tex_grass.jpg',tg)
      +imgPattern('tvP-bark-'+u,'tex_bark.jpg',tb)
      +imgPattern('tvP-bark2-'+u,'tex_bark.jpg',tb2);
    for(var i=0;i<KINDS.length;i++){
      var k=KINDS[i];
      s+='<symbol id="tv-'+k+'-'+u+'" viewBox="-50 -50 100 100" overflow="visible">'
        +'<ellipse cx="5" cy="7" rx="37" ry="34" fill="url(#tvS-sh-'+u+')"/>'
        +'<image href="'+IMG+SRC[k]+'" x="-50" y="-50" width="100" height="100" preserveAspectRatio="xMidYMid meet" filter="url(#tvF-sh-'+u+')"/>'
        +'</symbol>';
    }
    return s+'</defs>';
  }
  function floorRect(w,h,u,floor,rx,x,y){
    x=x||0;y=y||0;rx=rx||0;
    floor=(floor==='bark')?'bark':'grass';
    var rect='x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'"';
    var s='<defs><clipPath id="tvC-'+u+'"><rect '+rect+'/></clipPath></defs>'
      +'<rect '+rect+' fill="url(#tvG-'+floor+'-'+u+')"/>'
      +'<g clip-path="url(#tvC-'+u+')">'
      +'<rect '+rect+' fill="url(#tvP-'+floor+'-'+u+')"/>';
    if(floor==='bark')s+='<rect '+rect+' fill="url(#tvP-bark2-'+u+')" opacity=".38"/>';
    if(floor==='grass'){
      /* 햇빛: 좌상단 밝은 얼룩 + 우하단 은은한 그늘(비반복 대형 그라데이션) */
      s+='<ellipse cx="'+(x+w*0.26)+'" cy="'+(y+h*0.2)+'" rx="'+(w*0.5)+'" ry="'+(h*0.62)+'" fill="url(#tvM-hi-'+u+')"/>'
        +'<ellipse cx="'+(x+w*0.72)+'" cy="'+(y+h*0.18)+'" rx="'+(w*0.26)+'" ry="'+(h*0.34)+'" fill="url(#tvM-hi-'+u+')" opacity=".7"/>'
        +'<ellipse cx="'+(x+w*0.82)+'" cy="'+(y+h*0.86)+'" rx="'+(w*0.52)+'" ry="'+(h*0.66)+'" fill="url(#tvM-lo-'+u+')"/>';
    }else{
      s+='<ellipse cx="'+(x+w*0.24)+'" cy="'+(y+h*0.18)+'" rx="'+(w*0.46)+'" ry="'+(h*0.58)+'" fill="url(#tvM-hi-'+u+')" opacity=".55"/>'
        +'<ellipse cx="'+(x+w*0.8)+'" cy="'+(y+h*0.84)+'" rx="'+(w*0.5)+'" ry="'+(h*0.62)+'" fill="url(#tvM-lo-'+u+')" opacity=".9"/>';
    }
    return s+'</g>';
  }
  function plant(kind,cx,cy,r,seed,u){
    if(KINDS.indexOf(kind)<0)kind='shrub';
    var s0=Number(seed)||0;
    var rot=((Math.round(s0*37.7)%360)+360)%360;
    var sc=0.94+(((Math.round(s0*91.3)%7)+7)%7)*0.02;
    var rr=r*sc;
    return '<use href="#tv-'+kind+'-'+u+'" x="'+(cx-rr).toFixed(2)+'" y="'+(cy-rr).toFixed(2)+'" width="'+(rr*2).toFixed(2)+'" height="'+(rr*2).toFixed(2)+'" transform="rotate('+rot+' '+cx.toFixed(2)+' '+cy.toFixed(2)+')"/>';
  }
  function toggle(floor){
    return '<div class="floor-tg" role="group" aria-label="바닥 색상"><button type="button" data-floor="grass" aria-pressed="'+(floor!=='bark')+'">잔디</button><button type="button" data-floor="bark" aria-pressed="'+(floor==='bark')+'">바크</button></div>';
  }
  window.kgTopView={defs:defs,floorRect:floorRect,plant:plant,kindOf:kindOf,toggle:toggle,kinds:KINDS,src:SRC};
})();
