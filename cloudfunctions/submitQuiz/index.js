// 云函数入口文件
const cloud = require('wx-server-sdk');

cloud.init();
const db = cloud.database();

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const { quizId, answers } = event;
  
  try {
    // 参数校验
    if (!quizId || !answers || !Array.isArray(answers)) {
      return {
        code: 400,
        message: '参数不完整或格式错误'
      };
    }
    
    // 1. 查询题目和正确答案
    const questionsRes = await db.collection('quiz_questions')
      .where({
        quiz_id: quizId
      })
      .get();
    
    if (questionsRes.data.length === 0) {
      return {
        code: 404,
        message: '该答题不存在或无题目'
      };
    }
    
    // 2. 计算得分和答题结果
    const questions = questionsRes.data;
    let correctCount = 0;
    const detailedResults = [];
    
    questions.forEach(question => {
      const userAnswer = answers.find(a => a.question_id === question._id);
      const isCorrect = userAnswer && userAnswer.answer === question.answer;
      
      if (isCorrect) {
        correctCount++;
      }
      
      detailedResults.push({
        question_id: question._id,
        question_content: question.content,
        user_answer: userAnswer ? userAnswer.answer : null,
        correct_answer: question.answer,
        is_correct: isCorrect
      });
    });
    
    // 计算得分百分比
    const score = Math.round((correctCount / questions.length) * 100);
    
    // 3. 保存答题记录
    const recordData = {
      user_id: wxContext.OPENID,
      quiz_id: quizId,
      start_time: event.startTime || db.serverDate(),
      end_time: db.serverDate(),
      answers: answers,
      detailed_results: detailedResults,
      score: score,
      correct_count: correctCount,
      total_count: questions.length,
      completed: true,
      createTime: db.serverDate()
    };
    
    const recordResult = await db.collection('quiz_records').add({
      data: recordData
    });
    
    // 4. 更新答题统计信息
    await db.collection('quiz_list')
      .doc(quizId)
      .update({
        data: {
          participant_count: db.command.inc(1),
          average_score: db.command.inc(score) // 后续可以通过计算得到真实平均值
        }
      });
    
    // 5. 查询用户信息
    let userInfo = null;
    try {
      const userRes = await db.collection('users')
        .where({
          openid: wxContext.OPENID
        })
        .get();
      
      if (userRes.data.length > 0) {
        userInfo = userRes.data[0];
        // 更新用户积分
        await db.collection('users')
          .doc(userInfo._id)
          .update({
            data: {
              points: db.command.inc(score),
              last_quiz_time: db.serverDate()
            }
          });
      }
    } catch (e) {
      console.error('更新用户积分失败:', e);
    }
    
    return {
      code: 200,
      data: {
        record_id: recordResult._id,
        score: score,
        correct_count: correctCount,
        total_count: questions.length,
        detailed_results: detailedResults
      },
      message: '提交成功'
    };
  } catch (error) {
    console.error('提交答题失败:', error);
    return {
      code: 500,
      message: '提交答题失败',
      error: error.message
    };
  }
};