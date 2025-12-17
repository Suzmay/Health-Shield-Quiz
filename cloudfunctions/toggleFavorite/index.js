// 云函数入口文件
const cloud = require('wx-server-sdk');

cloud.init();
const db = cloud.database();

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const { itemId, type, isFavorite } = event;
  
  try {
    // 参数校验
    if (!itemId || !type) {
      return {
        code: 400,
        message: '参数不完整'
      };
    }
    
    // 验证类型是否支持
    const supportedTypes = ['knowledge', 'quiz'];
    if (!supportedTypes.includes(type)) {
      return {
        code: 400,
        message: '不支持的收藏类型'
      };
    }
    
    // 查询收藏记录是否存在
    const favoriteRes = await db.collection('user_favorites')
      .where({
        user_id: wxContext.OPENID,
        item_id: itemId,
        type: type
      })
      .get();
    
    const favoriteExists = favoriteRes.data.length > 0;
    
    if (isFavorite) {
      // 添加收藏
      if (!favoriteExists) {
        await db.collection('user_favorites').add({
          data: {
            user_id: wxContext.OPENID,
            item_id: itemId,
            type: type,
            createTime: db.serverDate()
          }
        });
        
        // 更新对应内容的收藏数
        await db.collection(type === 'knowledge' ? 'knowledge' : 'quiz_list')
          .doc(itemId)
          .update({
            data: {
              favoriteCount: db.command.inc(1)
            }
          });
        
        return {
          code: 200,
          message: '收藏成功',
          isFavorite: true
        };
      } else {
        return {
          code: 200,
          message: '已经收藏过了',
          isFavorite: true
        };
      }
    } else {
      // 取消收藏
      if (favoriteExists) {
        await db.collection('user_favorites')
          .where({
            user_id: wxContext.OPENID,
            item_id: itemId,
            type: type
          })
          .remove();
        
        // 更新对应内容的收藏数
        await db.collection(type === 'knowledge' ? 'knowledge' : 'quiz_list')
          .doc(itemId)
          .update({
            data: {
              favoriteCount: db.command.inc(-1)
            }
          });
        
        return {
          code: 200,
          message: '取消收藏成功',
          isFavorite: false
        };
      } else {
        return {
          code: 200,
          message: '未收藏过此内容',
          isFavorite: false
        };
      }
    }
  } catch (error) {
    console.error('处理收藏操作失败:', error);
    return {
      code: 500,
      message: '处理收藏操作失败',
      error: error.message
    };
  }
};