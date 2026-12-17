'use strict';
(() => {
  const grid = [];
  for (let i=0; i<=8; i++) {
    const x=26+i*22, y=186-i*20;
    grid.push(`<path d="M${x} 26V186 M26 ${y}H202" stroke="${i?'#c6d9d0':'#557869'}"/>
      <text x="${x}" y="201">${i}</text><text x="13" y="${y+4}">${i}</text>`);
  }
  $('gridLines').innerHTML = `<g text-anchor="middle" font-size="10" fill="#426455">
    ${grid.join('')}<text x="216" y="190">x</text><text x="26" y="16">y</text></g>`;
  let step=0;
  // The client calls are fixed. In My code, read only the two ownership decisions.
  function choices(){
    const mode=$('mapMode').value;
    if(mode!=='mine') return [mode==='input'||mode==='both',mode==='output'||mode==='both'];
    const code=withoutComments(state.code);
    const sharedIn=saveCheck('SavePoint',/publicSavePoint\(Positionstart\)\{(?:this\.)?saved=start;\}/);
    const sharedOut=saveCheck('SavePoint',/publicPositiongetPosition\(\)\{return(?:this\.)?saved;\}/);
    const copies=copyPosition[1].test(code);
    return [[sharedIn,copyIn],[sharedOut,copyOut]].map(([share,copy])=>
      share.test(code)?true:copies&&copy[1].test(code)?false:null);
  }
  function draw(){
    const [aliasIn,aliasOut]=choices();
    const limit=aliasIn===null?0:aliasOut===null?2:5;
    step=Math.min(step,limit);
    const live={id:'A',x:2,y:3};
    const saved=aliasIn?live:{...live,id:'B'};
    if(step>=2) live.x+=5;
    const view=aliasOut?saved:{...saved,id:aliasIn?'B':'C'};
    const fromX=view.x;
    if(step>=4) view.y+=4;
    const points=[
      ['live','● You 当前',live,'#1557ab',0],
      ['saved','⚑ Pin 入口',saved,'#b53416',1],
      ['view','◇ Preview 预览',view,'#7440a9',3]
    ];
    $('mapLegend').innerHTML=points.map(([key,label,p,color,min])=>{
      const dot=$(key+'Dot');
      dot.style.visibility=step>=min?'visible':'hidden';
      dot.style.transform=`translate(${26+p.x*22}px,${186-p.y*20}px)`;
      return `<div style="color:${color}"><b>${label}</b><span>${step>=min?p.id+' ('+p.x+', '+p.y+')':'—'}</span></div>`;
    }).join('');
    $('park').setAttribute('aria-label',$('mapLegend').innerText);
    $('walkTrail').setAttribute('d',step>=2?'M70 126H180':'');
    $('dragTrail').setAttribute('d',step>=4?'M'+(26+fromX*22)+' 126V46':'');
    const calls=[
      ['Position live = new Position(2, 3);','Start at the entrance. 你在公园入口。A、B、C 表示不同对象。'],
      ['SavePoint checkpoint = new SavePoint(live);\n'+(aliasIn?'saved = start;':'saved = new Position(start);'),
        aliasIn?'Same object. 两个引用都指向 A。向东走时，图钉会跟着走吗？':'Same coordinates, two objects. 坐标相同，A 和 B 是两个对象。'],
      ['live.move(5, 0);',aliasIn?'The pin moved too! 入口和你共享 A，图钉也向东移动了。':'Walk east. 你向东走了 5 格，入口图钉留在原地。'],
      ['Position view = checkpoint.getPosition();\n'+(aliasOut?'return saved;':'return new Position(saved);'),
        aliasOut?'Shared preview. 预览点和入口图钉指向同一个对象。':'Independent preview. 预览点是新的对象，下一步将向北移动它。'],
      ['view.move(0, 4);',aliasOut?'The pin moved north too. 预览点把入口图钉也带走了。':'Preview moves north. 预览点向北移动 4 格，图钉没有跟随。'],
      ['Position result = checkpoint.getPosition();\n// Output: '+saved.x+', '+saved.y,
        saved.x===2&&saved.y===3?'Pin protected. 两次移动后入口仍在 (2, 3)。':'Pin changed. 入口应在 (2, 3)。切换复制方式，比较结果。']
    ];
    $('mapStep').textContent='Simulation · '+(step+1)+' / 6';
    $('mapCall').textContent=calls[step][0];
    $('mapNote').textContent=step===limit&&limit<5?
      (limit===0?'Complete the copy and SavePoint constructors. 请先按题目写好两个构造器。':'Complete getPosition() to continue. 请完成 getter。'):calls[step][1];
    $('mapPrev').disabled=step===0;
    $('mapNext').disabled=step===limit;
  }
  $('mapNext').onclick=()=>{step++;draw();};
  $('mapPrev').onclick=()=>{step--;draw();};
  $('mapReset').onclick=()=>{step=0;draw();};
  $('mapMode').onchange=draw;
  $('editor').addEventListener('input',()=>{if(activeLab==='savepoint'&&$('mapMode').value==='mine')draw();});
  $('resetBtn').addEventListener('click',draw);
  new MutationObserver(()=>{
    if(activeLab==='savepoint'){step=0;draw();}
  }).observe($('savepointReference'),{attributes:true,attributeFilter:['class']});
  draw();
})();
