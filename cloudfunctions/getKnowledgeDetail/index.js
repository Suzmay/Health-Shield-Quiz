// 云函数入口文件
const cloud = require('wx-server-sdk');

cloud.init();
const db = cloud.database();

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const { knowledgeId } = event;
  
  try {
    // 参数校验
    if (!knowledgeId) {
      return {
        code: 400,
        message: '知识ID不能为空'
      };
    }
    
    // 查询知识详情
    const knowledgeRes = await db.collection('knowledge')
      .doc(knowledgeId)
      .get();
    
    // 知识不存在
    if (!knowledgeRes.data) {
      return {
        code: 404,
        message: '知识不存在'
      };
    }
    
    // 增加浏览量（使用事务确保数据一致性）
    const transaction = await db.startTransaction();
    await transaction.collection('knowledge')
      .doc(knowledgeId)
      .update({
        data: {
          viewCount: db.command.inc(1)
        }
      });
    await transaction.commit();
    
    // 更新返回的数据中的浏览量
    const updatedData = {
      ...knowledgeRes.data,
      viewCount: knowledgeRes.data.viewCount + 1
    };
    
    // 查询收藏状态
    if (wxContext.OPENID) {
      const favoriteRes = await db.collection('user_favorites')
        .where({
          user_id: wxContext.OPENID,
          item_id: knowledgeId,
          type: 'knowledge'
        })
        .get();
      
      updatedData.isFavorite = favoriteRes.data.length > 0;
    } else {
      updatedData.isFavorite = false;
    }
    
    // 查询相关知识（相同分类下的其他知识，不包含当前知识）
    const relatedRes = await db.collection('knowledge')
      .where({
        category: updatedData.category,
        _id: db.command.neq(knowledgeId)
      })
      .limit(5)
      .orderBy('publishDate', 'desc')
      .get();
    
    return {
      code: 200,
      data: {
        detail: updatedData,
        related: relatedRes.data
      }
    };
  } catch (error) {
    console.error('获取知识详情失败:', error);
    return {
      code: 500,
      message: '获取知识详情失败',
      error: error.message
    };
  }
};