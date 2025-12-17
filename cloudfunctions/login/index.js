// 云函数入口文件
const cloud = require('wx-server-sdk');

cloud.init();
const db = cloud.database();

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const { username, password, type } = event;
  
  try {
    if (type === 'account') {
      // 账号密码登录
      const userRes = await db.collection('users')
        .where({
          username: username,
          password: password // 实际开发中应该加密存储密码
        })
        .get();
      
      if (userRes.data.length > 0) {
        const user = userRes.data[0];
        
        // 生成token（实际开发中应该使用更安全的方式）
        const token = `token_${Date.now()}_${user._id}`;
        
        // 更新用户最后登录时间
        await db.collection('users').doc(user._id).update({
          data: {
            lastLoginTime: db.serverDate(),
            token: token
          }
        });
        
        return {
          success: true,
          data: {
            token: token,
            userInfo: {
              _id: user._id,
              username: user.username,
              nickName: user.nickName || user.username,
              avatarUrl: user.avatarUrl || '',
              score: user.score || 0,
              level: user.level || 1
            }
          }
        };
      } else {
        return {
          success: false,
          error: '用户名或密码错误'
        };
      }
    } else if (type === 'wechat') {
      // 微信登录
      const { code } = event;
      
      // 调用微信登录接口获取openid
      const wxResult = await cloud.openapi.login({
        code,
      });
      
      const { openid } = wxResult;
      
      // 查找或创建用户
      const userRes = await db.collection('users')
        .where({
          openid: openid
        })
        .get();
      
      let user;
      if (userRes.data.length > 0) {
        user = userRes.data[0];
        // 更新用户信息
        await db.collection('users').doc(user._id).update({
          data: {
            lastLoginTime: db.serverDate(),
            ...event.userInfo // 更新微信用户信息
          }
        });
      } else {
        // 创建新用户
        const newUser = {
          openid: openid,
          username: `wx_${openid.substring(0, 8)}`,
          password: '',
          createTime: db.serverDate(),
          lastLoginTime: db.serverDate(),
          score: 0,
          level: 1,
          ...event.userInfo
        };
        
        const createRes = await db.collection('users').add({
          data: newUser
        });
        
        user = {
          _id: createRes._id,
          ...newUser
        };
      }
      
      // 生成token
      const token = `token_${Date.now()}_${user._id}`;
      
      // 更新token
      await db.collection('users').doc(user._id).update({
        data: {
          token: token
        }
      });
      
      return {
        success: true,
        data: {
          token: token,
          userInfo: {
            _id: user._id,
            username: user.username,
            nickName: user.nickName || user.username,
            avatarUrl: user.avatarUrl || '',
            score: user.score || 0,
            level: user.level || 1
          }
        }
      };
    }
  } catch (error) {
    console.error('登录失败:', error);
    return {
      success: false,
      error: '登录失败，请稍后重试'
    };
  }
};