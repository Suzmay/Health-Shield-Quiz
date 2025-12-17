// packageQuiz/pages/quiz/result/result.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    quizId: '',
    score: 0,
    passed: false,
    correctCount: 0,
    totalQuestions: 0,
    quizTitle: '',
    quizDetails: [],
    loading: true
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    console.log('Result page loaded with options:', options);
    const { quizId, score, passed } = options;
    
    // 设置初始数据
    this.setData({
      quizId: quizId || '',
      score: parseInt(score) || 0,
      passed: passed === 'true' || false
    });
    
    // 加载详细结果
    this.loadQuizResult();
  },

  /**
   * 加载测验结果详情
   */
  loadQuizResult() {
    try {
      // 从本地存储获取结果详情
      const resultKey = `lastQuizResult_${this.data.quizId}`;
      const resultData = wx.getStorageSync(resultKey);
      
      console.log('从存储中加载的结果数据:', resultData);
      
      if (resultData) {
        // 更新页面数据
        this.setData({
          quizTitle: resultData.title || '答题结果',
          correctCount: resultData.correctCount || 0,
          totalQuestions: resultData.totalQuestions || 0,
          quizDetails: resultData.details || [],
          loading: false
        });
      } else {
        // 没有找到结果数据
        console.error('未找到答题结果数据');
        this.setData({
          loading: false,
          quizTitle: '答题结果',
          quizDetails: []
        });
      }
    } catch (error) {
      console.error('加载答题结果时出错:', error);
      this.setData({ loading: false });
      wx.showToast({
        title: '加载结果失败',
        icon: 'none'
      });
    }
  },

  /**
   * 返回测验列表
   */
  backToQuizList() {
    wx.navigateTo({
      url: '/packageQuiz/pages/quiz/list/list'
    });
  },

  /**
   * 重新答题
   */
  retryQuiz() {
    wx.redirectTo({
      url: `/packageQuiz/pages/quiz/play/play?quizId=${this.data.quizId}`
    });
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    const { score, quizTitle } = this.data;
    return {
      title: `${quizTitle} - 得分: ${score}分`,
      path: `/packageQuiz/pages/quiz/result/result?quizId=${this.data.quizId}&score=${score}&passed=${this.data.passed}`
    };
  }
})