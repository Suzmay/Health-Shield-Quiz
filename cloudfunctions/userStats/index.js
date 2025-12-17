// 云函数入口文件 - 用户统计数据
const cloud = require('wx-server-sdk');

cloud.init();
const db = cloud.database();
const _ = db.command;

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const { action, data } = event;
  
  try {
    switch (action) {
      case 'getUserStats':
        return await getUserStats(wxContext.OPENID);
      case 'updateUserStats':
        return await updateUserStats(wxContext.OPENID, data);
      case 'getKnowledgeStats':
        return await getKnowledgeStats(wxContext.OPENID);
      case 'getQuizStats':
        return await getQuizStats(wxContext.OPENID);
      default:
        return {
          code: 400,
          message: '未知操作类型'
        };
    }
  } catch (error) {
    console.error('用户统计数据操作失败:', error);
    return {
      code: 500,
      message: '操作失败',
      error: error.message
    };
  }
};

/**
 * 获取用户总体统计数据
 * @param {string} openid - 用户openid
 * @returns {Promise<Object>} - 用户统计数据
 */
async function getUserStats(openid) {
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
      levelTitle: '新手小白',
      totalCheckins: 0,
      consecutiveDays: 0,
      quizCount: 0,
      correctRate: 0,
      knowledgeReadCount: 0,
      knowledgeFavoriteCount: 0,
      totalStudyTime: 0, // 单位：分钟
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
  
  // 计算知识阅读统计
  const knowledgeReadCount = await db.collection('user_read_records')
    .where({ user_id: openid })
    .count();
  
  // 计算知识收藏统计
  const knowledgeFavoriteCount = await db.collection('user_favorites')
    .where({ user_id: openid })
    .count();
  
  // 计算答题统计
  const quizCount = await db.collection('quiz_records')
    .where({ user_id: openid })
    .count();
  
  // 计算正确率
  let correctRate = 0;
  if (quizCount.total > 0) {
    const quizRecords = await db.collection('quiz_records')
      .where({ user_id: openid })
      .get();
    
    let totalQuestions = 0;
    let totalCorrect = 0;
    
    for (const record of quizRecords.data) {
      totalQuestions += record.totalQuestions || 0;
      totalCorrect += record.correctCount || 0;
    }
    
    if (totalQuestions > 0) {
      correctRate = Math.round((totalCorrect / totalQuestions) * 100);
    }
  }
  
  // 更新用户统计信息
  await db.collection('users').doc(user._id).update({
    data: {
      knowledgeReadCount: knowledgeReadCount.total,
      knowledgeFavoriteCount: knowledgeFavoriteCount.total,
      quizCount: quizCount.total,
      correctRate,
      updateTime: db.serverDate()
    }
  });
  
  // 获取签到记录
  const checkinCount = await db.collection('user_checkins')
    .where({ user_id: openid })
    .count();
  
  // 获取最近的签到记录
  let lastCheckin = null;
  const recentCheckins = await db.collection('user_checkins')
    .where({ user_id: openid })
    .orderBy('checkin_date', 'desc')
    .limit(1)
    .get();
  
  if (recentCheckins.data.length > 0) {
    lastCheckin = recentCheckins.data[0];
  }
  
  // 获取成就解锁情况
  const achievements = await db.collection('user_achievements')
    .where({ user_id: openid })
    .count();
  
  return {
    code: 200,
    data: {
      ...user,
      knowledgeReadCount: knowledgeReadCount.total,
      knowledgeFavoriteCount: knowledgeFavoriteCount.total,
      quizCount: quizCount.total,
      correctRate,
      totalCheckins: checkinCount.total,
      lastCheckin,
      achievementsUnlocked: achievements.total
    }
  };
}

/**
 * 更新用户统计数据
 * @param {string} openid - 用户openid
 * @param {Object} statsData - 要更新的统计数据
 * @returns {Promise<Object>} - 更新结果
 */
async function updateUserStats(openid, statsData) {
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
      levelTitle: '新手小白',
      totalCheckins: 0,
      consecutiveDays: 0,
      quizCount: 0,
      correctRate: 0,
      knowledgeReadCount: 0,
      knowledgeFavoriteCount: 0,
      totalStudyTime: 0,
      ...statsData,
      createTime: db.serverDate(),
      updateTime: db.serverDate()
    };
    
    await db.collection('users').add({ data: newUser });
    return {
      code: 200,
      message: '用户创建并更新成功',
      data: newUser
    };
  }
  
  // 更新用户统计信息
  await db.collection('users').doc(userRes.data[0]._id).update({
    data: {
      ...statsData,
      updateTime: db.serverDate()
    }
  });
  
  // 获取更新后的用户信息
  return await getUserStats(openid);
}

/**
 * 获取用户知识学习统计数据
 * @param {string} openid - 用户openid
 * @returns {Promise<Object>} - 知识学习统计数据
 */
async function getKnowledgeStats(openid) {
  // 按分类统计阅读记录
  const readRecords = await db.collection('user_read_records')
    .where({ user_id: openid })
    .get();
  
  // 按分类统计阅读次数
  const categoryReadCount = {};
  for (const record of readRecords.data) {
    const category = record.knowledge_category || '其他';
    if (categoryReadCount[category]) {
      categoryReadCount[category]++;
    } else {
      categoryReadCount[category] = 1;
    }
  }
  
  // 最近阅读的知识
  const recentReads = await db.collection('user_read_records')
    .where({ user_id: openid })
    .orderBy('read_time', 'desc')
    .limit(5)
    .get();
  
  // 收藏的知识
  const favorites = await db.collection('user_favorites')
    .where({ user_id: openid })
    .orderBy('createTime', 'desc')
    .limit(10)
    .get();
  
  // 计算平均阅读时长
  let totalReadTime = 0;
  let readTimeCount = 0;
  
  for (const record of readRecords.data) {
    if (record.read_duration && record.read_duration > 0) {
      totalReadTime += record.read_duration;
      readTimeCount++;
    }
  }
  
  const avgReadTime = readTimeCount > 0 ? Math.round(totalReadTime / readTimeCount) : 0;
  
  return {
    code: 200,
    data: {
      totalReadCount: readRecords.data.length,
      totalFavoriteCount: favorites.data.length,
      categoryReadCount,
      recentReads: recentReads.data,
      favorites: favorites.data,
      avgReadTime // 单位：秒
    }
  };
}

/**
 * 获取用户答题统计数据
 * @param {string} openid - 用户openid
 * @returns {Promise<Object>} - 答题统计数据
 */
async function getQuizStats(openid) {
  // 查询所有答题记录
  const quizRecords = await db.collection('quiz_records')
    .where({ user_id: openid })
    .orderBy('submit_time', 'desc')
    .get();
  
  // 计算各项统计指标
  let totalQuizCount = 0;
  let totalQuestions = 0;
  let totalCorrect = 0;
  let totalPoints = 0;
  let perfectCount = 0; // 满分次数
  let averageScore = 0;
  
  // 按分类统计答题情况
  const categoryStats = {};
  
  for (const record of quizRecords.data) {
    totalQuizCount++;
    totalQuestions += record.totalQuestions || 0;
    totalCorrect += record.correctCount || 0;
    totalPoints += record.score || 0;
    
    // 记录满分情况
    if (record.score === record.totalScore) {
      perfectCount++;
    }
    
    // 按分类统计
    const category = record.quiz_category || '其他';
    if (!categoryStats[category]) {
      categoryStats[category] = {
        quizCount: 0,
        totalQuestions: 0,
        correctCount: 0,
        totalPoints: 0
      };
    }
    
    categoryStats[category].quizCount++;
    categoryStats[category].totalQuestions += record.totalQuestions || 0;
    categoryStats[category].correctCount += record.correctCount || 0;
    categoryStats[category].totalPoints += record.score || 0;
  }
  
  // 计算平均分
  if (totalQuizCount > 0) {
    averageScore = Math.round(totalPoints / totalQuizCount);
  }
  
  // 计算正确率
  const correctRate = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
  
  // 最近的答题记录
  const recentQuizzes = quizRecords.data.slice(0, 5);
  
  // 答题分数趋势（最近10次）
  const scoreTrend = quizRecords.data.slice(0, 10).map(record => ({
    quizId: record.quiz_id,
    quizTitle: record.quiz_title,
    score: record.score,
    totalScore: record.totalScore,
    date: record.submit_time
  })).reverse(); // 按时间正序排列
  
  return {
    code: 200,
    data: {
      totalQuizCount,
      totalQuestions,
      totalCorrect,
      correctRate,
      totalPoints,
      averageScore,
      perfectCount,
      categoryStats,
      recentQuizzes,
      scoreTrend
    }
  };
}