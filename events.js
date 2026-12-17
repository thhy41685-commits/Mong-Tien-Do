/* =====================================================================
 * events.js — World Memory, EventDispatcher (4 tầng - Kiểu 3) & Sự kiện
 * ===================================================================== */

GAME_CONFIG.EVENTS = [
  // ---------- TẦNG 1: FIXED_STORY (Cốt truyện cố định — tạm để trống) ----------

  // ---------- TẦNG 2: CƠ DUYÊN ----------
  {
    id: "fort_minor_kiem_khach_chi_diem",
    category: "FORTUITOUS_MINOR",
    priority: 30, weight: 45, once: true,
    conditions: { minYear: 1, minDaoTam: 60 },
    title: "Kiếm Khách Bên Quán Trà",
    text: "Tại một quán trà ven đường ở {province}, một trung niên kiếm khách thấy bạn khí tức trầm ổn liền hỏi: 'Tiểu hữu nhìn mũi kiếm này thấy gì?'",
    choices: [
      {
        text: "Đáp: 'Thấy một mảnh tĩnh lặng'",
        visibility: "show_locked",
        conditions: { minDaoTam: 70 },
        outcomes: {
          exp: 45, daoTam: 5,
          setFlags: { quen_kiem_khach: true },
          npcChange: { id: "npc_kiem_khach", name: "Lục Phong", role: "Bạn bè", delta: 25, status: "Hữu hảo" },
          log: "Lục Phong bật cười tán thưởng, chỉ điểm cho bạn vài câu khẩu quyết vận khí (+45 Tu Vi, +5 Đạo Tâm)."
        }
      },
      {
        text: "Khiêm tốn lắng nghe rồi cáo từ",
        outcomes: {
          exp: 20,
          setFlags: { quen_kiem_khach: true },
          npcChange: { id: "npc_kiem_khach", name: "Lục Phong", role: "Quen biết", delta: 10, status: "Quen biết" },
          log: "Bạn thu được chút ngộ tính nhỏ từ lời nói của đối phương (+20 Tu Vi)."
        }
      }
    ]
  },
  {
    id: "fort_medium_tin_vat_dem_suong",
    category: "FORTUITOUS_MEDIUM",
    priority: 50, weight: 100, once: true,
    conditions: { hasFlags: ["giup_lao_an_may"], missingFlags: ["co_manh_moi_di_tich"], minYear: 2 },
    title: "Tín Vật Trong Đêm Sương",
    text: "Giữa lúc dừng chân tại {province} ({region}), bóng người quen thuộc năm xưa bước ra từ màn sương — chính là Lão Khất Cái! Lão dúi vào tay bạn một mảnh đồng xanh rỉ sét rồi biến mất.",
    choices: [
      {
        text: "Thu giữ mảnh đồng xanh",
        outcomes: {
          setFlags: { co_manh_moi_di_tich: true },
          unlockSecret: { name: "Cổ Mộ Vô Danh", tier: "Địa Giai", reward: "Truyền thừa cổ & Tu Vi lớn" },
          log: "Trên mảnh đồng khắc hình bia đá cũ. Một Bí Cảnh Địa Giai [Cổ Mộ Vô Danh] đã được mở khóa!"
        }
      }
    ]
  },
  {
    id: "fort_large_bia_da_co",
    category: "FORTUITOUS_LARGE",
    priority: 70, weight: 100, once: true,
    conditions: { hasFlags: ["co_manh_moi_di_tich"], missingFlags: ["da_kham_pha_bia_da"] },
    title: "Tấm Bia Đá Không Chữ",
    text: "Lần theo khí tức của mảnh đồng xanh tại {province}, bạn phát hiện một tấm bia đá cũ phủ đầy rêu phong, bên cạnh có ít linh thạch vương vãi.",
    choices: [
      {
        text: "Nhặt linh thạch rồi rời đi",
        outcomes: {
          stones: 40,
          setFlags: { da_kham_pha_bia_da: true },
          log: "Bạn thu được 40 Linh Thạch. Khi quay đầu lại, tấm bia đá đã chìm vào màn sương."
        }
      },
      {
        text: "Đặt mảnh đồng xanh lên vết nứt trên bia đá",
        visibility: "hidden_if_locked",
        conditions: { hasFlags: ["giup_lao_an_may", "co_manh_moi_di_tich"] },
        outcomes: {
          exp: 120, daoTam: 10,
          setFlags: { da_kham_pha_bia_da: true, nhan_du_am_bia_da: true },
          log: "Bia đá ngân vang! Một luồng chân khí cổ xưa tràn vào kinh mạch (+120 Tu Vi, +10 Đạo Tâm) và để lại một ấn ký lạ trong thần thức."
        }
      }
    ]
  },

  // ---------- TẦNG 3: CUỘC SỐNG & ĐỐI NHÂN XỬ THẾ ----------
  {
    id: "dl_lao_an_may_01",
    category: "DAILY_LIFE",
    priority: 10, weight: 50, once: true,
    conditions: { missingFlags: ["gap_lao_an_may"] },
    title: "Lão Ăn Mày Bên Miếu Cũ",
    text: "Trời đổ mưa phùn ở {province} ({region}). Dưới mái miếu rách, một lão ăn mày gầy guộc đang co ro run rẩy, trước mặt đặt một chiếc bát sứt mẻ.",
    choices: [
      {
        text: "Bố thí 5 Linh Thạch",
        visibility: "show_locked",
        conditions: { minStones: 5 },
        outcomes: {
          stones: -5, daoTam: 6,
          setFlags: { gap_lao_an_may: true, giup_lao_an_may: true },
          npcChange: { id: "npc_lao_an_may", name: "Lão Khất Cái", role: "Bạn bè", delta: 35, status: "Ân nhân" },
          log: "Bạn đặt 5 Linh Thạch vào bát. Lão ngước nhìn bạn rất lâu rồi khẽ gật đầu."
        }
      },
      {
        text: "An ủi vài lời rồi rời đi",
        visibility: "show_locked",
        conditions: { minDaoTam: 60 },
        outcomes: {
          daoTam: 3,
          setFlags: { gap_lao_an_may: true },
          npcChange: { id: "npc_lao_an_may", name: "Lão Khất Cái", role: "Quen biết", delta: 10, status: "Quen biết" },
          log: "Lão khất cái mỉm cười, ghi nhớ thiện niệm của bạn."
        }
      },
      {
        text: "Lạnh lùng bỏ qua",
        outcomes: {
          daoTam: -2,
          setFlags: { gap_lao_an_may: true, bo_mac_lao_an_may: true },
          npcChange: { id: "npc_lao_an_may", name: "Lão Khất Cái", role: "Người dưng", delta: -20, status: "Lạnh nhạt" },
          log: "Bạn kéo vạt áo đi thẳng qua làn mưa."
        }
      }
    ]
  },
  {
    id: "dl_tan_tu_va_cham",
    category: "DAILY_LIFE",
    priority: 10, weight: 45, once: false,
    title: "Va Chạm Với Tán Tu",
    text: "Trên con đường đá ngoài {province}, một tán tu mặt mày bặm trợn va vào vai bạn rồi lớn tiếng quát tháo đòi bồi thường.",
    choices: [
      {
        text: "Cứng rắn ra tay dạy dỗ",
        outcomes: {
          hp: -12, stones: 15, daoTam: 2,
          log: "Hai bên giao thủ vài chiêu. Bạn hơi trầy xước (-12 Khí Huyết) nhưng thắng thế, thu được 15 Linh Thạch."
        }
      },
      {
        text: "Dùng 5 Linh Thạch giảng hòa",
        visibility: "show_locked",
        conditions: { minStones: 5 },
        outcomes: {
          stones: -5, daoTam: -1,
          log: "Bạn ném 5 Linh Thạch tránh rắc rối không đáng có."
        }
      },
      {
        text: "Lùi một bước nhường đường",
        outcomes: {
          daoTam: 2,
          log: "Bạn giữ tâm bình thản, lách qua bước đi khiến đối phương cũng không tiện làm lớn chuyện."
        }
      }
    ]
  },
  {
    id: "dl_ngay_yen_binh",
    category: "DAILY_LIFE",
    priority: 5, weight: 35, once: false,
    title: "Một Ngày Bình Yên",
    text: "Bạn dạo bước quanh {province}, ngắm cảnh mây trôi và người qua lại. Giang hồ hôm nay không có biến cố gì lớn.",
    choices: [
      {
        text: "Dừng chân hít thở linh khí tự nhiên",
        outcomes: {
          exp: 12, daoTam: 3,
          log: "Một chuyến đi nhẹ nhàng, tâm cảnh thoải mái (+12 Tu Vi, +3 Đạo Tâm)."
        }
      }
    ]
  }
];

function ensureWorldMemory(state) {
  if (!state) return state;
  if (!state.flags) state.flags = {};
  if (!state.npcRelations) state.npcRelations = {};
  if (!state.storyProgress) state.storyProgress = {};
  if (!state.triggeredEvents) state.triggeredEvents = {};
  if (!Array.isArray(state.inventory)) state.inventory = [];
  if (!Array.isArray(state.secretRealms)) state.secretRealms = [];
  if (!Array.isArray(state.logs)) state.logs = [];
  return state;
}

function checkConditions(cond, state) {
  if (!cond) return { ok: true, reason: "" };
  ensureWorldMemory(state);
  if (cond.minYear && state.year < cond.minYear) return { ok: false, reason: `Cần từ năm ${cond.minYear}` };
  if (cond.minStones && state.spiritStones < cond.minStones) return { ok: false, reason: `Cần ≥ ${cond.minStones} Linh Thạch` };
  if (cond.minDaoTam && state.daoTam < cond.minDaoTam) return { ok: false, reason: `Cần Đạo Tâm ≥ ${cond.minDaoTam}` };
  if (cond.hasFlags) {
    for (const f of cond.hasFlags) if (!state.flags[f]) return { ok: false, reason: "Chưa đủ cơ duyên" };
  }
  if (cond.missingFlags) {
    for (const f of cond.missingFlags) if (state.flags[f]) return { ok: false, reason: "Đã trải qua" };
  }
  if (cond.npcAffection) {
    const rel = state.npcRelations[cond.npcAffection.id];
    if (!rel || rel.affection < cond.npcAffection.min) return { ok: false, reason: `Cần hảo cảm ≥ ${cond.npcAffection.min}` };
  }
  return { ok: true, reason: "" };
}

const EventDispatcher = {
  TIER_ORDER: ["FIXED_STORY", "FORTUITOUS_GRAND", "FORTUITOUS_LARGE", "FORTUITOUS_MEDIUM", "FORTUITOUS_MINOR", "DAILY_LIFE"],
  pickEvent(state) {
    ensureWorldMemory(state);
    for (const tier of this.TIER_ORDER) {
      const pool = GAME_CONFIG.EVENTS.filter(ev => {
        if (ev.category !== tier) return false;
        if (ev.once && state.triggeredEvents[ev.id]) return false;
        return checkConditions(ev.conditions, state).ok;
      });
      if (pool.length > 0) {
        const total = pool.reduce((sum, e) => sum + (e.weight || 10), 0);
        let r = Math.random() * total;
        for (const e of pool) {
          r -= (e.weight || 10);
          if (r <= 0) return e;
        }
        return pool[0];
      }
    }
    return null;
  },
  getVisibleChoices(ev, state) {
    return ev.choices.map((ch, idx) => {
      const res = checkConditions(ch.conditions, state);
      if (!res.ok && ch.visibility === "hidden_if_locked") return null;
      return { ...ch, index: idx, locked: !res.ok, lockReason: res.reason };
    }).filter(Boolean);
  },
  applyChoice(ev, choice, state) {
    ensureWorldMemory(state);
    const out = choice.outcomes || {};
    if (ev.once) state.triggeredEvents[ev.id] = true;
    if (out.exp) state.exp += out.exp; // Bảo lưu Tu Vi dư
    if (out.stones) state.spiritStones = Math.max(0, state.spiritStones + out.stones);
    if (out.daoTam) state.daoTam = Math.max(0, Math.min(100, state.daoTam + out.daoTam));
    if (out.hp) state.hp = Math.max(0, Math.min(state.maxHp, state.hp + out.hp));
    if (out.setFlags) Object.assign(state.flags, out.setFlags);
    if (out.storyStep) state.storyProgress[out.storyStep.arc] = out.storyStep.step;
    if (out.npcChange) {
      const n = out.npcChange;
      if (!state.npcRelations[n.id]) {
        state.npcRelations[n.id] = { id: n.id, name: n.name, role: n.role, affection: 0, status: n.status };
      }
      state.npcRelations[n.id].affection = Math.max(-100, Math.min(100, state.npcRelations[n.id].affection + (n.delta || 0)));
      if (n.status) state.npcRelations[n.id].status = n.status;
    }
    if (out.unlockSecret) {
      state.secretRealms.push({
        id: "sr_" + Date.now(),
        name: out.unlockSecret.name,
        tier: out.unlockSecret.tier,
        reward: out.unlockSecret.reward,
        explored: false
      });
    }
    return out.log || "Bạn tiếp tục hành trình.";
  }
};
