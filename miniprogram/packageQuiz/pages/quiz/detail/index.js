// pages/quiz/detail/index.js
const app = getApp()
// 导入mock数据
const quizListData = require('../../../../mock/quiz_list.js')
Page({
  /**
   * 页面的初始数据
   */
  data: {
    quizId: '',
    quizDetail: null,
    loading: true,
    userProgress: null
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    if (options.quizId) {
      this.setData({ quizId: options.quizId })
      this.loadQuizDetail()
      this.loadUserProgress()
    }
  },

  /**
   * 加载题库详情
   */
  loadQuizDetail: function () {
    this.setData({ loading: true })
    
    // 使用mock数据
    const { quizId } = this.data
    // 从quizListData中根据_id查找对应的题库详情
    const quizDetail = quizListData.find(item => item._id === quizId)
    
    if (quizDetail) {
      // 格式转换，适配现有页面结构
      const formattedDetail = {
        id: quizDetail._id,
        title: quizDetail.title,
        description: quizDetail.description,
        category: this.mapCategory(quizDetail.category),
        questionCount: quizDetail.questionCount,
        difficulty: quizDetail.difficulty,
        coverImage: quizDetail.coverImage,
        passRate: quizDetail.passRate,
        playedCount: quizDetail.playedCount,
        topics: quizDetail.topics,
        estimatedTime: quizDetail.estimatedTime,
        createdAt: quizDetail.createTime,
        updatedAt: quizDetail.updateTime
      }
      
      setTimeout(() => {
        this.setData({
          quizDetail: formattedDetail,
          loading: false
        })
      }, 500)
    } else {
      // 未找到对应的题库
      setTimeout(() => {
        this.setData({
          quizDetail: null,
          loading: false
        })
      }, 500)
    }
  },

  /**
   * 加载用户进度
   */
  loadUserProgress: function () {
    // 检查用户是否登录
    if (!app.globalData.isLoggedIn) return
    
    // 模拟数据，实际应从云函数获取用户的答题进度
    // 这里仅作示例
    setTimeout(() => {
      // 随机模拟是否有未完成的进度
      const hasIncompleteProgress = Math.random() > 0.5
      
      if (hasIncompleteProgress) {
        this.setData({
          userProgress: {
            lastQuestionIndex: 3,
            totalQuestions: 10,
            startTime: new Date().getTime() - 5 * 60 * 1000, // 5分钟前开始
            canContinue: true
          }
        })
      }
    }, 800)
  },

  /**
   * 开始答题
   */
  startQuiz: function () {
    wx.navigateTo({
      url: `/packageQuiz/pages/quiz/play/play?quizId=${this.data.quizId}&startNew=true`
    })
  },

  /**
   * 继续答题
   */
  continueQuiz: function () {
    if (this.data.userProgress && this.data.userProgress.canContinue) {
      wx.navigateTo({
        url: `/packageQuiz/pages/quiz/play/play?quizId=${this.data.quizId}&continue=true&lastIndex=${this.data.userProgress.lastQuestionIndex}`
      })
    }
  },

  /**
   * 查看推荐的相关知识
   */
  viewRelatedKnowledge: function () {
    // 获取当前题库的分类作为知识分类
    const category = this.data.quizDetail?.category || 'all'
    
    wx.navigateTo({
      url: `/packageKnowledge/pages/knowledge/category/category?categoryId=${category}&quizId=${this.data.quizId}`
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  /**
   * 将mock数据中的category映射到现有分类系统
   */
  mapCategory: function (mockCategory) {
    const categoryMap = {
      'basics': 'common-knowledge',
      'prevention': 'cancer-prevention',
      'screening': 'diagnosis',
      'treatment': 'treatment',
      'advanced_treatment': 'treatment',
      'nutrition': 'survivorship',
      'psychology': 'survivorship',
      'specific_cancer': 'common-knowledge',
      'heredity': 'common-knowledge',
      'genetics': 'common-knowledge',
      'palliative': 'survivorship',
      'research': 'common-knowledge',
      'pediatric': 'common-knowledge',
      'survivorship': 'survivorship'
    }
    return categoryMap[mockCategory] || 'common-knowledge'
  },
  
  onReady: function () {
    // 设置页面标题
    if (this.data.quizDetail) {
      wx.setNavigationBarTitle({
        title: this.data.quizDetail.title
      })
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    return {
      title: `快来挑战${this.data.quizDetail?.title || '肿瘤防治答题'}！`,
      path: `/packageQuiz/pages/quiz/detail/detail?quizId=${this.data.quizId}`,
      imageUrl: this.data.quizDetail?.coverImage || '/image/share-cover.png'
    }
  }
})