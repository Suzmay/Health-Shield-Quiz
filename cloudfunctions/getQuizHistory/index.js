// 云函数入口文件
const cloud = require('wx-server-sdk');

cloud.init();
const db = cloud.database();
const _ = db.command;

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const { page = 1, size = 10 } = event;
  
  try {
    // 分页查询用户的答题记录
    const recordsRes = await db.collection('quiz_records')
      .where({
        user_id: wxContext.OPENID,
        completed: true
      })
      .skip((page - 1) * size)
      .limit(size)
      .orderBy('createTime', 'desc')
      .get();
    
    // 计算总数
    const countRes = await db.collection('quiz_records')
      .where({
        user_id: wxContext.OPENID,
        completed: true
      })
      .count();
    
    const total = countRes.total;
    const records = recordsRes.data;
    
    // 如果没有记录，直接返回
    if (records.length === 0) {
      return {
        code: 200,
        data: [],
        total: 0,
        hasMore: false
      };
    }
    
    // 提取所有quiz_id
    const quizIds = records.map(record => record.quiz_id);
    
    // 查询所有相关的答题信息
    const quizzesRes = await db.collection('quiz_list')
      .where({
        _id: _.in(quizIds)
      })
      .get();
    
    // 创建quiz_id到quiz信息的映射
    const quizMap = {};
    quizzesRes.data.forEach(quiz => {
      quizMap[quiz._id] = quiz;
    });
    
    // 合并答题记录和答题信息
    const mergedRecords = records.map(record => ({
      ...record,
      quiz_info: quizMap[record.quiz_id] || null
    }));
    
    return {
      code: 200,
      data: mergedRecords,
      total,
      hasMore: (page - 1) * size + records.length < total
    };
  } catch (error) {
    console.error('获取答题历史失败:', error);
    return {
      code: 500,
      message: '获取答题历史失败',
      error: error.message
    };
  }
};