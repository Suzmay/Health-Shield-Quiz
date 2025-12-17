/**
 * 云函数调用工具类
 * 提供统一的云函数调用接口和错误处理
 */

// 判断是否在小程序环境中
const isMiniProgram = typeof wx !== 'undefined';

// 在小程序环境中使用wx.cloud API

// 云函数基础配置
const CLOUD_CONFIG = {
  // 云函数调用超时时间（毫秒）
  timeout: 15000,
  // 重试次数
  retryCount: 2,
  // 重试间隔（毫秒）
  retryInterval: 500
};

/**
 * 调用云函数的通用方法
 * @param {string} name - 云函数名称
 * @param {Object} data - 传递给云函数的参数
 * @param {Object} options - 配置选项
 * @returns {Promise<Object>} - 云函数返回的数据
 */
const callFunction = async (name, data = {}, options = {}) => {
  if (!isMiniProgram) {
    throw new Error('当前环境不支持调用云函数');
  }
  
  const {
    timeout = CLOUD_CONFIG.timeout,
    retry = CLOUD_CONFIG.retryCount
  } = options;
  
  let lastError = null;
  
  // 重试机制
  for (let i = 0; i <= retry; i++) {
    try {
      // 设置超时
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('调用云函数超时')), timeout);
      });
      
      // 调用云函数
      const cloudPromise = wx.cloud.callFunction({
        name,
        data,
        config: {
          env: wx.cloud.DYNAMIC_CURRENT_ENV
        }
      });
      
      // 使用 Promise.race 实现超时控制
      const result = await Promise.race([cloudPromise, timeoutPromise]);
      
      // 处理返回结果
      if (result.result && result.result.code === 200) {
        return result.result;
      } else if (result.result) {
        throw new Error(result.result.message || '云函数调用失败');
      } else {
        throw new Error('云函数返回格式错误');
      }
    } catch (error) {
      lastError = error;
      console.error(`第 ${i+1} 次调用云函数 ${name} 失败:`, error);
      
      // 如果不是最后一次重试，则等待一段时间后重试
      if (i < retry) {
        await new Promise(resolve => setTimeout(resolve, CLOUD_CONFIG.retryInterval));
      }
    }
  }
  
  throw lastError || new Error('云函数调用失败');
};

/**
 * 知识模块云函数调用接口
 */
const KnowledgeService = {
  /**
   * 获取知识列表
   * @param {Object} params - 查询参数
   * @param {string} params.category - 分类ID
   * @param {number} params.page - 页码
   * @param {number} params.size - 每页数量
   * @param {string} params.search - 搜索关键词
   * @param {boolean} params.onlyFavorite - 是否只显示收藏的
   * @returns {Promise<Object>} - 知识列表数据
   */
  getList: async (params = {}) => {
    return callFunction('getKnowledgeList', params);
  },
  
  /**
   * 获取知识详情
   * @param {string} knowledgeId - 知识ID
   * @returns {Promise<Object>} - 知识详情数据
   */
  getDetail: async (knowledgeId) => {
    return callFunction('getKnowledgeDetail', { knowledgeId });
  }
};

/**
 * 答题模块云函数调用接口
 */
const QuizService = {
  /**
   * 获取答题列表
   * @param {Object} params - 查询参数
   * @param {string} params.category - 分类ID
   * @param {number} params.page - 页码
   * @param {number} params.size - 每页数量
   * @param {string} params.search - 搜索关键词
   * @returns {Promise<Object>} - 答题列表数据
   */
  getList: async (params = {}) => {
    return callFunction('getQuizList', params);
  },
  
  /**
   * 获取答题详情
   * @param {string} quizId - 答题ID
   * @returns {Promise<Object>} - 答题详情数据
   */
  getDetail: async (quizId) => {
    return callFunction('getQuizDetail', { quizId });
  },
  
  /**
   * 提交答题
   * @param {string} quizId - 答题ID
   * @param {Array} answers - 用户答案
   * @param {number} startTime - 开始时间戳
   * @returns {Promise<Object>} - 提交结果
   */
  submit: async (quizId, answers, startTime) => {
    return callFunction('submitQuiz', { quizId, answers, startTime });
  },
  
  /**
   * 获取答题历史
   * @param {Object} params - 查询参数
   * @param {number} params.page - 页码
   * @param {number} params.size - 每页数量
   * @returns {Promise<Object>} - 答题历史数据
   */
  getHistory: async (params = {}) => {
    return callFunction('getQuizHistory', params);
  }
};

/**
 * 用户模块云函数调用接口
 */
const UserService = {
  /**
   * 用户登录
   * @returns {Promise<Object>} - 登录结果
   */
  login: async () => {
    return callFunction('login');
  },
  
  /**
   * 获取用户信息
   * @returns {Promise<Object>} - 用户信息
   */
  getUserInfo: async () => {
    return callFunction('getUserInfo');
  },
  
  /**
   * 切换收藏状态
   * @param {string} itemId - 收藏项ID
   * @param {string} type - 收藏类型 ('knowledge' 或 'quiz')
   * @param {boolean} isFavorite - 是否收藏
   * @returns {Promise<Object>} - 操作结果
   */
  toggleFavorite: async (itemId, type, isFavorite) => {
    return callFunction('toggleFavorite', { itemId, type, isFavorite });
  }
};

/**
 * 数据库初始化
 * @returns {Promise<Object>} - 初始化结果
 */
const initDatabase = async () => {
  return callFunction('initDatabase');
};

module.exports = {
  // 通用调用方法
  callFunction,
  
  // 服务模块
  KnowledgeService,
  QuizService,
  UserService,
  
  // 工具方法
  initDatabase
};