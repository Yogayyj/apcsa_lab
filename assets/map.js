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
  const intro=$('mapIntro');
  function replayIntro(){
    $('exampleRoute').classList.remove('walked');
    $('exampleWalk').textContent='Walk east · 向东走 5 格 →';
    $('exampleText').textContent='';
    intro.showModal();
    intro.scrollTop=0;
  }
  $('introAgain').onclick=replayIntro;
  $('mapReplay').onclick=replayIntro;
  $('exampleWalk').onclick=()=>{
    const moved=$('exampleRoute').classList.toggle('walked');
    $('exampleWalk').textContent=moved?'Reset · 回到入口':'Walk east · 向东走 5 格 →';
    $('exampleText').textContent=moved?'You (7, 3) · Entrance (2, 3)。你走了，朋友仍能按红旗找到入口。':'';
  };
  function render(){
    if(activeLab!=='savepoint'||!state)return;
    const i=state.currentChallenge;
    const source=withoutComments(state.code);
    const knownIn=copyPosition[1].test(source)&&copyIn[1].test(source);
    const knownOut=copyPosition[1].test(source)&&copyOut[1].test(source);
    // Revisit the original experiment even after the student repairs it.
    const shared=i===0 || (i===1 && !knownIn && shareIn[1].test(source));
    const exposed=i===2 || (!knownOut && shareOut[1].test(source));
    const end=i<2?3:6;
    step=Math.min(step,end);
    const live={id:'A',x:2,y:3};
    const saved=shared?live:{...live,id:'B'};
    if(step>=2)live.x+=5;
    const temp=exposed?saved:{...saved,id:shared?'B':'C'};
    const fromX=temp.x;
    if(step>=5)temp.y+=4;
    const points=[
      ['live','● live',live,'#1557ab',0],
      ['saved','⚑ saved',saved,'#b53416',1],
      ['view','◇ temp',temp,'#7440a9',4]
    ];
    const groups=new Map();
    for(const [key,name,obj,color,min] of points){
      const dot=$(key+'Dot');
      dot.style.visibility=step>=min?'visible':'hidden';
      dot.style.transform=`translate(${26+obj.x*22}px,${186-obj.y*20}px)`;
      if(step<min)continue;
      if(!groups.has(obj))groups.set(obj,[]);
      groups.get(obj).push(`<b style="color:${color}">${name}</b>`);
    }
    $('mapLegend').innerHTML=[...groups].map(([obj,names])=>
      `<div><span>${names.join('<br>')}</span> → <strong>${obj.id} (${obj.x}, ${obj.y})</strong></div>`).join('');
    $('park').setAttribute('aria-label',$('mapLegend').innerText);
    $('walkTrail').setAttribute('d',step>=2?'M70 126H180':'');
    $('dragTrail').setAttribute('d',step>=5?'M'+(26+fromX*22)+' 126V46':'');
    const print='System.out.println(checkpoint.toString());\n// '+saved.x+', '+saved.y;
    const calls=[
      ['Position live = new Position(2, 3);','Where should the flag stay? 你站在入口。走开后红旗应该留在哪里？'],
      ['SavePoint checkpoint = new SavePoint(live);\n'+(shared?'saved = start;':'saved = new Position(start);'),
        shared?'Java copies the reference. start 和 live 指向 A，赋值后 saved 也指向 A。':'Same numbers, different objects. A 和 B 的坐标相同。移动 A 会改变 B 吗？'],
      ['live.move(5, 0);',shared?'One object moved. 只移动了 A，为什么红旗和蓝点一起走了？':'Only A moved. 蓝点向东移动，红旗仍指向 B。'],
      [print,shared?'The pin followed you. 赋值复制了引用。怎样才能保存独立的位置？':'The pin stayed put. 入口仍在原地。'],
      ['Position temp = checkpoint.getPosition();\n'+(exposed?'return saved;':'return new Position(saved);'),
       exposed?'Which object does temp reach? 现在 temp 和 saved 指向谁？':'A fresh copy. 临时点有自己的对象，移动它会影响入口吗？'],
      ['temp.move(0, 4);',exposed?'Private protects the field. 外部仍可以通过 temp 修改同一个对象。':'Only the picnic marker moved. 只有野餐预览点向北移动。'],
      [print,saved.y!==3?'The flag moved north. 怎样只移动预览点？':saved.x!==2?'Check the constructor. 入口在第一段路就移动了。':'Both tests passed. 构造器保护传入的位置，getter 保护返回的位置。']
    ];
    $('mapStep').textContent='Challenge '+(i+1)+' · '+(step+1)+' / '+(end+1);
    $('mapCall').textContent=calls[step][0];
    $('mapNote').textContent=calls[step][1];
    $('mapPrev').disabled=!step;
    $('mapNext').disabled=step===end;
  }
  $('mapNext').onclick=()=>{step++;render();};
  $('mapPrev').onclick=()=>{step--;render();};
  $('mapReset').onclick=()=>{step=0;render();};
  document.addEventListener('mapChallenge',resetTrace);
  function resetTrace(){step=0;render();}
  $('editor').addEventListener('input',render);
  render();
})();
