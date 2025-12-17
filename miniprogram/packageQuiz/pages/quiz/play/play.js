// packageQuiz/pages/quiz/play/play.js
const app = getApp()
const quizQuestionsData = require('../../../../mock/quiz_questions.js');
const quizListData = require('../../../../mock/quiz_list.js');

Page({

  /**
   * 页面的初始数据
   */
  data: {
    quizId: '',
    currentQuestionIndex: 0,
    questions: [],
    userAnswers: [],
    quizInfo: null,
    loading: true,
    startTime: 0,
    timeUsed: 0,
    timer: null,
    _timestamp: Date.now() // 用于调试和操作时刷新的时间戳
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    if (options.quizId) {
      this.setData({
        quizId: options.quizId,
        startTime: Date.now()
      })
      this.loadQuizData()
      this.startTimer()
    }
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    if (this.data.timer) {
      clearInterval(this.data.timer)
    }
  },

  /**
   * 加载答题数据
   */
  loadQuizData() {
    // 使用mock文件中的题目数据
    setTimeout(() => {
      const currentQuiz = quizListData.find(item => item._id === this.data.quizId);
      const questions = quizQuestionsData
        .filter(item => item.quizId === this.data.quizId)
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .map(item => ({
          id: item._id,
          question: item.question,
          type: item.type,
          options: item.options,
          correctAnswer: item.type === 'multiple'
            ? (Array.isArray(item.answer) ? item.answer : [item.answer])
            : (Array.isArray(item.answer) ? item.answer[0] : item.answer),
          explanation: item.explanation
        }));

      const questionBank = questions.length > 0 ? questions : [];
      const initialUserAnswers = questionBank.map(q => ({
        questionId: q.id,
        selectedOptions: [],
        isCorrect: false
      }))
      

      
      this.setData({
        questions: questionBank,
        userAnswers: initialUserAnswers,
        quizInfo: {
          title: currentQuiz ? currentQuiz.title : '肿瘤防治知识问答',
          totalQuestions: questionBank.length
        },
        loading: false
      })
    }, 500)
  },

  /**
   * 开始计时器
   */
  startTimer() {
    const timer = setInterval(() => {
      const timeUsed = Math.floor((Date.now() - this.data.startTime) / 1000)
      this.setData({ timeUsed })
    }, 1000)
    this.setData({ timer })
  },

  /**
   * 格式化时间
   */
  formatTime(seconds) {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  },
  
  /**
   * 判断选项是否被选中（供wxml调用）
   */
  isOptionSelected(optionText, questionIndex) {
    console.log('\n===== isOptionSelected 调用开始 =====');
    console.log('参数:', { optionText, questionIndex, currentIndex: this.data.currentQuestionIndex });
    
    try {
      // 全面的空值检查
      if (!optionText || typeof optionText !== 'string') {
        console.warn('选项文本无效:', optionText);
        console.log('===== isOptionSelected 返回: false (文本无效) =====\n');
        return false;
      }
      
      // 根据选项在数据中的位置确定选项字母(A,B,C,D)，而不是从文本中提取
      // 找到optionText在当前问题选项数组中的索引
      const indexToUse = questionIndex !== undefined ? questionIndex : this.data.currentQuestionIndex;
      console.log('使用的问题索引:', indexToUse);
      
      const currentQuestion = this.data.questions[indexToUse];
      console.log('当前问题:', currentQuestion);
      
      if (!currentQuestion || !currentQuestion.options) {
        console.warn('当前问题数据无效');
        console.log('===== isOptionSelected 返回: false (问题无效) =====\n');
        return false;
      }
      
      const optionIndex = currentQuestion.options.indexOf(optionText);
      console.log('选项文本在数组中的索引:', optionIndex);
      
      // 根据索引获取选项字母
      const optionLetters = ['A', 'B', 'C', 'D'];
      const option = optionIndex >= 0 && optionIndex < optionLetters.length ? optionLetters[optionIndex] : '';
      console.log('确定的选项字母:', option);
      
      if (!option) {
        console.warn('无法确定选项标识:', { optionText, optionIndex });
        console.log('===== isOptionSelected 返回: false (无法确定选项) =====\n');
        return false;
      }
      
      // 安全访问用户答案数据
      if (!this.data.userAnswers || !Array.isArray(this.data.userAnswers)) {
        console.warn('用户答案数据无效');
        console.log('===== isOptionSelected 返回: false (答案数组无效) =====\n');
        return false;
      }
      
      console.log('用户答案数组长度:', this.data.userAnswers.length);
      
      const currentUserAnswer = this.data.userAnswers[indexToUse];
      console.log('当前用户答案对象:', currentUserAnswer);
      
      // 检查用户答案是否存在并包含正确的数据结构
      if (!currentUserAnswer) {
        console.warn('用户答案不存在，索引:', indexToUse);
        console.log('===== isOptionSelected 返回: false (答案不存在) =====\n');
        return false;
      }
      
      if (!Array.isArray(currentUserAnswer.selectedOptions)) {
        console.warn('用户答案数据结构错误 - selectedOptions不是数组:', currentUserAnswer.selectedOptions);
        console.log('===== isOptionSelected 返回: false (数据结构错误) =====\n');
        return false;
      }
      
      console.log('当前选中的选项数组:', currentUserAnswer.selectedOptions);
      
      // 最终判断选项是否被选中
      const isSelected = currentUserAnswer.selectedOptions.includes(option);
      console.log('选项', option, '是否被选中:', isSelected);
      console.log('===== isOptionSelected 返回:', isSelected, '=====\n');
      
      return isSelected;
    } catch (error) {
      // 捕获所有可能的异常，确保函数不会中断渲染
      console.error('isOptionSelected方法出错:', error);
      console.log('===== isOptionSelected 异常返回: false =====\n');
      return false;
    }
  },

  /**
   * 处理选项点击（统一处理单选和多选）
   */
  handleOptionTap(e) {
    console.log('\n===== handleOptionTap 点击事件开始 =====');
    console.log('事件对象:', e.currentTarget.dataset);
    
    try {
      // 微信小程序会自动将驼峰命名转换为小写，所以同时检查两种格式
      const optionText = e.currentTarget.dataset.optiontext || e.currentTarget.dataset.optionText;
      const questionIndex = e.currentTarget.dataset.questionIndex !== undefined 
        ? parseInt(e.currentTarget.dataset.questionIndex) 
        : this.data.currentQuestionIndex;
      
      // 从dataset中获取选项索引
      const optionIndex = e.currentTarget.dataset.optionIndex !== undefined
        ? parseInt(e.currentTarget.dataset.optionIndex)
        : -1;
        
      console.log('解析后的参数:', { optionText, questionIndex, optionIndex });
        
      const question = this.data.questions[questionIndex];
      console.log('当前问题对象:', question);
      
      if (!question || !optionText || typeof optionText !== 'string' || optionIndex === -1) {
        console.warn('无效的参数:', { question, optionText, optionIndex, questionIndex });
        console.log('===== handleOptionTap 提前返回 =====\n');
        return;
      }
      
      // 根据选项索引确定选项字母(A,B,C,D)
      const optionLetters = ['A', 'B', 'C', 'D'];
      const option = optionIndex >= 0 && optionIndex < optionLetters.length 
        ? optionLetters[optionIndex]
        : '';
      
      console.log('确定的选项字母:', option);
      
      if (!option) {
        console.warn('无法确定选项标识:', { optionIndex });
        console.log('===== handleOptionTap 提前返回 =====\n');
        return;
      }
      
      // 记录点击前的答案状态
      console.log('点击前用户答案数组:', JSON.stringify(this.data.userAnswers));
      
      // 创建新的答案数组副本（使用JSON.parse/stringify进行深拷贝）
      const currentAnswers = JSON.parse(JSON.stringify(this.data.userAnswers));
      
      // 确保用户答案数组的完整性
      const validatedUserAnswers = currentAnswers.map((answer, idx) => {
        if (!answer) {
          const q = this.data.questions[idx];
          return q ? {
            questionId: q.id,
            selectedOptions: [],
            isCorrect: false
          } : null;
        }
        return {
          ...answer,
          selectedOptions: Array.isArray(answer.selectedOptions) ? answer.selectedOptions : []
        };
      }).filter(Boolean);
      
      // 确保当前题目的答案对象存在
      if (!validatedUserAnswers[questionIndex]) {
        validatedUserAnswers[questionIndex] = {
          questionId: question.id,
          selectedOptions: [],
          isCorrect: false
        };
        console.log('创建新的答案对象');
      }
      
      // 检查问题类型
      console.log('问题类型:', question.type);
      
      if (question.type === 'single' || question.type === 1) {
        // 单选题：直接设置答案
        validatedUserAnswers[questionIndex] = {
          questionId: question.id,
          selectedOptions: [option],
          isCorrect: false
        };
        console.log('单选题 - 设置选中选项:', option);
      } else {
        // 多选题：切换选中状态
        const selectedOptions = (validatedUserAnswers[questionIndex].selectedOptions || []).slice();
        const optionIndexInArray = selectedOptions.indexOf(option);
        
        if (optionIndexInArray > -1) {
          // 已选中，取消选中
          selectedOptions.splice(optionIndexInArray, 1);
          console.log('多选题 - 取消选中选项:', option);
        } else {
          // 未选中，添加选中
          selectedOptions.push(option);
          console.log('多选题 - 添加选中选项:', option);
        }
        
        validatedUserAnswers[questionIndex] = {
          questionId: question.id,
          selectedOptions: selectedOptions,
          isCorrect: false
        };
      }
      
      console.log('准备更新的答案数据（已验证）:', JSON.stringify(validatedUserAnswers));
      
      // 强制页面刷新前的状态检查
      console.log('强制刷新前 - isOptionSelected返回值:', this.isOptionSelected(optionText, questionIndex));
      
      // 生成新的时间戳确保每次点击都更新 - 添加随机数确保变化
      const newTimestamp = Date.now() + Math.floor(Math.random() * 1000);
      console.log('强制刷新 - 添加真正不同的时间戳:', newTimestamp, '(原值:', this.data._timestamp, ')');
      
      // 更新数据，同时添加时间戳以确保重新渲染
      // 关键修复：使用validatedUserAnswers而不是currentAnswers
      this.setData({
        userAnswers: validatedUserAnswers,
        _timestamp: newTimestamp // 每次点击都更新时间戳属性强制重新渲染
      }, () => {
        // setData回调函数中确认更新，包含更详细的调试信息
        console.log('setData回调 - 更新后的用户答案:', JSON.stringify(this.data.userAnswers));
        console.log('时间戳已更新:', newTimestamp, ' (原值:', this.data._timestamp, ')');
        
        // 强制重新检查选中状态（使用setTimeout确保DOM更新完成）
        setTimeout(() => {
          const isNowSelected = this.isOptionSelected(optionText, questionIndex);
          console.log('DOM更新后 - 选项', option, '的选中状态:', isNowSelected);
          console.log('更新后检查 - 题' + (questionIndex + 1) + ' 选中选项:', this.data.userAnswers[questionIndex]?.selectedOptions);
          
          // 再次确认选项状态并添加强制渲染逻辑
          if (isNowSelected) {
            console.log('选项已成功选中，UI应更新为选中状态');
            
            // 最终强制刷新 - 如果UI还未更新，等待DOM完全渲染后再次尝试
            setTimeout(() => {
              console.log('执行最终强制刷新，确保视图更新...');
              const finalTimestamp = Date.now() + Math.floor(Math.random() * 1000);
              this.setData({ _timestamp: finalTimestamp }, () => {
                console.log('最终强制刷新完成，时间戳:', finalTimestamp);
              });
            }, 100);
            
          } else {
            console.log('警告：选项应被选中但UI未更新');
            // 立即执行强制刷新
            const forceTimestamp = Date.now() + Math.floor(Math.random() * 1000);
            this.setData({ _timestamp: forceTimestamp });
          }
          
          const currentAnswerAfterUpdate = this.data.userAnswers[questionIndex];
          console.log('最终答案对象:', currentAnswerAfterUpdate);
          console.log('最终选中的选项数组:', currentAnswerAfterUpdate?.selectedOptions);
          console.log('===== handleOptionTap 完成 =====\n');
        }, 10);
      });
    } catch (error) {
      console.error('handleOptionTap方法出错:', error);
      console.log('===== handleOptionTap 异常 =====\n');
      console.error('错误堆栈:', error.stack);
    }
  },

  /**
   * 下一题
   */
  nextQuestion() {
    if (this.data.currentQuestionIndex < this.data.questions.length - 1) {
      this.setData({
        currentQuestionIndex: this.data.currentQuestionIndex + 1
      })
    }
  },

  /**
   * 上一题
   */
  prevQuestion() {
    if (this.data.currentQuestionIndex > 0) {
      this.setData({
        currentQuestionIndex: this.data.currentQuestionIndex - 1
      })
    }
  },

  /**
   * 跳转到指定题目
   */
  jumpToQuestion(e) {
    const index = e.currentTarget.dataset.index
    this.setData({ currentQuestionIndex: index })
  },

  /**
   * 提交答案并计算分数
   */
  submitQuiz() {
    wx.showModal({
      title: '确认提交',
      content: '确定要提交答案吗？提交后将无法修改。',
      success: (res) => {
        if (res.confirm) {
          this.calculateScore()
        }
      }
    })
  },

  /**
   * 计算分数和答题结果
   */
  calculateScore() {
    if (this.data.questions.length === 0) {
      wx.showToast({ title: '暂无题目可答', icon: 'none' });
      return;
    }

    // 停止计时器
    if (this.data.timer) {
      clearInterval(this.data.timer)
    }
    
    let correctCount = 0
    const finalAnswers = this.data.userAnswers.map((answer, index) => {
      const question = this.data.questions[index]
      let isCorrect = false
      
      if (question.type === 'single') {
        isCorrect = answer.selectedOptions[0] === question.correctAnswer
      } else if (question.type === 'multiple') {
        // 多选题：选项数量相同且都包含
        const correctAnswers = question.correctAnswer.slice().sort()
        const userAnswers = answer.selectedOptions.slice().sort()
        isCorrect = correctAnswers.length === userAnswers.length && 
                   correctAnswers.every(option => userAnswers.includes(option))
      }
      
      if (isCorrect) {
        correctCount++
      }
      
      return Object.assign({}, answer, {
        isCorrect: isCorrect
      })
    })
    
    const totalQuestions = this.data.questions.length
    const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0
    const passed = score >= 60
    
    // 保存答题记录到本地存储
    this.saveQuizHistory(score, passed, finalAnswers)
    this.saveLatestResult(score, correctCount, finalAnswers)
    
    // 更新quiz_list中的passRate值
    this.updateQuizPassRate()
    
    // 跳转到结果页面
    wx.redirectTo({
      url: `/packageQuiz/pages/quiz/result/index?quizId=${this.data.quizId}&score=${score}&passed=${passed}`
    })
  },

  /**
   * 保存答题历史
   */
  saveQuizHistory(score, passed, answers) {
    const answeredQuizzes = wx.getStorageSync('answeredQuizzes') || {}
    const historyItem = {
      quizId: this.data.quizId,
      title: this.data.quizInfo.title,
      score,
      passed,
      correctCount: answers.filter(a => a.isCorrect).length,
      totalQuestions: this.data.questions.length,
      timeUsed: this.data.timeUsed,
      timestamp: Date.now()
    }
    
    // 更新已作答记录
    answeredQuizzes[this.data.quizId] = historyItem
    
    // 保存历史记录列表
    const historyList = wx.getStorageSync('quizHistoryList') || []
    historyList.unshift(Object.assign({
      id: `${this.data.quizId}_${Date.now()}`
    }, historyItem))
    
    // 只保留最近100条记录
    if (historyList.length > 100) {
      historyList.splice(100)
    }
    
    wx.setStorageSync('answeredQuizzes', answeredQuizzes)
    wx.setStorageSync('quizHistoryList', historyList)
  },

  /**
   * 保存最近一次答题详情，供结果页展示
   */
  saveLatestResult(score, correctCount, answers) {
    const details = this.data.questions.map((question, index) => ({
      questionId: question.id,
      question: question.question,
      type: question.type,
      options: question.options,
      userAnswer: answers[index]?.selectedOptions || [],
      correctAnswer: question.correctAnswer,
      isCorrect: answers[index]?.isCorrect || false,
      explanation: question.explanation
    }));

    const resultPayload = {
      quizId: this.data.quizId,
      title: this.data.quizInfo.title,
      score,
      correctCount,
      totalQuestions: this.data.questions.length,
      passed: score >= 60,
      timeUsed: this.data.timeUsed,
      timestamp: Date.now(),
      details
    };

    wx.setStorageSync(`lastQuizResult_${this.data.quizId}`, resultPayload);
  },

  /**
   * 更新题目的通过率
   */
  updateQuizPassRate() {
    try {
      // 获取历史记录列表
      const historyList = wx.getStorageSync('quizHistoryList') || [];
      
      // 筛选出当前题目的所有答题记录
      const quizRecords = historyList.filter(record => record.quizId === this.data.quizId);
      
      if (quizRecords.length === 0) return;
      
      // 计算通过率
      const passedCount = quizRecords.filter(record => record.passed).length;
      const passRate = Math.round((passedCount / quizRecords.length) * 100);
      
      // 更新本地存储中的quiz_list数据
      const updatedQuizList = quizListData.map(quiz => {
        if (quiz._id === this.data.quizId) {
          return {
            ...quiz,
            passRate: passRate,
            playedCount: quizRecords.length // 同时更新已作答人数
          };
        }
        return quiz;
      });
      
      // 保存更新后的quiz_list数据
      wx.setStorageSync('updatedQuizList', updatedQuizList);
      
    } catch (error) {
      console.error('更新通过率失败:', error);
    }
  },

  /**
   * 放弃答题
   */
  giveUpQuiz() {
    wx.showModal({
      title: '确认放弃',
      content: '确定要放弃答题吗？本次答题记录将不被保存。',
      success: (res) => {
        if (res.confirm) {
          wx.navigateBack()
        }
      }
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: `正在参与「${this.data.quizInfo?.title}」答题`,
      path: `/packageQuiz/pages/quiz/play/play?quizId=${this.data.quizId}`
    }
  }
})