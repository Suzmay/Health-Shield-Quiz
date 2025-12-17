// 云函数入口文件
const cloud = require('wx-server-sdk');

cloud.init();
const db = cloud.database();
const _ = db.command;

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const { category, page = 1, size = 10, search } = event;
  
  try {
    // 构建查询条件
    const query = db.collection('quiz_list');
    let condition = {};
    
    // 按分类筛选
    if (category) {
      condition.category = category;
    }
    
    // 搜索功能
    if (search) {
      condition = _.or([
        { title: db.RegExp({ regexp: search, options: 'i' }) },
        { description: db.RegExp({ regexp: search, options: 'i' }) }
      ]);
    }
    
    // 计算总数
    const countResult = await query.where(condition).count();
    const total = countResult.total;
    
    // 分页查询
    const result = await query.where(condition)
      .skip((page - 1) * size)
      .limit(size)
      .orderBy('createTime', 'desc')
      .get();
    
    // 获取用户的答题记录，用于显示已答题状态
    if (wxContext.OPENID) {
      const quizIds = result.data.map(item => item._id);
      const recordsRes = await db.collection('quiz_records')
        .where({
          user_id: wxContext.OPENID,
          quiz_id: _.in(quizIds)
        })
        .field({
          quiz_id: true,
          score: true,
          completed: true
        })
        .get();
      
      const recordMap = {};
      recordsRes.data.forEach(record => {
        recordMap[record.quiz_id] = {
          hasAttempted: true,
          score: record.score,
          completed: record.completed
        };
      });
      
      // 添加答题状态到数据中
      result.data = result.data.map(item => ({
        ...item,
        ...(recordMap[item._id] || { hasAttempted: false })
      }));
    }
    
    return {
      code: 200,
      data: result.data,
      total,
      hasMore: (page - 1) * size + result.data.length < total
    };
  } catch (error) {
    console.error('获取答题列表失败:', error);
    return {
      code: 500,
      message: '获取答题列表失败',
      error: error.message
    };
  }
};