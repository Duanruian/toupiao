import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import voteRoutes from './routes/voteRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

// 路由
app.use('/api/vote', voteRoutes);
app.use('/api/admin', adminRoutes);

// 首页
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// 投票页面
app.get('/vote/:voteId', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/vote.html'));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`API endpoints:`);
  console.log(`  POST /api/admin/create - 创建投票`);
  console.log(`  GET  /api/admin/list   - 列出所有投票`);
  console.log(`  GET  /api/vote/:id     - 获取投票详情`);
  console.log(`  POST /api/vote/:id     - 提交投票`);
});