// packageKnowledge/pages/knowledge/list/index.js
Page({
  data: {
    knowledgeList: [], // 知识列表数据
    categories: [], // 分类列表
    selectedCategory: 'all', // 当前选中的分类
    searchQuery: '', // 搜索关键词
    isLoading: true, // 加载状态
    hasMore: true, // 是否有更多数据
    page: 1, // 当前页码
    pageSize: 10, // 每页数量
    favoriteMap: {} // 收藏状态映射
  },

  onLoad: function() {
    this.loadCategories();
    this.loadKnowledgeList();
    this.loadFavoriteStatus();
  },

  onShow: function() {
    // 页面显示时更新收藏状态
    this.loadFavoriteStatus();
  },

  onPullDownRefresh: function() {
    // 下拉刷新
    this.setData({
      page: 1,
      knowledgeList: [],
      hasMore: true
    });
    this.loadKnowledgeList(() => {
      wx.stopPullDownRefresh();
    });
  },

  onReachBottom: function() {
    // 上拉加载更多
    if (this.data.hasMore && !this.data.isLoading) {
      this.loadMoreKnowledge();
    }
  },

  // 加载分类列表
  loadCategories: function() {
    // 模拟分类数据，实际应该从云数据库获取
    const mockCategories = [
      { id: 'all', name: '全部' },
      { id: 'prevention', name: '肿瘤预防' },
      { id: 'diagnosis', name: '肿瘤诊断' },
      { id: 'treatment', name: '肿瘤治疗' },
      { id: 'rehabilitation', name: '康复护理' },
      { id: 'psychology', name: '心理支持' }
    ];
    
    this.setData({ categories: mockCategories });
    
    // 实际的云函数调用方式
    /*
    wx.cloud.callFunction({
      name: 'getKnowledgeCategories',
      success: res => {
        this.setData({ categories: [{ id: 'all', name: '全部' }, ...res.result.data] });
      },
      fail: err => {
        console.error('获取分类失败:', err);
        wx.showToast({ title: '获取分类失败', icon: 'none' });
      }
    });
    */
  },

  // 加载知识列表
  loadKnowledgeList: function(callback) {
    this.setData({ isLoading: true });
    
    // 模拟知识数据，实际应该从云数据库获取
    const mockKnowledgeList = [
      {
        id: '1',
        title: '癌症早期筛查的重要性',
        summary: '定期进行癌症筛查可以早期发现癌症，提高治愈率。本文介绍了常见癌症的筛查方法和建议。',
        category: 'diagnosis',
        coverImage: 'https://example.com/screening.jpg',
        viewCount: 1258,
        favoriteCount: 326,
        publishDate: '2023-04-15'
      },
      {
        id: '2',
        title: '健康生活方式预防癌症',
        summary: '通过调整饮食、增加运动、戒烟限酒等健康生活方式，可以有效降低癌症风险。',
        category: 'prevention',
        coverImage: 'https://example.com/healthy_lifestyle.jpg',
        viewCount: 2145,
        favoriteCount: 532,
        publishDate: '2023-05-20'
      },
      {
        id: '3',
        title: '放疗与化疗的区别与选择',
        summary: '放疗和化疗是癌症治疗的两种主要方式，本文详细介绍了它们的原理、适用范围和副作用管理。',
        category: 'treatment',
        coverImage: 'https://example.com/treatment.jpg',
        viewCount: 1879,
        favoriteCount: 412,
        publishDate: '2023-06-10'
      },
      {
        id: '4',
        title: '癌症患者的营养支持',
        summary: '合理的营养摄入对癌症患者的治疗效果和生活质量至关重要，本文提供了实用的营养建议。',
        category: 'rehabilitation',
        coverImage: 'https://example.com/nutrition.jpg',
        viewCount: 1567,
        favoriteCount: 389,
        publishDate: '2023-07-05'
      },
      {
        id: '5',
        title: '癌症患者的心理调适',
        summary: '面对癌症诊断，心理调适同样重要。本文介绍了心理支持的方法和资源。',
        category: 'psychology',
        coverImage: 'https://example.com/psychology.jpg',
        viewCount: 1432,
        favoriteCount: 456,
        publishDate: '2023-08-18'
      }
    ];
    
    // 模拟加载延迟
    setTimeout(() => {
      this.setData({
        knowledgeList: mockKnowledgeList,
        isLoading: false
      });
      callback && callback();
    }, 1000);
    
    // 实际的云函数调用方式
    /*
    wx.cloud.callFunction({
      name: 'getKnowledgeList',
      data: {
        category: this.data.selectedCategory !== 'all' ? this.data.selectedCategory : '',
        keyword: this.data.searchQuery,
        page: this.data.page,
        pageSize: this.data.pageSize
      },
      success: res => {
        const newList = res.result.data;
        const hasMore = newList.length === this.data.pageSize;
        
        this.setData({
          knowledgeList: this.data.page === 1 ? newList : [...this.data.knowledgeList, ...newList],
          hasMore: hasMore,
          isLoading: false
        });
      },
      fail: err => {
        console.error('获取知识列表失败:', err);
        wx.showToast({ title: '获取失败', icon: 'none' });
        this.setData({ isLoading: false });
      },
      complete: () => {
        callback && callback();
      }
    });
    */
  },

  // 加载更多知识
  loadMoreKnowledge: function() {
    this.setData({ page: this.data.page + 1 });
    this.loadKnowledgeList();
  },

  // 加载收藏状态
  loadFavoriteStatus: function() {
    try {
      // 从本地存储获取收藏状态
      const favorites = wx.getStorageSync('knowledgeFavorites') || [];
      const favoriteMap = {};
      
      // 将收藏ID数组转换为映射对象
      favorites.forEach(id => {
        favoriteMap[id] = true;
      });
      
      this.setData({ favoriteMap });
    } catch (e) {
      console.error('读取收藏状态失败:', e);
      // 如果读取失败，使用空对象
      this.setData({ favoriteMap: {} });
    }
    
    // 实际的云函数调用方式可以保留，用于真实项目环境
    /*
    wx.cloud.callFunction({
      name: 'getUserFavorites',
      data: { type: 'knowledge' },
      success: res => {
        const favoriteMap = {};
        res.result.data.forEach(item => {
          favoriteMap[item.knowledgeId] = true;
        });
        this.setData({ favoriteMap });
      }
    });
    */
  },

  // 切换分类
  onCategoryChange: function(e) {
    const categoryId = e.currentTarget.dataset.id;
    this.setData({
      selectedCategory: categoryId,
      page: 1,
      knowledgeList: [],
      hasMore: true
    });
    this.loadKnowledgeList();
  },

  // 搜索输入
  onSearchInput: function(e) {
    this.setData({ searchQuery: e.detail.value });
  },

  // 执行搜索
  onSearch: function() {
    this.setData({
      page: 1,
      knowledgeList: [],
      hasMore: true
    });
    this.loadKnowledgeList();
  },

  // 清除搜索
  onClearSearch: function() {
    this.setData({
      searchQuery: '',
      page: 1,
      knowledgeList: [],
      hasMore: true
    });
    this.loadKnowledgeList();
  },

  // 点击知识项
  onKnowledgeItemTap: function(e) {
    const knowledgeId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/packageKnowledge/pages/knowledge/detail/detail?id=${knowledgeId}`
    });
  },

  // 点击收藏/取消收藏
  onFavoriteToggle: function(e) {
    // 阻止事件冒泡，避免触发父元素的点击事件
    if (e) {
      e.stopPropagation();
    }
    
    const knowledgeId = e.currentTarget.dataset.id;
    const isFavorite = this.data.favoriteMap[knowledgeId];
    const favoriteMap = { ...this.data.favoriteMap };
    
    // 立即更新UI状态，实现即时反馈
    favoriteMap[knowledgeId] = !isFavorite;
    this.setData({ favoriteMap });
    
    // 显示操作提示
    wx.showToast({
      title: isFavorite ? '已取消收藏' : '收藏成功',
      icon: 'success',
      duration: 2000
    });
    
    // 保存到本地存储，实现持久化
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
    } catch (err) {
      console.error('本地存储收藏状态失败:', err);
      // 如果存储失败，恢复原状态
      favoriteMap[knowledgeId] = isFavorite;
      this.setData({ favoriteMap });
    }
    
    // 实际的云函数调用方式可以保留，用于真实项目环境
    /*
    wx.cloud.callFunction({
      name: isFavorite ? 'cancelFavorite' : 'addFavorite',
      data: {
        knowledgeId: knowledgeId,
        type: 'knowledge'
      },
      fail: err => {
        console.error('收藏操作失败:', err);
        // 可以选择在云端失败时是否回滚UI状态
        favoriteMap[knowledgeId] = isFavorite;
        this.setData({ favoriteMap });
      }
    });
    */
  },

  // 跳转到分类页面
  onCategoriesTap: function() {
    wx.navigateTo({
      url: '/packageKnowledge/pages/knowledge/category/category'
    });
  },

  // 跳转到收藏页面
  onFavoritesTap: function() {
    wx.navigateTo({
      url: '/packageKnowledge/pages/knowledge/favorite/favorite'
    });
  }
});