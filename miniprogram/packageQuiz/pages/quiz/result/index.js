// pages/quiz/result/index.js
const app = getApp()
Page({
  /**
   * 页面的初始数据
   */
  data: {
    quizId: '',
    score: 0,
    passed: false,
    quizInfo: null,
    resultDetails: [],
    currentQuestionIndex: 0,
    showExplanation: false,
    loading: true,
    totalQuestions: 0,
    correctCount: 0,
    wrongCount: 0,
    skippedCount: 0,
    timeUsed: 0,
    isReviewMode: false,
    encouragement: {
      title: '',
      content: '',
      icon: '',
      color: ''
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    if (options.quizId) {
      this.setData({
        quizId: options.quizId,
        score: parseInt(options.score || 0),
        passed: options.passed === 'true'
      })
      this.loadResultDetails()
    } else if (options.historyId) {
      // 从历史记录查看
      this.setData({
        isReviewMode: true
      })
      this.loadHistoryResult(options.historyId)
    }
  },

  /**
   * 加载答题结果详情
   */
  loadResultDetails: function () {
    this.setData({ loading: true })
    const latest = wx.getStorageSync(`lastQuizResult_${this.data.quizId}`)

    if (!latest) {
      wx.showToast({ title: '暂无最新成绩', icon: 'none' })
      this.setData({ loading: false })
      return
    }

    const skippedCount = (latest.details || []).filter(item => !item.userAnswer || item.userAnswer.length === 0).length
    const wrongCount = latest.totalQuestions - latest.correctCount

    this.setData({
      resultDetails: latest.details || [],
      quizInfo: {
        title: latest.title || '答题结果',
        totalQuestions: latest.totalQuestions,
        correctCount: latest.correctCount,
        timeUsed: latest.timeUsed
      },
      loading: false,
      totalQuestions: latest.totalQuestions,
      correctCount: latest.correctCount,
      wrongCount,
      skippedCount,
      timeUsed: latest.timeUsed,
      score: latest.score,
      passed: latest.passed,
      encouragement: this.generateEncouragement(latest.score)
    })
  },

  /**
   * 加载历史答题结果
   */
  loadHistoryResult: function (historyId) {
    this.setData({ loading: true })
    
    // 模拟从云端加载历史记录
    setTimeout(() => {
      // 复用相同的模拟数据
      this.loadResultDetails()
      
      // 标记为历史记录模式
      this.setData({
        isReviewMode: true
      })
    }, 1000)
  },

  /**
   * 格式化时间
   */
  formatTime: function (seconds) {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}分${secs}秒`
  },

  /**
   * 切换查看解析
   */
  toggleExplanation: function () {
    this.setData({
      showExplanation: !this.data.showExplanation
    })
  },

  /**
   * 切换到指定题目
   */
  switchToQuestion: function (e) {
    const { index } = e.currentTarget.dataset
    this.setData({
      currentQuestionIndex: index,
      showExplanation: false
    })
  },

  /**
   * 查看上一题
   */
  prevQuestion: function () {
    if (this.data.currentQuestionIndex > 0) {
      this.setData({
        currentQuestionIndex: this.data.currentQuestionIndex - 1,
        showExplanation: false
      })
    }
  },

  /**
   * 查看下一题
   */
  nextQuestion: function () {
    if (this.data.currentQuestionIndex < this.data.resultDetails.length - 1) {
      this.setData({
        currentQuestionIndex: this.data.currentQuestionIndex + 1,
        showExplanation: false
      })
    }
  },

  /**
   * 重新答题
   */
  retryQuiz: function () {
    wx.navigateTo({
      url: `/packageQuiz/pages/quiz/play/play?quizId=${this.data.quizId}&startNew=true&lastIndex=0`
    })
  },

  /**
   * 返回题库详情
   */
  backToQuizDetail: function () {
    wx.navigateTo({
      url: `/packageQuiz/pages/quiz/detail/detail?quizId=${this.data.quizId}`
    })
  },

  /**
   * 返回答题列表
   */
  backToQuizList: function () {
    wx.navigateTo({
      url: '/packageQuiz/pages/quiz/list/list'
    })
  },

  /**
   * 查看相关知识
   */
  viewRelatedKnowledge: function () {
    wx.showModal({
      title: '查看相关知识',
      content: '即将跳转到肿瘤基础知识学习页面',
      success: (res) => {
        if (res.confirm) {
          wx.navigateTo({
            url: '/packageLearning/pages/knowledge/detail?category=tumor&topic=basic'
          })
        }
      }
    })
  },

  /**
   * 根据分数生成不同的鼓励语
   */
  generateEncouragement: function (score) {
    if (score >= 90) {
      return {
        title: '🎉 优秀！',
        content: '您的肿瘤知识掌握得非常扎实，继续保持！',
        icon: '🏆',
        color: '#ff6b6b'
      }
    } else if (score >= 80) {
      return {
        title: '👏 很棒！',
        content: '您的表现非常出色，对肿瘤防治知识有很好的理解！',
        icon: '🌟',
        color: '#4ecdc4'
      }
    } else if (score >= 70) {
      return {
        title: '💪 良好！',
        content: '您已经掌握了基本的肿瘤防治知识，可以继续深入学习！',
        icon: '✨',
        color: '#45b7d1'
      }
    } else if (score >= 60) {
      return {
        title: '👍 及格！',
        content: '您已了解肿瘤防治的基础要点，建议再复习巩固一下！',
        icon: '📚',
        color: '#f7dc6f'
      }
    } else {
      return {
        title: '💡 再接再厉！',
        content: '这些肿瘤防治知识对健康很重要，建议多了解一些相关内容！',
        icon: '🌟',
        color: '#95a5a6'
      }
    }
  },

  /**
   * 返回首页
   */
  backToHome: function () {
    wx.switchTab({
      url: '/pages/index/index'
    })
  },

  /**
   * 分享结果
   */
  shareResult: function () {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    })
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {
    this.loadResultDetails()
    wx.stopPullDownRefresh()
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    return {
      title: `我在肿瘤防治答题中获得了${this.data.score}分！快来挑战吧！`,
      path: `/packageQuiz/pages/quiz/list/list`,
      imageUrl: '/images/share-result.png'
    }
  }
})