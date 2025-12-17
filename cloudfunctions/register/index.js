// 云函数入口文件
const cloud = require('wx-server-sdk');

cloud.init();
const db = cloud.database();

// 云函数入口函数
exports.main = async (event, context) => {
  const { username, password, confirmPassword, nickName = '' } = event;
  
  try {
    // 参数验证
    if (!username || !password) {
      return {
        success: false,
        error: '用户名和密码不能为空'
      };
    }
    
    if (password !== confirmPassword) {
      return {
        success: false,
        error: '两次输入的密码不一致'
      };
    }
    
    // 检查用户名是否已存在
    const userRes = await db.collection('users')
      .where({
        username: username
      })
      .get();
    
    if (userRes.data.length > 0) {
      return {
        success: false,
        error: '用户名已存在'
      };
    }
    
    // 创建新用户
    const newUser = {
      username: username,
      password: password, // 实际开发中应该加密存储密码
      nickName: nickName || username,
      avatarUrl: '',
      createTime: db.serverDate(),
      lastLoginTime: db.serverDate(),
      score: 0,
      level: 1,
      token: '',
      openid: ''
    };
    
    const result = await db.collection('users').add({
      data: newUser
    });
    
    return {
      success: true,
      data: {
        userId: result._id,
        username: username,
        message: '注册成功'
      }
    };
  } catch (error) {
    console.error('注册失败:', error);
    return {
      success: false,
      error: '注册失败，请稍后重试'
    };
  }
};