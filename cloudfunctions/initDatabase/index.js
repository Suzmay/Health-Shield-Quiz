// 云函数入口文件 - 数据库初始化脚本
const cloud = require('wx-server-sdk');

cloud.init();
const db = cloud.database();

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    // 1. 创建用户集合
    await createUserCollection();
    
    // 2. 创建知识集合
    await createKnowledgeCollection();
    
    // 3. 创建答题集合
    await createQuizCollections();
    
    // 4. 创建用户收藏集合
    await createFavoriteCollection();
    
    // 5. 创建用户答题记录集合
    await createRecordCollection();
    
    return {
      code: 200,
      message: '数据库初始化成功',
      data: {
        collections: ['users', 'knowledge', 'quiz_list', 'quiz_questions', 'user_favorites', 'quiz_records']
      }
    };
  } catch (error) {
    console.error('数据库初始化失败:', error);
    return {
      code: 500,
      message: '数据库初始化失败',
      error: error.message
    };
  }
};

// 创建用户集合
async function createUserCollection() {
  try {
    // 尝试创建集合
    await db.createCollection('users');
    console.log('创建 users 集合成功');
  } catch (e) {
    if (e.errCode !== -3502) {
      throw e;
    }
    console.log('users 集合已存在');
  }
  
  // 创建索引
  try {
    await db.collection('users').createIndex({
      openid: 1
    }, { unique: true });
    console.log('创建 users.openid 索引成功');
  } catch (e) {
    console.log('users.openid 索引已存在');
  }
}

// 创建知识集合
async function createKnowledgeCollection() {
  try {
    // 尝试创建集合
    await db.createCollection('knowledge');
    console.log('创建 knowledge 集合成功');
  } catch (e) {
    if (e.errCode !== -3502) {
      throw e;
    }
    console.log('knowledge 集合已存在');
  }
  
  // 创建索引
  try {
    await db.collection('knowledge').createIndex({
      category: 1,
      publishDate: -1
    });
    console.log('创建 knowledge.category, publishDate 索引成功');
  } catch (e) {
    console.log('knowledge.category, publishDate 索引已存在');
  }
}

// 创建答题集合
async function createQuizCollections() {
  // 创建答题列表集合
  try {
    await db.createCollection('quiz_list');
    console.log('创建 quiz_list 集合成功');
  } catch (e) {
    if (e.errCode !== -3502) {
      throw e;
    }
    console.log('quiz_list 集合已存在');
  }
  
  // 创建题目集合
  try {
    await db.createCollection('quiz_questions');
    console.log('创建 quiz_questions 集合成功');
  } catch (e) {
    if (e.errCode !== -3502) {
      throw e;
    }
    console.log('quiz_questions 集合已存在');
  }
  
  // 创建索引
  try {
    await db.collection('quiz_list').createIndex({
      category: 1,
      createTime: -1
    });
    console.log('创建 quiz_list.category, createTime 索引成功');
  } catch (e) {
    console.log('quiz_list.category, createTime 索引已存在');
  }
  
  try {
    await db.collection('quiz_questions').createIndex({
      quiz_id: 1,
      order: 1
    });
    console.log('创建 quiz_questions.quiz_id, order 索引成功');
  } catch (e) {
    console.log('quiz_questions.quiz_id, order 索引已存在');
  }
}

// 创建用户收藏集合
async function createFavoriteCollection() {
  try {
    // 尝试创建集合
    await db.createCollection('user_favorites');
    console.log('创建 user_favorites 集合成功');
  } catch (e) {
    if (e.errCode !== -3502) {
      throw e;
    }
    console.log('user_favorites 集合已存在');
  }
  
  // 创建索引
  try {
    await db.collection('user_favorites').createIndex({
      user_id: 1,
      type: 1,
      item_id: 1
    }, { unique: true });
    console.log('创建 user_favorites.user_id, type, item_id 唯一索引成功');
  } catch (e) {
    console.log('user_favorites.user_id, type, item_id 索引已存在');
  }
}

// 创建用户答题记录集合
async function createRecordCollection() {
  try {
    // 尝试创建集合
    await db.createCollection('quiz_records');
    console.log('创建 quiz_records 集合成功');
  } catch (e) {
    if (e.errCode !== -3502) {
      throw e;
    }
    console.log('quiz_records 集合已存在');
  }
  
  // 创建索引
  try {
    await db.collection('quiz_records').createIndex({
      user_id: 1,
      createTime: -1
    });
    console.log('创建 quiz_records.user_id, createTime 索引成功');
  } catch (e) {
    console.log('quiz_records.user_id, createTime 索引已存在');
  }
  
  try {
    await db.collection('quiz_records').createIndex({
      quiz_id: 1,
      user_id: 1
    });
    console.log('创建 quiz_records.quiz_id, user_id 索引成功');
  } catch (e) {
    console.log('quiz_records.quiz_id, user_id 索引已存在');
  }
}