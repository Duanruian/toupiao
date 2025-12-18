import express from 'express';
import storage from '../storage/fileStorage.js';

const router = express.Router();

// 创建新投票
router.post('/create', async (req, res) => {
  try {
    const { title, description, options } = req.body;
    
    if (!title || !options || !Array.isArray(options) || options.length < 2) {
      return res.status(400).json({ 
        success: false, 
        message: '请提供标题和至少两个选项' 
      });
    }

    const nextId = await storage.getNextId();
    
    const vote = {
      id: nextId.toString(),
      title,
      description: description || '',
      options: options.map((text, index) => ({
        id: index,
        text,
        votes: 0
      })),
      createdAt: new Date().toISOString(),
      isActive: true,
      totalVotes: 0,
      voters: []
    };

    const saved = await storage.saveVote(vote);
    
    if (saved) {
      res.json({ 
        success: true, 
        message: '投票创建成功',
        data: {
          voteId: vote.id,
          voteLink: `http://${req.headers.host}/vote/${vote.id}`,
          adminLink: `http://${req.headers.host}/api/vote/${vote.id}`,
          vote
        }
      });
    } else {
      res.status(500).json({ 
        success: false, 
        message: '创建投票失败' 
      });
    }
  } catch (error) {
    console.error('创建投票失败:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取所有投票
router.get('/list', async (req, res) => {
  try {
    const votes = await storage.getAllVotes();
    res.json({ 
      success: true, 
      data: Object.values(votes).map(vote => ({
        id: vote.id,
        title: vote.title,
        description: vote.description,
        createdAt: vote.createdAt,
        isActive: vote.isActive,
        totalVotes: vote.totalVotes || 0,
        voteLink: `http://${req.headers.host}/vote/${vote.id}`
      }))
    });
  } catch (error) {
    console.error('获取投票列表失败:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取投票详情（包含投票记录）
router.get('/detail/:id', async (req, res) => {
  try {
    const vote = await storage.getVote(req.params.id);
    
    if (!vote) {
      return res.status(404).json({ 
        success: false, 
        message: '投票不存在' 
      });
    }

    res.json({ success: true, data: vote });
  } catch (error) {
    console.error('获取投票详情失败:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

export default router;