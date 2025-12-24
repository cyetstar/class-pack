const Storage = require('../../utils/storage.js');

Page({
  data: {
    dayList: ['周一', '周二', '周三', '周四', '周五'],
    selectedDayIndex: 0,
    selectedDay: '周一',
    selectedDayKey: 'monday',
    schedule: [],
    bookGroups: []
  },

  onLoad(options) {
    // 如果有传入日期参数，设置对应日期
    if (options.day) {
      const dayMap = {
        'monday': { index: 0, name: '周一' },
        'tuesday': { index: 1, name: '周二' },
        'wednesday': { index: 2, name: '周三' },
        'thursday': { index: 3, name: '周四' },
        'friday': { index: 4, name: '周五' }
      };
      const dayInfo = dayMap[options.day];
      if (dayInfo) {
        this.setData({
          selectedDayIndex: dayInfo.index,
          selectedDay: dayInfo.name,
          selectedDayKey: options.day
        });
      }
    }
    this.loadSchedule();
  },

  onShow() {
    // 只在必要时重新加载
    // this.loadSchedule();
  },

  onDayChange(e) {
    const index = parseInt(e.detail.value);
    const dayMap = {
      0: { key: 'monday', name: '周一' },
      1: { key: 'tuesday', name: '周二' },
      2: { key: 'wednesday', name: '周三' },
      3: { key: 'thursday', name: '周四' },
      4: { key: 'friday', name: '周五' }
    };
    const dayInfo = dayMap[index];
    this.setData({
      selectedDayIndex: index,
      selectedDay: dayInfo.name,
      selectedDayKey: dayInfo.key
    });
    this.loadSchedule();
  },

  loadSchedule() {
    // 使用防抖优化
    if (this._loadingSchedule) {
      return;
    }
    this._loadingSchedule = true;
    
    const allCourses = Storage.getCourses();
    const schedule = allCourses[this.data.selectedDayKey] || [];
    
    // 获取书籍数据
    const allBooks = Storage.getBooks();
    
    // 按学科分组书籍
    const subjectSet = new Set(schedule.map(c => c.subject));
    const bookGroups = [];
    
    subjectSet.forEach(subject => {
      const books = allBooks.filter(book => book.subject === subject);
      if (books.length > 0) {
        bookGroups.push({
          subject: subject,
          books: books
        });
      }
    });
    
    this.setData({
      schedule: schedule,
      bookGroups: bookGroups
    }, () => {
      this._loadingSchedule = false;
    });
  },

  goToPack() {
    wx.navigateTo({
      url: `/pages/pack/index?day=${this.data.selectedDayKey}`
    });
  }
});

