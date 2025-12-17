// pages/quiz/list/index.js
const app = getApp()
const quizListData = require('../../../../mock/quiz_list.js');
Page({
  /**
   * 页面的初始数据
   */
  data: {
    quizCategories: [{ id: 'all', name: '全部题库' }],
    selectedCategory: 'all',
    quizList: [],
    filteredQuizList: [],
    loading: false,
    page: 1,
    hasMore: true
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.loadQuizList()
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    // 页面显示时刷新数据
    if (this.data.selectedCategory !== 'all') {
      this.filterQuizList()
    }
  },

  /**
   * 加载题库列表
   */
  loadQuizList: function () {
    this.setData({ loading: true })
    
    const categoryNameMap = {
      basics: '基础科普',
      prevention: '癌症预防',
      screening: '早筛知识',
      treatment: '诊疗与治疗',
      nutrition: '营养康复',
      psychology: '心理支持',
      specific_cancer: '专项知识',
      heredity: '遗传基因',
      palliative: '安宁疗护',
      research: '科研进展',
      advanced_treatment: '前沿治疗',
      pediatric: '儿童肿瘤',
      survivorship: '生存管理',
      genetics: '遗传基因'
    }

    const mockQuizList = quizListData.map(item => ({
      id: item._id,
      title: item.title,
      description: item.description,
      category: item.category,
      categoryName: categoryNameMap[item.category] || '其他',
      questionCount: item.questionCount,
      difficulty: item.difficulty,
      coverImage: item.coverImage || '/image/quiz/default.png',
      passRate: item.passRate,
      playedCount: item.playedCount || 0,
      estimatedTime: item.estimatedTime
    }))

    // 生成分类列表
    const categorySet = Array.from(new Set(mockQuizList.map(q => q.category))).map(id => ({
      id,
      name: categoryNameMap[id] || '其他'
    }))
    const quizCategories = [{ id: 'all', name: '全部题库' }, ...categorySet]
    
    // 模拟网络延迟
    setTimeout(() => {
      this.setData({
        quizList: mockQuizList,
        filteredQuizList: mockQuizList,
        quizCategories,
        loading: false,
        hasMore: false
      })
    }, 800)
  },

  /**
   * 选择分类
   */
  selectCategory: function (e) {
    const categoryId = e.currentTarget.dataset.id
    this.setData({ selectedCategory: categoryId })
    this.filterQuizList()
  },

  filterQuizList: function () {
    const { selectedCategory, quizList } = this.data
    
    if (selectedCategory === 'all') {
      this.setData({ filteredQuizList: quizList })
    } else {
      const filtered = quizList.filter(item => item.category === selectedCategory)
      this.setData({ filteredQuizList: filtered })
    }
  },

  /**
   * 开始答题
   */
  startQuiz: function (e) {
    const quizId = e.currentTarget.dataset.id
    
    // 检查登录状态
    if (!app.globalData.isLoggedIn) {
      wx.showModal({
        title: '请先登录',
        content: '开始答题前需要先登录账号',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/login'
            })
          }
        }
      })
      return
    }
    
    // 跳转到答题详情页
    wx.navigateTo({
      url: `/packageQuiz/pages/quiz/detail/detail?quizId=${quizId}`
    })
  },

  /**
   * 查看历史记录
   */
  viewHistory: function () {
    // 检查登录状态
    if (!app.globalData.isLoggedIn) {
      wx.showModal({
        title: '请先登录',
        content: '查看历史记录前需要先登录账号',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/login'
            })
          }
        }
      })
      return
    }
    
    wx.navigateTo({
      url: '/packageQuiz/pages/quiz/history/history'
    })
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {
    this.setData({ page: 1, hasMore: true })
    this.loadQuizList()
    wx.stopPullDownRefresh()
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {
    if (this.data.hasMore && !this.data.loading) {
      // 加载更多数据
      this.setData({ page: this.data.page + 1 })
      this.loadQuizList()
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    return {
      title: '肿瘤防治答题',
      path: '/packageQuiz/pages/quiz/list/list',
      imageUrl: '/image/share-cover.png'
    }
  }
})