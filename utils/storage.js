// 数据存储工具类
const Storage = {
  // 获取课程数据
  getCourses() {
    return wx.getStorageSync('courses') || {
      'monday': [],
      'tuesday': [],
      'wednesday': [],
      'thursday': [],
      'friday': []
    };
  },

  // 保存课程数据
  saveCourses(courses) {
    wx.setStorageSync('courses', courses);
  },

  // 获取书籍数据
  getBooks() {
    return wx.getStorageSync('books') || [];
  },

  // 保存书籍数据
  saveBooks(books) {
    wx.setStorageSync('books', books);
  },

  // 添加书籍
  addBook(book) {
    const books = this.getBooks();
    book.id = Date.now().toString();
    books.push(book);
    this.saveBooks(books);
    return book;
  },

  // 更新书籍
  updateBook(bookId, bookData) {
    const books = this.getBooks();
    const index = books.findIndex(b => b.id === bookId);
    if (index !== -1) {
      books[index] = { ...books[index], ...bookData };
      this.saveBooks(books);
      return books[index];
    }
    return null;
  },

  // 删除书籍
  deleteBook(bookId) {
    const books = this.getBooks();
    const filtered = books.filter(b => b.id !== bookId);
    this.saveBooks(filtered);
    return filtered;
  }
};

module.exports = Storage;

