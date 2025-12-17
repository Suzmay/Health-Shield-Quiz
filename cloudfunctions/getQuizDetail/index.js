// 云函数入口文件
const cloud = require('wx-server-sdk');

cloud.init();
const db = cloud.database();

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const { quizId } = event;
  
  try {
    // 参数校验
    if (!quizId) {
      return {
        code: 400,
        message: '答题ID不能为空'
      };
    }
    
    // 查询答题详情
    const quizRes = await db.collection('quiz_list')
      .doc(quizId)
      .get();
    
    // 答题不存在
    if (!quizRes.data) {
      return {
        code: 404,
        message: '答题不存在'
      };
    }
    
    // 查询用户的答题记录
    let userRecord = null;
    if (wxContext.OPENID) {
      const recordRes = await db.collection('quiz_records')
        .where({
          user_id: wxContext.OPENID,
          quiz_id: quizId
        })
        .orderBy('createTime', 'desc')
        .limit(1)
        .get();
      
      if (recordRes.data.length > 0) {
        userRecord = recordRes.data[0];
      }
    }
    
    // 查询题目列表
    const questionsRes = await db.collection('quiz_questions')
      .where({
        quiz_id: quizId
      })
      .orderBy('order', 'asc')
      .get();
    
    // 格式化题目数据，去除正确答案信息
    const formattedQuestions = questionsRes.data.map(question => {
      // 创建一个新对象，不包含正确答案信息
      const { answer, ...questionWithoutAnswer } = question;
      return questionWithoutAnswer;
    });
    
    return {
      code: 200,
      data: {
        quizInfo: quizRes.data,
        questions: formattedQuestions,
        userRecord: userRecord || null
      }
    };
  } catch (error) {
    console.error('获取答题详情失败:', error);
    return {
      code: 500,
      message: '获取答题详情失败',
      error: error.message
    };
  }
};