export function routeForm(plan, RouteError) {
  const { deliverable, platform } = plan.input;
  if (deliverable !== 'commercial-form') {
    if (deliverable === 'visual-communication' && platform === 'print') {
      plan.warnings.push('若需凭单付款、签批或核货，改用 commercial-form 后再继续；海报等保持当前路线。');
    }
    return plan;
  }
  if (platform !== 'print') throw new RouteError('commercial-form requires platform print', 'invalid-input');
  plan.route = deliverable;
  const stages = {
    brief: ['锁定纸型、打印机、字段清单和业务核对路径。', plan.domain.gate],
    explore: ['同数据比较不同分组、键值轴和明细占比。', '各指出一处防错收益和损失；固定套打位置不得移动。'],
    proof: ['输出原尺寸短值、长地址、满页及多一行的灰度样张。', '短值不漂移，地址不撞列，单号不断，续页能归单。'],
    build: ['按选定网格绑定字段、重复行、合计与签批区。', '逐项比对原模板与导出文件，禁止静默截断、漏项或换算。'],
    verify: ['分列专业评图、业务盲核、工程读回。', plan.domain.acceptance]
  };
  for (const step of plan.steps) [step.output, step.gate] = stages[step.id];
  const proof = plan.exploration.representativeProof;
  proof.scenarios = ['short-value', 'long-address', 'page-boundary', 'grayscale'];
  proof.rules = [stages.proof[1]];
  if (plan.exploration.directions) plan.exploration.directions.mustDifferBy = ['grouping', 'verification-order', 'column-allocation'];
  const prompts = { audience: '谁在什么纸张和设备上复核？', task: '按什么顺序查收款金额或发货行？', unknowns: '哪些绑定、预印位置与签章规则不能改？' };
  for (const item of plan.questions) item.question = prompts[item.id];
  plan.evidence.designReview.scope = '原尺寸灰度评键值关系、层级、纵向对列和空白用途。';
  plan.evidence.userTaskValidation.scope = '由业务人员独立从纸面反查收款方与金额或货号、数量和单位。';
  plan.evidence.engineeringAutomation.scope = '比对源字段、绑定、分页和导出坐标，运行 tools/check-form.mjs。';
  return plan;
}
