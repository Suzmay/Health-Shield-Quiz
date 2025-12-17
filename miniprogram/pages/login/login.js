// pages/login/login.js
const app = getApp();

Page({

  /**
   * 页面的初始数据
   */
  data: {
    username: '',
    password: '',
    showPassword: false,
    rememberMe: false,
    noticeMsg: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    // 检查是否有记住的用户名和密码
    const rememberedUser = wx.getStorageSync('rememberedUser');
    if (rememberedUser) {
      this.setData({
        username: rememberedUser.username,
        password: rememberedUser.password,
        rememberMe: true
      });
    }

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

  // 用户名输入事件
  onUsernameInput: function(e) {
    this.setData({
      username: e.detail.value
    });
  },

  // 密码输入事件
  onPasswordInput: function(e) {
    this.setData({
      password: e.detail.value
    });
  },

  // 切换密码可见性
  togglePasswordVisibility: function() {
    this.setData({
      showPassword: !this.data.showPassword
    });
  },

  // 切换记住我
  toggleRememberMe: function() {
    this.setData({
      rememberMe: !this.data.rememberMe
    });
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

  // 登录
  login: function() {
    const { username, password, rememberMe } = this.data;

    // 简单的表单验证
    if (!username.trim()) {
      this.showNotice('请输入用户名');
      return;
    }

    if (!password.trim()) {
      this.showNotice('请输入密码');
      return;
    }

    // 显示加载提示
    wx.showLoading({
      title: '登录中...',
    });

    // 使用app中定义的登录方法
    app.login('account', { username, password })
      .then(() => {
        wx.hideLoading();
        
        // 记住用户名和密码
        if (rememberMe) {
          wx.setStorageSync('rememberedUser', {
            username: username,
            password: password
          });
        } else {
          wx.removeStorageSync('rememberedUser');
        }

        this.showNotice('登录成功');

        // 延迟后跳转
        setTimeout(() => {
          // 检查是否有来源页面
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
  },

  // 跳转到注册页面
  navigateToRegister: function() {
    // 这里应该跳转到注册页面
    // 使用app中定义的注册方法
    const { username, password } = this.data;
    
    // 简单的表单验证
    if (!username.trim()) {
      this.showNotice('请输入用户名');
      return;
    }

    if (!password.trim()) {
      this.showNotice('请输入密码');
      return;
    }
    
    wx.showLoading({
      title: '注册中...',
    });
    
    app.register({ username, password })
      .then(() => {
        wx.hideLoading();
        this.showNotice('注册成功');
      })
      .catch(error => {
        wx.hideLoading();
        this.showNotice(error.message || '注册失败');
      });
  },

  // 跳转到忘记密码页面
  navigateToForgotPassword: function() {
    wx.showToast({
      title: '请联系管理员重置密码',
      icon: 'none'
    });
  }
})