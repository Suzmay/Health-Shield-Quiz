// pages/terms/terms.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    termsDate: '2024年7月10日'
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 可以从options中获取参数，如返回页面的路径
    this.setData({
      returnPath: options.returnPath || '/pages/index/index'
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    wx.setNavigationBarTitle({
      title: '用户协议',
    })
  },

  /**
   * 返回上一页
   */
  navigateBack() {
    wx.navigateBack()
  },

  /**
   * 返回首页
   */
  goToHome() {
    wx.switchTab({
      url: '/pages/index/index',
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '肿瘤防治答题 - 用户协议',
      path: '/pages/terms/terms',
      imageUrl: '/image/share_cover.png'
    }
  }
})