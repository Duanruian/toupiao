import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.join(__dirname, '..');
const distPath = path.join(projectRoot, 'dist');

console.log('开始构建项目...');

// 清理并创建dist目录
if (fs.existsSync(distPath)) {
  fs.rmSync(distPath, { recursive: true });
}
fs.mkdirSync(distPath, { recursive: true });

// 复制public目录
const publicPath = path.join(projectRoot, 'public');
const distPublicPath = path.join(distPath, 'public');
copyDirectory(publicPath, distPublicPath);

// 复制src目录
const srcPath = path.join(projectRoot, 'src');
const distSrcPath = path.join(distPath, 'src');
copyDirectory(srcPath, distSrcPath);

// 复制package.json（排除devDependencies）
const packageJson = JSON.parse(fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf8'));
delete packageJson.devDependencies;
fs.writeFileSync(path.join(distPath, 'package.json'), JSON.stringify(packageJson, null, 2));

// 复制其他必要文件
const filesToCopy = ['db.txt'];
filesToCopy.forEach(file => {
  const srcFile = path.join(projectRoot, file);
  if (fs.existsSync(srcFile)) {
    fs.copyFileSync(srcFile, path.join(distPath, file));
  }
});

// 创建启动脚本
const startScript = `#!/bin/bash
# 安装依赖
npm install

# 启动服务器
npm start
`;
fs.writeFileSync(path.join(distPath, 'start.sh'), startScript);
fs.writeFileSync(path.join(distPath, 'start.bat'), '@echo off\nnpm install\nnpm start\n');

console.log('✅ 构建完成！');
console.log(`📁 构建文件位于: ${distPath}`);
console.log('🚀 运行方式:');
console.log('  Linux/Mac: cd dist && chmod +x start.sh && ./start.sh');
console.log('  Windows: cd dist && start.bat');

function copyDirectory(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      copyDirectory(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}