// 本地用户统计数据管理工具

// 获取用户统计数据
export function getUserStats() {
  const stats = wx.getStorageSync('localUserStats');
  if (!stats) {
    // 初始化默认数据
    const defaultStats = {
      points: 0,         // 积分
      correctAnswers: 0, // 答对题数
      totalAttempts: 0,  // 参与次数
      readArticles: []   // 已阅读文章列表，用于记录首次阅读
    };
    wx.setStorageSync('localUserStats', defaultStats);
    return defaultStats;
  }
  return stats;
}

// 保存用户统计数据
function saveUserStats(stats) {
  wx.setStorageSync('localUserStats', stats);
}

// 答对题目
export function addCorrectAnswer() {
  const stats = getUserStats();
  stats.points += 5;         // 答对+5分
  stats.correctAnswers += 1; // 答对题数+1
  stats.totalAttempts += 1;  // 参与次数+1
  saveUserStats(stats);
  return stats;
}

// 参与但未答对题目
export function addWrongAnswer() {
  const stats = getUserStats();
  stats.points += 2;        // 参与未答对+2分
  stats.totalAttempts += 1; // 参与次数+1
  saveUserStats(stats);
  return stats;
}

// 阅读文章（首次阅读加分）
export function readArticle(articleId) {
  const stats = getUserStats();
  
  // 检查是否首次阅读
  if (!stats.readArticles) {
    stats.readArticles = [];
  }
  
  if (!stats.readArticles.includes(articleId)) {
    stats.points += 3;        // 首次阅读+3分
    stats.readArticles.push(articleId);
    saveUserStats(stats);
  }
  return stats;
}

// 清除所有统计数据（可选功能）
export function clearUserStats() {
  wx.removeStorageSync('localUserStats');
}