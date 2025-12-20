// packageKnowledge/pages/knowledge/detail/detail.js

const knowledgeData = require('../../../../mock/knowledge.js');
const { readArticle } = require('../../../../utils/localUserStats.js');

Page({

  /**
   * 页面的初始数据
   */
  data: {
    knowledgeDetail: null,
    loading: true,
    loadingText: '加载文章中...',
    isFavorite: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const knowledgeId = options.id || options.knowledgeId || 'default';
    this.loadKnowledgeDetail(knowledgeId);
  },

  /**
   * 加载知识详情
   */
  loadKnowledgeDetail(knowledgeId) {
    this.setData({
      loading: true,
      loadingText: '加载文章中...'
    });
    
    // 模拟网络请求延迟
    setTimeout(() => {
      const matched = knowledgeData.find(item => item._id === knowledgeId);
      const knowledgeDetail = matched ? {
        id: matched._id,
        title: matched.title,
        coverImage: matched.coverImage || '/image/knowledge/default.png',
        publishDate: matched.publishDate,
        readCount: matched.viewCount || 0,
        likeCount: matched.favoriteCount || 0,
        content: matched.content
      } : null;

      const favorites = wx.getStorageSync('knowledgeFavorites') || [];
      const isFavorite = favorites.includes(knowledgeId);
      
      this.setData({
        knowledgeDetail,
        loading: false,
        isFavorite
      });
      
      if (knowledgeDetail) {
        knowledgeDetail.readCount += 1;
        
        // 处理首次阅读加分逻辑
        this.handleFirstTimeReading(knowledgeId);
      }
    }, 800);
  },

  /**
   * 切换收藏状态
   */
  toggleFavorite(e) {
    // 阻止事件冒泡
    if (e && typeof e.stopPropagation === 'function') {
      e.stopPropagation();
    }
    
    if (!this.data.knowledgeDetail) return;
    
    const isFavorite = this.data.isFavorite;
    const knowledgeId = this.data.knowledgeDetail.id;
    
    // 立即更新UI状态
    this.setData({
      isFavorite: !isFavorite,
      'knowledgeDetail.likeCount': isFavorite 
        ? this.data.knowledgeDetail.likeCount - 1 
        : this.data.knowledgeDetail.likeCount + 1
    });
    
    // 显示操作提示
    wx.showToast({
      title: isFavorite ? '已取消收藏' : '收藏成功',
      icon: 'success',
      duration: 2000
    });
    
    // 保存到本地存储
    try {
      let favorites = wx.getStorageSync('knowledgeFavorites') || [];
      if (isFavorite) {
        // 取消收藏：从数组中移除
        favorites = favorites.filter(id => id !== knowledgeId);
      } else {
        // 添加收藏：添加到数组中
        if (!favorites.includes(knowledgeId)) {
          favorites.push(knowledgeId);
        }
      }
      wx.setStorageSync('knowledgeFavorites', favorites);
    } catch (e) {
      console.error('本地存储收藏状态失败:', e);
      // 如果存储失败，恢复原状态
      this.setData({
        isFavorite: isFavorite,
        'knowledgeDetail.likeCount': isFavorite 
          ? this.data.knowledgeDetail.likeCount + 1 
          : this.data.knowledgeDetail.likeCount - 1
      });
    }
  },

  /**
   * 点击分享按钮
   */
  onShareTap(e) {
    // 阻止事件冒泡
    if (e && typeof e.stopPropagation === 'function') {
      e.stopPropagation();
    }
    
    // 检查登录状态
    const app = getApp();
    const userInfo = wx.getStorageSync('userInfo');
    const isLoggedIn = app.globalData.isLoggedIn || !!userInfo;
    
    if (!isLoggedIn) {
      // 未登录，跳转到登录页面
      wx.showModal({
        title: '提示',
        content: '请先登录后再分享',
        showCancel: true,
        confirmText: '去登录',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/login?from=knowledge'
            });
          }
        }
      });
      return;
    }
    
    // 已登录，提示用户使用右上角菜单分享
    // 注意：微信小程序无法程序化触发分享弹窗，只能通过用户点击右上角菜单或open-type="share"的button
    wx.showToast({
      title: '请点击右上角菜单分享',
      icon: 'none',
      duration: 2000
    });
  },

  /**
   * 分享文章
   */
  onShareAppMessage() {
    if (!this.data.knowledgeDetail) {
      return {
        title: '肿瘤防治知识',
        path: '/pages/index/index'
      };
    }
    
    return {
      title: this.data.knowledgeDetail.title,
      path: `/packageKnowledge/pages/knowledge/detail/detail?knowledgeId=${this.data.knowledgeDetail.id}`,
      imageUrl: this.data.knowledgeDetail.coverImage
    };
  },

  /**
   * 处理首次阅读加分逻辑
   */
  handleFirstTimeReading(knowledgeId) {
    // 获取已阅读文章记录
    let readArticles = wx.getStorageSync('readArticles') || [];
    
    // 检查是否已阅读过该文章
    if (!readArticles.includes(knowledgeId)) {
      // 首次阅读，添加3分
      readArticle();
      
      // 将文章ID添加到已阅读列表
      readArticles.push(knowledgeId);
      wx.setStorageSync('readArticles', readArticles);
      
      // 显示首次阅读奖励提示
      wx.showToast({
        title: '首次阅读获得3分',
        icon: 'success',
        duration: 2000
      });
    }
  },

});