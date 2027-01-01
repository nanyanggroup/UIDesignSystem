// WCAG 2.x：比较不透明 sRGB 色值，不推断文本大小或控件用途。
const args = process.argv.slice(2);
const usage = '用法：node scripts/contrast.mjs "#126855" "#E4F4ED" 4.5\n输入两个六位十六进制颜色和阈值（1 至 21）。退出码：0 达标，1 未达标，2 参数错误。';
if (args.length === 1 && args[0] === '--help') {
  console.log(usage);
  process.exit(0);
}
const [fg, bg, minimum] = args;
const target = Number(minimum);
if (args.length !== 3 || ![fg, bg].every(s => /^#[0-9a-f]{6}$/i.test(s)) || !(target >= 1 && target <= 21)) {
  console.error(usage);
  process.exit(2);
}

function luminance(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(pair => {
    const c = parseInt(pair, 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const a = luminance(fg), b = luminance(bg);
const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const pass = ratio >= target;
const rounded = ratio.toFixed(4);
const shown = (Number(rounded) >= target) === pass ? rounded : ratio;
console.log(`${fg} / ${bg}：${shown}:1，阈值 ${target}:1，${pass ? '达标' : '未达标'}（按未舍入值判断）`);
process.exitCode = pass ? 0 : 1;
