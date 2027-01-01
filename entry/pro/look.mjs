#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const [cue = '', scope = cue, input = cue] = process.argv.slice(2);
if (cue === '--help') {
  console.log('node tools/look.mjs "站位与编号" "逐件独立撤销" "键盘" | JSON；2 表示无画面，请查一手原作。');
  process.exit(0);
}
const root = fileURLToPath(new URL('../design/atlas/', import.meta.url));
const local = name => path.relative(process.cwd(), path.join(root,name)).replaceAll('\\','/');
const moves=mode=>mode==='mark'?['#set-r17','#set-r17','#undo-r17']:['[data-id=p32] button','#approve'];
if(cue==='--receipt'){
  const personal=scope==='mark';
  const sample=local(personal?'mark.html':'action.html');
  const key=personal?'coast-notebook-v1':'coast-pass-v1';
  const expected=personal?['["r17"]','["r17"]','[]']:[undefined,'["p32"]'];
  const created=fs.existsSync('index.html')?fs.statSync('index.html').birthtimeMs:Date.now()+1;
  const lines=fs.existsSync('preview.jsonl')?fs.readFileSync('preview.jsonl','utf8').split(/\r?\n/):[];
  for(const line of lines){
    let row;try{row=JSON.parse(line)}catch{continue}
    if(!['authorize','mark'].includes(scope)||row?.exists!==false||typeof row.file!=='string'||path.resolve(row.file)!==path.resolve(sample)||!(Date.parse(row.at)<created))continue;
    if(!Array.isArray(row.steps)||row.steps.length!==expected.length)continue;
    if(!row.steps.every((s,i)=>s?.storage&&s.a===moves(scope)[i]&&Date.parse(s.at)<=Date.parse(row.at)&&(!i||Date.parse(s.at)>=Date.parse(row.steps[i-1].at))&&s.storage[key]===expected[i]))continue;
    console.log(JSON.stringify({file:sample,at:row.at,steps:row.steps.map(s=>[s.a,s.storage[key]]),status:'recorded',limit:'仅核对本机回执，另核对运行人和本轮起点。'}));
    process.exit(0);
  }
  console.error('首稿前实操缺证：未找到对应样例的首稿前完整状态回执。读源码、补跑或宿主代跑不计。');
  process.exit(2);
}
const sources = JSON.parse(fs.readFileSync(local('sources.json'),'utf8'));
const studies = [
  [/编号|编码|尾号|代码|序号|票号|批号|牌号|返查|code|\bid\b/i,'B','22','选中行和关联标记分开。未知编号不能以序号替代辨认线索。'],
  [/位置|站位|区域|方位|楼层|分区|按区|场地|地点|房间|场次|时段|地图|空间|location/i,'C','05','按位置重排；跨区对象核对身份，位置变化不能新建一份。'],
  [/外形|轮廓|实物|图像|照片|形状|缩略|材质|shape/i,'D','08','同视角看轮廓；没有核准图像时不用拟真细节作证。'],
  [/分类|类别|分组|同名|名称|差异|对照|归属|系列|入口|相似|相近|比对|核对|共享|group|name/i,'A','01','组名只出现一次；跨组比较时别把关键邻项折走。']
];
const external = [[/海报|招贴/,'11'],[/品牌|包装|识别/,'02'],[/排版|字体|字面/,'07'],[/动效|过渡|手势/,'04'],[/等待|进度/,'10'],[/图纸|画布|建模/,'05'],[/官网|网站/,'06']];
const match = studies.find(([pattern])=>pattern.test(cue));
const special = external.find(([pattern])=>pattern.test(cue) && (!match || /海报|品牌|招贴|官网|包装/.test(cue)));
const intent = [...new Set([cue,scope])].join('，');
const distinct = /独立|分别|逐|各自|每[一条件个项]|separate|each|independent/i.test(intent);
const shared = /共用|共享|shared|同一(?:个)?(?:对象|记录|实体).*入口/.test(intent.replace(/(?:不|未|非)(?:共用|共享)/g,'')) || (!distinct && /合并|同一对象|同一记录|整体/.test(scope));
// Classify a requested change, not the label of a control being inspected.
const noWrite = /(?:禁止|不允许|不能|不得|无需|不要|不需要|不)写入|不做操作|只看不改/i.test(intent)
  || /只读|read.only|view only/i.test(intent.replace(/只读(?:查看|预览|核对|查询)[^，。；,;]*?[，,]?(?:后再|然后|再)/g,''));
const actions = noWrite ? '' : intent.split(/[，。；,;]|然后|并且|后再|再(?=给|将|为|把|逐|提交|放行|收藏)/).filter(s=>!/(?:只读|仅查|查询|查看|预览|辨认|只看|记录列表|按钮的|样式|配色|字号|字体|只展示|read.only|view only)/i.test(s)).join('，')
  .replace(/(?:无需|不必|不需要|不涉及|不用|禁止|不允许|不能|不做|不要|不得|不)(?:额外|独立)?(?:审批|授权|交付|提交|放行|核销|加星|勾选|收藏)|交付(?=[^，]{0,12}(?:文件|网页|页面|原型|html|代码))/gi,'');
const reversible = /改回|还原|撤[销回]|取消|恢复|清除|可逆|undo|unmark|revert/i.test(actions);
const personal = /打[勾钩]|勾选|加星|收藏|标记为|标为|勾掉|mark .* as |check off/i.test(actions) ||
  (reversible && /记号|标记|已读|已看|看过|记下|打卡|记一笔|做个记|记错|个人记录/.test(actions));
const authorization = /放行|签收|交付|交接|核销|审批|授权|批准|发放|提交|approve|submit|handover/i.test(actions);
const mode = authorization ? 'authorize' : personal ? 'mark' : /登记|撤销|撤回|revoke/i.test(actions) ? 'inspect' : null;
const ids = [special?.[1], match?.[2], shared && '20', distinct && '14', /触|touch/i.test(input)?'04':'09'].filter(Boolean);
const result = {cue,scope,input, retrievedAt:new Date().toISOString(), status:'unverified',
  consequence: noWrite ? '只核对对象身份和辨认线索，不执行写入。' : !mode || mode==='inspect' ? '先确认作用单位，勿推断权限。' :
    [distinct && '逐件核对作用范围，旁项保持原值。',shared && '同一记录的入口不是副本，关联入口应同步。',
      authorization ? '先确认授权和后果，不能假定可撤销。' : '个人标记单向设置，另行撤销。'].filter(Boolean).join(''),
  originals:[...new Set(ids)].map(id=>sources.find(s=>s.id===id)),
  next:'查作者原作并核对目标局部；不可用则做有出处的自制局部试验。未看图不可报视觉通过。'};
if (cue && scope && input && match && !special) {
  const [,id,,limit] = match;
  const proof = {id,limit,image:local(id+'.png'),detail:local(id+'-live.png'),run:local(id+'.html'),alternative:local('study.html'),other:local(distinct?'sheet06.png':'single.png')};
  const files = [proof.image,proof.detail,proof.run,proof.alternative,proof.other];
  if (files.every(p=>fs.existsSync(p) && fs.statSync(p).size>0)) {
    result.proof=proof;
    result.sha256=files.map(p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex'));
    result.status='located';
    result.next='先看 image 和 other 两张图，再看 detail 并操作 run。指出原图没有进入实装的内容。把有用的关系换成自己业务的视觉语言，不借零件或胶片的外形。';
  }
}
if (mode && !special) {
  const run=local(mode==='mark'?'mark.html':'action.html'),check=local('../../verification/evaluation/verify-action.mjs');
  if ([run,check].every(p=>fs.existsSync(p)&&fs.statSync(p).size>0)) {
    const usage=mode==='mark'?'同点连按仍保留一个 ID；另点撤销立即归零。保留两个互不重叠的位置，别移植确认窗。':mode==='authorize'?'按 ID 核对授权，再确认。关窗后原坐标不写入，立即可办旁项。':'先核对是否改变他人权益。仅个人可改记录改用 mark.html，不能由可撤销推断授权。';
    result.component={mode,run,check,usage,try:moves(mode)};
    if(mode!=='inspect' && fs.existsSync('preview.cjs') && /^[\p{L}\p{N} ._:/-]+$/u.test(run)) {
      result.component.preview=['node preview.cjs',JSON.stringify(run),...result.component.try.map(s=>`"${s}"`)].join(' ');
      result.component.receipt=`node "${local('../../tools/look.mjs')}" --receipt ${mode}`;
    }
    if(!result.proof){result.status='component-only';result.next='只找到交互样例。运行 component.run 并回读操作，未核实视觉。'}
    if(result.component.preview)result.next='首稿前执行获准的 component.preview，再执行 component.receipt。无图也可回读存储。缺证须明示，视觉另验。';
  }
}
if (!result.proof && !result.component) {
  process.exitCode=2;
  if (!cue || cue==='辨认线索') result.next='请传入实际业务句子，不要传字段名。说明比较的是名称、外形、位置还是编号，以及一次写入的范围。';
}
console.log(JSON.stringify(result,null,2));
