// packageQuiz/pages/quiz/detail/detail.js
const quizListData = require('../../../../mock/quiz_list.js');

Page({
  data: {
    quizId: '',
    quizInfo: null,
    loading: true,
    loadingText: '加载题目详情...',
    lastScore: null
  },

  onLoad(options) {
    const quizId = options.quizId;
    if (!quizId) {
      wx.showToast({ title: '未找到题目', icon: 'none' });
      return;
    }
    this.setData({ quizId });
    this.loadQuizInfo(quizId);
  },

  loadQuizInfo(quizId) {
    this.setData({ loading: true, loadingText: '加载题目详情...' });
    const difficultyMap = { easy: '简单', medium: '中等', hard: '困难' };
    
    // 优先使用更新后的quiz_list数据
    const updatedQuizList = wx.getStorageSync('updatedQuizList') || quizListData;
    const quiz = updatedQuizList.find(item => item._id === quizId);
    const answered = wx.getStorageSync('answeredQuizzes') || {};
    const answeredInfo = answered[quizId];

    if (!quiz) {
      wx.showToast({ title: '题目不存在', icon: 'none' });
      this.setData({ loading: false });
      return;
    }

    const quizInfo = {
      id: quiz._id,
      title: quiz.title,
      description: quiz.description,
      difficulty: difficultyMap[quiz.difficulty] || quiz.difficulty,
      questionCount: quiz.questionCount,
      estimatedTime: quiz.estimatedTime,
      passRate: quiz.passRate || 100,
      playedCount: quiz.playedCount || 0,
      coverImage: quiz.coverImage || '/image/quiz/default.png'
    };

    this.setData({
      quizInfo,
      loading: false,
      lastScore: answeredInfo ? answeredInfo.score : null
    });
  },

  startQuiz() {
    if (!this.data.quizInfo) return;
    wx.navigateTo({
      url: `/packageQuiz/pages/quiz/play/play?quizId=${this.data.quizInfo.id}`
    });
  },

  onShareAppMessage() {
    if (!this.data.quizInfo) {
      return { title: '肿瘤防治答题', path: '/pages/index/index' };
    }
    return {
      title: this.data.quizInfo.title,
      path: `/packageQuiz/pages/quiz/detail/detail?quizId=${this.data.quizInfo.id}`,
      imageUrl: this.data.quizInfo.coverImage
    };
  }
});