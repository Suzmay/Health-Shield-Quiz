// packageQuiz/pages/quiz/list/list.js
const app = getApp()
const { calculateAllQuizPassRates, getQuizPlayedCount } = require('../../../../util/quizStats.js')
const quizListDataModule = require('../../../../mock/quiz_list.js')
const topicCategories = require('../../../../mock/topic_categories.js')

// 声明变量，稍后会从全局或本地导入
let quizListData = [];

// 尝试从全局获取mock数据，如果没有则使用备用方案
if (global && global.mockData && global.mockData.quizListData) {
  console.log('list.js: 使用全局mockData数据');
  quizListData = global.mockData.quizListData;
} else {
  console.warn('list.js: 全局mockData未找到');
  // 初始化空数组，稍后通过页面方法加载
  quizListData = [];
}

Page({

  /**
   * 页面的初始数据
   */
  data: {
    quizCategories: [
      { id: 'all', name: '全部题库' },
      ...topicCategories.getAllCategories()
    ],
    selectedCategory: 'all',
    quizList: [],
    filteredQuizList: [],
    loading: false,
    loadingText: '加载中...',
    answeredQuizzes: {} // 存储已作答的题目ID
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    console.log('list.js onLoad - 开始加载题库列表');
    
    // 从本地存储获取已作答的题目记录
    const answeredQuizzes = wx.getStorageSync('answeredQuizzes') || {}
    this.setData({
      answeredQuizzes
    })
    
    // 加载题库列表
    this.loadQuizList()
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 每次显示页面时刷新数据，确保已作答状态更新
    const answeredQuizzes = wx.getStorageSync('answeredQuizzes') || {}
    this.setData({
      answeredQuizzes
    })
    this.filterQuizList()
  },

  /**
   * 加载题库列表
   */
  loadQuizList() {
    console.log('list.js loadQuizList - 开始加载题库列表 - 使用新的JS模块');
    
    // 直接从全局mockData获取题库列表，无需模拟延迟
    try {
      // 从全局mockData或直接导入获取题库列表
      let quizListData = getApp().globalData.mockData?.quizListData || quizListDataModule || [];
      console.log('list.js loadQuizList - 成功加载题库数据，共', quizListData.length, '个题库');
      
      // 计算真实的通过率和答题人数
      const quizzesWithStats = calculateAllQuizPassRates(quizListData);
      
      // 为每个题目添加是否已作答的标记和成绩信息
      const quizListWithStatus = quizzesWithStats.map(quiz => {
        const isAnswered = this.data.answeredQuizzes[quiz._id] !== undefined
        const playedCount = getQuizPlayedCount(quiz._id)
        return Object.assign({}, quiz, {
          isAnswered: isAnswered,
          score: isAnswered ? this.data.answeredQuizzes[quiz._id].score : 0,
          playedCount: playedCount || 0,
          passRate: quiz.passRate || 0
        })
      })
      
      // 更新全局数据以保持一致性
      if (global && global.mockData) {
        global.mockData.lastLoadedQuizList = quizListWithStatus;
      }
      
      this.setData({
        quizList: quizListWithStatus,
        loading: false
      })
      
      // 过滤显示列表
      this.filterQuizList()
    } catch (error) {
      console.error('list.js loadQuizList - 加载题库数据失败:', error);
      this.setData({ loading: false });
    }
  },

  /**
   * 选择分类
   */
  selectCategory(e) {
    const categoryId = e.currentTarget.dataset.id
    this.setData({
      selectedCategory: categoryId
    })
    this.filterQuizList()
  },

  /**
   * 过滤题库列表
   */
  filterQuizList() {
    let filtered = this.data.quizList.slice()
    
    // 根据选中的分类过滤
    if (this.data.selectedCategory !== 'all') {
      filtered = filtered.filter(quiz => quiz.category === this.data.selectedCategory)
    }
    
    // 按是否已作答排序，未作答的排在前面
    filtered.sort((a, b) => {
      if (a.isAnswered && !b.isAnswered) return 1
      if (!a.isAnswered && b.isAnswered) return -1
      return 0
    })
    
    this.setData({
      filteredQuizList: filtered
    })
  },

  /**
   * 开始答题
   */
  startQuiz(e) {
    const quizId = e.currentTarget.dataset.id
    console.log(`list.js startQuiz - 跳转到答题页面: ${quizId}`);
    wx.navigateTo({
      url: `/packageQuiz/pages/quiz/play/play?quizId=${quizId}`
    })
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    this.loadQuizList()
    wx.stopPullDownRefresh()
  },

  /**
   * 停止事件冒泡
   */
  stopPropagation() {
    // 防止事件冒泡
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '肿瘤防治知识答题',
      path: '/packageQuiz/pages/quiz/list/list'
    }
  }
})