// pages/quiz/play/index.js
const app = getApp()
// 导入mock数据
const quizQuestionsData = require('../../../../mock/quiz_questions.js')
const quizListData = require('../../../../mock/quiz_list.js')
Page({
  /**
   * 页面的初始数据
   */
  data: {
    quizId: '',
    quizTitle: '',
    questions: [],
    currentQuestionIndex: 0,
    userAnswers: [],
    timeRemaining: 0, // 单位：秒
    timer: null,
    loading: true,
    showResult: false,
    result: null,
    startNew: true,
    lastIndex: 0,
    progress: 0
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    if (options.quizId) {
      this.setData({
        quizId: options.quizId,
        startNew: options.startNew === 'true',
        lastIndex: parseInt(options.lastIndex || 0)
      })
      this.loadQuestions()
    }
  },

  /**
   * 加载题目数据
   */
  loadQuestions: function () {
    this.setData({ loading: true })
    
    // 使用mock数据
    const { quizId } = this.data
    
    // 从quizListData中获取题库标题
    const quizInfo = quizListData.find(item => item._id === quizId)
    if (quizInfo) {
      this.setData({ quizTitle: quizInfo.title })
    }
    
    // 从quizQuestionsData中根据quizId过滤出对应的题目
    // 并按照order字段排序
    let filteredQuestions = quizQuestionsData
      .filter(item => item.quizId === quizId)
      .sort((a, b) => a.order - b.order)
      .map((item, index) => ({
        id: item._id,
        question: item.question,
        type: item.type,
        options: item.options,
        correctAnswer: item.answer,
        explanation: item.explanation
      }))
    
    // 模拟网络延迟
    setTimeout(() => {
      const questions = filteredQuestions
      const userAnswers = new Array(questions.length).fill(null)
      
      // 如果是继续答题，设置当前题目索引
      const currentQuestionIndex = this.data.startNew ? 0 : this.data.lastIndex
      
      this.setData({
        questions,
        userAnswers,
        currentQuestionIndex,
        loading: false,
        quizTitle: `${this.data.quizTitle} (${currentQuestionIndex + 1}/${questions.length})`,
        timeRemaining: 10 * 60, // 10分钟答题时间
        progress: (currentQuestionIndex + 1) / questions.length * 100
      })
      
      // 设置导航栏标题
      wx.setNavigationBarTitle({
        title: `答题中 (${currentQuestionIndex + 1}/${questions.length})`
      })
      
      // 开始计时器
      this.startTimer()
    }, 1000)
  },

  /**
   * 开始计时器
   */
  startTimer: function () {
    if (this.data.timer) {
      clearInterval(this.data.timer)
    }
    
    const timer = setInterval(() => {
      this.setData({
        timeRemaining: this.data.timeRemaining - 1
      })
      
      // 时间到，自动提交
      if (this.data.timeRemaining <= 0) {
        clearInterval(timer)
        this.submitQuiz()
      }
    }, 1000)
    
    this.setData({ timer })
  },

  /**
   * 格式化时间
   */
  formatTime: function (seconds) {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  },

  /**
   * 选择答案
   */
  selectAnswer: function (e) {
    const { option } = e.currentTarget.dataset
    const { currentQuestionIndex, userAnswers, questions } = this.data
    const currentQuestion = questions[currentQuestionIndex]
    
    let newAnswers = userAnswers.slice()
    
    if (currentQuestion.type === 'single') {
      // 单选题直接设置答案
      newAnswers[currentQuestionIndex] = option
    } else {
      // 多选题切换答案选中状态
      if (!newAnswers[currentQuestionIndex]) {
        newAnswers[currentQuestionIndex] = []
      }
      
      const answerIndex = newAnswers[currentQuestionIndex].indexOf(option)
      if (answerIndex > -1) {
        newAnswers[currentQuestionIndex].splice(answerIndex, 1)
      } else {
        newAnswers[currentQuestionIndex].push(option)
      }
    }
    
    this.setData({ userAnswers: newAnswers })
  },

  /**
   * 检查选项是否被选中
   */
  isOptionSelected: function (option) {
    const { currentQuestionIndex, userAnswers, questions } = this.data
    const currentQuestion = questions[currentQuestionIndex]
    const userAnswer = userAnswers[currentQuestionIndex]
    
    if (!userAnswer) return false
    
    if (currentQuestion.type === 'single') {
      return userAnswer === option
    } else {
      return userAnswer.includes(option)
    }
  },

  /**
   * 上一题
   */
  prevQuestion: function () {
    if (this.data.currentQuestionIndex > 0) {
      const newIndex = this.data.currentQuestionIndex - 1
      this.setData({
        currentQuestionIndex: newIndex,
        progress: (newIndex + 1) / this.data.questions.length * 100
      })
      
      wx.setNavigationBarTitle({
        title: `答题中 (${newIndex + 1}/${this.data.questions.length})`
      })
    }
  },

  /**
   * 下一题
   */
  nextQuestion: function () {
    if (this.data.currentQuestionIndex < this.data.questions.length - 1) {
      const newIndex = this.data.currentQuestionIndex + 1
      this.setData({
        currentQuestionIndex: newIndex,
        progress: (newIndex + 1) / this.data.questions.length * 100
      })
      
      wx.setNavigationBarTitle({
        title: `答题中 (${newIndex + 1}/${this.data.questions.length})`
      })
    } else {
      // 已经是最后一题，提示是否提交
      this.confirmSubmit()
    }
  },

  /**
   * 确认提交
   */
  confirmSubmit: function () {
    wx.showModal({
      title: '确认提交',
      content: '确定要提交答案吗？提交后将无法修改。',
      success: (res) => {
        if (res.confirm) {
          this.submitQuiz()
        }
      }
    })
  },

  /**
   * 提交答案
   */
  submitQuiz: function () {
    // 停止计时器
    if (this.data.timer) {
      clearInterval(this.data.timer)
      this.setData({ timer: null })
    }
    
    const { questions, userAnswers } = this.data
    let correctCount = 0
    const questionResults = []
    
    // 计算成绩
    questions.forEach((question, index) => {
      const userAnswer = userAnswers[index]
      let isCorrect = false
      
      if (question.type === 'single') {
        isCorrect = userAnswer === question.correctAnswer
      } else {
        // 多选题检查答案是否完全匹配（顺序无关）
        if (userAnswer && userAnswer.length === question.correctAnswer.length) {
          isCorrect = userAnswer.every(option => question.correctAnswer.includes(option))
        }
      }
      
      if (isCorrect) {
        correctCount++
      }
      
      questionResults.push({
        questionId: question.id,
        question: question.question,
        userAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        explanation: question.explanation
      })
    })
    
    const score = Math.round((correctCount / questions.length) * 100)
    const passed = score >= 60
    
    // 保存结果
    const result = {
      quizId: this.data.quizId,
      score,
      correctCount,
      totalQuestions: questions.length,
      questionResults,
      passed,
      timeUsed: (10 * 60) - this.data.timeRemaining, // 实际使用的时间（秒）
      timestamp: new Date().getTime()
    }
    
    this.setData({ showResult: true, result })
    
    // 如果用户已登录，保存答题记录到云端
    if (app.globalData.isLoggedIn) {
      this.saveQuizResult(result)
    }
  },

  /**
   * 保存答题结果
   */
  saveQuizResult: function (result) {
    // 模拟云函数调用，实际应调用云函数保存结果
    console.log('保存答题结果:', result)
  },

  /**
   * 查看详细结果
   */
  viewResult: function () {
    wx.navigateTo({
      url: `/packageQuiz/pages/quiz/result/result?quizId=${this.data.quizId}&score=${this.data.result.score}&passed=${this.data.result.passed}`
    })
  },

  /**
   * 重新答题
   */
  retryQuiz: function () {
    this.setData({
      currentQuestionIndex: 0,
      userAnswers: new Array(this.data.questions.length).fill(null),
      timeRemaining: 10 * 60,
      showResult: false,
      result: null,
      progress: 1 / this.data.questions.length * 100
    })
    
    wx.setNavigationBarTitle({
      title: `答题中 (1/${this.data.questions.length})`
    })
    
    this.startTimer()
  },

  /**
   * 返回题库列表
   */
  backToQuizList: function () {
    wx.navigateBack({
      delta: 2
    })
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    // 停止计时器
    if (this.data.timer) {
      clearInterval(this.data.timer)
    }
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {
    wx.stopPullDownRefresh()
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    return {
      title: `我正在参与肿瘤防治答题挑战！`,
      path: `/packageQuiz/pages/quiz/list/list`
    }
  }
})