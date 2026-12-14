// 发布到 GitHub Pages：先构建，再把 dist/ 推到 gh-pages 分支（不依赖 Actions 工作流，因此不需要 workflow 权限）。
// 用法：cd graph-lab && node scripts/deploy-pages.mjs
import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });

const root = resolve(execSync('git rev-parse --show-toplevel', { encoding: 'utf8' }).trim());
const app = join(root, 'graph-lab');
const dist = join(app, 'dist');

run('npm run build', app);
if (!existsSync(dist)) throw new Error(`构建产物不存在：${dist}`);

const wt = mkdtempSync(join(tmpdir(), 'gh-pages-'));
run(`git worktree add -B gh-pages "${wt}"`, root);
try {
  run('git rm -rf . --quiet', wt);
  cpSync(dist, wt, { recursive: true });
  writeFileSync(join(wt, '.nojekyll'), '');
  run('git add -A', wt);
  run(`git commit --quiet -m "站点发布：${new Date().toISOString()}"`, wt);
  run('git push -f origin gh-pages', wt);
} finally {
  run(`git worktree remove "${wt}" --force`, root);
  rmSync(wt, { recursive: true, force: true });
}
console.log('已推送到 origin/gh-pages');
