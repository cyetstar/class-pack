// API 工具类
const API = {
  // DeepSeek API配置
  deepseekAPIKey: "sk-d89c14e9614746bc8d468617fe7765ed",
  deepseekAPIURL: "https://api.deepseek.com/v1/chat/completions",

  // 百度OCR配置（需要根据实际情况配置）
  baiduOCRAPIKey: "6KzfSIZr2xJohEPB3xAr7U4S", // 请替换为实际的百度API Key
  baiduOCRSecretKey: "pFRojvUkSEkj47EYzd4ahwV2mczCc03C", // 请替换为实际的百度Secret Key
  baiduOCRAccessToken: "", // Access Token缓存
  baiduOCRAccessTokenExpire: 0, // Access Token过期时间

  // 将图片文件转为base64
  imageToBase64(imagePath) {
    return new Promise((resolve, reject) => {
      wx.getFileSystemManager().readFile({
        filePath: imagePath,
        encoding: "base64",
        success: (res) => {
          resolve(res.data);
        },
        fail: (error) => {
          console.error("图片转base64失败", error);
          reject(error);
        },
      });
    });
  },

  // 获取百度OCR的Access Token
  async getBaiduOCRAccessToken() {
    // 如果token未过期，直接返回缓存的token
    const now = Date.now();
    if (this.baiduOCRAccessToken && this.baiduOCRAccessTokenExpire > now) {
      return this.baiduOCRAccessToken;
    }

    return new Promise((resolve, reject) => {
      wx.request({
        url: "https://aip.baidubce.com/oauth/2.0/token",
        method: "GET",
        data: {
          grant_type: "client_credentials",
          client_id: this.baiduOCRAPIKey,
          client_secret: this.baiduOCRSecretKey,
        },
        success: (res) => {
          if (res.statusCode === 200 && res.data && res.data.access_token) {
            this.baiduOCRAccessToken = res.data.access_token;
            // token有效期通常是30天，这里设置为29天后过期（单位：毫秒）
            this.baiduOCRAccessTokenExpire = now + 29 * 24 * 60 * 60 * 1000;
            console.log("获取百度OCR Access Token成功");
            resolve(res.data.access_token);
          } else {
            console.error("获取Access Token失败", res);
            reject(new Error("获取Access Token失败"));
          }
        },
        fail: (error) => {
          console.error("请求Access Token失败", error);
          reject(error);
        },
      });
    });
  },

  // 使用百度OCR识别图片中的文字
  async recognizeTextWithBaiduOCR(imagePath) {
    try {
      // 获取Access Token
      const accessToken = await this.getBaiduOCRAccessToken();

      // 将图片转为base64
      const base64Image = await this.imageToBase64(imagePath);

      // 调用百度OCR API
      return new Promise((resolve, reject) => {
        wx.request({
          url: `https://aip.baidubce.com/rest/2.0/ocr/v1/general_basic?access_token=${accessToken}`,
          method: "POST",
          header: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          data: {
            image: base64Image,
          },
          success: (res) => {
            if (res.statusCode === 200 && res.data) {
              if (res.data.error_code) {
                console.error("百度OCR识别失败", res.data);
                reject(new Error(res.data.error_msg || "OCR识别失败"));
              } else {
                // 提取所有识别的文字
                let text = "";
                if (res.data.words_result && res.data.words_result.length > 0) {
                  text = res.data.words_result
                    .map((item) => item.words)
                    .join("\n");
                }
                console.log("百度OCR识别结果:", text);
                resolve(text);
              }
            } else {
              console.error("百度OCR响应异常", res);
              reject(new Error("OCR识别失败"));
            }
          },
          fail: (error) => {
            console.error("请求百度OCR失败", error);
            reject(error);
          },
        });
      });
    } catch (error) {
      console.error("百度OCR识别过程出错", error);
      throw error;
    }
  },

  // 识别书籍封面，返回书名和课程
  async recognizeBook(imagePath) {
    return new Promise(async (resolve, reject) => {
      wx.showLoading({
        title: "识别中...",
        mask: true,
      });

      try {
        // 第一步：使用百度OCR识别图片中的文字
        wx.showLoading({
          title: "OCR识别中...",
          mask: true,
        });

        let ocrText = "";
        try {
          ocrText = await this.recognizeTextWithBaiduOCR(imagePath);
          console.log("OCR识别到的文字:", ocrText);
        } catch (ocrError) {
          console.error("OCR识别失败", ocrError);
          wx.hideLoading();
          wx.showToast({
            title: "OCR识别失败，请手动录入",
            icon: "none",
            duration: 2000,
          });
          resolve({
            name: "",
            subject: "",
          });
          return;
        }

        // 如果OCR没有识别到文字，直接返回
        if (!ocrText || ocrText.trim() === "") {
          wx.hideLoading();
          wx.showToast({
            title: "未识别到文字，请手动录入",
            icon: "none",
          });
          resolve({
            name: "",
            subject: "",
          });
          return;
        }

        // 第二步：将OCR识别结果统一发送给DeepSeek，让DeepSeek判断书名和课程名
        wx.showLoading({
          title: "分析中...",
          mask: true,
        });

        // 调用DeepSeek接口，分析OCR识别结果
        wx.request({
          url: this.deepseekAPIURL,
          method: "POST",
          header: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.deepseekAPIKey}`,
          },
          data: {
            model: "deepseek-chat",
            messages: [
              {
                role: "system",
                content:
                  "你是一个专业的书籍识别助手，专门识别小学义务教育阶段的课本，能够从OCR识别的文字中准确提取书名和课程信息。",
              },
              {
                role: "user",
                content: `以下是从小学义务教育课本封面图片中OCR识别出的所有文字内容：

${ocrText}

重要约束条件：
1. 这是小学义务教育阶段的课本
2. 课程名（subject）必须是以下之一：语文、数学、英语、科学、道德与法治、美术、音乐、体育、劳动
3. 书名通常是"XX年级XX（学科）"的格式，如"三年级语文"、"五年级数学"等，也可能是具体的教材名称

请仔细分析以上所有文字内容，判断：
1. 书名（name）：书籍的主要标题，可能是完整的书名或简称，如"三年级语文"、"数学"、"英语"等
2. 课程名（subject）：所属学科，必须是以下之一：语文、数学、英语、科学、道德与法治、美术、音乐、体育、劳动

请根据OCR识别的所有文字，智能判断哪个是书名，哪个是课程名。如果文字中包含学科关键词（如"语文"、"数学"等），可以直接使用作为课程名。如果书名和课程名都在文字中，请分别提取。

请以JSON格式返回，格式为：{"name": "书名", "subject": "课程名"}。如果无法识别书名，name返回空字符串；如果无法识别课程名，subject返回空字符串。`,
              },
            ],
            max_tokens: 500,
            response_format: { type: "json_object" }, // 强制返回JSON格式
          },
          success: (res) => {
            wx.hideLoading();
            console.log("DeepSeek API响应:", res);

            try {
              // 检查HTTP状态码
              if (res.statusCode !== 200) {
                console.error("API返回错误状态码:", res.statusCode, res.data);
                wx.showToast({
                  title: `识别失败: ${res.statusCode}`,
                  icon: "none",
                  duration: 2000,
                });
                resolve({
                  name: "",
                  subject: "",
                });
                return;
              }

              // 检查响应数据结构
              if (!res.data) {
                console.error("API响应数据为空");
                resolve({
                  name: "",
                  subject: "",
                });
                return;
              }

              // 检查是否有错误信息
              if (res.data.error) {
                console.error("API返回错误:", res.data.error);
                wx.showToast({
                  title: res.data.error.message || "识别失败",
                  icon: "none",
                  duration: 2000,
                });
                resolve({
                  name: "",
                  subject: "",
                });
                return;
              }

              // 检查choices数组
              if (!res.data.choices || res.data.choices.length === 0) {
                console.error("API响应中没有choices数据");
                resolve({
                  name: "",
                  subject: "",
                });
                return;
              }

              const content = res.data.choices[0].message.content;
              console.log("API返回内容:", content);

              // 尝试从返回内容中提取JSON
              let result = { name: "", subject: "" };

              // 尝试解析JSON（由于使用了response_format: { type: "json_object" }，应该直接是JSON）
              try {
                // 直接解析JSON
                result = JSON.parse(content);
                console.log("解析JSON成功:", result);
              } catch (parseError) {
                console.error(
                  "直接解析JSON失败",
                  parseError,
                  "原始内容:",
                  content
                );
                // 如果直接解析失败，尝试提取JSON部分（可能包含在markdown代码块中）
                try {
                  const jsonMatch = content.match(/\{[\s\S]*\}/);
                  if (jsonMatch) {
                    result = JSON.parse(jsonMatch[0]);
                    console.log("从文本中提取JSON成功:", result);
                  } else {
                    // 如果还是失败，尝试从文本中提取
                    const nameMatch = content.match(
                      /["']name["']\s*:\s*["']([^"']+)["']/
                    );
                    const subjectMatch = content.match(
                      /["']subject["']\s*:\s*["']([^"']+)["']/
                    );
                    if (nameMatch) result.name = nameMatch[1];
                    if (subjectMatch) result.subject = subjectMatch[1];
                  }
                } catch (secondParseError) {
                  console.error("二次解析也失败", secondParseError);
                }
              }

              // 如果识别到结果，显示成功提示
              if (result.name || result.subject) {
                console.log("识别成功:", result);
              } else {
                console.log("未识别到书名或课程");
              }

              resolve({
                name: result.name || "",
                subject: result.subject || "",
              });
            } catch (error) {
              console.error("解析响应失败", error, "完整响应:", res);
              wx.showToast({
                title: "解析响应失败",
                icon: "none",
              });
              resolve({
                name: "",
                subject: "",
              });
            }
          },
          fail: (error) => {
            wx.hideLoading();
            console.error("请求DeepSeek接口失败", error);
            wx.showToast({
              title: `请求失败: ${error.errMsg || "未知错误"}`,
              icon: "none",
              duration: 2000,
            });
            // 失败时返回空对象，让用户手动录入
            resolve({
              name: "",
              subject: "",
            });
          },
        });
      } catch (error) {
        wx.hideLoading();
        console.error("图片处理失败", error);
        wx.showToast({
          title: "图片处理失败",
          icon: "none",
        });
        resolve({
          name: "",
          subject: "",
        });
      }
    });
  },
};

module.exports = API;
