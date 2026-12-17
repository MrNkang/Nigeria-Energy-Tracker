// Shareable scorecard: a 1080x1350 PNG drawn in-brand on a canvas, then shared or downloaded.
// Any button with a data-scorecard attribute (see PillarPanel.astro) opens it.
const NAVY = '#0D1E36', LIME = '#E4F995', WHITE = '#FFFFFF';
const ICON_D = [
  'M298.593 365.146H0V904.99H298.593V365.146Z',
  'M730.739 904.999H432.146L228.7 117.436H527.292L730.739 904.999Z',
  'M994.225 0H695.632V787.564H994.225V0Z',
];

async function buildCard(s){
  await document.fonts.load('700 120px "Instrument Sans"');
  await document.fonts.load('600 34px "Instrument Sans"');
  const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;
  const x=c.getContext('2d');

  x.fillStyle=NAVY;x.fillRect(0,0,W,H);
  x.fillStyle=LIME;x.fillRect(0,0,W,14);                       // top strip

  const caps=(t,size,w)=>{x.font=`600 ${size}px "Instrument Sans"`;x.letterSpacing='3px';x.fillStyle=w;};
  caps('',30,'rgba(255,255,255,.75)');x.font='600 30px "Instrument Sans"';
  x.fillText('NIGERIA ENERGY TRACKER · 2026 RANKING',72,112);

  // state name: one line, shrinking from 118px to no less than ~70% to fit the card width;
  // only if it still doesn't fit, wrap at the minimum size with tight leading
  x.fillStyle=WHITE;
  const NAME_MAX=118,NAME_MIN=83,nameW=W-68-72;
  let fs=NAME_MAX;x.font=`700 ${fs}px "Instrument Sans"`;
  while(x.measureText(s.n).width>nameW&&fs>NAME_MIN){fs--;x.font=`700 ${fs}px "Instrument Sans"`;}
  let lines=[s.n],lh=fs;
  if(x.measureText(s.n).width>nameW){
    lines=[];let line='';lh=Math.round(fs*1.04);
    s.n.split(' ').forEach(w=>{const t=line?line+' '+w:w;
      if(x.measureText(t).width>nameW&&line){lines.push(line);line=w;}else line=t;});
    lines.push(line);
  }
  let y=252-(NAME_MAX-fs)*.72;                                  // keep the cap top where it was
  lines.forEach((l,i)=>{if(i)y+=lh;x.fillText(l,68,y);});y+=lh;

  x.font='600 30px "Instrument Sans"';x.fillStyle='rgba(255,255,255,.7)';
  x.fillText(('RANK '+s.rank+' · '+s.r).toUpperCase(),72,y+6);

  // giant score
  x.fillStyle=LIME;x.font='700 230px "Instrument Sans"';
  x.fillText(s.t,68,y+256);
  const sw=x.measureText(String(s.t)).width;
  x.fillStyle='rgba(255,255,255,.65)';x.font='700 86px "Instrument Sans"';
  x.fillText('/17',76+sw,y+256);
  x.font='600 28px "Instrument Sans"';
  x.fillText('INDICATORS MET',72,y+312);

  // cropped icon, upper-right beside the score, between rank line and pillar table,
  // bars running off the right edge; uniform scale only
  const imW=x.measureText('INDICATORS MET').width;x.font='700 86px "Instrument Sans"';
  const scoreR=Math.max(76+sw+x.measureText('/17').width,72+imW);
  const iTop=y+44,iBot=y+396-40,k=(iBot-iTop)/905,iW=995*k;
  const iX=Math.max(W-iW*.85,scoreR+48);
  x.save();x.translate(iX,iTop);x.scale(k,k);
  x.globalAlpha=1;x.fillStyle=LIME;
  ICON_D.forEach(d=>x.fill(new Path2D(d)));x.restore();

  // pillar rows
  const P=[['POLICY FORMULATION',3],['REGULATORY SETUP',3],['INFRASTRUCTURE',3],['MARKET PARTICIPATION',3],['PERFORMANCE',5]];
  let py=y+396;
  P.forEach((pl,i)=>{
    x.fillStyle='rgba(255,255,255,.75)';x.font='600 26px "Instrument Sans"';
    x.fillText(pl[0],72,py+24);
    const got=s.p[i],max=pl[1],segW=64,gap=10;
    for(let k=0;k<max;k++){
      const full=got===max&&k<got;
      x.fillStyle=k<got?(full?LIME:WHITE):'rgba(255,255,255,.16)';
      x.fillRect(470+k*(segW+gap),py,segW,30);
    }
    x.fillStyle=WHITE;x.font='700 28px "Instrument Sans"';
    x.fillText(got+'/'+max,470+5*(segW+gap)+14,py+26);
    py+=66;
  });
  x.fillStyle='rgba(255,255,255,.75)';x.font='600 26px "Instrument Sans"';
  x.fillText('CLEAN MOBILITY',72,py+24);
  x.fillStyle=WHITE;x.font='700 28px "Instrument Sans"';
  x.fillText(s.m+'/4',470,py+26);

  // footer
  x.fillStyle=LIME;x.fillRect(72,H-128,36,36);
  x.fillStyle=WHITE;x.font='700 30px "Instrument Sans"';
  x.fillText('nigeriaenergytracker.com',128,H-100);
  x.fillStyle='rgba(255,255,255,.6)';x.font='600 24px "Instrument Sans"';
  x.fillText('BY VERIV AFRICA · SOURCE: 2026 RANKING REPORT',72,H-52);
  return c;
}

async function share(s) {
  const c = await buildCard(s);
  c.toBlob(async (blob) => {
    const name = 'NET-scorecard-' + s.c + '.png';
    const file = new File([blob], name, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: 'Nigeria Energy Tracker: ' + s.n,
          text: s.n + ' scores ' + s.t + ' of 17 on electricity market readiness, rank ' + s.rank + '. nigeriaenergytracker.com/states/' + s.slug + '/',
        });
        return;
      } catch (e) { /* the share sheet was closed: fall through to a download */ }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
  }, 'image/png');
}

document.querySelectorAll('[data-scorecard]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const s = JSON.parse(btn.dataset.scorecard);
    if (window.netTrack) window.netTrack('save_scorecard', { state: s.n });
    share(s);
  });
});
