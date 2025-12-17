// packageKnowledge/pages/knowledge/list/list.js

const knowledgeListData = require('../../../../mock/knowledge.js');

Page({

  /**
   * 页面的初始数据
   */
  data: {
    knowledgeList: [],
    loading: false,
    loadingText: '加载中...'
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.loadKnowledgeList();
  },

  /**
   * 加载知识列表
   */
  loadKnowledgeList() {
    this.setData({
      loading: true,
      loadingText: '加载知识列表中...'
    });
    
    // 使用mock数据，模拟网络请求延迟
    setTimeout(() => {
      const mappedList = knowledgeListData.map(item => ({
        id: item._id,
        title: item.title,
        summary: item.summary,
        coverImage: item.coverImage || '/image/knowledge/default.png',
        category: item.category
      }));

      this.setData({
        knowledgeList: mappedList,
        loading: false
      });
    }, 500);
  },

  /**
   * 跳转到知识详情页
   */
  goToKnowledgeDetail(e) {
    const knowledgeId = e.currentTarget.dataset.id;
    
    // 显示加载提示
    this.setData({
      loading: true,
      loadingText: '加载中...'
    });
    
    // 延迟跳转，模拟加载
    setTimeout(() => {
      wx.navigateTo({
        url: `/packageKnowledge/pages/knowledge/detail/detail?knowledgeId=${knowledgeId}`,
        success: () => {
          this.setData({
            loading: false
          });
        }
      });
    }, 300);
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    this.loadKnowledgeList();
    wx.stopPullDownRefresh();
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    // 可以在这里实现加载更多功能
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '肿瘤防治知识文章',
      path: '/packageKnowledge/pages/knowledge/list/list'
    };
  }
});