App({
  onLaunch() {
    // 初始化数据
    this.initData();
    
    // 预加载常用页面，提升切换速度
    this.preloadPages();
  },

  initData() {
    // 初始化课程数据
    const courses = wx.getStorageSync('courses') || {};
    if (Object.keys(courses).length === 0) {
      const defaultCourses = {
        'monday': [],
        'tuesday': [],
        'wednesday': [],
        'thursday': [],
        'friday': []
      };
      wx.setStorageSync('courses', defaultCourses);
    }

    // 初始化书籍数据
    const books = wx.getStorageSync('books') || [];
    if (books.length === 0) {
      wx.setStorageSync('books', []);
    }
  },

  preloadPages() {
    // 预加载常用页面
    const pagesToPreload = [
      '/pages/course/index',
      '/pages/book/index',
      '/pages/schedule/index',
      '/pages/pack/index'
    ];
    
    pagesToPreload.forEach(url => {
      wx.preloadPage({
        url: url,
        success: () => {
          console.log('预加载成功:', url);
        },
        fail: (err) => {
          console.log('预加载失败:', url, err);
        }
      });
    });
  },

  globalData: {
    userInfo: null
  }
});

