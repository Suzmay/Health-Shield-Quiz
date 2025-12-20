// packageKnowledge/pages/knowledge/detail/index.js
Page({
  data: {
    knowledgeId: '', // 知识ID
    knowledgeDetail: null, // 知识详情数据
    relatedKnowledge: [], // 相关知识推荐
    isLoading: true, // 加载状态
    isFavorite: false, // 是否已收藏
    viewCount: 0, // 浏览次数
    favoriteCount: 0, // 收藏次数
    currentTab: 'content', // 当前选中的标签页（content/content-outline）
    contentOutline: [], // 内容大纲
    scrollTop: 0 // 滚动位置
  },

  onLoad: function(options) {
    this.setData({ knowledgeId: options.id || '' });
    if (this.data.knowledgeId) {
      this.loadKnowledgeDetail();
      this.checkFavoriteStatus();
      this.incrementViewCount();
    } else {
      wx.showToast({ title: '参数错误', icon: 'none' });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }
  },

  onShow: function() {
    // 页面显示时更新收藏状态
    this.checkFavoriteStatus();
  },

  // 点击分享按钮
  onShareTap: function(e) {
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
    
    // 已登录，触发隐藏的分享按钮
    const query = wx.createSelectorQuery();
    query.select('#hiddenShareBtn').boundingClientRect();
    query.exec((res) => {
      if (res[0]) {
        // 模拟点击隐藏的分享按钮
        // 注意：微信小程序无法直接程序化触发分享，所以提示用户使用右上角菜单
        wx.showToast({
          title: '请点击右上角菜单分享',
          icon: 'none',
          duration: 2000
        });
      }
    });
  },

  onShareAppMessage: function() {
    return {
      title: this.data.knowledgeDetail?.title || '肿瘤防治知识',
      path: `/packageKnowledge/pages/knowledge/detail/detail?id=${this.data.knowledgeId}`,
      imageUrl: this.data.knowledgeDetail?.coverImage || ''
    };
  },

  // 加载知识详情
  loadKnowledgeDetail: function() {
    this.setData({ isLoading: true });
    
    // 根据不同的knowledgeId加载不同的内容，确保展示多样化的知识
    let mockKnowledgeDetail;
    
    if (this.data.knowledgeId === '2') {
      mockKnowledgeDetail = {
        id: '2',
        title: '健康生活方式预防癌症',
        category: 'prevention',
        categoryName: '肿瘤预防',
        coverImage: 'https://example.com/healthy_lifestyle.jpg',
        content: `<h2>健康饮食与癌症预防</h2>
                <p>均衡的饮食对于预防癌症至关重要。建议多摄入新鲜蔬菜、水果、全谷物和豆类，减少红肉和加工肉类的消费。富含抗氧化剂的食物如蓝莓、西兰花和绿茶有助于清除自由基，降低癌症风险。</p>
                
                <h2>体育锻炼的重要性</h2>
                <p>规律的体育锻炼不仅有助于维持健康体重，还能降低多种癌症的发病风险。建议每周至少进行150分钟中等强度的有氧运动，如快走、游泳或骑自行车。</p>
                
                <h2>戒烟限酒</h2>
                <p>吸烟是导致肺癌、喉癌等多种癌症的主要原因。限制酒精摄入也能显著降低肝癌、乳腺癌等癌症的风险。</p>
                
                <h2>充足的睡眠</h2>
                <p>长期睡眠不足会影响免疫系统功能，增加癌症风险。建议每晚保持7-8小时的优质睡眠。</p>
                
                <h2>减少环境污染暴露</h2>
                <p>尽量减少接触有害化学物质和电离辐射，使用环保的家居产品，保持室内空气流通。</p>`,
        viewCount: 2145,
        favoriteCount: 532,
        publishDate: '2023-05-20',
        updateDate: '2023-05-25',
        author: '健康生活专家',
        tags: ['健康生活', '癌症预防', '饮食调理']
      };
    } else if (this.data.knowledgeId === '3') {
      mockKnowledgeDetail = {
        id: '3',
        title: '肿瘤患者的心理支持',
        category: 'psychology',
        categoryName: '心理支持',
        coverImage: 'https://example.com/cancer_psychology.jpg',
        content: `<h2>癌症诊断后的心理反应</h2>
                <p>得知自己或亲人患癌症后，出现恐惧、焦虑、抑郁等情绪是正常的。了解这些情绪反应有助于更好地应对癌症带来的心理挑战。</p>
                
                <h2>建立积极的心态</h2>
                <p>保持积极乐观的心态对癌症治疗和康复有着重要影响。可以通过冥想、正念练习等方式培养积极心态。</p>
                
                <h2>寻求专业心理帮助</h2>
                <p>必要时寻求心理医生或心理咨询师的帮助，他们可以提供专业的心理疏导和支持。</p>
                
                <h2>家人的支持</h2>
                <p>家人的理解和支持对患者的心理健康至关重要。家人应多与患者沟通，给予情感支持。</p>
                
                <h2>加入支持团体</h2>
                <p>与其他癌症患者交流经验和感受，可以减轻孤独感，获得宝贵的支持和鼓励。</p>`,
        viewCount: 1876,
        favoriteCount: 421,
        publishDate: '2023-06-10',
        updateDate: '2023-06-15',
        author: '心理治疗师团队',
        tags: ['心理支持', '癌症康复', '情绪管理']
      };
    } else {
      // 默认内容
      mockKnowledgeDetail = {
        id: this.data.knowledgeId || '1',
        title: '癌症早期筛查的重要性',
        category: 'diagnosis',
        categoryName: '肿瘤诊断',
        coverImage: 'https://example.com/screening.jpg',
        content: `<h2>什么是癌症早期筛查？</h2>
                <p>癌症早期筛查是指在没有症状的情况下，通过各种检查手段发现早期癌症或癌前病变的过程。早期筛查可以帮助我们在癌症扩散前发现并治疗它，显著提高治愈率。</p>
                
                <h2>常见癌症的筛查方法</h2>
                <h3>1. 乳腺癌筛查</h3>
                <p>建议女性从40岁开始每年进行一次乳腺X光检查（钼靶）。高风险人群（如有家族史）应提前至35岁开始筛查。</p>
                
                <h3>2. 宫颈癌筛查</h3>
                <p>建议女性从21岁开始进行宫颈细胞学检查（TCT），30岁后可考虑TCT和HPV联合筛查。</p>
                
                <h3>3. 结直肠癌筛查</h3>
                <p>建议从50岁开始进行结直肠癌筛查，包括结肠镜检查、粪便隐血试验等。</p>
                
                <h3>4. 肺癌筛查</h3>
                <p>建议55岁以上、有吸烟史的高危人群每年进行低剂量CT检查。</p>
                
                <h3>5. 肝癌筛查</h3>
                <p>建议乙肝、丙肝病毒携带者或有肝癌家族史的人群每6个月进行一次超声检查和甲胎蛋白（AFP）检测。</p>
                
                <h2>筛查的重要性</h2>
                <p>1. <strong>提高治愈率：</strong>早期癌症通常没有明显症状，但治愈率远高于晚期癌症。</p>
                <p>2. <strong>降低治疗成本：</strong>早期癌症治疗相对简单，费用较低。</p>
                <p>3. <strong>提高生活质量：</strong>早期治疗可以减少对身体的损伤，提高患者的生活质量。</p>
                
                <h2>筛查的注意事项</h2>
                <p>1. <strong>个体化筛查：</strong>不同人群的筛查方案应根据年龄、性别、家族史等因素个体化制定。</p>
                <p>2. <strong>筛查频率：</strong>应按照医生建议的频率进行定期筛查。</p>
                <p>3. <strong>综合评估：</strong>筛查结果异常时应及时就医，进行进一步检查和诊断。</p>
                
                <h2>总结</h2>
                <p>定期进行癌症筛查是预防和早期发现癌症的重要手段。建议根据个人情况，在医生指导下选择合适的筛查项目和频率，做到早发现、早诊断、早治疗，提高癌症治愈率和生存率。</p>`,
        viewCount: 1258,
        favoriteCount: 326,
        publishDate: '2023-04-15',
        updateDate: '2023-04-20',
        author: '肿瘤防治专家团队',
        tags: ['早期筛查', '癌症预防', '健康体检']
      };
    }
    
    // 生成内容大纲
    const contentOutline = this.generateContentOutline(mockKnowledgeDetail.content);
    
    // 模拟相关知识
    const mockRelatedKnowledge = [
      {
        id: '2',
        title: '健康生活方式预防癌症',
        summary: '通过调整饮食、增加运动、戒烟限酒等健康生活方式，可以有效降低癌症风险。',
        coverImage: 'https://example.com/healthy_lifestyle.jpg'
      },
      {
        id: '6',
        title: '常见癌症的早期症状',
        summary: '了解常见癌症的早期症状，有助于及时发现和就医。本文介绍了几种常见癌症的早期警示信号。',
        coverImage: 'https://example.com/early_symptoms.jpg'
      },
      {
        id: '7',
        title: '癌症筛查的误区',
        summary: '澄清关于癌症筛查的常见误区，帮助大家正确认识和选择适合自己的筛查方法。',
        coverImage: 'https://example.com/screening_misconceptions.jpg'
      }
    ];
    
    // 模拟加载延迟
    setTimeout(() => {
      this.setData({
        knowledgeDetail: mockKnowledgeDetail,
        relatedKnowledge: mockRelatedKnowledge,
        contentOutline: contentOutline,
        viewCount: mockKnowledgeDetail.viewCount,
        favoriteCount: mockKnowledgeDetail.favoriteCount,
        isLoading: false
      });
    }, 1000);
    
    // 实际的云函数调用方式
    /*
    wx.cloud.callFunction({
      name: 'getKnowledgeDetail',
      data: { knowledgeId: this.data.knowledgeId },
      success: res => {
        const knowledgeDetail = res.result.data;
        const contentOutline = this.generateContentOutline(knowledgeDetail.content);
        
        this.setData({
          knowledgeDetail: knowledgeDetail,
          viewCount: knowledgeDetail.viewCount,
          favoriteCount: knowledgeDetail.favoriteCount,
          contentOutline: contentOutline
        });
        
        // 加载相关知识
        this.loadRelatedKnowledge(knowledgeDetail.tags || []);
      },
      fail: err => {
        console.error('获取知识详情失败:', err);
        wx.showToast({ title: '获取详情失败', icon: 'none' });
      },
      complete: () => {
        this.setData({ isLoading: false });
      }
    });
    */
  },

  // 加载相关知识
  loadRelatedKnowledge: function(tags) {
    // 实际的云函数调用方式
    /*
    wx.cloud.callFunction({
      name: 'getRelatedKnowledge',
      data: { 
        knowledgeId: this.data.knowledgeId,
        tags: tags,
        limit: 3
      },
      success: res => {
        this.setData({ relatedKnowledge: res.result.data });
      },
      fail: err => {
        console.error('获取相关知识失败:', err);
      }
    });
    */
  },

  // 检查收藏状态
  checkFavoriteStatus: function() {
    try {
      // 从本地存储获取收藏状态
      const favorites = wx.getStorageSync('knowledgeFavorites') || [];
      const isFavorite = favorites.includes(this.data.knowledgeId);
      
      this.setData({ isFavorite });
    } catch (e) {
      console.error('读取收藏状态失败:', e);
      this.setData({ isFavorite: false });
    }
    
    // 实际的云函数调用方式可以保留，用于真实项目环境
    /*
    wx.cloud.callFunction({
      name: 'checkFavorite',
      data: { 
        knowledgeId: this.data.knowledgeId,
        type: 'knowledge'
      },
      success: res => {
        this.setData({ isFavorite: res.result.isFavorite });
      }
    });
    */
  },

  // 增加浏览次数
  incrementViewCount: function() {
    // 实际的云函数调用方式
    /*
    wx.cloud.callFunction({
      name: 'incrementKnowledgeView',
      data: { knowledgeId: this.data.knowledgeId },
      success: res => {
        this.setData({ viewCount: res.result.viewCount });
      }
    });
    */
  },

  // 切换收藏状态
  onFavoriteToggle: function(e) {
    // 阻止事件冒泡
    if (e) {
      e.stopPropagation();
    }
    
    const isFavorite = this.data.isFavorite;
    const favoriteCount = this.data.favoriteCount;
    
    // 立即更新UI状态，实现即时反馈
    this.setData({
      isFavorite: !isFavorite,
      favoriteCount: isFavorite ? favoriteCount - 1 : favoriteCount + 1
    });
    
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
        favorites = favorites.filter(id => id !== this.data.knowledgeId);
      } else {
        // 添加收藏：添加到数组中
        if (!favorites.includes(this.data.knowledgeId)) {
          favorites.push(this.data.knowledgeId);
        }
      }
      wx.setStorageSync('knowledgeFavorites', favorites);
    } catch (e) {
      console.error('本地存储收藏状态失败:', e);
      // 如果存储失败，恢复原状态
      this.setData({
        isFavorite: isFavorite,
        favoriteCount: favoriteCount
      });
    }
    
    // 实际的云函数调用方式可以保留，用于真实项目环境
    /*
    wx.cloud.callFunction({
      name: isFavorite ? 'cancelFavorite' : 'addFavorite',
      data: {
        knowledgeId: this.data.knowledgeId,
        type: 'knowledge'
      },
      success: res => {
        wx.showToast({ title: isFavorite ? '取消收藏成功' : '收藏成功' });
      },
      fail: err => {
        console.error('收藏操作失败:', err);
        wx.showToast({ title: '操作失败', icon: 'none' });
        // 恢复原状态
        this.setData({
          isFavorite: isFavorite,
          favoriteCount: favoriteCount
        });
      }
    });
    */
  },

  // 生成内容大纲
  generateContentOutline: function(content) {
    const outline = [];
    // 简单的大纲生成逻辑，实际应用中可能需要更复杂的HTML解析
    const h2Regex = /<h2[^>]*>(.*?)<\/h2>/g;
    const h3Regex = /<h3[^>]*>(.*?)<\/h3>/g;
    
    let match;
    let currentH2 = null;
    
    // 先提取所有h2和h3标签，按顺序排列
    const allHeadings = [];
    while ((match = h2Regex.exec(content)) !== null) {
      allHeadings.push({ level: 2, text: match[1], index: match.index });
    }
    h3Regex.lastIndex = 0;
    while ((match = h3Regex.exec(content)) !== null) {
      allHeadings.push({ level: 3, text: match[1], index: match.index });
    }
    
    // 按位置排序
    allHeadings.sort((a, b) => a.index - b.index);
    
    // 构建大纲结构
    allHeadings.forEach(heading => {
      if (heading.level === 2) {
        currentH2 = { title: heading.text, subheadings: [] };
        outline.push(currentH2);
      } else if (heading.level === 3 && currentH2) {
        currentH2.subheadings.push(heading.text);
      }
    });
    
    return outline;
  },

  // 切换标签页
  onTabChange: function(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ currentTab: tab });
  },

  // 滚动到指定位置
  scrollToSection: function(e) {
    const index = e.currentTarget.dataset.index;
    const query = wx.createSelectorQuery();
    query.select(`#section-${index}`).boundingClientRect();
    query.selectViewport().scrollOffset();
    query.exec((res) => {
      wx.pageScrollTo({
        scrollTop: res[0].top + res[1].scrollTop - 100
      });
    });
    
    // 切换到内容标签页
    this.setData({ currentTab: 'content' });
  },

  // 点击相关知识
  onRelatedKnowledgeTap: function(e) {
    const knowledgeId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/packageKnowledge/pages/knowledge/detail/detail?id=${knowledgeId}`
    });
  },

  // 分享到朋友圈
  onShareTimeline: function() {
    return {
      title: this.data.knowledgeDetail?.title || '肿瘤防治知识',
      query: `id=${this.data.knowledgeId}`,
      imageUrl: this.data.knowledgeDetail?.coverImage || ''
    };
  },

  // 页面滚动事件
  onPageScroll: function(e) {
    this.setData({ scrollTop: e.scrollTop });
  }
});