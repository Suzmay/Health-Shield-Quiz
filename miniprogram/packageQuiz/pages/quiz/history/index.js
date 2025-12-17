// pages/quiz/history/index.js
const app = getApp()
Page({
  /**
   * 页面的初始数据
   */
  data: {
    historyList: [],
    loading: true,
    hasMore: true,
    page: 1,
    pageSize: 10,
    isRefreshing: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function () {
    this.loadHistoryList()
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    // 如果是从其他页面返回，刷新历史记录
    if (this.data.historyList.length > 0) {
      this.refreshHistoryList()
    }
  },

  /**
   * 加载历史记录列表
   */
  loadHistoryList: function (isLoadMore = false) {
    if (!isLoadMore) {
      this.setData({ loading: true })
    }
    
    // 模拟数据，实际应从云函数获取
    const mockHistoryList = [
      {
        id: 'h1',
        quizId: '1',
        quizTitle: '肿瘤基础知识测验',
        score: 80,
        passed: true,
        correctCount: 8,
        totalQuestions: 10,
        timeUsed: 480, // 秒
        timestamp: Date.now() - 3600000 // 1小时前
      },
      {
        id: 'h2',
        quizId: '2',
        quizTitle: '肿瘤筛查与预防',
        score: 65,
        passed: true,
        correctCount: 13,
        totalQuestions: 20,
        timeUsed: 900,
        timestamp: Date.now() - 86400000 // 1天前
      },
      {
        id: 'h3',
        quizId: '1',
        quizTitle: '肿瘤基础知识测验',
        score: 50,
        passed: false,
        correctCount: 5,
        totalQuestions: 10,
        timeUsed: 540,
        timestamp: Date.now() - 172800000 // 2天前
      },
      {
        id: 'h4',
        quizId: '3',
        quizTitle: '肿瘤治疗新进展',
        score: 75,
        passed: true,
        correctCount: 15,
        totalQuestions: 20,
        timeUsed: 1020,
        timestamp: Date.now() - 259200000 // 3天前
      },
      {
        id: 'h5',
        quizId: '4',
        quizTitle: '癌症康复与护理',
        score: 90,
        passed: true,
        correctCount: 18,
        totalQuestions: 20,
        timeUsed: 840,
        timestamp: Date.now() - 604800000 // 1周前
      }
    ]
    
    // 模拟网络延迟
    setTimeout(() => {
      if (isLoadMore) {
        // 加载更多
        const newList = [...this.data.historyList, ...mockHistoryList]
        this.setData({
          historyList: newList,
          loading: false,
          hasMore: false, // 模拟没有更多数据
          isRefreshing: false
        })
      } else {
        // 初次加载或刷新
        this.setData({
          historyList: mockHistoryList,
          loading: false,
          hasMore: false,
          isRefreshing: false
        })
      }
    }, 1000)
  },

  /**
   * 刷新历史记录列表
   */
  refreshHistoryList: function () {
    this.setData({
      page: 1,
      hasMore: true,
      isRefreshing: true
    })
    this.loadHistoryList(false)
  },

  /**
   * 加载更多历史记录
   */
  loadMoreHistory: function () {
    if (!this.data.hasMore || this.data.loading) return
    
    this.setData({
      page: this.data.page + 1,
      loading: true
    })
    this.loadHistoryList(true)
  },

  /**
   * 格式化时间
   */
  formatTime: function (timestamp) {
    const now = Date.now()
    const diff = now - timestamp
    
    if (diff < 3600000) { // 小于1小时
      return `${Math.floor(diff / 60000)}分钟前`
    } else if (diff < 86400000) { // 小于1天
      return `${Math.floor(diff / 3600000)}小时前`
    } else if (diff < 604800000) { // 小于1周
      return `${Math.floor(diff / 86400000)}天前`
    } else {
      const date = new Date(timestamp)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    }
  },

  /**
   * 格式化答题用时
   */
  formatDuration: function (seconds) {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}分${secs}秒`
  },

  /**
   * 查看答题详情
   */
  viewHistoryDetail: function (e) {
    const { historyId } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/packageQuiz/pages/quiz/result/result?historyId=${historyId}`
    })
  },

  /**
   * 重新答题
   */
  retryQuiz: function (e) {
    const { quizId } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/packageQuiz/pages/quiz/play/play?quizId=${quizId}&startNew=true&lastIndex=0`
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
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {
    this.refreshHistoryList()
    wx.stopPullDownRefresh()
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {
    this.loadMoreHistory()
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    return {
      title: '肿瘤防治答题历史记录',
      path: '/packageQuiz/pages/quiz/history/history'
    }
  }
})