const Storage = require('../../utils/storage.js');

Page({
  data: {
    dayKey: 'monday',
    selectedDay: '周一',
    selectedDayIndex: 0,
    dayList: ['周一', '周二', '周三', '周四', '周五'],
    dayKeyMap: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
    bookGroups: [],
    packedCount: 0,
    totalCount: 0,
    progress: 0,
    showSuccess: false,
    flyingBooks: []
  },

  onLoad(options) {
    // 如果通过参数传入日期，使用参数
    if (options.day) {
      const dayKeyMap = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
      const dayList = ['周一', '周二', '周三', '周四', '周五'];
      const index = dayKeyMap.indexOf(options.day);
      if (index !== -1) {
        this.setData({
          dayKey: options.day,
          selectedDay: dayList[index],
          selectedDayIndex: index
        });
      }
    } else {
      // 否则，默认选择明天
      this.setDefaultToTomorrow();
    }
    this.loadBooks();
  },

  // 计算并设置明天为默认选中
  setDefaultToTomorrow() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    
    // 获取明天的星期几（0=周日, 1=周一, ..., 6=周六）
    const dayOfWeek = tomorrow.getDay();
    
    // 将星期几转换为周一到周五的索引
    // JavaScript的getDay(): 0=周日, 1=周一, 2=周二, 3=周三, 4=周四, 5=周五, 6=周六
    // 我们的索引: 0=周一, 1=周二, 2=周三, 3=周四, 4=周五
    let index = 0;
    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
      // 周一(1) -> 索引0, 周二(2) -> 索引1, 周三(3) -> 索引2, 周四(4) -> 索引3, 周五(5) -> 索引4
      index = dayOfWeek - 1;
    } else {
      // 如果明天是周六(6)或周日(0)，默认选择周一（索引0）
      index = 0;
    }
    
    const dayList = ['周一', '周二', '周三', '周四', '周五'];
    const dayKeyMap = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    
    this.setData({
      selectedDayIndex: index,
      selectedDay: dayList[index],
      dayKey: dayKeyMap[index]
    });
    
    console.log('默认选中明天:', {
      today: today.toLocaleDateString(),
      tomorrow: tomorrow.toLocaleDateString(),
      dayOfWeek: dayOfWeek,
      selectedIndex: index,
      selectedDay: dayList[index],
      dayKey: dayKeyMap[index]
    });
  },

  switchDay(e) {
    const day = e.currentTarget.dataset.day;
    const dayMap = {
      'monday': '周一',
      'tuesday': '周二',
      'wednesday': '周三',
      'thursday': '周四',
      'friday': '周五'
    };
    const dayKeyMap = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    const index = dayKeyMap.indexOf(day);
    
    this.setData({
      dayKey: day,
      selectedDay: dayMap[day] || '周一',
      selectedDayIndex: index !== -1 ? index : 0
    });
    
    // 重新加载书籍数据
    this.loadBooks();
  },

  onShow() {
    // 只在必要时重新加载
    // this.loadBooks();
  },

  loadBooks() {
    // 使用防抖优化
    if (this._loadingBooks) {
      return;
    }
    this._loadingBooks = true;
    
    // 获取课程数据
    const allCourses = Storage.getCourses();
    const schedule = allCourses[this.data.dayKey] || [];
    
    // 获取书籍数据
    const allBooks = Storage.getBooks();
    
    // 按学科分组书籍，并初始化packed状态
    const subjectSet = new Set(schedule.map(c => c.subject));
    const bookGroups = [];
    let totalCount = 0;
    
    subjectSet.forEach(subject => {
      const books = allBooks
        .filter(book => book.subject === subject)
        .map(book => ({
          ...book,
          packed: false
        }));
      
      if (books.length > 0) {
        bookGroups.push({
          subject: subject,
          books: books,
          packedCount: 0
        });
        totalCount += books.length;
      }
    });
    
    this.setData({
      bookGroups: bookGroups,
      totalCount: totalCount,
      packedCount: 0,
      progress: 0
    }, () => {
      this._loadingBooks = false;
    });
  },

  packBook(e) {
    const groupIndex = parseInt(e.currentTarget.dataset.groupIndex);
    const bookIndex = parseInt(e.currentTarget.dataset.bookIndex);
    
    const bookGroups = this.data.bookGroups;
    const book = bookGroups[groupIndex].books[bookIndex];
    
    // 如果已经打包，则返回
    if (book.packed) {
      return;
    }
    
    // 获取点击位置（用于动画）
    const query = wx.createSelectorQuery();
    query.selectAll('.book-item').boundingClientRect();
    query.exec((res) => {
      if (res[0] && res[0].length > 0) {
        // 计算当前点击的book-item在所有book-item中的索引
        let globalIndex = 0;
        for (let i = 0; i < groupIndex; i++) {
          globalIndex += bookGroups[i].books.length;
        }
        globalIndex += bookIndex;
        
        if (res[0][globalIndex]) {
          const rect = res[0][globalIndex];
          const startX = rect.left + rect.width / 2;
          const startY = rect.top + rect.height / 2;
          
          // 创建飞入动画
          this.createFlyingAnimation(book, startX, startY);
        }
      }
    });
    
    // 更新打包状态
    book.packed = true;
    bookGroups[groupIndex].packedCount += 1;
    
    const packedCount = this.data.packedCount + 1;
    const progress = (packedCount / this.data.totalCount) * 100;
    
    this.setData({
      bookGroups: bookGroups,
      packedCount: packedCount,
      progress: progress
    });
    
    // 检查是否全部打包完成
    if (packedCount >= this.data.totalCount) {
      setTimeout(() => {
        this.showSuccessAnimation();
      }, 500);
    }
  },

  createFlyingAnimation(book, startX, startY) {
    // 获取书包位置（屏幕底部中央）
    const systemInfo = wx.getSystemInfoSync();
    const endX = systemInfo.windowWidth / 2;
    const endY = systemInfo.windowHeight - 100;
    
    // 计算动画距离
    const deltaX = endX - startX;
    const deltaY = endY - startY;
    
    // 添加飞入动画元素
    const bookId = Date.now() + Math.random();
    const flyingBook = {
      cover: book.cover || '/images/default-book.png',
      startX: startX,
      startY: startY,
      endX: endX,
      endY: endY,
      deltaX: deltaX,
      deltaY: deltaY,
      flying: false,
      id: bookId
    };
    
    const flyingBooks = [...this.data.flyingBooks, flyingBook];
    this.setData({
      flyingBooks: flyingBooks
    });
    
    // 触发动画
    setTimeout(() => {
      const index = flyingBooks.findIndex(fb => fb.id === bookId);
      if (index !== -1) {
        flyingBooks[index].flying = true;
        this.setData({
          flyingBooks: flyingBooks
        });
        
        // 动画结束后移除元素
        setTimeout(() => {
          const removeIndex = flyingBooks.findIndex(fb => fb.id === bookId);
          if (removeIndex !== -1) {
            flyingBooks.splice(removeIndex, 1);
            this.setData({
              flyingBooks: flyingBooks
            });
          }
        }, 800);
      }
    }, 50);
  },

  showSuccessAnimation() {
    this.setData({
      showSuccess: true
    });
  },

  closeSuccess() {
    this.setData({
      showSuccess: false
    });
    // 返回到首页
    wx.reLaunch({
      url: '/pages/index/index',
      success: () => {
        console.log('已返回首页');
      },
      fail: (err) => {
        console.error('返回首页失败', err);
      }
    });
  }
});

