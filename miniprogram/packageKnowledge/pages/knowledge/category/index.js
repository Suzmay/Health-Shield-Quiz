// packageKnowledge/pages/knowledge/category/index.js
Page({
  data: {
    categories: [], // 分类列表
    selectedCategory: null, // 当前选中的分类
    knowledgeList: [], // 当前分类下的知识列表
    isLoading: true, // 加载状态
    hasMore: true, // 是否有更多数据
    page: 1, // 当前页码
    pageSize: 10 // 每页数量
  },

  onLoad: function() {
    this.loadCategories();
  },

  onPullDownRefresh: function() {
    // 下拉刷新
    if (this.data.selectedCategory) {
      this.setData({
        page: 1,
        knowledgeList: [],
        hasMore: true
      });
      this.loadKnowledgeByCategory(this.data.selectedCategory.id, () => {
        wx.stopPullDownRefresh();
      });
    } else {
      wx.stopPullDownRefresh();
    }
  },

  onReachBottom: function() {
    // 上拉加载更多
    if (this.data.hasMore && !this.data.isLoading && this.data.selectedCategory) {
      this.loadMoreKnowledge();
    }
  },

  // 加载分类列表
  loadCategories: function() {
    this.setData({ isLoading: true });
    
    // 模拟分类数据，实际应该从云数据库获取
    const mockCategories = [
      {
        id: 'prevention',
        name: '肿瘤预防',
        icon: 'https://example.com/prevention.png',
        description: '了解如何通过生活方式和行为习惯预防肿瘤的发生',
        count: 45
      },
      {
        id: 'diagnosis',
        name: '肿瘤诊断',
        icon: 'https://example.com/diagnosis.png',
        description: '肿瘤的筛查方法、诊断技术和早期发现的重要性',
        count: 32
      },
      {
        id: 'treatment',
        name: '肿瘤治疗',
        icon: 'https://example.com/treatment.png',
        description: '各种肿瘤治疗方法的原理、效果和注意事项',
        count: 58
      },
      {
        id: 'rehabilitation',
        name: '康复护理',
        icon: 'https://example.com/rehabilitation.png',
        description: '肿瘤患者的康复训练和日常护理知识',
        count: 29
      },
      {
        id: 'psychology',
        name: '心理支持',
        icon: 'https://example.com/psychology.png',
        description: '肿瘤患者及家属的心理健康维护和心理支持',
        count: 23
      },
      {
        id: 'nutrition',
        name: '营养指导',
        icon: 'https://example.com/nutrition.png',
        description: '肿瘤患者的饮食营养建议和健康食谱',
        count: 37
      }
    ];
    
    // 模拟加载延迟
    setTimeout(() => {
      this.setData({
        categories: mockCategories,
        isLoading: false
      });
    }, 1000);
    
    // 实际的云函数调用方式
    /*
    wx.cloud.callFunction({
      name: 'getKnowledgeCategories',
      success: res => {
        this.setData({ categories: res.result.data });
      },
      fail: err => {
        console.error('获取分类失败:', err);
        wx.showToast({ title: '获取分类失败', icon: 'none' });
      },
      complete: () => {
        this.setData({ isLoading: false });
      }
    });
    */
  },

  // 根据分类加载知识
  loadKnowledgeByCategory: function(categoryId, callback) {
    this.setData({ isLoading: true });
    
    // 模拟知识数据，实际应该从云数据库获取
    let mockKnowledgeList = [];
    
    if (categoryId === 'prevention') {
      mockKnowledgeList = [
        {
          id: '2',
          title: '健康生活方式预防癌症',
          summary: '通过调整饮食、增加运动、戒烟限酒等健康生活方式，可以有效降低癌症风险。',
          coverImage: 'https://example.com/healthy_lifestyle.jpg',
          viewCount: 2145,
          favoriteCount: 532,
          publishDate: '2023-05-20'
        },
        {
          id: '8',
          title: '防癌饮食指南',
          summary: '哪些食物有助于预防癌症？本文详细介绍了具有防癌作用的食物和饮食习惯。',
          coverImage: 'https://example.com/anti_cancer_diet.jpg',
          viewCount: 1876,
          favoriteCount: 456,
          publishDate: '2023-06-25'
        }
      ];
    } else if (categoryId === 'diagnosis') {
      mockKnowledgeList = [
        {
          id: '1',
          title: '癌症早期筛查的重要性',
          summary: '定期进行癌症筛查可以早期发现癌症，提高治愈率。本文介绍了常见癌症的筛查方法和建议。',
          coverImage: 'https://example.com/screening.jpg',
          viewCount: 1258,
          favoriteCount: 326,
          publishDate: '2023-04-15'
        },
        {
          id: '6',
          title: '常见癌症的早期症状',
          summary: '了解常见癌症的早期症状，有助于及时发现和就医。本文介绍了几种常见癌症的早期警示信号。',
          coverImage: 'https://example.com/early_symptoms.jpg',
          viewCount: 1789,
          favoriteCount: 467,
          publishDate: '2023-07-10'
        }
      ];
    } else {
      // 其他分类的模拟数据
      mockKnowledgeList = [
        {
          id: `${categoryId}-1`,
          title: `${this.getCategoryName(categoryId)}知识示例`,
          summary: '这是一个模拟的知识摘要，实际应用中会显示真实的知识内容摘要。',
          coverImage: 'https://example.com/default.jpg',
          viewCount: 1000 + Math.floor(Math.random() * 1000),
          favoriteCount: 200 + Math.floor(Math.random() * 300),
          publishDate: `2023-${Math.floor(Math.random() * 12) + 1}-${Math.floor(Math.random() * 28) + 1}`
        }
      ];
    }
    
    // 模拟加载延迟
    setTimeout(() => {
      this.setData({
        knowledgeList: mockKnowledgeList,
        hasMore: mockKnowledgeList.length === this.data.pageSize,
        isLoading: false
      });
      callback && callback();
    }, 1000);
    
    // 实际的云函数调用方式
    /*
    wx.cloud.callFunction({
      name: 'getKnowledgeByCategory',
      data: {
        categoryId: categoryId,
        page: this.data.page,
        pageSize: this.data.pageSize
      },
      success: res => {
        const newList = res.result.data;
        const hasMore = newList.length === this.data.pageSize;
        
        this.setData({
          knowledgeList: this.data.page === 1 ? newList : [...this.data.knowledgeList, ...newList],
          hasMore: hasMore
        });
      },
      fail: err => {
        console.error('获取知识列表失败:', err);
        wx.showToast({ title: '获取失败', icon: 'none' });
      },
      complete: () => {
        this.setData({ isLoading: false });
        callback && callback();
      }
    });
    */
  },

  // 加载更多知识
  loadMoreKnowledge: function() {
    this.setData({ page: this.data.page + 1 });
    this.loadKnowledgeByCategory(this.data.selectedCategory.id);
  },

  // 点击分类
  onCategoryTap: function(e) {
    const categoryId = e.currentTarget.dataset.id;
    const category = this.data.categories.find(c => c.id === categoryId);
    
    this.setData({
      selectedCategory: category,
      page: 1,
      knowledgeList: [],
      hasMore: true
    });
    
    this.loadKnowledgeByCategory(categoryId);
  },

  // 点击知识项
  onKnowledgeItemTap: function(e) {
    const knowledgeId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/packageKnowledge/pages/knowledge/detail/detail?id=${knowledgeId}`
    });
  },

  // 返回分类列表
  onBackToList: function() {
    this.setData({
      selectedCategory: null,
      knowledgeList: [],
      page: 1,
      hasMore: true
    });
  },

  // 根据分类ID获取分类名称
  getCategoryName: function(categoryId) {
    const category = this.data.categories.find(c => c.id === categoryId);
    return category ? category.name : '未知分类';
  }
});