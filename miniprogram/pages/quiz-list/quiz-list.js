// pages/quiz-list/quiz-list.js
Page({
  onLoad: function() {
    // 重定向到子包中的答题列表页面
    wx.navigateTo({
      url: '/packageQuiz/pages/quiz/list/list'
    })
  }
})