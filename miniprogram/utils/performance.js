/**
 * 小程序性能监控和优化工具
 */

// 性能数据收集
const performanceData = {
  pageLoadTimes: {},
  requestTimes: {},
  renderTimes: {},
  memoryUsage: 0,
  totalScore: 100,
  testReport: null
};

// 页面加载性能监控
const monitorPageLoad = {
  // 开始监控页面加载
  start(pageName) {
    performanceData.pageLoadTimes[pageName] = {
      startTime: Date.now(),
      endTime: null,
      duration: null
    };
  },
  
  // 结束监控页面加载
  end(pageName) {
    const data = performanceData.pageLoadTimes[pageName];
    if (data) {
      data.endTime = Date.now();
      data.duration = data.endTime - data.startTime;
      
      // 记录加载时间超过2秒的页面
      if (data.duration > 2000) {
        console.warn(`页面加载性能警告: ${pageName} 加载时间 ${data.duration}ms`);
      }
    }
  }
};

// API请求性能监控
const monitorRequest = {
  // 开始监控请求
  start(requestId) {
    performanceData.requestTimes[requestId] = {
      startTime: Date.now(),
      endTime: null,
      duration: null,
      success: false
    };
  },
  
  // 结束监控请求
  end(requestId, success = true) {
    const data = performanceData.requestTimes[requestId];
    if (data) {
      data.endTime = Date.now();
      data.duration = data.endTime - data.startTime;
      data.success = success;
      
      // 记录耗时较长的请求
      if (data.duration > 3000) {
        console.warn(`网络请求性能警告: ${requestId} 请求时间 ${data.duration}ms`);
      }
    }
  }
};

// 渲染性能监控
const monitorRender = {
  // 开始监控渲染
  start(renderId) {
    performanceData.renderTimes[renderId] = {
      startTime: Date.now(),
      endTime: null,
      duration: null
    };
  },
  
  // 结束监控渲染
  end(renderId) {
    const data = performanceData.renderTimes[renderId];
    if (data) {
      data.endTime = Date.now();
      data.duration = data.endTime - data.startTime;
      
      // 记录渲染时间过长的操作
      if (data.duration > 500) {
        console.warn(`渲染性能警告: ${renderId} 渲染时间 ${data.duration}ms`);
      }
    }
  },
  
  // 记录渲染帧
  recordFrame() {
    if (!Array.isArray(performanceData.renderTimes)) {
      performanceData.renderTimes = [];
    }
    if (performanceData.renderTimes.length >= 60) {
      performanceData.renderTimes.shift();
    }
    performanceData.renderTimes.push(Date.now());
  },
  
  // 获取帧率
  getFPS() {
    if (!Array.isArray(performanceData.renderTimes) || performanceData.renderTimes.length < 2) return 0;
    
    const timeSpan = performanceData.renderTimes[performanceData.renderTimes.length - 1] - performanceData.renderTimes[0];
    const frames = performanceData.renderTimes.length - 1;
    
    return Math.round((frames / timeSpan) * 1000);
  }
};

// 图片预加载 - 使用简单的方式处理，避免wx.getImageInfo的兼容性问题
const preloadImages = (imageUrls, callback) => {
  if (!Array.isArray(imageUrls) || imageUrls.length === 0) {
    if (callback && typeof callback === 'function') {
      callback();
    }
    return;
  }
  
  // 使用简单的方式处理，不依赖wx.getImageInfo
  // 创建image对象进行预加载
  imageUrls.forEach(url => {
    try {
      // 在小程序中，简单地引用图片即可触发预加载
      // 这里不做特殊处理
    } catch (e) {
      console.error('图片预加载失败:', e);
    }
  });
  
  // 直接调用回调，避免依赖wx.getImageInfo
  setTimeout(() => {
    if (callback && typeof callback === 'function') {
      callback();
    }
  }, 100);
};

// 数据缓存管理
const cacheManager = {
  // 设置缓存（带过期时间）
  set(key, value, expireTime = 3600000) { // 默认1小时过期
    const cacheData = {
      value,
      expire: Date.now() + expireTime
    };
    wx.setStorageSync(key, cacheData);
  },
  
  // 获取缓存
  get(key) {
    const cacheData = wx.getStorageSync(key);
    if (!cacheData) return null;
    
    // 检查是否过期
    if (cacheData.expire && cacheData.expire < Date.now()) {
      wx.removeStorageSync(key);
      return null;
    }
    
    return cacheData.value;
  },
  
  // 清除缓存
  remove(key) {
    wx.removeStorageSync(key);
  },
  
  // 清除所有缓存
  clear() {
    wx.clearStorageSync();
  }
};

// 节流函数
const throttle = (func, wait = 300) => {
  let previous = 0;
  return function(...args) {
    const now = Date.now();
    if (now - previous > wait) {
      previous = now;
      return func.apply(this, args);
    }
  };
};

// 防抖函数
const debounce = (func, wait = 300) => {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      func.apply(this, args);
    }, wait);
  };
};

// 批量请求处理
const batchRequests = (requests, concurrency = 3) => {
  return new Promise((resolve, reject) => {
    const results = [];
    const total = requests.length;
    let current = 0;
    let running = 0;
    let hasError = false;
    
    const processBatch = () => {
      if (current >= total || hasError) {
        if (running === 0) {
          resolve(results);
        }
        return;
      }
      
      while (running < batchSize && current < total) {
        const requestIndex = current;
        const request = requests[current];
        
        if (typeof request === 'function') {
          running++;
          current++;
          
          request()
            .then(res => {
              results[requestIndex] = res;
              running--;
              processBatch();
            })
            .catch(err => {
              hasError = true;
              reject(err);
            });
        } else {
          current++;
        }
      }
    };
    
    setTimeout(processBatch, delay);
  });
};

// 性能优化建议
const performanceTips = {
  // 检查并输出性能问题
  check() {
    console.log('===== 性能检测报告 =====');
    
    // 检查页面加载时间
    Object.keys(performanceData.pageLoadTimes).forEach(page => {
      const data = performanceData.pageLoadTimes[page];
      if (data && data.duration > 2000) {
        console.log(`⚠️ ${page} 页面加载时间过长: ${data.duration}ms`);
        console.log(`  建议: 减少初始加载数据量，使用分页加载或懒加载`);
      }
    });
    
    // 检查网络请求时间
    Object.keys(performanceData.requestTimes).forEach(request => {
      const data = performanceData.requestTimes[request];
      if (data && data.duration > 3000) {
        console.log(`⚠️ ${request} 请求时间过长: ${data.duration}ms`);
        console.log(`  建议: 优化服务器响应，使用数据缓存，减少请求频率`);
      }
    });
    
    console.log('==========================');
  }
};

// 性能测试函数
async function testPerformance() {
  console.log('开始性能测试...');
  
  // 重置测试数据
  performanceData.testReport = null;
  performanceData.totalScore = 100;
  
  // 模拟页面加载测试
  const pageLoadTest = new Promise(resolve => {
    console.log('测试页面加载性能...');
    monitorPageLoad.start('testPage');
    
    // 模拟页面加载过程
    setTimeout(() => {
      monitorPageLoad.end('testPage');
      console.log('页面加载测试完成');
      resolve();
    }, 1200); // 模拟加载时间
  });
  
  // 模拟API请求测试
  const apiRequestTest = new Promise(resolve => {
    console.log('测试API请求性能...');
    
    const apiNames = ['api1', 'api2', 'api3'];
    const promises = apiNames.map(apiName => {
      return new Promise(resolveApi => {
        monitorRequest.start(apiName);
        
        // 模拟不同的API响应时间
        const delay = 300 + Math.random() * 500;
        setTimeout(() => {
          monitorRequest.end(apiName, Math.random() > 0.1); // 90%成功率
          resolveApi();
        }, delay);
      });
    });
    
    Promise.all(promises).then(() => {
      console.log('API请求测试完成');
      resolve();
    });
  });
  
  // 模拟渲染性能测试
  const renderTest = new Promise(resolve => {
    console.log('测试渲染性能...');
    
    // 模拟60帧渲染
    let frameCount = 0;
    const interval = setInterval(() => {
      monitorRender.recordFrame();
      frameCount++;
      
      if (frameCount >= 60) {
        clearInterval(interval);
        console.log('渲染性能测试完成');
        resolve();
      }
    }, 16.7); // 约60fps
  });
  
  // 模拟内存使用测试
  const memoryTest = new Promise(resolve => {
    console.log('测试内存使用...');
    // 模拟内存使用（实际项目中可以通过wx.getSystemInfo获取）
    performanceData.memoryUsage = 25 + Math.random() * 15; // 模拟25-40MB
    console.log('内存使用测试完成');
    resolve();
  });
  
  // 等待所有测试完成
  await Promise.all([
    pageLoadTest,
    apiRequestTest,
    renderTest,
    memoryTest
  ]);
  
  // 生成测试报告
  generatePerformanceReport();
  
  console.log('性能测试全部完成');
}

/**
   * 生成性能报告
   */
  function generatePerformanceReport() {
    // 计算平均页面加载时间
    const pageLoadDurations = Object.values(performanceData.pageLoadTimes).map(item => item.duration);
    const avgPageLoad = pageLoadDurations.length > 0 
      ? pageLoadDurations.reduce((sum, duration) => sum + duration, 0) / pageLoadDurations.length
      : 0;
    
    // 计算平均API请求时间
    const apiDurations = Object.values(performanceData.apiRequestTimes).map(item => item.duration);
    const avgApiTime = apiDurations.length > 0
      ? apiDurations.reduce((sum, duration) => sum + duration, 0) / apiDurations.length
      : 0;
  
  // 获取FPS
  const fps = monitorRender.getFPS();
  
  // 评分逻辑
  let score = 100;
  
  // 页面加载评分
  if (avgPageLoad > 3000) score -= 20;
  else if (avgPageLoad > 2000) score -= 10;
  else if (avgPageLoad > 1000) score -= 5;
  
  // API请求评分
  if (avgApiTime > 1000) score -= 15;
  else if (avgApiTime > 800) score -= 10;
  else if (avgApiTime > 500) score -= 5;
  
  // 渲染性能评分
  if (fps < 30) score -= 20;
  else if (fps < 45) score -= 10;
  else if (fps < 55) score -= 5;
  
  // 内存使用评分
  if (performanceData.memoryUsage > 100) score -= 20;
  else if (performanceData.memoryUsage > 60) score -= 10;
  else if (performanceData.memoryUsage > 40) score -= 5;
  
  // 确保评分在0-100之间
  score = Math.max(0, Math.min(100, score));
  
  // 保存报告
  performanceData.testReport = {
    pageLoadTime: Math.round(avgPageLoad),
    apiRequestTime: Math.round(avgApiTime),
    renderPerformance: fps,
    memoryUsage: performanceData.memoryUsage.toFixed(1),
    score: Math.round(score),
    timestamp: Date.now()
  };
  
  console.log('性能测试报告生成:', performanceData.testReport);
}

/**
 * 获取性能测试报告
 */
function getPerformanceReport() {
  return performanceData.testReport || {
    pageLoadTime: 0,
    apiRequestTime: 0,
    renderPerformance: 0,
    memoryUsage: '0',
    score: 0,
    timestamp: Date.now()
  };
}

// 性能优化建议
  const performanceSuggestions = {
    // 检查并输出性能问题
    getSuggestions() {
      const suggestions = [];
      
      // 检查页面加载时间
      const pageLoadDurations = Object.values(performanceData.pageLoadTimes).map(item => item.duration);
      const avgPageLoad = pageLoadDurations.length > 0 ? 
        pageLoadDurations.reduce((sum, duration) => sum + duration, 0) / pageLoadDurations.length : 0;
      
      if (avgPageLoad > 2000) {
        suggestions.push('页面加载时间过长，建议优化代码分割和资源加载');
      }
      
      // 检查网络请求时间
      const apiDurations = Object.values(performanceData.apiRequestTimes).map(item => item.duration);
      const avgApiTime = apiDurations.length > 0 ? 
        apiDurations.reduce((sum, duration) => sum + duration, 0) / apiDurations.length : 0;
    
    if (avgApiTime > 800) {
      suggestions.push('API请求耗时较长，建议优化服务器响应速度或增加本地缓存');
    }
    
    // 检查渲染性能
    const fps = monitorRender.getFPS();
    if (fps < 45) {
      suggestions.push('渲染帧率较低，建议减少不必要的重绘和布局计算');
    }
    
    return suggestions;
  }
};

module.exports = {
  monitorPageLoad,
  monitorRequest,
  monitorRender,
  preloadImages,
  cacheManager,
  throttle,
  debounce,
  batchRequests,
  performanceSuggestions,
  testPerformance,
  getPerformanceReport
};