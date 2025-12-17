// 云函数入口文件 - 每日签到功能
const cloud = require('wx-server-sdk');

cloud.init();
const db = cloud.database();
const _ = db.command;

// 签到奖励配置（连续签到天数对应的积分奖励）
const CHECKIN_REWARDS = [
  { days: 1, points: 10, message: '坚持就是胜利，获得10积分！' },
  { days: 2, points: 15, message: '第二天签到，获得15积分！' },
  { days: 3, points: 20, message: '第三天签到，获得20积分！' },
  { days: 4, points: 25, message: '第四天签到，获得25积分！' },
  { days: 5, points: 30, message: '第五天签到，获得30积分！' },
  { days: 6, points: 35, message: '第六天签到，获得35积分！' },
  { days: 7, points: 50, message: '第七天签到，获得50积分！' },
];

// 最大连续签到天数（7天一个周期）
const MAX_CONSECUTIVE_DAYS = 7;

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  
  try {
    // 获取今天的日期字符串（YYYY-MM-DD）
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = today.toISOString().split('T')[0];
    
    // 查询用户签到记录
    const checkinRes = await db.collection('user_checkins')
      .where({ user_id: openid })
      .orderBy('checkin_date', 'desc')
      .get();
    
    // 获取用户信息
    let userInfo;
    const userRes = await db.collection('users')
      .where({ openid })
      .get();
    
    if (userRes.data.length === 0) {
      // 如果用户不存在，创建默认用户
      userInfo = {
        openid,
        points: 0,
        level: 1,
        levelTitle: '新手小白',
        totalCheckins: 0,
        consecutiveDays: 0,
        lastCheckinDate: null,
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      };
      
      await db.collection('users').add({ data: userInfo });
    } else {
      userInfo = userRes.data[0];
    }
    
    // 检查今天是否已签到
    const hasCheckedToday = checkinRes.data.some(record => {
      const checkinDate = new Date(record.checkin_date);
      checkinDate.setHours(0, 0, 0, 0);
      return checkinDate.getTime() === today.getTime();
    });
    
    if (hasCheckedToday) {
      return {
        code: 200,
        message: '今日已签到',
        data: {
          hasCheckedToday: true,
          lastCheckinDate: userInfo.lastCheckinDate,
          consecutiveDays: userInfo.consecutiveDays || 0,
          totalCheckins: userInfo.totalCheckins || 0
        }
      };
    }
    
    // 计算连续签到天数
    let consecutiveDays = 0;
    let lastCheckinDate = null;
    
    if (checkinRes.data.length > 0) {
      lastCheckinDate = new Date(checkinRes.data[0].checkin_date);
      lastCheckinDate.setHours(0, 0, 0, 0);
      
      // 检查是否为连续签到（昨天）
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(0, 0, 0, 0);
      
      if (lastCheckinDate.getTime() === yesterday.getTime()) {
        // 昨天签到了，连续天数+1
        consecutiveDays = (userInfo.consecutiveDays || 0) + 1;
        // 如果超过最大连续天数，重置为1（新周期开始）
        if (consecutiveDays > MAX_CONSECUTIVE_DAYS) {
          consecutiveDays = 1;
        }
      } else {
        // 不是连续签到，重置为1
        consecutiveDays = 1;
      }
    } else {
      // 第一次签到
      consecutiveDays = 1;
    }
    
    // 获取签到奖励
    const dayIndex = Math.min(consecutiveDays - 1, CHECKIN_REWARDS.length - 1);
    const reward = CHECKIN_REWARDS[dayIndex];
    
    // 添加签到记录
    await db.collection('user_checkins').add({
      data: {
        user_id: openid,
        checkin_date: db.serverDate(),
        consecutive_days: consecutiveDays,
        reward_points: reward.points,
        createTime: db.serverDate()
      }
    });
    
    // 更新用户信息
    const totalCheckins = (userInfo.totalCheckins || 0) + 1;
    const updatedPoints = (userInfo.points || 0) + reward.points;
    
    await db.collection('users').doc(userInfo._id).update({
      data: {
        points: updatedPoints,
        totalCheckins,
        consecutiveDays,
        lastCheckinDate: db.serverDate(),
        updateTime: db.serverDate()
      }
    });
    
    // 记录积分变更日志
    await db.collection('points_log').add({
      data: {
        user_id: openid,
        points: reward.points,
        reason: `连续${consecutiveDays}天签到`,
        createTime: db.serverDate()
      }
    });
    
    // 如果连续签到达到7天，解锁成就
    if (consecutiveDays === 7) {
      await unlockAchievement(openid, 'DAILY_CHECKIN_7');
    }
    
    return {
      code: 200,
      message: reward.message,
      data: {
        hasCheckedToday: true,
        consecutiveDays,
        totalCheckins,
        rewardPoints: reward.points,
        newPoints: updatedPoints
      }
    };
  } catch (error) {
    console.error('每日签到失败:', error);
    return {
      code: 500,
      message: '签到失败',
      error: error.message
    };
  }
};

/**
 * 解锁成就辅助函数
 * @param {string} openid - 用户openid
 * @param {string} achievementId - 成就ID
 * @returns {Promise<void>}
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
    return;
  }
  
  // 解锁成就
  await db.collection('user_achievements').add({
    data: {
      user_id: openid,
      achievement_id: achievementId,
      createTime: db.serverDate()
    }
  });
  
  // 奖励积分（连续签到7天成就奖励300积分）
  if (achievementId === 'DAILY_CHECKIN_7') {
    // 更新用户积分
    await db.collection('users').where({ openid }).update({
      data: {
        points: db.command.inc(300),
        updateTime: db.serverDate()
      }
    });
    
    // 记录积分变更日志
    await db.collection('points_log').add({
      data: {
        user_id: openid,
        points: 300,
        reason: '解锁成就：坚持不懈',
        createTime: db.serverDate()
      }
    });
  }
}