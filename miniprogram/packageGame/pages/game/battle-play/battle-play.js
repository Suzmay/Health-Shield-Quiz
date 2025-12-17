// packageGame/pages/game/battle-play/battle-play.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    // 游戏状态
    isGameEnd: false,              // 游戏是否结束
    isWin: false,                   // 是否获胜
    currentQuestionIndex: 0,        // 当前题目索引
    totalQuestions: 5,              // 总题目数
    countdownTime: 20,              // 每题倒计时（秒）
    selectedOption: -1,             // 用户选择的选项索引
    isAnswered: false,              // 是否已作答
    isLastQuestion: false,          // 是否为最后一题
    showSurrenderConfirm: false,    // 是否显示投降确认弹窗
    
    // 游戏数据
    questions: [],                  // 题目列表
    currentQuestion: {},            // 当前题目
    correctAnswerIndex: -1,         // 正确答案索引
    answerStartTime: 0,             // 答题开始时间
    answerTimes: [],                // 各题答题时间
    
    // 分数统计
    userScore: 0,                   // 用户得分
    opponentScore: 0,               // 对手得分
    correctCount: 0,                // 答对题数
    averageAnswerTime: 0,           // 平均答题时间
    
    // 对战信息
    mode: 'normal',                 // 对战模式：normal（普通）、expert（专家）
    opponentInfo: {},               // 对手信息
    userInfo: {                     // 用户信息
      nickname: '我',
      avatar: '',
      level: 1,
      winRate: 50
    },
    
    // 答题状态
    opponentAnswerStatus: '',       // 对手答题状态：''(未作答)、'thinking'(思考中)、'correct'(正确)、'wrong'(错误)
    myAnswerStatus: '',             // 我的答题状态
    
    // 提示信息
    currentTips: '请仔细阅读题目，快速作答！',
    
    // 计时器ID
    countdownTimer: null,
    opponentActionTimer: null,
    
    // 提示语列表
    tipsList: [
      '请仔细阅读题目，快速作答！',
      '加油！保持专注！',
      '时间有限，尽快选择答案！',
      '思考要快，但也要准确！',
      '对手正在努力，不要落后！'
    ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 解析URL参数
    if (options) {
      this.setData({
        mode: options.mode || 'normal',
        opponentInfo: options.opponent ? JSON.parse(decodeURIComponent(options.opponent)) : {}
      });
    }
    
    // 初始化游戏
    this.initGame();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 页面显示时的逻辑
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    // 清除所有计时器
    this.clearAllTimers();
  },

  /**
   * 初始化游戏
   */
  initGame() {
    // 获取用户信息
    this.getUserInfo();
    
    // 加载题目
    this.loadQuestions();
    
    // 初始化游戏状态
    this.startNewQuestion();
  },

  /**
   * 获取用户信息
   */
  getUserInfo() {
    // 实际项目中应从全局状态或服务器获取
    const userInfo = wx.getStorageSync('userInfo') || this.data.userInfo;
    this.setData({ userInfo });
  },

  /**
   * 加载题目
   */
  loadQuestions() {
    // 模拟题目数据
    const questions = [
      {
        id: 1,
        question: '以下哪个是JavaScript的基本数据类型？',
        type: '单选题',
        options: ['Array', 'Object', 'String', 'Function'],
        answer: 2,
        score: 10,
        explanation: 'String是JavaScript的基本数据类型，而Array、Object和Function都是引用数据类型。'
      },
      {
        id: 2,
        question: '在微信小程序中，用于存储本地数据的API是？',
        type: '单选题',
        options: ['wx.setStorage', 'wx.saveFile', 'wx.downloadFile', 'wx.getStorage'],
        answer: 0,
        score: 10,
        explanation: 'wx.setStorage是微信小程序中用于存储本地数据的API，wx.getStorage用于获取存储的数据。'
      },
      {
        id: 3,
        question: '以下哪个不是HTML5新增的标签？',
        type: '单选题',
        options: ['<header>', '<section>', '<div>', '<nav>'],
        answer: 2,
        score: 10,
        explanation: '<div>标签在HTML4中就已经存在，其他三个都是HTML5新增的语义化标签。'
      },
      {
        id: 4,
        question: 'CSS中，用于设置元素过渡效果的属性是？',
        type: '单选题',
        options: ['animation', 'transition', 'transform', 'translate'],
        answer: 1,
        score: 10,
        explanation: 'transition属性用于设置元素的过渡效果，animation用于设置动画，transform用于变换元素。'
      },
      {
        id: 5,
        question: '在React中，用于处理组件内部状态的Hook是？',
        type: '单选题',
        options: ['useEffect', 'useState', 'useContext', 'useReducer'],
        answer: 1,
        score: 10,
        explanation: 'useState是React中用于在函数组件中添加状态的Hook。'
      }
    ];
    
    // 如果是专家模式，增加难度
    if (this.data.mode === 'expert') {
      questions.forEach(q => q.score = 20);
      // 可以在这里替换为更难的题目
    }
    
    this.setData({
      questions,
      totalQuestions: questions.length
    });
  },

  /**
   * 开始新题目
   */
  startNewQuestion() {
    const { currentQuestionIndex, questions } = this.data;
    
    // 检查是否为最后一题
    const isLastQuestion = currentQuestionIndex >= questions.length - 1;
    
    // 设置当前题目
    const currentQuestion = questions[currentQuestionIndex];
    
    this.setData({
      currentQuestion,
      correctAnswerIndex: currentQuestion.answer,
      selectedOption: -1,
      isAnswered: false,
      isLastQuestion,
      countdownTime: 20, // 重置倒计时
      myAnswerStatus: '',
      opponentAnswerStatus: 'thinking'
    });
    
    // 记录答题开始时间
    this.setData({ answerStartTime: Date.now() });
    
    // 开始倒计时
    this.startCountdown();
    
    // 模拟对手答题
    this.simulateOpponentAction();
    
    // 随机显示提示语
    this.showRandomTip();
  },

  /**
   * 开始倒计时
   */
  startCountdown() {
    // 清除之前的计时器
    if (this.data.countdownTimer) {
      clearInterval(this.data.countdownTimer);
    }
    
    let countdownTime = this.data.countdownTime;
    const countdownTimer = setInterval(() => {
      countdownTime--;
      this.setData({ countdownTime });
      
      // 时间到，自动提交（如果未答题）
      if (countdownTime <= 0 && !this.data.isAnswered) {
        this.handleTimeout();
      }
      
      // 最后5秒提醒
      if (countdownTime === 5 && !this.data.isAnswered) {
        wx.vibrateShort();
        this.setData({ currentTips: '时间不多了！' });
      }
    }, 1000);
    
    this.setData({ countdownTimer });
  },

  /**
   * 模拟对手答题
   */
  simulateOpponentAction() {
    // 清除之前的计时器
    if (this.data.opponentActionTimer) {
      clearTimeout(this.data.opponentActionTimer);
    }
    
    // 对手答题时间：3-15秒之间
    const opponentAnswerTime = Math.floor(Math.random() * 12) + 3;
    
    const opponentActionTimer = setTimeout(() => {
      // 对手答题正确率：60-80%
      const correctProbability = 0.6 + Math.random() * 0.2;
      const isOpponentCorrect = Math.random() < correctProbability;
      
      this.setData({
        opponentAnswerStatus: isOpponentCorrect ? 'correct' : 'wrong'
      });
      
      // 如果对手答对，增加对手分数
      if (isOpponentCorrect && !this.data.isAnswered) {
        const { opponentScore, currentQuestion } = this.data;
        this.setData({
          opponentScore: opponentScore + currentQuestion.score
        });
      }
    }, opponentAnswerTime * 1000);
    
    this.setData({ opponentActionTimer });
  },

  /**
   * 随机显示提示语
   */
  showRandomTip() {
    const { tipsList } = this.data;
    const randomIndex = Math.floor(Math.random() * tipsList.length);
    this.setData({
      currentTips: tipsList[randomIndex]
    });
  },

  /**
   * 选择选项
   */
  selectOption(e) {
    if (this.data.isAnswered) return;
    
    const index = e.currentTarget.dataset.index;
    this.setData({ selectedOption: index });
  },

  /**
   * 提交答案
   */
  submitAnswer() {
    if (this.data.isAnswered || this.data.selectedOption === -1) return;
    
    // 计算答题时间
    const answerTime = Math.floor((Date.now() - this.data.answerStartTime) / 1000);
    this.data.answerTimes.push(answerTime);
    
    // 判断答案是否正确
    const isCorrect = this.data.selectedOption === this.data.correctAnswerIndex;
    
    // 更新得分和答题状态
    let { userScore, correctCount } = this.data;
    if (isCorrect) {
      userScore += this.data.currentQuestion.score;
      correctCount++;
      this.setData({ myAnswerStatus: 'correct' });
      // 正确时震动反馈
      wx.vibrateShort();
    } else {
      this.setData({ myAnswerStatus: 'wrong' });
    }
    
    this.setData({
      isAnswered: true,
      userScore,
      correctCount
    });
    
    // 清除倒计时
    this.clearCountdown();
    
    // 如果是最后一题，显示结果
    if (this.data.isLastQuestion) {
      setTimeout(() => {
        this.calculateGameResult();
      }, 3000);
    }
  },

  /**
   * 处理超时
   */
  handleTimeout() {
    if (this.data.isAnswered) return;
    
    // 记录答题时间
    const answerTime = Math.floor((Date.now() - this.data.answerStartTime) / 1000);
    this.data.answerTimes.push(answerTime);
    
    this.setData({
      isAnswered: true,
      myAnswerStatus: 'wrong'
    });
    
    // 清除倒计时
    this.clearCountdown();
    
    // 提示超时
    wx.showToast({
      title: '时间到！',
      icon: 'none'
    });
    
    // 如果是最后一题，显示结果
    if (this.data.isLastQuestion) {
      setTimeout(() => {
        this.calculateGameResult();
      }, 3000);
    }
  },

  /**
   * 下一题
   */
  nextQuestion() {
    if (!this.data.isAnswered) return;
    
    // 增加题目索引
    let { currentQuestionIndex } = this.data;
    currentQuestionIndex++;
    
    this.setData({ currentQuestionIndex });
    
    // 开始新题目
    this.startNewQuestion();
  },

  /**
   * 计算游戏结果
   */
  calculateGameResult() {
    const { userScore, opponentScore, answerTimes, correctCount, totalQuestions } = this.data;
    
    // 计算平均答题时间
    const totalAnswerTime = answerTimes.reduce((sum, time) => sum + time, 0);
    const averageAnswerTime = answerTimes.length > 0 ? Math.round(totalAnswerTime / answerTimes.length) : 0;
    
    // 判断胜负
    const isWin = userScore > opponentScore;
    
    this.setData({
      isGameEnd: true,
      isWin,
      averageAnswerTime
    });
    
    // 清除所有计时器
    this.clearAllTimers();
    
    // 保存战绩
    this.saveBattleRecord(isWin);
  },

  /**
   * 保存对战记录
   */
  saveBattleRecord(isWin) {
    const { userScore, opponentScore, opponentInfo } = this.data;
    
    const record = {
      result: isWin ? 'win' : 'lose',
      opponentName: opponentInfo.nickname || '对手',
      userScore,
      opponentScore,
      matchTime: this.formatDateTime(new Date())
    };
    
    // 获取现有记录
    const records = wx.getStorageSync('recentBattleRecords') || [];
    records.unshift(record);
    
    // 只保留最近5条记录
    const recentRecords = records.slice(0, 5);
    wx.setStorageSync('recentBattleRecords', recentRecords);
  },

  /**
   * 格式化日期时间
   */
  formatDateTime(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  },

  /**
   * 投降游戏
   */
  surrenderGame() {
    this.setData({ showSurrenderConfirm: true });
  },

  /**
   * 取消投降
   */
  cancelSurrender() {
    this.setData({ showSurrenderConfirm: false });
  },

  /**
   * 确认投降
   */
  confirmSurrender() {
    // 设置为失败
    this.setData({
      isGameEnd: true,
      isWin: false,
      averageAnswerTime: 0,
      showSurrenderConfirm: false
    });
    
    // 清除所有计时器
    this.clearAllTimers();
    
    // 保存投降记录
    this.saveBattleRecord(false);
    
    // 显示提示
    wx.showToast({
      title: '你已投降',
      icon: 'none'
    });
  },

  /**
   * 重新开始游戏
   */
  restartGame() {
    // 重置游戏状态
    this.setData({
      isGameEnd: false,
      isWin: false,
      currentQuestionIndex: 0,
      userScore: 0,
      opponentScore: 0,
      correctCount: 0,
      answerTimes: []
    });
    
    // 开始新游戏
    this.startNewQuestion();
  },

  /**
   * 退出到大厅
   */
  exitToLobby() {
    wx.navigateBack();
  },

  /**
   * 退出对战
   */
  exitBattle() {
    wx.showModal({
      title: '确认退出',
      content: '退出将被视为失败，是否继续？',
      success: (res) => {
        if (res.confirm) {
          wx.navigateBack();
        }
      }
    });
  },

  /**
   * 分享对战
   */
  shareBattle() {
    // 实际项目中实现分享逻辑
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  /**
   * 分享结果
   */
  shareResult() {
    const { isWin, userScore, opponentScore, correctCount, totalQuestions } = this.data;
    
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  /**
   * 清除倒计时
   */
  clearCountdown() {
    if (this.data.countdownTimer) {
      clearInterval(this.data.countdownTimer);
      this.setData({ countdownTimer: null });
    }
  },

  /**
   * 清除对手动作计时器
   */
  clearOpponentTimer() {
    if (this.data.opponentActionTimer) {
      clearTimeout(this.data.opponentActionTimer);
      this.setData({ opponentActionTimer: null });
    }
  },

  /**
   * 清除所有计时器
   */
  clearAllTimers() {
    this.clearCountdown();
    this.clearOpponentTimer();
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    // 游戏中不允许下拉刷新
    wx.stopPullDownRefresh();
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    const { isGameEnd, isWin, userScore, opponentScore } = this.data;
    
    if (isGameEnd) {
      // 游戏结束时分享结果
      return {
        title: isWin ? `我在知识对战中获胜了！比分 ${userScore}:${opponentScore}` : `我在知识对战中失败了，快来帮我！`,
        path: '/packageGame/pages/game/battle-match/battle-match',
        imageUrl: isWin ? '/image/victory-share.png' : '/image/defeat-share.png'
      };
    } else {
      // 游戏进行中分享邀请
      return {
        title: '来和我一起实时对战吧！',
        path: '/packageGame/pages/game/battle-match/battle-match',
        imageUrl: '/image/battle-share.png'
      };
    }
  }
})