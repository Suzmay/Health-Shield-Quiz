// packageKnowledge/pages/knowledge/detail/detail.js

const knowledgeData = require('../../../../mock/knowledge.js');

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
    const knowledgeId = options.knowledgeId || 'default';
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
      }
    }, 800);
  },

  /**
   * 切换收藏状态
   */
  toggleFavorite() {
    if (!this.data.knowledgeDetail) return;
    
    let favorites = wx.getStorageSync('knowledgeFavorites') || [];
    const knowledgeId = this.data.knowledgeDetail.id;
    
    if (this.data.isFavorite) {
      // 取消收藏
      favorites = favorites.filter(id => id !== knowledgeId);
    } else {
      // 添加收藏
      favorites.push(knowledgeId);
    }
    
    wx.setStorageSync('knowledgeFavorites', favorites);
    
    this.setData({
      isFavorite: !this.data.isFavorite,
      'knowledgeDetail.likeCount': this.data.isFavorite 
        ? this.data.knowledgeDetail.likeCount - 1 
        : this.data.knowledgeDetail.likeCount + 1
    });
    
    wx.showToast({
      title: this.data.isFavorite ? '已取消收藏' : '收藏成功',
      icon: 'success',
      duration: 1500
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
   * 返回上一页
   */
  goBack() {
    wx.navigateBack();
  }
});