const Storage = require("../../utils/storage.js");
const API = require("../../utils/api.js");

Page({
  data: {
    books: [],
    showModal: false,
    isEdit: false,
    formData: {
      id: "",
      name: "",
      subject: "",
      subjectIndex: -1,
      cover: "",
    },
    subjectList: [
      "语文",
      "数学",
      "英语",
      "科学",
      "道德与法治",
      "美术",
      "音乐",
      "体育",
      "劳动",
    ],
  },

  onLoad() {
    this.loadBooks();
  },

  onShow() {
    // 只在必要时重新加载（比如从其他页面返回时）
    // 如果数据没有变化，可以注释掉这行以提高性能
    // this.loadBooks();
  },

  loadBooks() {
    // 使用防抖优化
    if (this._loadingBooks) {
      return;
    }
    this._loadingBooks = true;

    const books = Storage.getBooks();
    this.setData(
      {
        books: books,
      },
      () => {
        this._loadingBooks = false;
      }
    );
  },

  showAddBookOptions() {
    // 直接打开添加书籍弹窗
    this.setData({
      showModal: true,
      isEdit: false,
      formData: {
        id: "",
        name: "",
        subject: "",
        subjectIndex: -1,
        cover: "",
      },
    });
  },

  async chooseCover() {
    // 选择拍照或从相册选择
    wx.chooseImage({
      count: 1,
      sourceType: ["album", "camera"],
      success: async (res) => {
        const tempFilePath = res.tempFilePaths[0];

        // 先设置封面图片
        this.setData({
          "formData.cover": tempFilePath,
        });

        // 调用后端接口识别书名和课程
        try {
          const result = await API.recognizeBook(tempFilePath);

          // 自动填充识别结果
          let subjectIndex = -1;
          if (result.subject) {
            const index = this.data.subjectList.indexOf(result.subject);
            if (index !== -1) {
              subjectIndex = index;
            }
          }

          this.setData({
            "formData.name": result.name || "",
            "formData.subject": result.subject || "",
            "formData.subjectIndex": subjectIndex,
          });

          // 如果识别成功，提示用户
          if (result.name || result.subject) {
            wx.showToast({
              title: "识别成功",
              icon: "success",
              duration: 1500,
            });
          }
        } catch (error) {
          console.error("识别失败", error);
          // 识别失败不影响，用户可以手动录入
        }
      },
      fail: (err) => {
        console.error("选择图片失败", err);
        wx.showToast({
          title: "选择图片失败",
          icon: "none",
        });
      },
    });
  },

  onNameInput(e) {
    this.setData({
      "formData.name": e.detail.value,
    });
  },

  onSubjectChange(e) {
    const subjectIndex = parseInt(e.detail.value);
    const subject = this.data.subjectList[subjectIndex];
    this.setData({
      "formData.subject": subject,
      "formData.subjectIndex": subjectIndex,
    });
  },

  editBook(e) {
    const bookId = e.currentTarget.dataset.id;
    const books = this.data.books;
    const book = books.find((b) => b.id === bookId);

    if (book) {
      this.setData({
        showModal: true,
        isEdit: true,
        formData: {
          id: book.id,
          name: book.name,
          subject: book.subject,
          subjectIndex: this.data.subjectList.indexOf(book.subject),
          cover: book.cover || "",
        },
      });
    }
  },

  deleteBook(e) {
    const bookId = e.currentTarget.dataset.id;
    wx.showModal({
      title: "确认删除",
      content: "确定要删除这本书吗？",
      success: (res) => {
        if (res.confirm) {
          Storage.deleteBook(bookId);
          this.loadBooks();
          wx.showToast({
            title: "删除成功",
            icon: "success",
          });
        }
      },
    });
  },

  saveBook() {
    const { name, subject, cover } = this.data.formData;

    if (!name || !subject) {
      wx.showToast({
        title: "请填写完整信息",
        icon: "none",
      });
      return;
    }

    const bookData = {
      name: name,
      subject: subject,
      cover: cover,
    };

    if (this.data.isEdit) {
      // 更新书籍
      Storage.updateBook(this.data.formData.id, bookData);
      wx.showToast({
        title: "更新成功",
        icon: "success",
      });
    } else {
      // 添加书籍
      Storage.addBook(bookData);
      wx.showToast({
        title: "添加成功",
        icon: "success",
      });
    }

    this.closeModal();
    this.loadBooks();
  },

  closeModal() {
    this.setData({
      showModal: false,
    });
  },

  stopPropagation() {
    // 阻止事件冒泡
  },
});
