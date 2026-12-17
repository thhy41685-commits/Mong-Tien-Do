/* =====================================================================
 * sect.js — Hệ thống Tông Môn (Giai đoạn 1: Tổng Quan, Đệ Tử, Nhiệm Vụ
 *           + khung sẵn cho đủ 8 phân khu)
 * Tích hợp trực tiếp với PLAYER_STATE, StorageManager, addLog, renderAll.
 * ===================================================================== */

const SECT_RANKS = [
  { id: 0, name: "Ngoại Môn Đệ Tử", reqContribution: 0, reqRealm: 0 },
  { id: 1, name: "Nội Môn Đệ Tử", reqContribution: 120, reqRealm: 1 },
  { id: 2, name: "Chân Truyền Đệ Tử", reqContribution: 350, reqRealm: 2 },
  { id: 3, name: "Chấp Sự", reqContribution: 700, reqRealm: 2 },
  { id: 4, name: "Trưởng Lão", reqContribution: 1200, reqRealm: 3 }
];

const SECT_MISSION_TEMPLATES = [
  { id: "m_herb", title: "Thu hái Dược Thảo Hậu Sơn", desc: "Lên hậu sơn thu gom linh thảo cho Đan Đường.", contribution: 30, stoneReward: 15, expReward: 20, diff: "Phàm Giai" },
  { id: "m_patrol", title: "Tuần tra Sơn Môn", desc: "Kiểm tra trận pháp hộ sơn quanh khu vực ngoại môn.", contribution: 25, stoneReward: 10, expReward: 15, diff: "Phàm Giai" },
  { id: "m_ore", title: "Khai thác Khoáng Mạch", desc: "Hỗ trợ Luyện Khí Đường khai thác Huyền Thiết tại mỏ đá.", contribution: 45, stoneReward: 25, expReward: 30, diff: "Linh Giai" },
  { id: "m_escort", title: "Hộ tống Thương Đội Tông Môn", desc: "Bảo vệ xe linh dược vận chuyển đến phường thị lân cận.", contribution: 60, stoneReward: 40, expReward: 40, diff: "Linh Giai" },
  { id: "m_beast", title: "Trừ diệt Yêu Thú Quấy Nhiễu", desc: "Dẹp tan bầy yêu thú đang phá hoại linh điền biên giới.", contribution: 90, stoneReward: 65, expReward: 60, diff: "Địa Giai" }
];

const SECT_SKILLS_SAMPLE = [
  { id: "sk_thanh_van_quyet", name: "Thanh Vân Quyết", cost: 100, desc: "Công pháp nền tảng của Thanh Vân Môn (+10% hiệu quả Tu Luyện)." },
  { id: "sk_ngung_tam_kinh", name: "Ngưng Tâm Kinh", cost: 150, desc: "Tâm pháp tĩnh định thần hồn (+10% hiệu quả Tu Tâm)." }
];

const SECT_SHOP_SAMPLE = [
  { id: "tu_khi_dan", name: "Tụ Khí Đan", icon: "💊", cost: 40, desc: "Đổi 1 Tụ Khí Đan (+100 Tu Vi khi dùng)." }
];

let currentSectSubTab = "overview";

const SectSystem = {
  ensureSectState(state) {
    if (!state) return null;
    if (!state.sect) {
      state.sect = {
        joined: true,
        id: "thanh_van_mon",
        name: "Thanh Vân Môn",
        level: 1,
        reputation: 120,
        leader: { name: "Lạc Thanh Dương", realm: "Trúc Cơ • Hậu Kỳ", affection: 10 },
        elders: [
          { id: "e_1", name: "Hàn Độc Cô", role: "Đại Trưởng Lão", realm: "Trúc Cơ • Sơ Kỳ", affection: 5 },
          { id: "e_2", name: "Tô Uyển Thanh", role: "Chấp Sự Đường", realm: "Luyện Khí • Tầng 9", affection: 15 }
        ],
        playerRankIndex: 0,
        contribution: 0,
        resources: {
          spiritStones: 5000,
          herbs: 120,
          ore: 80
        },
        disciples: [
          { id: "d_1", name: "Trần Tiểu Phàm", realmIndex: 1, subRealmIndex: 1, exp: 40, affection: 10, role: "Ngoại Môn" },
          { id: "d_2", name: "Lâm Tuyết Nhi", realmIndex: 1, subRealmIndex: 3, exp: 120, affection: 20, role: "Nội Môn" },
          { id: "d_3", name: "Vương Đại Sơn", realmIndex: 1, subRealmIndex: 0, exp: 15, affection: 5, role: "Ngoại Môn" }
        ],
        missions: [],
        learnedSkills: [],
        relations: [
          { name: "Huyết Sát Giáo", stance: "Đối Địch", score: -40 },
          { name: "Đan Đỉnh Cốc", stance: "Hữu Hảo", score: 35 }
        ],
        history: [
          { year: state.year || 1, text: "Bạn gia nhập Thanh Vân Môn, bắt đầu từ thân phận Ngoại Môn Đệ Tử." }
        ]
      };
      this.refreshMissions(state);
    }
    if (!Array.isArray(state.sect.missions) || state.sect.missions.length === 0) {
      this.refreshMissions(state);
    }
    if (!Array.isArray(state.sect.history)) state.sect.history = [];
    if (!Array.isArray(state.sect.learnedSkills)) state.sect.learnedSkills = [];
    return state.sect;
  },

  addSectHistory(state, text) {
    const sect = this.ensureSectState(state);
    sect.history.unshift({ year: state.year, text });
    if (sect.history.length > 40) sect.history.pop();
  },

  refreshMissions(state) {
    const sect = state.sect;
    const pool = [...SECT_MISSION_TEMPLATES];
    const picked = [];
    while (picked.length < 3 && pool.length > 0) {
      const idx = Math.floor(Math.random() * pool.length);
      const tpl = pool.splice(idx, 1)[0];
      picked.push({ ...tpl, uid: tpl.id + "_" + Date.now() + "_" + picked.length, status: "available" });
    }
    sect.missions = picked;
  },

  // Gọi 1 lần khi người chơi bấm Sang Năm Tiếp Theo
  onNewYear(state) {
    const sect = this.ensureSectState(state);

    // 1. Tài nguyên tông môn thu hoạch & tiêu hao
    const gainStones = 180 + sect.level * 60;
    const gainHerbs = 20 + sect.level * 8;
    const gainOre = 15 + sect.level * 5;
    const upkeepStones = sect.disciples.length * 40;

    sect.resources.spiritStones = Math.max(0, sect.resources.spiritStones + gainStones - upkeepStones);
    sect.resources.herbs += gainHerbs;
    sect.resources.ore += gainOre;

    // 2. Đệ tử tự tu luyện & đột phá tiểu cảnh
    sect.disciples.forEach(d => {
      const expGain = 25 + Math.floor(Math.random() * 45);
      d.exp += expGain;
      const r = GAME_CONFIG.REALMS[d.realmIndex] || GAME_CONFIG.REALMS[1];
      const need = 80 * Math.pow(r.expMult || 1.5, Math.min(4, d.subRealmIndex + 1));
      if (d.exp >= need && d.realmIndex < GAME_CONFIG.REALMS.length - 1) {
        d.exp = 0;
        if (d.subRealmIndex < r.sub.length - 1) {
          d.subRealmIndex += 1;
        } else {
          d.realmIndex += 1;
          d.subRealmIndex = 0;
        }
        const nr = GAME_CONFIG.REALMS[d.realmIndex];
        const subName = nr.sub[d.subRealmIndex] || nr.sub[0];
        this.addSectHistory(state, `Đệ tử [${d.name}] đột phá lên ${nr.name} • ${subName}.`);
      }
    });

    // 3. Làm mới nhiệm vụ tông môn
    this.refreshMissions(state);
    this.addSectHistory(state, `Tông môn thu hoạch +${gainStones} LT, +${gainHerbs} thảo, +${gainOre} khoáng (chi duy trì -${upkeepStones} LT). Nhiệm vụ đã làm mới.`);
  },

  getRankName(idx) {
    return (SECT_RANKS[idx] || SECT_RANKS[0]).name;
  },

  getDiscipleRealmText(d) {
    const r = GAME_CONFIG.REALMS[d.realmIndex] || GAME_CONFIG.REALMS[0];
    const sub = r.sub[d.subRealmIndex] || r.sub[0];
    return `${r.name} • ${sub}`;
  },

  openModal() {
    if (!PLAYER_STATE) return;
    this.ensureSectState(PLAYER_STATE);
    this.renderModal();
    document.getElementById("modal-sect").classList.add("open");
  },

  renderModal() {
    const sect = this.ensureSectState(PLAYER_STATE);
    const tabs = [
      { id: "overview", label: "Tổng Quan" },
      { id: "disciples", label: "Đệ Tử" },
      { id: "missions", label: "Nhiệm Vụ" },
      { id: "library", label: "Tàng Kinh Các" },
      { id: "merit", label: "Thiện Công Đường" },
      { id: "elders", label: "Điện Trưởng Lão" },
      { id: "resources", label: "Tài Nguyên" },
      { id: "relations", label: "Quan Hệ" }
    ];

    const tabsEl = document.getElementById("sect-tabs");
    tabsEl.innerHTML = tabs.map(t =>
      `<button class="region-chip ${currentSectSubTab === t.id ? "active" : ""}" data-stab="${t.id}">${t.label}</button>`
    ).join("");
    tabsEl.querySelectorAll(".region-chip").forEach(btn => {
      btn.onclick = () => {
        currentSectSubTab = btn.dataset.stab;
        this.renderModal();
      };
    });

    const body = document.getElementById("sect-body");
    if (currentSectSubTab === "overview") {
      const nextRank = SECT_RANKS[sect.playerRankIndex + 1];
      const canPromote = nextRank && sect.contribution >= nextRank.reqContribution && PLAYER_STATE.realmIndex >= nextRank.reqRealm;
      body.innerHTML = `
        <div class="option-item selected">
          <div class="row-between">
            <span class="opt-name">🏯 ${sect.name}</span>
            <span class="badge badge-gold">Cấp ${sect.level} · Danh tiếng ${sect.reputation}</span>
          </div>
          <div class="opt-desc mt-6">Tông Chủ: <strong>${sect.leader.name}</strong> (${sect.leader.realm})</div>
          <div class="opt-desc">Thân phận của bạn: <strong>${this.getRankName(sect.playerRankIndex)}</strong></div>
          <div class="opt-desc">Điểm Cống Hiến: <strong style="color:var(--accent-jade);">${sect.contribution}</strong></div>
          ${nextRank ? `
            <div class="muted mt-6">Thăng lên <strong>${nextRank.name}</strong>: cần ${nextRank.reqContribution} Cống Hiến & cảnh giới ${GAME_CONFIG.REALMS[nextRank.reqRealm].name}.</div>
            <button id="btn-sect-promote" class="btn btn-jade btn-sm mt-8" ${canPromote ? "" : "disabled"}>Thăng Cấp Thân Phận</button>
          ` : `<div class="muted mt-6">Bạn đã đạt thân phận cao nhất trong tông môn.</div>`}
        </div>
        <div class="mt-12">
          <strong style="font-size:13px;">📜 Lịch Sử Tông Môn</strong>
          <div class="log-list mt-6" style="max-height:140px;">
            ${sect.history.slice(0, 12).map(h => `<div class="log-item"><span class="log-year">[Năm ${h.year}]</span>${h.text}</div>`).join("")}
          </div>
        </div>
      `;
      const pBtn = document.getElementById("btn-sect-promote");
      if (pBtn) {
        pBtn.onclick = () => {
          if (!canPromote) return;
          sect.playerRankIndex += 1;
          const rName = this.getRankName(sect.playerRankIndex);
          this.addSectHistory(PLAYER_STATE, `[${PLAYER_STATE.name}] được thăng lên ${rName}.`);
          addLog(`🏯 Bạn đã thăng cấp trong ${sect.name} lên [${rName}]!`);
          StorageManager.save();
          this.renderModal();
        };
      }
    } else if (currentSectSubTab === "disciples") {
      body.innerHTML = sect.disciples.map(d => `
        <div class="option-item mt-6">
          <div class="row-between">
            <span class="opt-name">${d.name} <span class="badge">${d.role}</span></span>
            <span class="badge badge-jade">Hảo cảm: ${d.affection}</span>
          </div>
          <div class="opt-desc">${this.getDiscipleRealmText(d)} · Tu vi: ${d.exp}</div>
          <button class="btn btn-sm mt-6 btn-talk-disciple" data-did="${d.id}">Trò Chuyện (+2 Hảo cảm)</button>
        </div>
      `).join("");
      body.querySelectorAll(".btn-talk-disciple").forEach(btn => {
        btn.onclick = () => {
          const d = sect.disciples.find(x => x.id === btn.dataset.did);
          if (!d) return;
          d.affection += 2;
          this.addSectHistory(PLAYER_STATE, `Bạn đàm đạo tu hành cùng [${d.name}].`);
          StorageManager.save();
          this.renderModal();
        };
      });
    } else if (currentSectSubTab === "missions") {
      body.innerHTML = sect.missions.map(m => `
        <div class="option-item mt-6">
          <div class="row-between">
            <span class="opt-name">${m.title}</span>
            <span class="badge badge-gold">${m.diff}</span>
          </div>
          <div class="opt-desc">${m.desc}</div>
          <div class="muted mt-6">Thưởng: +${m.contribution} Cống Hiến · +${m.stoneReward} 💎 · +${m.expReward} Tu Vi</div>
          ${m.status === "done"
            ? `<button class="btn btn-sm mt-6" disabled>Đã Hoàn Thành</button>`
            : `<button class="btn btn-sm btn-primary mt-6 btn-do-mission" data-uid="${m.uid}">Hoàn Thành Nhiệm Vụ</button>`
          }
        </div>
      `).join("");
      body.querySelectorAll(".btn-do-mission").forEach(btn => {
        btn.onclick = () => {
          const m = sect.missions.find(x => x.uid === btn.dataset.uid);
          if (!m || m.status === "done") return;
          m.status = "done";
          sect.contribution += m.contribution;
          PLAYER_STATE.spiritStones += m.stoneReward;
          PLAYER_STATE.exp += m.expReward;
          addLog(`🏯 Hoàn thành nhiệm vụ tông môn [${m.title}]: +${m.contribution} Cống Hiến, +${m.stoneReward} 💎, +${m.expReward} Tu Vi.`);
          this.addSectHistory(PLAYER_STATE, `[${PLAYER_STATE.name}] hoàn thành [${m.title}].`);
          StorageManager.save();
          renderAll();
          this.renderModal();
        };
      });
    } else if (currentSectSubTab === "library") {
      body.innerHTML = SECT_SKILLS_SAMPLE.map(sk => {
        const learned = sect.learnedSkills.includes(sk.id);
        return `
          <div class="option-item mt-6">
            <div class="row-between">
              <span class="opt-name">📘 ${sk.name}</span>
              <span class="badge ${learned ? "badge-jade" : "badge-gold"}">${learned ? "Đã Học" : sk.cost + " Cống Hiến"}</span>
            </div>
            <div class="opt-desc">${sk.desc}</div>
            <button class="btn btn-sm btn-jade mt-6 btn-learn-skill" data-skid="${sk.id}" ${learned || sect.contribution < sk.cost ? "disabled" : ""}>
              ${learned ? "Đã Lĩnh Ngộ" : "Học Công Pháp"}
            </button>
          </div>
        `;
      }).join("");
      body.querySelectorAll(".btn-learn-skill").forEach(btn => {
        btn.onclick = () => {
          const sk = SECT_SKILLS_SAMPLE.find(x => x.id === btn.dataset.skid);
          if (!sk || sect.learnedSkills.includes(sk.id) || sect.contribution < sk.cost) return;
          sect.contribution -= sk.cost;
          sect.learnedSkills.push(sk.id);
          addLog(`📘 Lĩnh ngộ công pháp [${sk.name}] tại Tàng Kinh Các!`);
          this.addSectHistory(PLAYER_STATE, `[${PLAYER_STATE.name}] học được [${sk.name}].`);
          StorageManager.save();
          this.renderModal();
        };
      });
    } else if (currentSectSubTab === "merit") {
      body.innerHTML = `
        <div class="option-item">
          <div class="opt-name">Đóng Góp Linh Thạch</div>
          <div class="opt-desc">Quyên góp 100 💎 cho tông môn để nhận +40 Điểm Cống Hiến.</div>
          <button id="btn-donate-stones" class="btn btn-sm btn-primary mt-6" ${PLAYER_STATE.spiritStones < 100 ? "disabled" : ""}>Đóng Góp 100 💎</button>
        </div>
        ${SECT_SHOP_SAMPLE.map(it => `
          <div class="option-item mt-6">
            <div class="row-between">
              <span class="opt-name">${it.icon} ${it.name}</span>
              <span class="badge badge-gold">${it.cost} Cống Hiến</span>
            </div>
            <div class="opt-desc">${it.desc}</div>
            <button class="btn btn-sm btn-jade mt-6 btn-merit-buy" data-iid="${it.id}" ${sect.contribution < it.cost ? "disabled" : ""}>Đổi Vật Phẩm</button>
          </div>
        `).join("")}
      `;
      const dBtn = document.getElementById("btn-donate-stones");
      if (dBtn) {
        dBtn.onclick = () => {
          if (PLAYER_STATE.spiritStones < 100) return;
          PLAYER_STATE.spiritStones -= 100;
          sect.resources.spiritStones += 100;
          sect.contribution += 40;
          addLog(`🏯 Đóng góp 100 Linh Thạch cho ${sect.name}, nhận +40 Điểm Cống Hiến.`);
          StorageManager.save();
          renderAll();
          this.renderModal();
        };
      }
      body.querySelectorAll(".btn-merit-buy").forEach(btn => {
        btn.onclick = () => {
          const it = SECT_SHOP_SAMPLE.find(x => x.id === btn.dataset.iid);
          if (!it || sect.contribution < it.cost) return;
          if (!addItemToInventory(it.id, 1)) {
            addLog("Hành Trang 30 ô đã đầy, không thể đổi thêm.");
          } else {
            sect.contribution -= it.cost;
            addLog(`🏯 Đổi 1 [${it.name}] tại Thiện Công Đường (-${it.cost} Cống Hiến).`);
          }
          StorageManager.save();
          renderAll();
          this.renderModal();
        };
      });
    } else if (currentSectSubTab === "elders") {
      body.innerHTML = sect.elders.map(e => `
        <div class="option-item mt-6">
          <div class="row-between">
            <span class="opt-name">${e.name} <span class="badge">${e.role}</span></span>
            <span class="badge badge-jade">Hảo cảm: ${e.affection}</span>
          </div>
          <div class="opt-desc">Cảnh giới: ${e.realm}</div>
          <button class="btn btn-sm mt-6 btn-greet-elder" data-eid="${e.id}">Thỉnh An (+2 Hảo cảm)</button>
        </div>
      `).join("");
      body.querySelectorAll(".btn-greet-elder").forEach(btn => {
        btn.onclick = () => {
          const e = sect.elders.find(x => x.id === btn.dataset.eid);
          if (!e) return;
          e.affection += 2;
          StorageManager.save();
          this.renderModal();
        };
      });
    } else if (currentSectSubTab === "resources") {
      body.innerHTML = `
        <div class="option-item">
          <div class="opt-name">Kho Tài Nguyên ${sect.name}</div>
          <div class="opt-desc mt-6">💎 Linh Thạch: <strong>${sect.resources.spiritStones}</strong></div>
          <div class="opt-desc">🌿 Linh Thảo: <strong>${sect.resources.herbs}</strong></div>
          <div class="opt-desc">⛏️ Khoáng Thạch: <strong>${sect.resources.ore}</strong></div>
          <div class="muted mt-8">Mỗi năm tông môn tự thu hoạch tài nguyên và chi phí duy trì đệ tử.</div>
        </div>
      `;
    } else if (currentSectSubTab === "relations") {
      body.innerHTML = sect.relations.map(r => `
        <div class="option-item mt-6">
          <div class="row-between">
            <span class="opt-name">${r.name}</span>
            <span class="badge ${r.score >= 0 ? "badge-jade" : "badge-red"}">${r.stance} (${r.score})</span>
          </div>
        </div>
      `).join("");
    }
  }
};
