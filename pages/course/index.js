const Storage = require('../../utils/storage.js');

Page({
  data: {
    currentDay: 'monday',
    courses: [],
    subjectList: ['语文', '数学', '英语', '科学', '道德与法治', '美术', '音乐', '体育', '信息技术', '劳动']
  },

  onLoad() {
    this.loadCourses();
  },

  loadCourses() {
    // 使用防抖优化，避免频繁调用
    if (this._loadingCourses) {
      return;
    }
    this._loadingCourses = true;
    
    const allCourses = Storage.getCourses();
    const dayCourses = allCourses[this.data.currentDay] || [];
    // 为每个课程添加subjectIndex用于picker
    const coursesWithIndex = dayCourses.map(course => ({
      ...course,
      subjectIndex: this.data.subjectList.indexOf(course.subject)
    }));
    this.setData({
      courses: coursesWithIndex
    }, () => {
      this._loadingCourses = false;
    });
  },

  switchDay(e) {
    const day = e.currentTarget.dataset.day;
    this.setData({
      currentDay: day
    });
    this.loadCourses();
  },

  addCourse() {
    const courses = this.data.courses;
    courses.push({
      subject: '',
      subjectIndex: -1
    });
    this.setData({
      courses: courses
    });
  },

  onSubjectChange(e) {
    const index = e.currentTarget.dataset.index;
    const subjectIndex = parseInt(e.detail.value);
    const subject = this.data.subjectList[subjectIndex];
    
    const courses = this.data.courses;
    courses[index].subject = subject;
    courses[index].subjectIndex = subjectIndex;
    
    this.setData({
      courses: courses
    });
  },

  deleteCourse(e) {
    const index = e.currentTarget.dataset.index;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这门课程吗？',
      success: (res) => {
        if (res.confirm) {
          const courses = this.data.courses;
          courses.splice(index, 1);
          this.setData({
            courses: courses
          });
        }
      }
    });
  },

  saveCourses() {
    const allCourses = Storage.getCourses();
    // 只保存科目名称
    const coursesToSave = this.data.courses.map(course => ({
      subject: course.subject
    })).filter(course => course.subject); // 过滤掉空科目
    
    allCourses[this.data.currentDay] = coursesToSave;
    Storage.saveCourses(allCourses);
    
    wx.showToast({
      title: '保存成功',
      icon: 'success'
    });
  }
});

