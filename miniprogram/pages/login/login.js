// pages/login/login.js
const app = getApp();

Page({

  /**
   * 页面的初始数据
   */
  data: {
    noticeMsg: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    // 检查是否已登录
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      // 已登录则返回上一页或跳转到首页
      if (options.from) {
        wx.navigateBack();
      } else {
        wx.navigateTo({
          url: '/pages/index/index'
        });
      }
    }
  },

  // 显示提示信息
  showNotice: function(msg) {
    this.setData({
      noticeMsg: msg
    });
    setTimeout(() => {
      this.setData({
        noticeMsg: ''
      });
    }, 2000);
  },

  // 微信登录
  wechatLogin: function() {
    wx.showLoading({
      title: '正在授权...',
    });

    // 获取用户信息
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (userRes) => {
        // 调用wx.login获取code
        wx.login({
          success: (res) => {
            if (res.code) {
              // 使用app中定义的登录方法
              app.login('wechat', {
                code: res.code,
                userInfo: userRes.userInfo
              })
              .then(() => {
                wx.hideLoading();
                this.showNotice('登录成功');
                
                // 延迟后跳转
                setTimeout(() => {
                  const pages = getCurrentPages();
                  if (pages.length > 1) {
                    wx.navigateBack();
                  } else {
                    wx.switchTab({
                      url: '/pages/index/index'
                    });
                  }
                }, 1000);
              })
              .catch(error => {
                wx.hideLoading();
                this.showNotice(error.message || '登录失败');
              });
            } else {
              wx.hideLoading();
              this.showNotice('登录失败，请重试');
            }
          },
          fail: (err) => {
            wx.hideLoading();
            console.error('wx.login失败:', err);
            this.showNotice('登录失败，请重试');
          }
        });
      },
      fail: (err) => {
        wx.hideLoading();
        console.error('获取用户信息失败:', err);
        this.showNotice('授权失败，请重试');
      }
    });
  }
})