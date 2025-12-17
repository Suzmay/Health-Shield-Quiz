// 云函数入口文件 - 游戏化系统
const cloud = require('wx-server-sdk');

cloud.init();
const db = cloud.database();
const _ = db.command;

// 等级配置
const LEVEL_CONFIG = [
  { level: 1, requiredPoints: 0, title: '新手小白' },
  { level: 2, requiredPoints: 100, title: '肿瘤防治爱好者' },
  { level: 3, requiredPoints: 300, title: '初级科普达人' },
  { level: 4, requiredPoints: 600, title: '中级科普达人' },
  { level: 5, requiredPoints: 1000, title: '高级科普达人' },
  { level: 6, requiredPoints: 1500, title: '肿瘤防治专家' },
  { level: 7, requiredPoints: 2100, title: '肿瘤防治大师' },
  { level: 8, requiredPoints: 2800, title: '健康守护者' },
  { level: 9, requiredPoints: 3600, title: '健康传播者' },
  { level: 10, requiredPoints: 4500, title: '健康大使' }
];

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const { action, data } = event;
  
  try {
    switch (action) {
      case 'getUserLevel':
        return await getUserLevel(wxContext.OPENID);
      case 'updatePoints':
        return await updatePoints(wxContext.OPENID, data.points, data.reason);
      case 'getRanking':
        return await getRanking(data.type || 'points', data.limit || 10);
      case 'getAchievements':
        return await getAchievements(wxContext.OPENID);
      case 'unlockAchievement':
        return await unlockAchievement(wxContext.OPENID, data.achievementId);
      default:
        return {
          code: 400,
          message: '未知操作类型'
        };
    }
  } catch (error) {
    console.error('游戏化系统操作失败:', error);
    return {
      code: 500,
      message: '操作失败',
      error: error.message
    };
  }
};

/**
 * 获取用户等级信息
 * @param {string} openid - 用户openid
 * @returns {Promise<Object>} - 用户等级信息
 */
async function getUserLevel(openid) {
  // 查询用户信息
  const userRes = await db.collection('users')
    .where({ openid })
    .get();
  
  if (userRes.data.length === 0) {
    // 如果用户不存在，创建默认用户
    const newUser = {
      openid,
      points: 0,
      level: 1,
      levelTitle: LEVEL_CONFIG[0].title,
      exp: 0,
      quizCount: 0,
      correctRate: 0,
      createTime: db.serverDate(),
      updateTime: db.serverDate()
    };
    
    await db.collection('users').add({ data: newUser });
    return {
      code: 200,
      data: newUser
    };
  }
  
  const user = userRes.data[0];
  const points = user.points || 0;
  
  // 计算等级
  let levelInfo = LEVEL_CONFIG[0];
  for (let i = LEVEL_CONFIG.length - 1; i >= 0; i--) {
    if (points >= LEVEL_CONFIG[i].requiredPoints) {
      levelInfo = LEVEL_CONFIG[i];
      break;
    }
  }
  
  // 如果等级发生变化，更新用户信息
  if (user.level !== levelInfo.level || user.levelTitle !== levelInfo.title) {
    await db.collection('users').doc(user._id).update({
      data: {
        level: levelInfo.level,
        levelTitle: levelInfo.title,
        updateTime: db.serverDate()
      }
    });
    
    // 触发等级提升成就
    await unlockAchievement(openid, `LEVEL_UP_${levelInfo.level}`);
  }
  
  // 计算下一级所需积分
  const nextLevel = LEVEL_CONFIG.find(l => l.level === levelInfo.level + 1);
  const pointsToNextLevel = nextLevel ? nextLevel.requiredPoints - points : null;
  const currentLevelPoints = levelInfo.requiredPoints;
  const progressPercentage = nextLevel 
    ? Math.floor(((points - currentLevelPoints) / (nextLevel.requiredPoints - currentLevelPoints)) * 100)
    : 100;
  
  return {
    code: 200,
    data: {
      ...user,
      level: levelInfo.level,
      levelTitle: levelInfo.title,
      points,
      pointsToNextLevel,
      progressPercentage
    }
  };
}

/**
 * 更新用户积分
 * @param {string} openid - 用户openid
 * @param {number} points - 要增加或减少的积分
 * @param {string} reason - 积分变更原因
 * @returns {Promise<Object>} - 更新结果
 */
async function updatePoints(openid, points, reason) {
  // 查询用户信息
  const userRes = await db.collection('users')
    .where({ openid })
    .get();
  
  if (userRes.data.length === 0) {
    // 如果用户不存在，创建默认用户
    const newUser = {
      openid,
      points: points,
      level: 1,
      levelTitle: LEVEL_CONFIG[0].title,
      exp: 0,
      quizCount: 0,
      correctRate: 0,
      createTime: db.serverDate(),
      updateTime: db.serverDate()
    };
    
    await db.collection('users').add({ data: newUser });
  } else {
    // 更新用户积分
    await db.collection('users').doc(userRes.data[0]._id).update({
      data: {
        points: db.command.inc(points),
        updateTime: db.serverDate()
      }
    });
  }
  
  // 记录积分变更日志
  await db.collection('points_log').add({
    data: {
      user_id: openid,
      points: points,
      reason: reason,
      createTime: db.serverDate()
    }
  });
  
  // 获取更新后的等级信息
  return await getUserLevel(openid);
}

/**
 * 获取排行榜
 * @param {string} type - 排行类型：points(积分)、quizCount(答题次数)、correctRate(正确率)
 * @param {number} limit - 返回数量限制
 * @returns {Promise<Object>} - 排行榜数据
 */
async function getRanking(type, limit) {
  // 排序字段映射
  const sortFields = {
    points: { field: 'points', order: -1 },
    quizCount: { field: 'quizCount', order: -1 },
    correctRate: { field: 'correctRate', order: -1 }
  };
  
  const sortField = sortFields[type] || sortFields.points;
  
  // 查询排行榜数据
  const rankingRes = await db.collection('users')
    .orderBy(sortField.field, sortField.order)
    .limit(limit)
    .get();
  
  // 格式化排行榜数据
  const ranking = rankingRes.data.map((user, index) => ({
    rank: index + 1,
    userId: user.openid,
    nickName: user.nickName || `用户${user.openid.slice(-6)}`,
    avatarUrl: user.avatarUrl || '/image/default_avatar.png',
    points: user.points || 0,
    level: user.level || 1,
    levelTitle: user.levelTitle || LEVEL_CONFIG[0].title,
    quizCount: user.quizCount || 0,
    correctRate: user.correctRate || 0
  }));
  
  return {
    code: 200,
    data: {
      type,
      ranking
    }
  };
}

/**
 * 获取用户成就列表
 * @param {string} openid - 用户openid
 * @returns {Promise<Object>} - 用户成就列表
 */
async function getAchievements(openid) {
  // 所有可能的成就列表
  const allAchievements = [
    { id: 'FIRST_QUIZ', title: '初出茅庐', description: '完成第一次答题', icon: '🎯', points: 50 },
    { id: 'PERFECT_SCORE', title: '满分达人', description: '获得一次满分答题', icon: '💯', points: 100 },
    { id: 'QUIZ_MASTER', title: '答题大师', description: '完成10次答题', icon: '🏆', points: 200 },
    { id: 'KNOWLEDGE_COLLECTOR', title: '知识收藏家', description: '收藏10篇知识文章', icon: '📚', points: 150 },
    { id: 'DAILY_CHECKIN_7', title: '坚持不懈', description: '连续7天完成答题', icon: '🔥', points: 300 },
    { id: 'LEVEL_UP_3', title: '三级学者', description: '等级提升至3级', icon: '⭐', points: 250 },
    { id: 'LEVEL_UP_5', title: '五级专家', description: '等级提升至5级', icon: '🌟', points: 500 },
    { id: 'LEVEL_UP_10', title: '十级大使', description: '等级提升至10级', icon: '💎', points: 1000 }
  ];
  
  // 查询用户已解锁的成就
  const unlockedRes = await db.collection('user_achievements')
    .where({ user_id: openid })
    .get();
  
  const unlockedAchievements = unlockedRes.data.map(item => item.achievement_id);
  
  // 合并成就信息
  const achievements = allAchievements.map(achievement => ({
    ...achievement,
    unlocked: unlockedAchievements.includes(achievement.id),
    unlockTime: unlockedAchievements.includes(achievement.id)
      ? unlockedRes.data.find(item => item.achievement_id === achievement.id)?.createTime || null
      : null
  }));
  
  return {
    code: 200,
    data: {
      achievements,
      total: achievements.length,
      unlockedCount: unlockedAchievements.length,
      lockedCount: achievements.length - unlockedAchievements.length
    }
  };
}

/**
 * 解锁成就
 * @param {string} openid - 用户openid
 * @param {string} achievementId - 成就ID
 * @returns {Promise<Object>} - 操作结果
 */
async function unlockAchievement(openid, achievementId) {
  // 检查成就是否已解锁
  const existsRes = await db.collection('user_achievements')
    .where({
      user_id: openid,
      achievement_id: achievementId
    })
    .get();
  
  if (existsRes.data.length > 0) {
    return {
      code: 200,
      message: '成就已解锁',
      data: {
        unlocked: true
      }
    };
  }
  
  // 所有可能的成就列表
  const allAchievements = [
    { id: 'FIRST_QUIZ', title: '初出茅庐', description: '完成第一次答题', icon: '🎯', points: 50 },
    { id: 'PERFECT_SCORE', title: '满分达人', description: '获得一次满分答题', icon: '💯', points: 100 },
    { id: 'QUIZ_MASTER', title: '答题大师', description: '完成10次答题', icon: '🏆', points: 200 },
    { id: 'KNOWLEDGE_COLLECTOR', title: '知识收藏家', description: '收藏10篇知识文章', icon: '📚', points: 150 },
    { id: 'DAILY_CHECKIN_7', title: '坚持不懈', description: '连续7天完成答题', icon: '🔥', points: 300 },
    { id: 'LEVEL_UP_3', title: '三级学者', description: '等级提升至3级', icon: '⭐', points: 250 },
    { id: 'LEVEL_UP_5', title: '五级专家', description: '等级提升至5级', icon: '🌟', points: 500 },
    { id: 'LEVEL_UP_10', title: '十级大使', description: '等级提升至10级', icon: '💎', points: 1000 }
  ];
  
  const achievement = allAchievements.find(a => a.id === achievementId);
  if (!achievement) {
    return {
      code: 404,
      message: '成就不存在'
    };
  }
  
  // 解锁成就
  await db.collection('user_achievements').add({
    data: {
      user_id: openid,
      achievement_id: achievementId,
      createTime: db.serverDate()
    }
  });
  
  // 奖励积分
  if (achievement.points > 0) {
    await updatePoints(openid, achievement.points, `解锁成就：${achievement.title}`);
  }
  
  return {
    code: 200,
    message: '成就解锁成功',
    data: {
      achievement,
      unlocked: true,
      rewardPoints: achievement.points
    }
  };
}