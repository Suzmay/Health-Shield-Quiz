// pages/profile/profile.js
const app = getApp();
const cloudUtil = require('../../util/cloud');
const { getUserStats } = require('../../utils/localUserStats.js');

Page({

  /**
   * 页面的初始数据
   */
  data: {
    userInfo: null,
    isLoggedIn: false,
    userStats: {
      totalQuestions: 0,
      correctAnswers: 0,
      totalScore: 0,
      level: 1,
      levelTitle: '新手小白',
      consecutiveDays: 0,
      totalCheckins: 0
    },
    hasCheckedToday: false,
    pointsToNextLevel: 0,
    progressPercentage: 0
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.checkLoginStatus();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    this.checkLoginStatus();
    
    // 加载本地用户统计数据
    this.loadLocalUserStats();
    
    // 更新tabBar选中状态
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 1
      })
    }
  },
  
  /**
   * 加载本地用户统计数据
   */
  loadLocalUserStats: function() {
    const localStats = getUserStats();
    
    // 更新页面显示的用户统计数据
    const userStats = this.data.userStats;
    this.setData({
      userStats: {
        ...userStats,
        totalQuestions: localStats.totalAttempts,
        correctAnswers: localStats.correctAnswers,
        totalScore: localStats.points
      }
    });
  },

  /**
   * 检查登录状态
   */
  checkLoginStatus: function() {
    try {
      if (app.globalData.isLoggedIn && app.globalData.userInfo) {
        this.setData({
          userInfo: app.globalData.userInfo,
          isLoggedIn: true,
          userStats: {
            totalQuestions: app.globalData.userInfo.totalQuestions || 0,
            correctAnswers: app.globalData.userInfo.correctAnswers || 0,
            totalScore: app.globalData.userInfo.score || 0,
            level: app.globalData.userInfo.level || 1
          }
        });
        // 从云函数获取最新的用户信息
        this.fetchUserInfo();
      } else {
        this.setData({
          userInfo: null,
          isLoggedIn: false
        });
      }
    } catch (e) {
      console.error('检查登录状态失败:', e);
    }
  },

  /**
   * 从云函数获取用户信息
   */
  fetchUserInfo: function() {
    if (!app.globalData.isLoggedIn) return;
    
    wx.showLoading({
      title: '加载中...',
    });
    
    // 获取用户基础信息
    app.getUserInfo()
      .then(userInfo => {
        // 获取游戏化系统信息
        return Promise.all([
          Promise.resolve(userInfo),
          this.fetchUserLevel(),
          this.fetchUserStats(),
          this.checkCheckinStatus()
        ]);
      })
      .then(([userInfo, levelInfo, statsInfo, checkinStatus]) => {
        wx.hideLoading();
        
        // 合并用户信息
        const mergedUserInfo = {
          ...userInfo,
          level: levelInfo.data?.level || 1,
          levelTitle: levelInfo.data?.levelTitle || '新手小白',
          points: levelInfo.data?.points || 0
        };
        
        this.setData({
          userInfo: mergedUserInfo,
          userStats: {
            totalQuestions: statsInfo.data?.totalQuestions || 0,
            correctAnswers: statsInfo.data?.totalCorrect || 0,
            totalScore: levelInfo.data?.points || 0,
            level: levelInfo.data?.level || 1,
            levelTitle: levelInfo.data?.levelTitle || '新手小白',
            consecutiveDays: checkinStatus.data?.consecutiveDays || 0,
            totalCheckins: checkinStatus.data?.totalCheckins || 0
          },
          hasCheckedToday: checkinStatus.data?.hasCheckedToday || false,
          pointsToNextLevel: levelInfo.data?.pointsToNextLevel || 0,
          progressPercentage: levelInfo.data?.progressPercentage || 0
        });
      })
      .catch(error => {
        wx.hideLoading();
        console.error('获取用户信息失败:', error);
        // 如果获取失败，保持使用本地缓存的数据
      });
  },
  
  /**
   * 获取用户等级信息
   */
  fetchUserLevel: function() {
    return cloudUtil.gameSystem.getUserLevel();
  },
  
  /**
   * 获取用户统计信息
   */
  fetchUserStats: function() {
    return cloudUtil.userStats.getUserStats();
  },
  
  /**
   * 检查签到状态
   */
  checkCheckinStatus: function() {
    // 这里调用签到云函数，但不实际进行签到操作，只是获取状态
    return cloudUtil.dailyCheckIn().catch(error => {
      console.error('检查签到状态失败:', error);
      return { data: { hasCheckedToday: false, consecutiveDays: 0, totalCheckins: 0 } };
    });
  },
  
  // 执行签到操作
  doCheckin: function() {
    if (!this.data.isLoggedIn) {
      this.navigateToLogin();
      return;
    }
    
    if (this.data.hasCheckedToday) {
      wx.showToast({
        title: '今日已签到',
        icon: 'none'
      });
      return;
    }
    
    wx.showLoading({
      title: '签到中...',
    });
    
    cloudUtil.dailyCheckIn()
      .then(res => {
        wx.hideLoading();
        if (res.code === 200) {
          wx.showToast({
            title: res.message,
            icon: 'success'
          });
          // 重新获取用户信息
          this.fetchUserInfo();
        }
      })
      .catch(error => {
        wx.hideLoading();
        console.error('签到失败:', error);
        wx.showToast({
          title: '签到失败',
          icon: 'none'
        });
      });
  },

  // 跳转到用户详情页面
  navigateToUserDetail: function() {
    if (!this.data.isLoggedIn) {
      this.navigateToLogin();
      return;
    }
    wx.navigateTo({
      url: '/pages/profile/user-detail/user-detail'
    });
  },

  // 跳转到答题记录页面
  navigateToQuizHistory: function() {
    if (!this.data.isLoggedIn) {
      this.navigateToLogin();
      return;
    }
    wx.navigateTo({
      url: '/packageQuiz/pages/quiz/history/history'
    });
  },

  // 跳转到收藏页面
  navigateToFavorites: function() {
    if (!this.data.isLoggedIn) {
      this.navigateToLogin();
      return;
    }
    wx.navigateTo({
      url: '/packageKnowledge/pages/knowledge/favorite/favorite'
    });
  },

  // 跳转到成就页面
  navigateToAchievements: function() {
    if (!this.data.isLoggedIn) {
      this.navigateToLogin();
      return;
    }
    wx.navigateTo({
      url: '/packageGame/pages/game/achievement/achievement'
    });
  },
  
  // 跳转到排行榜页面
  navigateToRanking: function() {
    if (!this.data.isLoggedIn) {
      this.navigateToLogin();
      return;
    }
    wx.navigateTo({
      url: '/packageGame/pages/game/ranking/ranking'
    });
  },
  
  // 跳转到学习统计页面
  navigateToStudyStats: function() {
    if (!this.data.isLoggedIn) {
      this.navigateToLogin();
      return;
    }
    wx.navigateTo({
      url: '/packageGame/pages/game/stats/stats'
    });
  },

  // 跳转到设置页面
  navigateToSettings: function() {
    wx.navigateTo({
      url: '/pages/profile/settings/settings'
    });
  },

  // 跳转到帮助中心
  navigateToHelp: function() {
    wx.navigateTo({
      url: '/pages/profile/help/help'
    });
  },

  // 跳转到关于我们
  navigateToAbout: function() {
    wx.navigateTo({
      url: '/pages/profile/about/about'
    });
  },

  // 跳转到登录页面
  navigateToLogin: function() {
    wx.navigateTo({
      url: '/pages/login/login'
    });
  },

  // 退出登录
  logout: function() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          // 使用app中的登出方法
          app.logout();
          this.setData({
            userInfo: null,
            isLoggedIn: false
          });
          
          // 显示提示
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          });
        }
      }
    });
  }
})