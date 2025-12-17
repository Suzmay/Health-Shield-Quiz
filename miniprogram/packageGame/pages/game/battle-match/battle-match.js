// packageGame/pages/game/battle-match/battle-match.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    // 匹配状态
    isMatching: false,      // 是否正在匹配中
    isMatched: false,       // 是否已匹配成功
    matchTime: 0,           // 匹配计时器（秒）
    countdownTime: 5,       // 匹配成功后的倒计时（秒）
    matchTips: '',          // 匹配过程中的提示信息
    selectedMode: 'normal', // 选中的对战模式：normal（普通）、expert（专家）
    
    // 对手信息
    opponentInfo: {
      nickname: '',
      avatar: '',
      level: 1,
      winRate: 50
    },
    
    // 最近战绩（模拟数据）
    recentRecords: [
      {
        result: 'win',
        opponentName: '知识达人',
        userScore: 8,
        opponentScore: 5,
        matchTime: '2025-11-27 15:30'
      },
      {
        result: 'lose',
        opponentName: '学霸小王',
        userScore: 6,
        opponentScore: 9,
        matchTime: '2025-11-27 14:15'
      }
    ],
    
    // 匹配提示语列表
    matchTipsList: [
      '系统正在为您寻找合适的对手...',
      '别着急，优质对手值得等待',
      '搜索范围正在扩大...',
      '即将找到匹配的玩家！'
    ],
    
    // 计时器ID
    matchTimer: null,
    countdownTimer: null
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 初始化页面数据
    this.initPage();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 每次显示页面时重置状态
    this.resetState();
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    // 清除所有计时器
    this.clearAllTimers();
  },

  /**
   * 初始化页面
   */
  initPage() {
    // 获取用户信息和最近战绩
    // 这里可以从本地存储或服务器获取数据
    this.setData({
      recentRecords: this.getRecentRecords()
    });
  },

  /**
   * 重置页面状态
   */
  resetState() {
    this.setData({
      isMatching: false,
      isMatched: false,
      matchTime: 0,
      countdownTime: 5,
      matchTips: '',
      opponentInfo: {
        nickname: '',
        avatar: '',
        level: 1,
        winRate: 50
      }
    });
    
    // 清除所有计时器
    this.clearAllTimers();
  },

  /**
   * 清除所有计时器
   */
  clearAllTimers() {
    if (this.data.matchTimer) {
      clearInterval(this.data.matchTimer);
      this.setData({ matchTimer: null });
    }
    
    if (this.data.countdownTimer) {
      clearInterval(this.data.countdownTimer);
      this.setData({ countdownTimer: null });
    }
  },

  /**
   * 获取最近战绩（模拟）
   */
  getRecentRecords() {
    // 实际项目中应从服务器获取
    const records = wx.getStorageSync('recentBattleRecords') || [];
    return records.length > 0 ? records : this.data.recentRecords;
  },

  /**
   * 保存最近战绩
   */
  saveRecentRecord(record) {
    const records = this.getRecentRecords();
    records.unshift(record);
    // 只保留最近5条记录
    const recentRecords = records.slice(0, 5);
    wx.setStorageSync('recentBattleRecords', recentRecords);
    this.setData({ recentRecords });
  },

  /**
   * 选择对战模式
   */
  selectMode(e) {
    const mode = e.currentTarget.dataset.mode;
    this.setData({ selectedMode: mode });
  },

  /**
   * 开始匹配
   */
  startMatching() {
    this.setData({
      isMatching: true,
      matchTime: 0,
      matchTips: this.data.matchTipsList[0]
    });
    
    // 开始匹配计时器
    let matchTime = 0;
    const matchTimer = setInterval(() => {
      matchTime++;
      this.setData({ matchTime });
      
      // 每隔3秒更换提示语
      if (matchTime % 3 === 0) {
        const randomIndex = Math.floor(Math.random() * this.data.matchTipsList.length);
        this.setData({
          matchTips: this.data.matchTipsList[randomIndex]
        });
      }
      
      // 模拟5-8秒后匹配成功
      if (matchTime >= 5 && matchTime <= 8 && Math.random() > 0.7) {
        this.handleMatchSuccess();
      }
      
      // 最长匹配时间15秒
      if (matchTime >= 15) {
        this.handleMatchSuccess();
      }
    }, 1000);
    
    this.setData({ matchTimer });
    
    // 显示加载提示
    wx.showLoading({
      title: '正在匹配...',
      mask: true
    });
  },

  /**
   * 取消匹配
   */
  cancelMatching() {
    // 清除计时器
    this.clearAllTimers();
    
    // 重置状态
    this.resetState();
    
    // 隐藏加载提示
    wx.hideLoading();
    
    wx.showToast({
      title: '已取消匹配',
      icon: 'none'
    });
  },

  /**
   * 处理匹配成功
   */
  handleMatchSuccess() {
    // 清除匹配计时器
    if (this.data.matchTimer) {
      clearInterval(this.data.matchTimer);
      this.setData({ matchTimer: null });
    }
    
    // 隐藏加载提示
    wx.hideLoading();
    
    // 生成随机对手信息
    const opponentNames = ['知识达人', '学霸小王', '答题高手', '学神小李', '智慧之星'];
    const randomName = opponentNames[Math.floor(Math.random() * opponentNames.length)];
    const randomLevel = Math.floor(Math.random() * 10) + 1;
    const randomWinRate = Math.floor(Math.random() * 50) + 30;
    
    this.setData({
      isMatched: true,
      opponentInfo: {
        nickname: randomName,
        avatar: '/image/default-avatar.png',
        level: randomLevel,
        winRate: randomWinRate
      },
      countdownTime: 5
    });
    
    // 开始倒计时
    let countdownTime = 5;
    const countdownTimer = setInterval(() => {
      countdownTime--;
      this.setData({ countdownTime });
      
      if (countdownTime <= 0) {
        // 倒计时结束，进入对战页面
        this.enterBattle();
      }
    }, 1000);
    
    this.setData({ countdownTimer });
  },

  /**
   * 进入对战页面
   */
  enterBattle() {
    // 清除所有计时器
    this.clearAllTimers();
    
    // 跳转到对战游戏页面
    wx.navigateTo({
      url: `/packageGame/pages/game/battle-play/battle-play?mode=${this.data.selectedMode}&opponent=${encodeURIComponent(JSON.stringify(this.data.opponentInfo))}`,
      success: () => {
        console.log('进入对战页面成功');
      },
      fail: (error) => {
        console.error('进入对战页面失败:', error);
        wx.showToast({
          title: '进入对战失败',
          icon: 'error'
        });
      }
    });
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    // 重新加载数据
    this.initPage();
    
    // 停止下拉刷新
    wx.stopPullDownRefresh();
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '来和我一起实时对战吧！',
      path: '/packageGame/pages/game/battle-match/battle-match',
      imageUrl: '/image/battle-share.png'
    };
  }
})