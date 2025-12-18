import express from 'express';
import storage from '../storage/fileStorage.js';

const router = express.Router();

// 获取投票详情
router.get('/:id', async (req, res) => {
  try {
    const voteId = req.params.id;
    const vote = await storage.getVote(voteId);
    
    if (!vote) {
      return res.status(404).json({ 
        success: false, 
        message: '投票不存在' 
      });
    }

    // 不返回具体的投票记录，只返回统计结果
    const response = {
      id: vote.id,
      title: vote.title,
      description: vote.description,
      options: vote.options,
      createdAt: vote.createdAt,
      totalVotes: vote.totalVotes || 0
    };

    res.json({ success: true, data: response });
  } catch (error) {
    console.error('获取投票失败:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 提交投票
router.post('/:id', async (req, res) => {
  try {
    const voteId = req.params.id;
    const { optionIndex, voterName } = req.body;
    const clientIp = req.ip || req.connection.remoteAddress;

    const vote = await storage.getVote(voteId);
    
    if (!vote) {
      return res.status(404).json({ 
        success: false, 
        message: '投票不存在' 
      });
    }

    if (!vote.isActive) {
      return res.status(400).json({ 
        success: false, 
        message: '投票已结束' 
      });
    }

    if (optionIndex === undefined || optionIndex < 0 || optionIndex >= vote.options.length) {
      return res.status(400).json({ 
        success: false, 
        message: '无效的选项' 
      });
    }

    // 检查是否已经投过票（基于IP）
    const hasVoted = vote.voters && vote.voters.some(voter => 
      voter.ip === clientIp || (voterName && voter.name === voterName)
    );

    if (hasVoted) {
      return res.status(400).json({ 
        success: false, 
        message: '您已经投过票了' 
      });
    }

    // 更新投票数据
    vote.options[optionIndex].votes = (vote.options[optionIndex].votes || 0) + 1;
    vote.totalVotes = (vote.totalVotes || 0) + 1;
    
    // 记录投票者信息
    if (!vote.voters) vote.voters = [];
    vote.voters.push({
      ip: clientIp,
      name: voterName || '匿名',
      optionIndex,
      votedAt: new Date().toISOString()
    });

    // 保存更新
    const saved = await storage.saveVote(vote);
    
    if (saved) {
      res.json({ 
        success: true, 
        message: '投票成功',
        data: {
          totalVotes: vote.totalVotes,
          options: vote.options
        }
      });
    } else {
      res.status(500).json({ 
        success: false, 
        message: '保存投票失败' 
      });
    }
  } catch (error) {
    console.error('提交投票失败:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

export default router;