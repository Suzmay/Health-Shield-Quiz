// 云函数入口文件
const cloud = require('wx-server-sdk');

cloud.init();
const db = cloud.database();
const _ = db.command;

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const { category, page = 1, size = 10, search, onlyFavorite } = event;
  
  try {
    // 构建查询条件
    const query = db.collection('knowledge');
    let condition = {};
    
    // 按分类筛选
    if (category) {
      condition.category = category;
    }
    
    // 搜索功能
    if (search) {
      condition = _.or([
        { title: db.RegExp({ regexp: search, options: 'i' }) },
        { summary: db.RegExp({ regexp: search, options: 'i' }) }
      ]);
    }
    
    // 只显示收藏的内容
    if (onlyFavorite) {
      // 查询用户收藏的知识ID列表
      const favoritesRes = await db.collection('user_favorites')
        .where({
          user_id: wxContext.OPENID,
          type: 'knowledge'
        })
        .field({
          item_id: true
        })
        .get();
      
      if (favoritesRes.data.length > 0) {
        const knowledgeIds = favoritesRes.data.map(item => item.item_id);
        condition._id = db.command.in(knowledgeIds);
      } else {
        // 如果没有收藏，返回空数组
        return {
          code: 200,
          data: [],
          total: 0,
          hasMore: false
        };
      }
    }
    
    // 计算总数
    const countResult = await query.where(condition).count();
    const total = countResult.total;
    
    // 分页查询
    const result = await query.where(condition)
      .skip((page - 1) * size)
      .limit(size)
      .orderBy('publishDate', 'desc')
      .get();
    
    // 查询每个知识的收藏状态
    if (wxContext.OPENID) {
      const knowledgeIds = result.data.map(item => item._id);
      const favoritesRes = await db.collection('user_favorites')
        .where({
          user_id: wxContext.OPENID,
          item_id: _.in(knowledgeIds),
          type: 'knowledge'
        })
        .get();
      
      const favoriteMap = {};
      favoritesRes.data.forEach(item => {
        favoriteMap[item.item_id] = true;
      });
      
      // 添加收藏状态到数据中
      result.data = result.data.map(item => ({
        ...item,
        isFavorite: favoriteMap[item._id] || false
      }));
    }
    
    return {
      code: 200,
      data: result.data,
      total,
      hasMore: (page - 1) * size + result.data.length < total
    };
  } catch (error) {
    console.error('获取知识列表失败:', error);
    return {
      code: 500,
      message: '获取知识列表失败',
      error: error.message
    };
  }
};