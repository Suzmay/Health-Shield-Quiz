// packageQuiz/pages/quiz/play/play.js
const app = getApp()
const quizQuestionsData = require('../../../../mock/quiz_questions.js');
const quizListData = require('../../../../mock/quiz_list.js');
const { addCorrectAnswer, addWrongAnswer } = require('../../../../utils/localUserStats.js');

Page({

  /**
   * 页面的初始数据
   */
  data: {
    quizId: '',
    currentQuestionIndex: 0,
    questions: [],
    userAnswers: [],
    // 记录每道题是否已提交的状态数组
    questionSubmitted: [],
    quizInfo: null,
    loading: true,
    startTime: 0,
    timeUsed: 0,
    timer: null,
    // 后台答案对比相关字段
    showAnswerComparison: false,
    currentAnswerComparison: null,
    // 是否锁定题目
    quizLocked: false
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

  // 提交当前答案
  submitCurrentAnswer: function() {
    const { currentQuestionIndex, showAnswerComparison, quizLocked, questionSubmitted } = this.data;
    
    if (!showAnswerComparison) {
      // 提交答案模式
      // 锁定题目并标记为已提交
      const updatedQuestionSubmitted = [...questionSubmitted];
      updatedQuestionSubmitted[currentQuestionIndex] = true;
      
      this.setData({
        quizLocked: true,
        questionSubmitted: updatedQuestionSubmitted
      });
      
      // 获取当前题目和用户答案
      const question = this.data.questions[currentQuestionIndex];
      const userAnswer = this.data.userAnswers[currentQuestionIndex];
      
      // 判断答案是否正确
      const isCorrect = this.checkAnswerCorrect(question, userAnswer.selectedOptions);
      
      // 更新用户答案对象，添加正确性状态
      const updatedUserAnswers = [...this.data.userAnswers];
      updatedUserAnswers[currentQuestionIndex] = {
        ...userAnswer,
        isCorrect
      };
      
      // 获取答案对比数据
      const comparisonData = this.getCurrentAnswerComparison(currentQuestionIndex, question, userAnswer);
      
      // 更新数据
      this.setData({
        userAnswers: updatedUserAnswers,
        currentAnswerComparison: comparisonData,
        showAnswerComparison: true
      });
    } else {
      // 关闭解析模式
      this.setData({
        showAnswerComparison: false,
        quizLocked: false
      });
    }
  },
  
  // 检查答案是否正确
  checkAnswerCorrect: function(question, userSelectedOptions) {
    // 复制正确答案和用户答案数组进行排序
    const correctAnswers = Array.isArray(question.correctAnswer) ? [...question.correctAnswer] : [question.correctAnswer];
    const userAnswers = [...userSelectedOptions];
    
    // 单选题逻辑
    if (question.type === 'single') {
      return userAnswers[0] === question.correctAnswer;
    }
    // 多选题逻辑
    else if (question.type === 'multiple') {
      const sortedCorrect = correctAnswers.sort();
      const sortedUser = userAnswers.sort();
      
      // 比较排序后的数组是否完全相同
      if (sortedCorrect.length !== sortedUser.length) {
        return false;
      }
      
      for (let i = 0; i < sortedCorrect.length; i++) {
        if (sortedCorrect[i] !== sortedUser[i]) {
          return false;
        }
      }
      
      return true;
    }
    
    return false;
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    // 清除计时器
    if (this.data.timer) {
      clearInterval(this.data.timer)
    }
    
    // 重置所有题目提交状态，确保下次进入时是全新状态
    const resetQuestionSubmitted = Array(this.data.questions.length || 8).fill(false);
    this.setData({
      questionSubmitted: resetQuestionSubmitted,
      quizLocked: false
    });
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
        isCorrect: null // 初始为null，表示还未判断答案对错
      }));
      
      // 初始化题目提交状态数组，默认所有题目都未提交
      const initialQuestionSubmitted = questionBank.map(() => false);
      
      this.setData({
        questions: questionBank,
        userAnswers: initialUserAnswers,
        questionSubmitted: initialQuestionSubmitted,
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
   * 获取选项字母（供wxml调用）
   */
  getOptionLetter(optionIndex) {
    const optionLetters = ['A', 'B', 'C', 'D'];
    return optionLetters[optionIndex] || '';
  },

  /**
   * 检查选项是否被选中
   */
  isOptionSelected(optionLetter) {
    // 默认使用当前问题索引
    const questionIndex = this.data.currentQuestionIndex;
    
    // 参数验证和边界检查
    if (typeof optionLetter !== 'string' || !this.data.userAnswers || 
        questionIndex < 0 || questionIndex >= this.data.userAnswers.length) {
      return false;
    }
    
    // 获取当前问题的答案并检查选项是否选中
    const currentAnswer = this.data.userAnswers[questionIndex];
    return currentAnswer && Array.isArray(currentAnswer.selectedOptions) && 
           currentAnswer.selectedOptions.includes(optionLetter);
  },

  /**
   * 处理选项点击事件 - 简化高效版
   */
  handleOptionTap(e) {
    // 获取点击参数
    const dataset = e.currentTarget.dataset;
    const numQuestionIndex = parseInt(dataset.questionIndex, 10);
    const numOptionIndex = parseInt(dataset.optionIndex, 10);
    
    // 参数验证
    if (isNaN(numQuestionIndex) || isNaN(numOptionIndex) || !this.data || !this.data.questions || !this.data.userAnswers) {
      return;
    }
    
    // 检查题目是否已经提交，如果已经提交，则不允许修改答案
    const submitted = this.data.questionSubmitted[numQuestionIndex];
    if (submitted) {
      console.log(`[答题逻辑] 题目${numQuestionIndex + 1}已提交，不允许修改答案`);
      return;
    }
    
    // 获取当前问题信息和选项字母
    const question = this.data.questions[numQuestionIndex];
    const optionLetters = ['A', 'B', 'C', 'D'];
    const option = optionLetters[numOptionIndex];
    const isSingleChoice = question && (question.type === 'single' || question.type === 1);
    
    // 创建数据副本
    let userAnswers = [...this.data.userAnswers];
    let currentAnswer = userAnswers[numQuestionIndex] || { 
      questionId: question ? question.id : '', 
      selectedOptions: [], 
      isCorrect: false 
    };
    
    // 处理单选逻辑
    if (isSingleChoice) {
      // 单选题：直接设置唯一选中选项
      currentAnswer.selectedOptions = [option];
    } else {
      // 多选题：切换选中状态
      const selectedOptions = [...(Array.isArray(currentAnswer.selectedOptions) ? currentAnswer.selectedOptions : [])];
      const index = selectedOptions.indexOf(option);
      
      if (index === -1) {
        // 添加选中
        selectedOptions.push(option);
      } else {
        // 取消选中
        selectedOptions.splice(index, 1);
      }
      
      currentAnswer.selectedOptions = selectedOptions;
    }
    
    // 保存更新后的答案
    userAnswers[numQuestionIndex] = currentAnswer;
    
    // 执行UI更新
    this.setData({
      userAnswers: userAnswers
    });
  },
  

          


  /**
   * 下一题
   */
  nextQuestion() {
    if (this.data.currentQuestionIndex < this.data.questions.length - 1) {
      this.setData({
        currentQuestionIndex: this.data.currentQuestionIndex + 1
      }, () => {
        this.onQuestionIndexChanged(); // 切换题目后根据新索引设置锁定状态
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
      }, () => {
        this.onQuestionIndexChanged(); // 切换题目后根据新索引设置锁定状态
      })
    }
  },

  /**
   * 跳转到指定题目
   */
  jumpToQuestion(e) {
    const index = e.currentTarget.dataset.index
    console.log(`[后台确认] 用户切换问题 - 从${this.data.currentQuestionIndex + 1}切换到${index + 1}题`);
    this.setData({ currentQuestionIndex: index }, () => {
      this.onQuestionIndexChanged(); // 切换题目后根据新索引设置锁定状态
    })
  },

  /**
   * 提交答案并计算分数
   */
  submitQuiz() {
    console.log('[后台确认] 用户准备提交答案 - 执行完整状态确认');
    wx.showModal({
      title: '确认结算',
      content: '确定要进行结算吗？结算后将显示答题结果。',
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
    
    // 更新本地用户统计数据
    finalAnswers.forEach(answer => {
      if (answer.isCorrect) {
        addCorrectAnswer(); // 答对+5分
      } else {
        addWrongAnswer();  // 答错+2分
      }
    });
    
    // 保存答题记录到本地存储
    this.saveQuizHistory(score, passed, finalAnswers)
    this.saveLatestResult(score, correctCount, finalAnswers)
    
    // 更新quiz_list中的passRate值
    this.updateQuizPassRate()
    
    // 显示积分弹窗UI
    this.showScoreModal(score, passed, correctCount, totalQuestions);
  },

  /**
   * 显示分数弹窗UI
   */
  showScoreModal(score, passed, correctCount, totalQuestions) {
    // 根据分数段生成鼓励语
    let encouragement = {};
    
    if (score === 100) {
      encouragement = {
        icon: '🎉',
        title: '满分！太棒了！',
        content: '你对肿瘤防治知识掌握得非常全面，继续保持！',
        color: '#07c160'
      };
    } else if (score >= 90) {
      encouragement = {
        icon: '🌟',
        title: '优秀！',
        content: '你对肿瘤防治知识有很深的理解，加油！',
        color: '#07c160'
      };
    } else if (score >= 80) {
      encouragement = {
        icon: '👍',
        title: '良好！',
        content: '你已经掌握了大部分肿瘤防治知识，继续努力！',
        color: '#1989fa'
      };
    } else if (score >= 70) {
      encouragement = {
        icon: '💪',
        title: '不错！',
        content: '你对肿瘤防治知识有一定了解，可以再深入学习！',
        color: '#1989fa'
      };
    } else if (score >= 60) {
      encouragement = {
        icon: '🙌',
        title: '及格了！',
        content: '你已经入门肿瘤防治知识，再接再厉！',
        color: '#ff7d00'
      };
    } else {
      encouragement = {
        icon: '📚',
        title: '需要加油！',
        content: '多学习肿瘤防治知识，对你的健康很重要！',
        color: '#ff4d4f'
      };
    }
    
    // 显示积分弹窗
    wx.showModal({
      title: `${encouragement.icon} ${encouragement.title}`,
      content: `\n💯 得分：${score}分\n✅ 答对：${correctCount}/${totalQuestions}题\n\n${encouragement.content}`,
      showCancel: false,
      confirmText: '查看详情',
      success: (res) => {
        if (res.confirm) {
          // 跳转到正确的结果页面
          wx.redirectTo({
            url: `/packageQuiz/pages/quiz/result/result?quizId=${this.data.quizId}&score=${score}&passed=${passed}`
          });
        }
      }
    });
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
          // 重置所有题目提交状态
          const resetQuestionSubmitted = Array(this.data.questions.length).fill(false);
          this.setData({
            questionSubmitted: resetQuestionSubmitted,
            quizLocked: false
          });
          wx.navigateBack()
        }
      }
    })
  },

  /**
   * 测试函数：验证选项选中效果修复
   */
  testOptionSelectionFlow() {
    console.log('=== 开始测试选项选中效果 ===');
    
    try {
      // 模拟初始状态检查
      console.log('1. 初始状态检查');
      console.log('- questions数据存在:', !!this.data.questions && Array.isArray(this.data.questions));
      console.log('- userAnswers数据存在:', !!this.data.userAnswers && Array.isArray(this.data.userAnswers));
      console.log('- 当前问题索引:', this.data.currentQuestionIndex);
      
      // 模拟点击选项A
      console.log('\n2. 模拟点击选项A');
      const mockEvent = {
        currentTarget: {
          dataset: {
            questionIndex: this.data.currentQuestionIndex,
            optionIndex: 0,
            optionText: this.data.questions?.[this.data.currentQuestionIndex]?.options?.[0] || '选项A'
          }
        }
      };
      this.handleOptionTap(mockEvent);
      
      // 延迟检查选中状态
      setTimeout(() => {
        try {
          console.log('\n3. 验证选中状态');
          const isSelected = this.isOptionSelected('A', this.data.currentQuestionIndex);
          console.log('- 选项A选中状态:', isSelected);
          console.log('- 当前选中选项数组:', JSON.stringify(this.data.userAnswers?.[this.data.currentQuestionIndex]?.selectedOptions || []));
          
          console.log('\n4. 模拟点击选项B');
          const mockEventB = {
            currentTarget: {
              dataset: {
                questionIndex: this.data.currentQuestionIndex,
                optionIndex: 1,
                optionText: this.data.questions?.[this.data.currentQuestionIndex]?.options?.[1] || '选项B'
              }
            }
          };
          this.handleOptionTap(mockEventB);
          
          setTimeout(() => {
            console.log('\n5. 验证最终选中状态');
            const questionType = this.data.questions?.[this.data.currentQuestionIndex]?.type;
            const aSelected = this.isOptionSelected('A', this.data.currentQuestionIndex);
            const bSelected = this.isOptionSelected('B', this.data.currentQuestionIndex);
            
            console.log('- 题目类型:', questionType);
            console.log('- 选项A最终选中状态:', aSelected);
            console.log('- 选项B最终选中状态:', bSelected);
            console.log('- 最终选中选项数组:', JSON.stringify(this.data.userAnswers?.[this.data.currentQuestionIndex]?.selectedOptions || []));
            
            // 根据题目类型验证结果是否符合预期
            const expectedResult = questionType === 'single' ? (!aSelected && bSelected) : (aSelected && bSelected);
            console.log('\n=== 测试完成 - 选中效果' + (expectedResult ? '正常' : '异常') + ' ===');
          }, 100);
        } catch (error) {
          console.error('测试过程中发生错误:', error);
        }
      }, 100);
      
    } catch (error) {
      console.error('测试选项选中效果失败:', error);
    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function() {
    // 页面渲染完成后的初始化工作
    console.log('[onReady] 页面渲染完成');
    
    // 延迟执行测试函数验证选中效果
    setTimeout(() => {
      // 只有在开发环境下执行测试
      if (wx.getStorageSync('debug_mode') === 'true') {
        console.log('[自动测试] 启动选项选中效果测试');
        this.testOptionSelectionFlow();
      }
    }, 2000);
  },
  
  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function() {
    // 页面显示时的初始化工作
    console.log('[onShow] 页面显示');
    // 避免重复启动计时器
    if (!this.data.timer) {
      this.startTimer();
    }
    
    // 在开发环境下启动自动测试
    if (this.data.debug_mode) {
      console.log('[测试] 进入onShow，准备启动自动测试...');
      setTimeout(() => {
        console.log('[测试] 启动选项选择流程测试');
        this.testOptionSelectionFlow();
      }, 3000); // 延迟3秒启动测试，确保页面完全加载
    }
  },
  
  /**
   * 测试完整的选项选择流程
   * 验证单选、多选逻辑和后台确认机制
   */
  testOptionSelectionFlow() {
    try {
      console.log('============================================');
      console.log('[测试] 开始测试选项选择流程');
      console.log('============================================');
      
      // 确保数据已加载
      if (!this.data.questions || !this.data.userAnswers) {
        console.log('[测试] 数据未加载完成，测试终止');
        return;
      }
      
      // 测试初始状态
      console.log('[测试] 1. 检查初始状态');
      this.logAllUserSelections();
      
      // 测试单选题选择
      if (this.data.questions.length > 0) {
        const testQuestionIndex = 0;
        const testQuestion = this.data.questions[testQuestionIndex];
        
        // 模拟点击选项A
        console.log(`[测试] 2. 模拟单选题选择 - 点击问题${testQuestionIndex + 1}的选项A`);
        const mockEventA = {
          currentTarget: {
            dataset: {
              questionIndex: testQuestionIndex,
              optionIndex: 0
            }
          }
        };
        this.handleOptionTap(mockEventA);
        
        setTimeout(() => {
          // 验证选中状态
          console.log(`[测试] 3. 验证单选题选中状态`);
          const isASelected = this.isOptionSelected('A', testQuestionIndex);
          console.log(`[测试] 选项A是否被选中: ${isASelected}`);
          this.logAllUserSelections();
          
          // 测试多选题（如果有）
          if (this.data.questions.length > 1) {
            // 寻找多选题
            let multiIndex = -1;
            for (let i = 0; i < this.data.questions.length; i++) {
              if (this.data.questions[i].type === 'multi' || this.data.questions[i].type === 2) {
                multiIndex = i;
                break;
              }
            }
            
            if (multiIndex >= 0) {
              console.log(`[测试] 4. 模拟多选题选择 - 点击问题${multiIndex + 1}的选项B`);
              const mockEventB = {
                currentTarget: {
                  dataset: {
                    questionIndex: multiIndex,
                    optionIndex: 1
                  }
                }
              };
              this.handleOptionTap(mockEventB);
              
              setTimeout(() => {
                console.log(`[测试] 5. 模拟多选题选择 - 点击问题${multiIndex + 1}的选项C`);
                const mockEventC = {
                  currentTarget: {
                    dataset: {
                      questionIndex: multiIndex,
                      optionIndex: 2
                    }
                  }
                };
                this.handleOptionTap(mockEventC);
                
                setTimeout(() => {
                  console.log(`[测试] 6. 验证多选题选中状态`);
                  const isBSelected = this.isOptionSelected('B', multiIndex);
                  const isCSelected = this.isOptionSelected('C', multiIndex);
                  console.log(`[测试] 选项B是否被选中: ${isBSelected}`);
                  console.log(`[测试] 选项C是否被选中: ${isCSelected}`);
                  this.logAllUserSelections();
                  
                  console.log(`[测试] 7. 模拟取消选中 - 点击问题${multiIndex + 1}的选项B`);
                  this.handleOptionTap(mockEventB);
                  
                  setTimeout(() => {
                    console.log(`[测试] 8. 验证取消选中状态`);
                    const isBCanceled = this.isOptionSelected('B', multiIndex);
                    console.log(`[测试] 选项B是否已取消选中: ${!isBCanceled}`);
                    this.logAllUserSelections();
                    
                    console.log('============================================');
                    console.log('[测试] 选项选择流程测试完成');
                    console.log('============================================');
                  }, 500);
                }, 500);
              }, 500);
            } else {
              console.log(`[测试] 未找到多选题，跳过多选题测试`);
            }
          }
        }, 500);
        
      } else {
        console.log('[测试] 没有问题数据，无法执行测试');
      }
      
    } catch (error) {
      console.error('[测试] 测试过程中发生错误:', error);
    }
  },
  
  /**
   * 用户点击右上角分享
   */
  /**
   * 切换答案对比显示状态
   */
  toggleAnswerComparison() {
    const currentQuestionIndex = this.data.currentQuestionIndex;
    const question = this.data.questions[currentQuestionIndex];
    const userAnswer = this.data.userAnswers[currentQuestionIndex];
    
    // 如果问题不存在，不显示对比
    if (!question) {
      wx.showToast({ title: '当前无有效题目', icon: 'none' });
      return;
    }
    
    // 获取对比数据
    const comparisonData = this.getCurrentAnswerComparison(currentQuestionIndex, question, userAnswer);
    
    console.log('[后台确认] 切换答案对比显示 - 当前题目:', currentQuestionIndex + 1, '对比数据:', comparisonData);
    
    this.setData({
      showAnswerComparison: !this.data.showAnswerComparison,
      currentAnswerComparison: comparisonData
    });
  },
  
  /**
   * 获取当前问题的答案对比信息
   */
  getCurrentAnswerComparison(questionIndex, question, userAnswer) {
    const correctAnswer = question.correctAnswer;
    const userSelectedOptions = userAnswer && userAnswer.selectedOptions ? [...userAnswer.selectedOptions] : [];
    
    // 判断答案是否正确
    let isCorrect = false;
    if (question.type === 'single') {
      isCorrect = userSelectedOptions[0] === correctAnswer;
    } else if (question.type === 'multiple') {
      const sortedCorrect = [...(Array.isArray(correctAnswer) ? correctAnswer : [correctAnswer])].sort();
      const sortedUser = [...userSelectedOptions].sort();
      isCorrect = sortedCorrect.length === sortedUser.length && 
                 sortedCorrect.every(option => sortedUser.includes(option));
    }
    
    // 构建对比数据
    return {
      questionIndex: questionIndex + 1, // 显示题目序号从1开始
      questionText: question.question,
      questionType: question.type === 'single' ? '单选题' : '多选题',
      correctAnswer: Array.isArray(correctAnswer) ? correctAnswer : [correctAnswer],
      userAnswer: userSelectedOptions,
      isCorrect: isCorrect,
      explanation: question.explanation || '暂无解析'
    };
  },
  
  /**
   * 监听问题切换时，根据当前题目的提交状态设置锁定状态
   */
  onQuestionIndexChanged() {
    // 切换题目时重置对比显示状态
    this.setData({
      showAnswerComparison: false,
      currentAnswerComparison: null
    });
    
    // 根据当前题目是否已经提交来设置锁定状态
    const currentQuestionIndex = this.data.currentQuestionIndex;
    const submitted = this.data.questionSubmitted[currentQuestionIndex];
    
    // 如果当前题目已经提交，则锁定；否则解锁允许答题
    this.setData({
      quizLocked: submitted
    });
  },
  
  onShareAppMessage() {
    return {
      title: `正在参与「${this.data.quizInfo?.title}」答题`,
      path: `/packageQuiz/pages/quiz/play/play?quizId=${this.data.quizId}`
    }
  }
})