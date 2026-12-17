'use strict';

const MAP_FILES = {
  main: `public class Main {
    public static void main(String[] args) {
        Position live = new Position(2, 3);
        SavePoint checkpoint = new SavePoint(live);
        live.move(5, 0);
        System.out.println(checkpoint.toString());

        // 3. Add the preview test here.

    }
}`,
  position: `class Position {
    private int x;
    private int y;

    public Position(int x, int y) {
        this.x = x;
        this.y = y;
    }

    // 2. Add a copy constructor here.

    public int getX() { return x; }
    public int getY() { return y; }
    public void move(int dx, int dy) {
        x += dx;
        y += dy;
    }
}`,
  savepoint: `class SavePoint {
    private Position saved;

    // 1. Write the constructor here.
    // 2. Fix the assignment inside it.

    // 3. Write the getter here.
    // 4. Protect its return value.

    @Override
    public String toString() {
        return saved.getX() + ", " + saved.getY();
    }

}`
};
const combineMapFiles = files => [files.main, files.position, files.savepoint].join('\n\n');
const SAVEPOINT_STARTER = combineMapFiles(MAP_FILES);

// Preserve old single-editor drafts, including unfinished classes.
function restoreMapFiles(value, code) {
  if (Object.keys(MAP_FILES).every(key => typeof value?.files?.[key] === 'string')) {
    return upgradeMapOutput({...value.files});
  }
  const files = {main:'', position:'', savepoint:''};
  let key = 'main';
  for (const line of code.split(/(?<=\n)/)) {
    const declaration = line.match(/^\s*(?:public\s+)?class\s+(Main|Position|SavePoint)\b/);
    if (declaration) key = declaration[1].toLowerCase();
    files[key] += line;
  }
  return upgradeMapOutput(files);
}

// Migrate the original helper only when students have left it intact.
function upgradeMapOutput(files) {
  const previous = `public void printPosition() {
        System.out.println(saved.getX() + ", " + saved.getY());
    }`;
  if(files.savepoint.includes(previous) && !files.savepoint.includes('String toString(')){
    files.savepoint=files.savepoint.replace(previous,`@Override
    public String toString() {
        return saved.getX() + ", " + saved.getY();
    }`);
    files.main=files.main.replaceAll('checkpoint.printPosition();','System.out.println(checkpoint.toString());');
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

const shareIn = ['Try the constructor with saved = start;',
  saveCheck('SavePoint', /publicSavePoint\(Positionstart\)\{(?:this\.)?saved=start;\}/)];
const shareOut = ['Try getPosition() with return saved;',
  saveCheck('SavePoint', /publicPositiongetPosition\(\)\{return(?:this\.)?saved;\}/)];
const walkTest = ['Keep the entrance and walk test in main',
  saveCheck('Main', /Positionlive=newPosition\(2,3\);SavePointcheckpoint=newSavePoint\(live\);live\.move\(5,0\);System\.out\.println\(checkpoint(?:\.toString\(\))?\);/)];
const previewTest = ['Read temp, move it north, then print the checkpoint again',
  saveCheck('Main', /System\.out\.println\(checkpoint(?:\.toString\(\))?\);Positiontemp=checkpoint\.getPosition\(\);temp\.move\(0,4\);System\.out\.println\(checkpoint(?:\.toString\(\))?\);/)];
const SAVEPOINT_LAB = {
  title:'Map Pin Java Lab', subtitle:'Save an entrance · Trace a reference · Protect a position',
  prefix:'SavePointLab', starter:SAVEPOINT_STARTER,
  challenges:[
    {title:'Why did the pin move?', checks:[privateField,shareIn,walkTest], body:`
      <p>Predict where the flag will be after you walk east. Will it stay at (2, 3)?</p>
      <p>In <b>SavePoint.java</b>, write this first attempt above <code>@Override</code>. The provided <code>toString()</code> returns the coordinates as text. Main prints that text.</p>
      <pre class="api">public SavePoint(Position start) {
    saved = start;
}</pre>
      <p>Click <b>Check Answer</b> to record this experiment before fixing it. Use <b>Next</b> on the map to trace Main.java. Count the Position objects after saving. Which names point to the same object?</p>`},
    {title:'Keep the entrance fixed',checks:[privateField,copyPosition,copyIn,walkTest],body:`
      <p>Make a new position with the same numbers. Predict how many Position objects the map will show.</p>
      <ol><li>In <b>Position.java</b> add <code>public Position(Position other)</code>. Set x and y from the corresponding getters. Keep the original constructor.</li>
      <li>In <b>SavePoint.java</b> replace the right side of the old assignment with <code>new Position(start)</code>.</li></ol>
      <pre class="api">// Example for one field
this.x = other.getX();</pre>
      <p>Check Answer, then replay the walk. How can A and B have equal coordinates yet move independently?</p>`},
    {title:'Can a getter move the pin?',checks:[privateField,copyPosition,copyIn,shareOut,walkTest,previewTest],body:`
      <p>Plan a picnic four squares north of the entrance. Will moving a temporary marker change a private field’s coordinates?</p>
      <p>In <b>SavePoint.java</b> add:</p>
      <pre class="api">public Position getPosition() {
    return saved;
}</pre>
      <p>In <b>Main.java</b> add these lines below the first print:</p>
      <pre class="api">Position temp = checkpoint.getPosition();
temp.move(0, 4);
System.out.println(checkpoint.toString());</pre>
      <p>Check Answer to record this experiment. Step through the map. Why can temp move the flag even though saved is private?</p>`},
    {title:'Protect the return value',checks:[privateField,copyPosition,copyIn,copyOut,walkTest,previewTest],body:`
      <p>Keep the same picnic test. Change only the return statement in <b>SavePoint.java</b>.</p>
      <p>Use your copy constructor to return a fresh Position initialized from saved. Leave the original field untouched.</p>
      <p>Check Answer and trace again. Both prints should show (2, 3), even when temp reaches (2, 7). Explain which two calls created independent positions and why both mattered.</p>`}
  ],
  translations:[
    '预测你向东走后红旗会在哪里。在 SavePoint.java 的 @Override 上方写构造器。toString() 返回坐标字符串，由 Main 打印，先点 Check Answer 记录这次实验，再按地图上的 Next 逐步观察。保存时创建了几个 Position？先别急着修复。',
    '在 Position.java 中新增复制构造器，保留原来的构造器。参考 x 的例子，也用 other.getY() 初始化 y。再到 SavePoint.java，把 saved = start 的右侧改为 new Position(start)。检查后重走一次。为什么起初坐标相同，后来只有蓝点动了？',
    '想在入口北边四格野餐。先在 SavePoint.java 按示例添加 getter，再在 Main.java 第一次打印后添加三行测试。点 Check Answer 记录实验，再逐步观察。为什么修改临时点 temp 也能改变私有字段所指对象的坐标？',
    '只修改 SavePoint.java 中 getter 的返回语句，用复制构造器把 saved 的坐标复制到新对象并返回。保留原测试。检查后逐步验证两次打印是否都是 (2, 3)。构造器和 getter 各保护了哪一次操作？'
  ]
};
