// pages/index/index.js
const { monitorPageLoad, monitorRequest, preloadImages, cacheManager, throttle } = require('../../utils/performance.js');
const { calculateAllQuizPassRates, getQuizPlayedCount } = require('../../util/quizStats.js');

const quizListData = require('../../mock/quiz_list.js');
const knowledgeData = require('../../mock/knowledge.js');

Page({

  /**
   * 页面的初始数据
   */
  data: {
    recommendQuizzes: [],
    knowledgeList: [],
    isLoading: false,
    loadingText: '加载中...',
    userInfo: null
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    // 开始页面加载性能监控
    monitorPageLoad.start('index');
    
    // 初始化页面
    this.setData({
      userInfo: wx.getStorageSync('userInfo')
    });
    
    // 显示加载提示
    this.setData({
      isLoading: true,
      loadingText: '正在加载内容...'
    });
    
    // 检查缓存数据
    const cachedData = cacheManager.get('indexPageData');
    if (cachedData) {
      // 使用缓存数据
      this.setData({
        recommendQuizzes: cachedData.recommendQuizzes,
        knowledgeList: cachedData.knowledgeList,
        isLoading: false
      });
      
      // 预加载图片
      this.preloadImages();
      
      // 结束性能监控
      monitorPageLoad.end('index');
      
      // 后台刷新数据
      setTimeout(() => {
        this.initData(true);
      }, 1000);
      
      return;
    }
    
    // 延迟加载数据，模拟网络请求
    setTimeout(() => {
      this.initData();
      this.setData({
        isLoading: false
      });
      
      // 结束性能监控
      monitorPageLoad.end('index');
    }, 500);
  },
  
  /**
   * 初始化页面数据
   */
  initData: function(isBackground = false) {
    // 开始请求性能监控
    monitorRequest.start('getIndexData');
    
    // 从mock文件读取题库与知识数据
    const answeredQuizzes = wx.getStorageSync('answeredQuizzes') || {};

    // 计算真实的通过率和答题人数
    const quizzesWithStats = calculateAllQuizPassRates(quizListData);
    
    const quizzesData = quizzesWithStats.map(item => {
      const answered = answeredQuizzes[item._id];
      const difficultyMap = { easy: '简单', medium: '中等', hard: '困难' };
      const playedCount = getQuizPlayedCount(item._id);
      
      return {
        id: item._id,
        title: item.title,
        questionCount: item.questionCount,
        difficulty: difficultyMap[item.difficulty] || item.difficulty,
        estimatedTime: item.estimatedTime,
        passRate: item.passRate, // 使用计算出的真实通过率
        playedCount: playedCount || 0, // 使用真实的答题人数
        isAnswered: !!answered,
        score: answered ? answered.score : 0,
        answeredAt: answered ? answered.timestamp : 0
      };
    });

    const unanswered = quizzesData.filter(q => !q.isAnswered);
    const answered = quizzesData
      .filter(q => q.isAnswered)
      .sort((a, b) => b.answeredAt - a.answeredAt);

    // 确保所有未作答题目优先显示，然后再显示已作答题目，并限制总共只显示3道题
    const recommendQuizzes = unanswered.concat(answered).slice(0, 3);

    const knowledgeList = knowledgeData.slice(0, 3).map(item => ({
      id: item._id,
      title: item.title,
      coverImage: item.coverImage || '/image/knowledge/default.png',
      summary: item.summary
    }));
    
    // 缓存数据（10分钟过期）
    const cacheData = {
      recommendQuizzes,
      knowledgeList,
      timestamp: Date.now()
    };
    cacheManager.set('indexPageData', cacheData, 600000);
    
    // 如果不是后台刷新，则更新UI
    if (!isBackground) {
      this.setData({
        recommendQuizzes,
        knowledgeList
      });
      
      // 预加载图片
      this.preloadImages();
    } else {
      // 后台刷新时，如果数据有更新，则静默更新
      const shouldUpdate = this.shouldUpdateData(cacheData);
      if (shouldUpdate) {
        this.setData({
          recommendQuizzes,
          knowledgeList
        });
      }
    }
    
    // 结束请求性能监控
    monitorRequest.end('getIndexData', true);
  },
  
  /**
   * 判断是否需要更新数据
   */
  shouldUpdateData: function(newData) {
    // 简单比较数据是否有变化
    const oldData = cacheManager.get('indexPageData');
    if (!oldData) return true;
    
    // 比较数据长度和内容
    const hasQuizChange = newData.recommendQuizzes.length !== oldData.recommendQuizzes.length ||
                         JSON.stringify(newData.recommendQuizzes) !== JSON.stringify(oldData.recommendQuizzes);
    
    const hasKnowledgeChange = newData.knowledgeList.length !== oldData.knowledgeList.length ||
                              JSON.stringify(newData.knowledgeList) !== JSON.stringify(oldData.knowledgeList);
    
    return hasQuizChange || hasKnowledgeChange;
  },
  
  /**
   * 预加载页面图片
   */
  preloadImages: function() {
    const { knowledgeList } = this.data;
    
    if (knowledgeList && knowledgeList.length > 0) {
      const imageUrls = knowledgeList.map(item => item && item.coverImage ? item.coverImage : null).filter(url => url);
      
      if (imageUrls.length > 0) {
        preloadImages(imageUrls, () => {
          console.log('首页图片预加载完成');
        });
      }
    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {
    
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    // 刷新用户信息
    this.setData({
      userInfo: wx.getStorageSync('userInfo')
    });
    
    // 更新tabBar选中状态
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 0
      })
    }
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: throttle(function() {
    // 刷新数据
    wx.showNavigationBarLoading();
    
    // 清除缓存，强制刷新
    cacheManager.remove('indexPageData');
    
    setTimeout(() => {
      this.initData();
      wx.hideNavigationBarLoading();
      wx.stopPullDownRefresh();
      
      // 显示刷新成功提示
      wx.showToast({
        title: '刷新成功',
        icon: 'success',
        duration: 1500
      });
    }, 800);
  }, 1000),

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {
    
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    return {
      title: '肿瘤防治知识答题',
      path: '/pages/index/index'
    }
  },

  // 跳转到答题列表页
  goToQuizList: function() {
    wx.navigateTo({
      url: '/packageQuiz/pages/quiz/list/list'
    });
  },

  // 跳转到知识列表页
  goToKnowledgeList: function() {
    wx.navigateTo({
      url: '/packageKnowledge/pages/knowledge/list/list'
    });
  },
  
  // 跳转到知识详情页
  goToKnowledgeDetail: function(e) {
    const knowledgeId = e.currentTarget.dataset.id;
    
    // 显示加载提示
    this.setData({
      isLoading: true,
      loadingText: '加载中...'
    });
    
    // 延迟跳转，模拟加载
    setTimeout(() => {
      wx.navigateTo({
        url: '/packageKnowledge/pages/knowledge/detail/detail?knowledgeId=' + knowledgeId,
        success: () => {
          this.setData({
            isLoading: false
          });
        }
      });
    }, 300);
  },

  // 跳转到实时对战匹配页
  goToBattleMatch: function() {
    // 检查登录状态
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo) {
      wx.showModal({
        title: '未登录提示',
        content: '参与实时对战需要先登录，是否立即登录？',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/login?redirect=/packageGame/pages/game/battle-match/battle-match'
            });
          }
        }
      });
      return;
    }
    
    wx.navigateTo({
      url: '/packageGame/pages/game/battle-match/battle-match'
    });
  },

  // 跳转到排行榜页
  goToRanking: function() {
    // 检查登录状态
    const app = getApp();
    const userInfo = wx.getStorageSync('userInfo');
    const isLoggedIn = app.globalData.isLoggedIn || !!userInfo;
    
    if (!isLoggedIn) {
      // 未登录，显示提示并跳转到登录页面
      wx.showModal({
        title: '提示',
        content: '查看排行榜需要先登录，是否立即登录？',
        showCancel: true,
        confirmText: '去登录',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/login?from=ranking'
            });
          }
        }
      });
      return;
    }
    
    // 已登录，跳转到排行榜页面
    wx.navigateTo({
      url: '/packageGame/pages/game/ranking/ranking'
    });
  },

  // 跳转到答题详情页
  goToQuizDetail: function(e) {
    const quizId = e.currentTarget.dataset.id;
    
    // 显示加载提示
    this.setData({
      isLoading: true,
      loadingText: '正在进入答题...'
    });
    
    // 延迟跳转，模拟加载
    setTimeout(() => {
      wx.navigateTo({
        url: '/packageQuiz/pages/quiz/detail/detail?quizId=' + quizId,
        success: () => {
          this.setData({
            isLoading: false
          });
        }
      });
    }, 300);
  },
  
  // 阻止冒泡事件
  stopPropagation: function() {
    // 阻止事件冒泡，避免点击加载遮罩时触发其他操作
  },
  
  /**
   * 页面卸载时清理
   */
  onUnload: function() {
    // 页面卸载时可以进行一些清理工作
  },
  

})