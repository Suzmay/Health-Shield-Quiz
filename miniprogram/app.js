const config = require('./config')
const themeListeners = []
global.isDemo = true

// 全局导入mock数据，确保应用启动时就加载
console.log('✓ 应用启动 - 开始全局导入mock数据');

// 创建mock数据对象
global.mockData = {
  quizListData: [],
  quizQuestionsData: []
};

try {
  // 测试路径和文件存在性
  console.log('  ✓ 测试mock文件路径 - 当前工作目录相对路径');
  
  // 尝试不同的路径格式，参考knowledge.json的成功加载方式
  const pathsToTry = [
    './mock/quiz_list.json',
    '/mock/quiz_list.json',
    'mock/quiz_list.json'
  ];
  
  // 初始化默认数据结构
  let quizListData = [];
  let quizQuestionsData = [];
  
  // 尝试加载quiz_list.js (使用JS模块代替JSON)
  console.log('  ✓ 尝试加载题库列表数据 - 使用JS模块');
  try {
    quizListData = require('./mock/quiz_list.js');
    console.log('  ✓ 成功使用require(./mock/quiz_list.js)加载数据');
    console.log('  ✓ 成功加载真实题库列表，包含', quizListData.length, '个题库');
  
  } catch (e) {
    console.log('  ⚠ JS模块加载失败，使用备用方案:', e.message);
    // 在实际环境中，这里可以尝试其他方式加载数据
    // 由于是mock数据，我们可以直接创建一些示例数据
    quizListData = [
      { _id: 'quiz_basics_001', title: '肿瘤基础知识入门', description: '了解肿瘤的基本概念、分类和特征', coverImage: '', questionCount: 8 },
      { _id: 'quiz_prevention_002', title: '癌症预防生活方式指南', description: '学习通过健康的生活方式预防癌症', coverImage: '', questionCount: 8 }
    ];
    console.log('  ✓ 使用模拟数据初始化题库列表');
  }
  
  // 尝试加载quiz_questions.js (使用JS模块代替JSON)
  console.log('  ✓ 尝试加载题目数据 - 使用JS模块');
  try {
    quizQuestionsData = require('./mock/quiz_questions.js');
    console.log('  ✓ 成功使用require(./mock/quiz_questions.js)加载数据');
    console.log('  ✓ 成功加载真实题目数据，包含', quizQuestionsData.length, '道题目');
  
  } catch (e) {
    console.log('  ⚠ 所有require尝试均失败，使用备用方案:', e.message);
    // 创建模拟题目数据
    quizQuestionsData = [
      { _id: 'q_qb001_01', quiz_id: 'quiz_basics_001', question: '关于肿瘤的定义，下列哪项描述最准确？', 
        options: ['A. 肿瘤是机体细胞异常增殖形成的新生物', 'B. 肿瘤都是由病毒感染引起的肿块', 
        'C. 所有肿瘤都会转移到其他器官', 'D. 肿瘤和癌症是完全相同的概念'], 
        answer: 'A', explanation: '肿瘤是机体细胞在各种致瘤因素作用下，失去正常调控而异常增殖形成的新生物。', 
        order: 1 },
      { _id: 'q_qb001_02', quiz_id: 'quiz_basics_001', question: '良性肿瘤与恶性肿瘤的主要区别包括以下哪些方面？', 
        options: ['A. 生长速度', 'B. 是否转移', 'C. 细胞分化程度', 'D. 对机体危害程度'], 
        answer: ['A', 'B', 'C', 'D'], explanation: '良性肿瘤与恶性肿瘤在多个方面均有显著区别。', 
        order: 2 },
      { _id: 'q_qp002_01', quiz_id: 'quiz_prevention_002', question: '以下哪种饮食习惯有助于预防癌症？', 
        options: ['A. 多吃腌制食品', 'B. 增加蔬果摄入', 'C. 经常食用烧烤食品', 'D. 大量饮酒'], 
        answer: 'B', explanation: '增加蔬果摄入有助于预防癌症。', 
        order: 1 },
      { _id: 'q_qp002_02', quiz_id: 'quiz_prevention_002', question: '适量运动对预防癌症有何益处？', 
        options: ['A. 提高免疫力', 'B. 控制体重', 'C. 减少炎症反应', 'D. 以上都是'], 
        answer: 'D', explanation: '适量运动可以通过多种机制预防癌症。', 
        order: 2 }
    ];
    console.log('  ✓ 使用模拟数据初始化题目列表');
  
  // 将加载的数据赋值给全局mockData对象
  global.mockData.quizListData = quizListData;
  global.mockData.quizQuestionsData = quizQuestionsData;
  
  console.log('✓ 全局mock数据初始化完成 - quizListData:', quizListData.length, 'items, quizQuestionsData:', quizQuestionsData.length, 'items');
  }
  
  // 更新全局mock数据
  global.mockData.quizListData = quizListData || [];
  global.mockData.quizQuestionsData = quizQuestionsData || [];
  
  // 打印导入结果信息
  console.log('  ✓ 题库列表数据长度:', global.mockData.quizListData.length);
  console.log('  ✓ 题目数据长度:', global.mockData.quizQuestionsData.length);
  
  if (global.mockData.quizListData.length > 0) {
    console.log('  ✓ 第一个题库标题:', global.mockData.quizListData[0].title, 'ID:', global.mockData.quizListData[0]._id);
  }
  
  console.log('  ✓ mock数据已成功初始化并存储到global.mockData');
  
} catch (error) {
  console.error('  ✗ mock数据处理过程中发生错误:', error.message);
  console.error('  ✗ 错误堆栈:', error.stack);
  
  // 即使导入失败，也确保mock数据结构存在
  if (!global.mockData) {
    global.mockData = { quizListData: [], quizQuestionsData: [] };
  }
  console.log('  ✓ 已确保mock数据结构存在');
}

// 确保Foundation对象存在且包含必要方法
if (!global.Foundation) {
  global.Foundation = {};
}

// 确保所有必需的生命周期方法存在
global.Foundation.onLoad = function() {
  console.log('Foundation onLoad called');
  return {};
};
global.Foundation.onReady = function() {
  return {};
};
global.Foundation.onShow = function() {
  return {};
};
global.Foundation.onHide = function() {
  return {};
};
global.Foundation.onUnload = function() {
  return {};
};

// 同时在wx对象上也挂载一份，确保渲染层可以访问
if (typeof wx !== 'undefined') {
  wx.Foundation = global.Foundation;
}

App({
  
  onLaunch(opts) {
    console.log('App Launch', opts)
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    } else {
      wx.cloud.init({
        env: config.envId,
        traceUser: true,
      })
    }

    this.globalData = {
      theme: wx.getSystemInfoSync().theme,
      hasLogin: false,
      openid: null,
      iconTabbar: '/page/weui/example/images/icon_tabbar.png',
      userInfo: null,
      isLoggedIn: false,
      token: '',
      baseUrl: 'https://api.example.com', // 实际开发中替换为真实的API地址
      // 肿瘤防治相关常量
      cancerTypes: ['肺癌', '乳腺癌', '胃癌', '肝癌', '结直肠癌', '食管癌', '宫颈癌', '甲状腺癌'],
      difficultyLevels: ['简单', '中等', '困难']
    };

    // 检查用户登录状态
    this.checkLoginStatus();
  },

  
  onShow(opts) {
    console.log('App Show', opts)
    // console.log(wx.getSystemInfoSync())
  },
  onHide() {
    console.log('App Hide')
  },
  onThemeChange({ theme }) {
    this.globalData.theme = theme
    themeListeners.forEach((listener) => {
        listener(theme)
    })
  },
  watchThemeChange(listener) {
      if (themeListeners.indexOf(listener) < 0) {
          themeListeners.push(listener)
      }
  },
  unWatchThemeChange(listener) {
      const index = themeListeners.indexOf(listener)
      if (index > -1) {
          themeListeners.splice(index, 1)
      }
  },

  // 检查用户登录状态
  checkLoginStatus: function() {
    const that = this;
    try {
      const userInfo = wx.getStorageSync('userInfo');
      const token = wx.getStorageSync('token');
      
      if (userInfo && token) {
        that.globalData.userInfo = userInfo;
        that.globalData.token = token;
        that.globalData.isLoggedIn = true;
        that.globalData.hasLogin = true;
        
        // 验证token是否有效
        that.verifyToken(token, userInfo._id);
      }
    } catch (e) {
      console.error('检查登录状态失败:', e);
    }
  },

  // 验证token是否有效
  verifyToken: function(token, userId) {
    const that = this;
    wx.cloud.callFunction({
      name: 'getUserInfo',
      data: {
        userId: userId,
        token: token
      }
    }).then(res => {
      if (!res.result.success) {
        // Token无效，清除登录状态
        that.logout();
      }
    }).catch(err => {
      console.error('验证token失败:', err);
    });
  },

  // 用户登录
  login: function(type, data) {
    return new Promise((resolve, reject) => {
      wx.cloud.callFunction({
        name: 'login',
        data: {
          type: type,
          ...data
        }
      }).then(res => {
        if (res.result.success) {
          // 保存登录信息
          this.globalData.userInfo = res.result.data.userInfo;
          this.globalData.token = res.result.data.token;
          this.globalData.isLoggedIn = true;
          this.globalData.hasLogin = true;
          
          wx.setStorageSync('userInfo', res.result.data.userInfo);
          wx.setStorageSync('token', res.result.data.token);
          
          resolve(res.result.data);
        } else {
          reject(new Error(res.result.error || '登录失败'));
        }
      }).catch(err => {
        console.error('登录失败:', err);
        reject(new Error('登录失败，请稍后重试'));
      });
    });
  },

  // 用户注册
  register: function(userData) {
    return new Promise((resolve, reject) => {
      wx.cloud.callFunction({
        name: 'register',
        data: userData
      }).then(res => {
        if (res.result.success) {
          resolve(res.result.data);
        } else {
          reject(new Error(res.result.error || '注册失败'));
        }
      }).catch(err => {
        console.error('注册失败:', err);
        reject(new Error('注册失败，请稍后重试'));
      });
    });
  },

  // 用户登出
  logout: function() {
    this.globalData.userInfo = null;
    this.globalData.token = '';
    this.globalData.isLoggedIn = false;
    this.globalData.hasLogin = false;
    
    try {
      wx.removeStorageSync('userInfo');
      wx.removeStorageSync('token');
    } catch (e) {
      console.error('清除登录信息失败:', e);
    }
  },

  // 获取用户信息
  getUserInfo: function() {
    return new Promise((resolve, reject) => {
      if (!this.globalData.isLoggedIn) {
        reject(new Error('用户未登录'));
        return;
      }
      
      wx.cloud.callFunction({
        name: 'getUserInfo',
        data: {
          userId: this.globalData.userInfo._id,
          token: this.globalData.token
        }
      }).then(res => {
        if (res.result.success) {
          // 更新全局用户信息
          this.globalData.userInfo = res.result.data;
          wx.setStorageSync('userInfo', res.result.data);
          resolve(res.result.data);
        } else {
          // Token可能已失效，执行登出
          this.logout();
          reject(new Error(res.result.error || '获取用户信息失败'));
        }
      }).catch(err => {
        console.error('获取用户信息失败:', err);
        reject(new Error('获取用户信息失败，请稍后重试'));
      });
    });
  },
  
  // 兼容原有接口 - lazy loading openid
  getUserOpenId(callback) {
    const self = this

    if (self.globalData.openid) {
      callback(null, self.globalData.openid)
    } else {
      wx.login({
        success(data) {
          wx.cloud.callFunction({
            name: 'login',
            data: {
              action: 'openid'
            },
            success: res => {
              console.log('拉取openid成功', res)
              self.globalData.openid = res.result.openid
              callback(null, self.globalData.openid)
            },
            fail: err => {
              console.log('拉取用户openid失败，将无法正常使用开放接口等服务', err)
              callback(err)
            }
          })
        },
        fail(err) {
          console.log('wx.login 接口调用失败，将无法正常使用开放接口等服务', err)
          callback(err)
        }
      })
    }
  },
  
  // 兼容原有接口 - 通过云函数获取用户 openid，支持回调或 Promise
  getUserOpenIdViaCloud() {
    return wx.cloud.callFunction({
      name: 'wxContext',
      data: {}
    }).then(res => {
      this.globalData.openid = res.result.openid
      return res.result.openid
    })
  }
})
