'use strict';

const MAP_FILES = {
  main: `public class Main {
    public static void main(String[] args) {
        Position live = new Position(2, 3);
        // 4. Save, move twice, and inspect the saved position.

    }
}`,
  position: `class Position {
    private int x;
    private int y;

    public Position(int x, int y) {
        this.x = x;
        this.y = y;
    }

    // 1. Add a copy constructor here.

    public int getX() { return x; }
    public int getY() { return y; }
    public void move(int dx, int dy) {
        x += dx;
        y += dy;
    }
}`,
  savepoint: `class SavePoint {
    // 2. Declare a private field and write the constructor.

    // 3. Write the getter.

}`
};
const combineMapFiles = files => [files.main, files.position, files.savepoint].join('\n\n');
const SAVEPOINT_STARTER = combineMapFiles(MAP_FILES);

// Preserve old single-editor drafts, including unfinished classes.
function restoreMapFiles(value, code) {
  if (Object.keys(MAP_FILES).every(key => typeof value?.files?.[key] === 'string')) {
    return {...value.files};
  }
  const files = {main:'', position:'', savepoint:''};
  let key = 'main';
  for (const line of code.split(/(?<=\n)/)) {
    const declaration = line.match(/^\s*(?:public\s+)?class\s+(Main|Position|SavePoint)\b/);
    if (declaration) key = declaration[1].toLowerCase();
    files[key] += line;
  }
  return files;
}

// Check the named beginner patterns inside their own class blocks.
function saveCheck(name, pattern) {
  return {test(code) {
    const source = code.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""');
    const start = source.match(new RegExp('\\bclass\\s+' + name + '\\s*{'));
    if (!start) return false;
    const offset = start.index + start[0].length;
    let depth = 1;
    for (let i = offset; i < source.length; i++) {
      if (source[i] === '{') depth++;
      if (source[i] === '}' && --depth === 0) {
        return pattern.test(source.slice(offset, i).replace(/\s+/g, ''));
      }
    }
    return false;
  }};
}

const copyPosition = ['Copy both coordinates from other into the new Position',
  saveCheck('Position', /publicPosition\(Positionother\)\{(?:(?:this\.)?x=other\.(?:getX\(\)|x);(?:this\.)?y=other\.(?:getY\(\)|y);|(?:this\.)?y=other\.(?:getY\(\)|y);(?:this\.)?x=other\.(?:getX\(\)|x);|this\(other\.getX\(\),other\.getY\(\)\);)\}/)];
const privateField = ['Declare a private Position field named saved',
  saveCheck('SavePoint', /private(?:final)?Positionsaved;/)];
const copyIn = ['Construct a fresh Position from start. Assigning start directly shares the live object.',
  saveCheck('SavePoint', /publicSavePoint\(Positionstart\)\{(?:this\.)?saved=newPosition\(start\);\}/)];
const copyOut = ['Return a new Position from saved. Returning saved lets the caller move the checkpoint.',
  saveCheck('SavePoint', /publicPositiongetPosition\(\)\{returnnewPosition\((?:this\.)?saved\);\}/)];

const SAVEPOINT_LAB = {
  title:'Map Pin Java Lab',
  subtitle:'Classes · Copy constructors · Defensive copies',
  prefix:'SavePointLab',
  starter:SAVEPOINT_STARTER,
  challenges:[
    {title:'Copy a Position',subtitle:'class · copy constructor',body:`
      <p>You pin the park entrance on a map before walking east. Later you drag a preview pin north to plan a picnic. Neither action should move the entrance pin. A <code>Position</code> can change as you walk. Build a second position that starts with the same coordinates.</p>
      <p>In <code>Position</code>, add <code>public Position(Position other)</code>. Assign both fields using <code>other.getX()</code> and <code>other.getY()</code>. Keep the original constructor.</p>
      <h3>Example to follow</h3><pre class="api">public Score(Score other) {
    this.points = other.getPoints();
}</pre>
      <p>Why can you assign each int directly? What would <code>Position b = live;</code> copy?</p>`,checks:[copyPosition]},
    {title:'Freeze the Starting Point',subtitle:'private field · constructor',body:`
      <p>In <code>SavePoint</code>, declare a private <code>Position</code> field named <code>saved</code>. Write <code>public SavePoint(Position start)</code>.</p>
      <p>Try <code>saved = start;</code> and click Check Answer. If live moves to (7, 3), where does saved point?</p>
      <h3>Repair the alias</h3><pre class="api">this.best = new Score(input);</pre>
      <p>Replace the assignment using your copy constructor. The entrance pin must stay at (2, 3). Edit SavePoint.java for this task and the next one.</p>`,checks:[privateField,copyIn]},
    {title:'Protect the Getter',subtitle:'accessor · defensive copy',body:`
      <p>Add <code>public Position getPosition()</code> to <code>SavePoint</code>. A caller may move the returned position. Can a private field still change if you write <code>return saved;</code>?</p>
      <h3>Example to follow</h3><pre class="api">return new Score(best);</pre>
      <p>Return a fresh copy of saved on every call using the copy constructor. Leave the field itself untouched.</p>`,checks:[copyOut]},
    {title:'Test the Park Map',subtitle:'client code · mutation tests',body:`
      <p>In <code>main</code>, keep the starter line. Add these statements in order.</p>
      <ol><li>Create <code>SavePoint checkpoint</code> from <code>live</code>. Call <code>live.move(5, 0)</code>.</li>
      <li>Store <code>checkpoint.getPosition()</code> in <code>Position view</code>. Call <code>view.move(0, 4)</code>.</li>
      <li>Read the checkpoint again into <code>Position result</code>. Print its x and y on separate lines using both getters.</li></ol>
      <h3>Example to follow</h3><pre class="api">System.out.println(best.getPoints());</pre>
      <p>Expect 2 then 3. If you see 7 then 3, inspect the constructor. If you see 2 then 7, inspect the getter. Why must you read the checkpoint again?</p>`,
      checks:[copyPosition,privateField,copyIn,copyOut,
        ['Save live, move live, move view, then read result and print both coordinates in main',
          saveCheck('Main', /publicstaticvoidmain\(String\[\]args\)\{Positionlive=newPosition\(2,3\);SavePointcheckpoint=newSavePoint\(live\);live\.move\(5,0\);Positionview=checkpoint\.getPosition\(\);view\.move\(0,4\);Positionresult=checkpoint\.getPosition\(\);System\.out\.println\(result\.getX\(\)\);System\.out\.println\(result\.getY\(\)\);/)]
      ]}
  ],
  translations:[
    '<p>在公园入口放一枚地图图钉。你向东走，再向北拖动预览点来选择野餐地点，入口图钉应该始终留在原地。在 Position 类里保留原构造器，新增 public Position(Position other)。分别用 other.getX() 和 other.getY() 初始化新对象的两个 int 字段。为什么整数可以直接赋值？如果写 Position b = live，复制的是什么？</p>',
    '<p>在 SavePoint 类中声明私有实例变量 Position saved，编写 public SavePoint(Position start)。先试写 saved = start，再点击 Check Answer。此时两个引用指向同一个对象。请改用第一关的复制构造器，让你走动后入口图钉仍停在 (2, 3)。</p>',
    '<p>在 SavePoint 中编写 public Position getPosition()。即使字段是 private，直接返回 saved 也会让外部代码通过返回的引用修改入口图钉。请每次调用复制构造器，返回独立的新对象，保留原字段。</p>',
    '<p>回到 main，保留第一行。用 live 创建 SavePoint checkpoint，让 live.move(5, 0)。用 checkpoint.getPosition() 得到 Position view，再让 view.move(0, 4)。重新读取入口图钉到 Position result，用两个 getter 分行打印 x、y。</p><p>预期依次输出 2 和 3。若得到 7 和 3，检查构造器。若得到 2 和 7，检查 getter。为什么最后要重新读取一次？</p>'
  ]
};
