/**
 * 答题统计工具函数
 */

/**
 * 计算题库的通过率
 * @param {string} quizId - 题库ID
 * @returns {number} 通过率（0-100）
 */
function calculateQuizPassRate(quizId) {
  try {
    // 从本地存储获取答题历史列表
    const historyList = wx.getStorageSync('quizHistoryList') || []
    
    // 筛选出该题库的所有答题记录
    const quizRecords = historyList.filter(record => record.quizId === quizId)
    
    if (quizRecords.length === 0) {
      // 没有答题记录，返回默认值（可以返回 null 或 0）
      return null
    }
    
    // 计算通过次数（分数 >= 60 为通过）
    const passCount = quizRecords.filter(record => record.passed || record.score >= 60).length
    const totalCount = quizRecords.length
    
    // 计算通过率（百分比）
    const passRate = Math.round((passCount / totalCount) * 100)
    
    return passRate
  } catch (error) {
    console.error('计算通过率失败:', error)
    return null
  }
}

/**
 * 计算所有题库的通过率
 * @param {Array} quizList - 题库列表
 * @returns {Array} 带通过率的题库列表
 */
function calculateAllQuizPassRates(quizList) {
  return quizList.map(quiz => {
    const passRate = calculateQuizPassRate(quiz._id)
    return {
      ...quiz,
      passRate: passRate !== null ? passRate : quiz.passRate || 0, // 如果没有真实数据，使用默认值
      hasRealPassRate: passRate !== null // 标记是否有真实数据
    }
  })
}

/**
 * 获取题库的答题人数
 * @param {string} quizId - 题库ID
 * @returns {number} 答题人数
 */
function getQuizPlayedCount(quizId) {
  try {
    const historyList = wx.getStorageSync('quizHistoryList') || []
    const quizRecords = historyList.filter(record => record.quizId === quizId)
    return quizRecords.length
  } catch (error) {
    console.error('获取答题人数失败:', error)
    return 0
  }
}

module.exports = {
  calculateQuizPassRate,
  calculateAllQuizPassRates,
  getQuizPlayedCount
}

