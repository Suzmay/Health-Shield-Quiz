// pages/knowledge-list/knowledge-list.js
Page({
  onLoad: function() {
    // 重定向到子包中的知识列表页面
    wx.navigateTo({
      url: '/packageKnowledge/pages/knowledge/list/list'
    })
  }
})