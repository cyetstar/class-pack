Page({
  data: {
    statusBarHeight: 0,
    navbarHeight: 0,
    // 按钮位置配置（可根据实际图片内容调整位置）
    clickAreas: {
      // 时间表按钮 - 课程录入
      schedule: {
        top: "600rpx",
        left: "38%",
      },
      // 书本按钮 - 书籍管理
      book: {
        top: "1300rpx",
        left: "55%",
      },
      // 书包按钮 - 开始整理
      bag: {
        top: "850rpx",
        left: "12%",
      },
    },
  },

  onLoad() {
    // 获取系统信息，计算导航栏高度
    const systemInfo = wx.getSystemInfoSync();
    const statusBarHeight = systemInfo.statusBarHeight || 0;

    // 导航栏内容高度（通常为44px，转换为rpx）
    const navbarContentHeight = 44;
    // 总导航栏高度 = 状态栏高度 + 导航栏内容高度
    const navbarHeight = statusBarHeight + navbarContentHeight;

    this.setData({
      statusBarHeight: statusBarHeight,
      navbarHeight: navbarHeight,
    });
  },

  goToCourse() {
    wx.navigateTo({
      url: "/pages/course/index",
      success: () => {
        // 预加载完成
      },
      fail: (err) => {
        console.error("跳转失败", err);
      },
    });
  },

  goToBook() {
    wx.navigateTo({
      url: "/pages/book/index",
      success: () => {
        // 预加载完成
      },
      fail: (err) => {
        console.error("跳转失败", err);
      },
    });
  },

  goToSchedule() {
    wx.navigateTo({
      url: "/pages/schedule/index",
      success: () => {
        // 预加载完成
      },
      fail: (err) => {
        console.error("跳转失败", err);
      },
    });
  },

  goToPack() {
    wx.navigateTo({
      url: "/pages/pack/index",
      success: () => {
        // 预加载完成
      },
      fail: (err) => {
        console.error("跳转失败", err);
      },
    });
  },

  quickPack() {
    // 快速整理今天的书包
    const today = new Date().getDay();
    const dayMap = {
      1: "monday",
      2: "tuesday",
      3: "wednesday",
      4: "thursday",
      5: "friday",
    };

    const dayKey = dayMap[today];
    if (dayKey) {
      wx.navigateTo({
        url: `/pages/pack/index?day=${dayKey}`,
        success: () => {
          // 预加载完成
        },
        fail: (err) => {
          console.error("跳转失败", err);
        },
      });
    } else {
      wx.showToast({
        title: "周末不需要整理书包哦",
        icon: "none",
      });
    }
  },
});
