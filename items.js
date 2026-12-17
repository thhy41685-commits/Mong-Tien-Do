/* =====================================================================
 * items.js — Kho quản lý Mã Vật Phẩm (ID) và Hình Ảnh (icon)
 * - Chỉ lưu mã id, tên, ảnh, giá, mô tả, hiệu ứng cần thiết.
 * ===================================================================== */

const ITEM_DB = {
  tukhidan_001: {
    id: "tukhidan_001",
    icon: '<img src="images/danduoc_01.png" class="item-img" alt="Tụ Khí Đan" />'
  },
  thanhphongkiem_001: {
    id: "thanhphongkiem_001",
    icon: '<img src="images/vukhi_01.png" class="item-img" alt="Thanh Phong Kiếm" />'
  },
  thanhvanbao_001: {
    id: "thanhvanbao_001",
    icon: '<img src="images/giap_01.png" class="item-img" alt="Thanh Vân Đạo Bào" />'
  },
  thanhvanquyet_001: {
    id: "thanhvanquyet_001",
    icon: '<img src="images/congphap_01.png" class="item-img" alt="Thanh Vân Quyết" />'
  }
};

// Hàm lấy thông tin vật phẩm theo mã
function getItemById(id) {
  return ITEM_DB[id] || null;
}
