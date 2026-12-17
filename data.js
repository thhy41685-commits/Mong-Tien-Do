/* =====================================================================
 * data.js — Trung tâm dữ liệu & cân bằng game (5 Châu, Cảnh giới, Vật phẩm...)
 * ===================================================================== */
const STORAGE_KEY = "mong_tien_do_save_v3";

const GAME_CONFIG = {
  FIXED_REGIONS: ["Tây Châu", "Nam Châu", "Trung Châu", "Bắc Châu", "Đông Châu"],
  PROVINCE_PREFIX: ["Thanh", "Hàn", "Vân", "Lạc", "Hà", "Đông", "Bắc", "Minh", "Thiên", "Huyền", "Ngọc", "Xích"],
  PROVINCE_SUFFIX: ["Hà Tỉnh", "Dương Tỉnh", "Sơn Tỉnh", "Lâm Tỉnh", "Phong Tỉnh", "Khê Tỉnh", "An Tỉnh", "Ninh Tỉnh"],
  MALE_NAMES: ["Hàn Lập", "Lâm Phong", "Tiêu Viêm", "Trần Bình An", "Diệp Phàm", "Tô Minh"],
  FEMALE_NAMES: ["Liễu Như Yên", "Bạch Tuyết", "Tô Thanh Dao", "Diệp Linh Nhi", "Lâm Uyển Nhi"],

  ORIGINS: [
    { id: "o_son_thon", name: "Sơn Thôn Thiếu Niên", desc: "Lớn lên nơi núi sâu, thân thể dẻo dai (+20 Khí Huyết tối đa, +10 Linh Thạch).", hp: 20, dt: 0, stones: 10 },
    { id: "o_thu_sinh", name: "Thư Sinh Nghèo", desc: "Đọc sách nhiều năm, tâm cảnh vững (+10 Đạo Tâm, +15 Linh Thạch).", hp: 0, dt: 10, stones: 15 },
    { id: "o_thuong_gia", name: "Con Nhà Buôn", desc: "Sớm quen giao dịch (+40 Linh Thạch khởi đầu).", hp: 0, dt: 0, stones: 40 }
  ],

  TALENTS: [
    { id: "t_set_danh", name: "Sét Đánh Từ Nhỏ", desc: "Sống sót sau thiên lôi (+10% tỷ lệ độ kiếp thành công).", breakBonus: 0.10 },
    { id: "t_tinh_tam", name: "Tĩnh Tâm Như Thủy", desc: "Ít bị tâm ma quấy nhiễu (+15% hiệu quả Tu Tâm).", mindBonus: 0.15 },
    { id: "t_linh_cam", name: "Linh Cảm Nhạy Bén", desc: "Tăng nhẹ lượng Tu Vi mỗi lần bế quan (+15% Tu Luyện).", cultBonus: 0.15 }
  ],

  SPIRIT_ROOTS: [
    { name: "Tạp Linh Căn", mult: 0.5, weight: 35, desc: "Tư chất phổ thông, hấp thu linh khí chậm." },
    { name: "Hạ Phẩm Linh Căn", mult: 1.2, weight: 30, desc: "Tư chất khá, đủ bước chân vào tiên đạo." },
    { name: "Trung Phẩm Linh Căn", mult: 1.5, weight: 20, desc: "Tư chất tốt, tiến cảnh ổn định." },
    { name: "Thượng Phẩm Linh Căn", mult: 2.5, weight: 8, desc: "Kỳ tài hiếm gặp, tu luyện vượt trội." },
    { name: "Cực Phẩm Linh Căn", mult: 3.5, weight: 5, desc: "Thiên kiêu một vùng, linh khí tự tìm tới." },
    { name: "Thiên Linh Căn", mult: 5.0, weight: 2, desc: "Thiên địa sủng nhi, ngàn năm khó gặp." }
  ],

  // Hệ số nhân đột phá: Phàm Nhân=1 (gốc 100), Luyện Khí=×2, Trúc Cơ=×2.5, Kim Đan=×3.5, Nguyên Anh=×4.5
  // Công thức Tu Luyện: (10 + cultAdd) * hệ số Linh Căn * (1 + bonus thiên phú)
  REALMS: [
    { name: "Phàm Nhân", sub: ["Phàm Nhân"], expMult: 1, cultAdd: 0, lifeAdd: 0, hpAdd: 0 },
    { name: "Luyện Khí", sub: ["Tầng 1","Tầng 2","Tầng 3","Tầng 4","Tầng 5","Tầng 6","Tầng 7","Tầng 8","Tầng 9","Tầng 10"], expMult: 2, cultAdd: 25, lifeAdd: 4, hpAdd: 18 },
    { name: "Trúc Cơ", sub: ["Sơ Kỳ","Trung Kỳ","Hậu Kỳ","Đỉnh Phong"], expMult: 2.5, cultAdd: 150, lifeAdd: 15, hpAdd: 45 },
    { name: "Kim Đan", sub: ["Sơ Kỳ","Trung Kỳ","Hậu Kỳ","Đỉnh Phong"], expMult: 3.5, cultAdd: 800, lifeAdd: 25, hpAdd: 90 },
    { name: "Nguyên Anh", sub: ["Sơ Kỳ","Trung Kỳ","Hậu Kỳ","Đỉnh Phong"], expMult: 4.5, cultAdd: 4000, lifeAdd: 50, hpAdd: 160 }
  ],

  ITEMS: {
    tu_khi_dan: {
      id: "tu_khi_dan",
      name: "Tụ Khí Đan",
      icon: "💊",
      price: 10,
      desc: "Đan dược sơ cấp giúp ngưng tụ linh khí, sử dụng tăng thẳng +100 Tu Vi (bảo lưu phần dư).",
      effect: { exp: 100 }
    }
  },

  PHUONG_THI_FLOORS: [
    { floor: 1, title: "Tầng 1 · Phàm Dược", items: ["tu_khi_dan"] },
    { floor: 2, title: "Tầng 2 · Linh Bảo", items: [] },
    { floor: 3, title: "Tầng 3 · Cổ Tịch", items: [] },
    { floor: 4, title: "Tầng 4 · Trân Các", items: [] }
  ],

  FAKE_RUMORS: [
    "Nghe nói quán trà đầu trấn mới nhập lá trà ngon, uống vào tỉnh cả đầu.",
    "Có người bảo đêm qua thấy ánh sao rơi xuống rừng tre, hóa ra là đom đóm.",
    "Hai tán tu vừa cãi nhau chỉ vì tranh một bát mì linh thảo."
  ],

  SECRET_TEMPLATES: [
    { name: "Hang Động Linh Hầu", tier: "Phàm Giai", reward: "Linh Thạch & Tu Vi nhẹ" },
    { name: "Đầm Lầy Bích Vụ", tier: "Linh Giai", reward: "Tu Vi & Đan Dược" },
    { name: "Di Tích Kiếm Trủng", tier: "Địa Giai", reward: "Tu Vi lớn & Đạo Tâm" },
    { name: "Thiên Ngoại Tiên Phủ", tier: "Thiên Giai", reward: "Đại cơ duyên hiếm có" }
  ],

  // Mảng sự kiện sẽ được nạp từ events.js
  EVENTS: []
};
