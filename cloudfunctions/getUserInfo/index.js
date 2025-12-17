// 云函数入口文件
const cloud = require('wx-server-sdk');

cloud.init();
const db = cloud.database();

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const { userId, token } = event;
  
  try {
    // 验证用户身份
    let user;
    if (userId && token) {
      // 通过userId和token验证
      const userRes = await db.collection('users')
        .where({
          _id: userId,
          token: token
        })
        .get();
      
      if (userRes.data.length === 0) {
        return {
          success: false,
          error: '用户身份验证失败，请重新登录'
        };
      }
      
      user = userRes.data[0];
    } else if (wxContext.OPENID) {
      // 通过openid获取用户信息（微信登录）
      const userRes = await db.collection('users')
        .where({
          openid: wxContext.OPENID
        })
        .get();
      
      if (userRes.data.length === 0) {
        return {
          success: false,
          error: '用户不存在'
        };
      }
      
      user = userRes.data[0];
    } else {
      return {
        success: false,
        error: '缺少必要的用户信息'
      };
    }
    
    // 返回用户信息（不包含敏感信息）
    return {
      success: true,
      data: {
        _id: user._id,
        username: user.username,
        nickName: user.nickName || user.username,
        avatarUrl: user.avatarUrl || '',
        score: user.score || 0,
        level: user.level || 1,
        createTime: user.createTime,
        lastLoginTime: user.lastLoginTime
      }
    };
  } catch (error) {
    console.error('获取用户信息失败:', error);
    return {
      success: false,
      error: '获取用户信息失败，请稍后重试'
    };
  }
};