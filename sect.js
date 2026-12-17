/* =====================================================================
 * sect.js — Hệ thống Tông Môn (Phiên bản Danh Sách Tông Môn theo Châu)
 * - Mỗi châu có ngẫu nhiên 1-2 tông môn cố định theo worldMap.
 * - Khi mở Tông Môn: hiện bảng Danh Sách Tông Môn CHỈ trong châu hiện tại.
 * - Chỉ tập trung chức năng Tông Môn (đã tạm ẩn Công Pháp / Tàng Kinh Các).
 * ===================================================================== */

const SECT_RANKS = [
  { id: 0, name: "Ngoại Môn Đệ Tử", reqContribution: 0, reqRealm: 0 },
  { id: 1, name: "Nội Môn Đệ Tử", reqContribution: 120, reqRealm: 1 },
  { id: 2, name: "Chân Truyền Đệ Tử", reqContribution: 350, reqRealm: 2 },
  { id: 3, name: "Chấp Sự", reqContribution: 700, reqRealm: 2 },
  { id: 4, name: "Trưởng Lão", reqContribution: 1200, reqRealm: 3 }
];

const SECT_NAME_POOL = [
  "Thanh Vân Môn", "Lạc Nhật Tông", "Huyền Thiên Các", "Thái Sơ Môn",
  "Đan Đỉnh Cốc", "Vạn Kiếm Sơn", "Bích Hải Cung", "Huyết Sát Giáo",
  "Linh Hư Tự", "Thiên Cơ Lâu", "Xích Viêm Môn", "Cửu U Cốc"
];

const LEADER_NAME_POOL = [
  "Lạc Thanh Dương", "Tô Mộ Bạch", "Diệp Vô Trần", "Mặc Huyền Cơ",
  "Lâm Tiêu Dao", "Hàn Băng Tuyết", "Tư Không Vũ", "Cố Trường Phong"
];

const SECT_MISSION_TEMPLATES = [
  { id: "m_herb", title: "Thu hái Dược Thảo Hậu Sơn", desc: "Lên hậu sơn thu gom linh thảo cho Đan Đường.", contribution: 30, stoneReward: 15, expReward: 20, diff: "Phàm Giai" },
  { id: "m_patrol", title: "Tuần tra Sơn Môn", desc: "Kiểm tra trận pháp hộ sơn quanh khu vực ngoại môn.", contribution: 25, stoneReward: 10, expReward: 15, diff: "Phàm Giai" },
  { id: "m_ore", title: "Khai thác Khoáng Mạch", desc: "Hỗ trợ Luyện Khí Đường khai thác Huyền Thiết tại mỏ đá.", contribution: 45, stoneReward: 25, expReward: 30, diff: "Linh Giai" },
  { id: "m_escort", title: "Hộ tống Thương Đội Tông Môn", desc: "Bảo vệ xe linh dược vận chuyển đến phường thị lân cận.", contribution: 60, stoneReward: 40, expReward: 40, diff: "Linh Giai" },
  { id: "m_beast", title: "Trừ diệt Yêu Thú Quấy Nhiễu", desc: "Dẹp tan bầy yêu thú đang phá hoại linh điền biên giới.", contribution: 90, stoneReward: 65, expReward: 60, diff: "Địa Giai" }
];

const SECT_SHOP_SAMPLE = [
  {
    id: "tukhidan_001",
    get name() { return (typeof getItemById === "function" && getItemById("tukhidan_001")?.name) || "Tụ Khí Đan"; },
    get icon() { return (typeof getItemById === "function" && getItemById("tukhidan_001")?.icon) || "💊"; },
    cost: 40,
    desc: "Đổi 1 Tụ Khí Đan (+100 Tu Vi khi dùng)."
  }
];

let currentSectSubTab = "overview";
let currentSectViewMode = "list"; // "list" | "detail"

const SectSystem = {
  // Tạo 1-2 tông môn ngẫu nhiên cho MỖI châu trong thế giới
  ensureWorldSects(state) {
    if (!state) return [];
    if (Array.isArray(state.worldSects) && state.worldSects.length > 0) return state.worldSects;

    const usedNames = new Set();
    const pickName = () => {
      const avail = SECT_NAME_POOL.filter(n => !usedNames.has(n));
      const pool = avail.length > 0 ? avail : SECT_NAME_POOL;
      const name = pool[Math.floor(Math.random() * pool.length)];
      usedNames.add(name);
      return name;
    };

    const sects = [];
    const regions = state.worldMap || [];
    regions.forEach((region, rIdx) => {
      const count = 1 + Math.floor(Math.random() * 2); // random 1..2 tông môn mỗi châu
      for (let i = 0; i < count; i++) {
        const sName = pickName();
        const leaderName = LEADER_NAME_POOL[Math.floor(Math.random() * LEADER_NAME_POOL.length)];
        const level = 1 + Math.floor(Math.random() * 2);
        const sId = `sect_${rIdx}_${i}`;
        sects.push({
          id: sId,
          name: sName,
          regionName: region.name,
          level,
          reputation: 100 + Math.floor(Math.random() * 150),
          leader: { name: leaderName, realm: level >= 2 ? "Kim Đan • Sơ Kỳ" : "Trúc Cơ • Hậu Kỳ", affection: 10 },
          elders: [
            { id: `e_${rIdx}_${i}_1`, name: "Hàn Độc Cô", role: "Đại Trưởng Lão", realm: "Trúc Cơ • Sơ Kỳ", affection: 5 },
            { id: `e_${rIdx}_${i}_2`, name: "Tô Uyển Thanh", role: "Chấp Sự Đường", realm: "Luyện Khí • Tầng 9", affection: 15 }
          ],
          resources: {
            spiritStones: 4000 + Math.floor(Math.random() * 3000),
            herbs: 100 + Math.floor(Math.random() * 80),
            ore: 60 + Math.floor(Math.random() * 60)
          },
          disciples: [
            { id: `d_${rIdx}_${i}_1`, name: "Trần Tiểu Phàm", realmIndex: 1, subRealmIndex: 1, exp: 40, affection: 10, role: "Ngoại Môn" },
            { id: `d_${rIdx}_${i}_2`, name: "Lâm Tuyết Nhi", realmIndex: 1, subRealmIndex: 3, exp: 120, affection: 20, role: "Nội Môn" },
            { id: `d_${rIdx}_${i}_3`, name: "Vương Đại Sơn", realmIndex: 1, subRealmIndex: 0, exp: 15, affection: 5, role: "Ngoại Môn" }
          ],
          missions: [],
          relations: [
            { name: "Huyết Sát Giáo", stance: "Đối Địch", score: -40 },
            { name: "Đan Đỉnh Cốc", stance: "Hữu Hảo", score: 35 }
          ],
          history: [
            { year: state.year || 1, text: `${sName} tọa lạc tại ${region.name}, chiêu mộ đệ tử khắp nơi.` }
          ]
        });
      }
    });

    state.worldSects = sects;
    sects.forEach(s => this.refreshMissionsForSect(s));
    return state.worldSects;
  },

  ensureSectState(state) {
    if (!state) return null;
    this.ensureWorldSects(state);
    if (!state.sectMembership) {
      state.sectMembership = {
        sectId: null,
        playerRankIndex: 0,
        contribution: 0
      };
    }
    return state.sectMembership;
  },

  getJoinedSect(state) {
    const m = this.ensureSectState(state);
    if (!m.sectId) return null;
    return state.worldSects.find(s => s.id === m.sectId) || null;
  },

  getSectsInCurrentRegion(state) {
    this.ensureWorldSects(state);
    return state.worldSects.filter(s => s.regionName === state.currentRegionName);
  },

  addSectHistory(sect, year, text) {
    if (!sect.history) sect.history = [];
    sect.history.unshift({ year, text });
    if (sect.history.length > 40) sect.history.pop();
  },

  refreshMissionsForSect(sect) {
    const pool = [...SECT_MISSION_TEMPLATES];
    const picked = [];
    while (picked.length < 3 && pool.length > 0) {
      const idx = Math.floor(Math.random() * pool.length);
      const tpl = pool.splice(idx, 1)[0];
      picked.push({ ...tpl, uid: `${sect.id}_${tpl.id}_${Date.now()}_${picked.length}`, status: "available" });
    }
    sect.missions = picked;
  },

  // Gọi 1 lần khi người chơi bấm Sang Năm Tiếp Theo
  onNewYear(state) {
    this.ensureSectState(state);
    state.worldSects.forEach(sect => {
      const gainStones = 180 + sect.level * 60;
      const gainHerbs = 20 + sect.level * 8;
      const gainOre = 15 + sect.level * 5;
      const upkeepStones = sect.disciples.length * 40;

      sect.resources.spiritStones = Math.max(0, sect.resources.spiritStones + gainStones - upkeepStones);
      sect.resources.herbs += gainHerbs;
      sect.resources.ore += gainOre;

      sect.disciples.forEach(d => {
        const expGain = 25 + Math.floor(Math.random() * 45);
        d.exp += expGain;
        const r = GAME_CONFIG.REALMS[d.realmIndex] || GAME_CONFIG.REALMS[1];
        const need = 80 * Math.pow(r.expMult || 1.5, Math.min(4, d.subRealmIndex + 1));
        if (d.exp >= need && d.realmIndex < GAME_CONFIG.REALMS.length - 1) {
          d.exp = 0;
          if (d.subRealmIndex < r.sub.length - 1) d.subRealmIndex += 1;
          else { d.realmIndex += 1; d.subRealmIndex = 0; }
          const nr = GAME_CONFIG.REALMS[d.realmIndex];
          const subName = nr.sub[d.subRealmIndex] || nr.sub[0];
          this.addSectHistory(sect, state.year, `Đệ tử [${d.name}] đột phá lên ${nr.name} • ${subName}.`);
        }
      });

      this.refreshMissionsForSect(sect);
      this.addSectHistory(sect, state.year, `Thu hoạch +${gainStones} LT, +${gainHerbs} thảo, +${gainOre} khoáng (duy trì -${upkeepStones} LT). Nhiệm vụ đã làm mới.`);
    });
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
    currentSectViewMode = "list"; // Luôn mở vào bảng danh sách tông môn của châu hiện tại
    this.renderModal();
    document.getElementById("modal-sect").classList.add("open");
  },

  renderModal() {
    const membership = this.ensureSectState(PLAYER_STATE);
    const joinedSect = this.getJoinedSect(PLAYER_STATE);
    const regionSects = this.getSectsInCurrentRegion(PLAYER_STATE);
    const tabsEl = document.getElementById("sect-tabs");
    const body = document.getElementById("sect-body");

    // --- CHẾ ĐỘ 1: BẢNG DANH SÁCH TÔNG MÔN TRONG CHÂU ---
    if (currentSectViewMode === "list") {
      tabsEl.innerHTML = `<span class="badge badge-gold">📍 ${PLAYER_STATE.currentRegionName} · Có ${regionSects.length} tông môn</span>`;
      if (regionSects.length === 0) {
        body.innerHTML = `<div class="muted">Hiện không có tông môn nào tại ${PLAYER_STATE.currentRegionName}.</div>`;
        return;
      }

      body.innerHTML = regionSects.map(s => {
        const isMine = membership.sectId === s.id;
        return `
          <div class="option-item ${isMine ? "selected" : ""} mt-6">
            <div class="row-between">
              <span class="opt-name">🏯 ${s.name}</span>
              <span class="badge badge-gold">Cấp ${s.level} · Danh tiếng ${s.reputation}</span>
            </div>
            <div class="opt-desc mt-6">Tông Chủ: <strong>${s.leader.name}</strong> (${s.leader.realm})</div>
            <div class="opt-desc">Đệ tử: ${s.disciples.length} người · Linh thạch kho: ${s.resources.spiritStones}</div>
            <div class="row mt-8" style="gap:6px;">
              ${isMine
                ? `<button class="btn btn-sm btn-jade btn-enter-sect" data-sid="${s.id}">Vào Tông Môn</button>`
                : `<button class="btn btn-sm btn-primary btn-join-sect" data-sid="${s.id}" ${membership.sectId ? "disabled" : ""}>${membership.sectId ? "Đã có tông môn khác" : "Gia Nhập"}</button>`
              }
            </div>
          </div>
        `;
      }).join("");

      body.querySelectorAll(".btn-enter-sect").forEach(btn => {
        btn.onclick = () => {
          currentSectViewMode = "detail";
          currentSectSubTab = "overview";
          this.renderModal();
        };
      });

      body.querySelectorAll(".btn-join-sect").forEach(btn => {
        btn.onclick = () => {
          if (membership.sectId) return;
          const target = PLAYER_STATE.worldSects.find(x => x.id === btn.dataset.sid);
          if (!target) return;
          membership.sectId = target.id;
          membership.playerRankIndex = 0;
          membership.contribution = 0;
          this.addSectHistory(target, PLAYER_STATE.year, `[${PLAYER_STATE.name}] gia nhập ${target.name} với thân phận Ngoại Môn Đệ Tử.`);
          addLog(`🏯 Bạn đã gia nhập [${target.name}] tại ${PLAYER_STATE.currentRegionName}!`);
          StorageManager.save();
          currentSectViewMode = "detail";
          currentSectSubTab = "overview";
          this.renderModal();
        };
      });
      return;
    }

    // --- CHẾ ĐỘ 2: CHI TIẾT TÔNG MÔN ĐANG GIA NHẬP ---
    if (!joinedSect) {
      currentSectViewMode = "list";
      this.renderModal();
      return;
    }

    const tabs = [
      { id: "back", label: "⬅ Danh Sách" },
      { id: "overview", label: "Tổng Quan" },
      { id: "disciples", label: "Đệ Tử" },
      { id: "missions", label: "Nhiệm Vụ" },
      { id: "merit", label: "Thiện Công Đường" },
      { id: "elders", label: "Điện Trưởng Lão" },
      { id: "resources", label: "Tài Nguyên" },
      { id: "relations", label: "Quan Hệ" }
    ];

    tabsEl.innerHTML = tabs.map(t =>
      `<button class="region-chip ${currentSectSubTab === t.id ? "active" : ""}" data-stab="${t.id}">${t.label}</button>`
    ).join("");
    tabsEl.querySelectorAll(".region-chip").forEach(btn => {
      btn.onclick = () => {
        if (btn.dataset.stab === "back") {
          currentSectViewMode = "list";
        } else {
          currentSectSubTab = btn.dataset.stab;
        }
        this.renderModal();
      };
    });

    if (currentSectSubTab === "overview") {
      const nextRank = SECT_RANKS[membership.playerRankIndex + 1];
      const canPromote = nextRank && membership.contribution >= nextRank.reqContribution && PLAYER_STATE.realmIndex >= nextRank.reqRealm;
      body.innerHTML = `
        <div class="option-item selected">
          <div class="row-between">
            <span class="opt-name">🏯 ${joinedSect.name}</span>
            <span class="badge badge-gold">Cấp ${joinedSect.level} · Danh tiếng ${joinedSect.reputation}</span>
          </div>
          <div class="opt-desc mt-6">Khu vực: <strong>${joinedSect.regionName}</strong></div>
          <div class="opt-desc">Tông Chủ: <strong>${joinedSect.leader.name}</strong> (${joinedSect.leader.realm})</div>
          <div class="opt-desc">Thân phận: <strong>${this.getRankName(membership.playerRankIndex)}</strong></div>
          <div class="opt-desc">Điểm Cống Hiến: <strong style="color:var(--accent-jade);">${membership.contribution}</strong></div>
          ${nextRank ? `
            <div class="muted mt-6">Thăng lên <strong>${nextRank.name}</strong>: cần ${nextRank.reqContribution} Cống Hiến & cảnh giới ${GAME_CONFIG.REALMS[nextRank.reqRealm].name}.</div>
            <button id="btn-sect-promote" class="btn btn-jade btn-sm mt-8" ${canPromote ? "" : "disabled"}>Thăng Cấp Thân Phận</button>
          ` : `<div class="muted mt-6">Bạn đã đạt thân phận cao nhất trong tông môn.</div>`}
          <button id="btn-sect-leave" class="btn btn-sm mt-8" style="color:var(--accent-red); border-color:var(--accent-red); margin-left:6px;">Rời Tông Môn</button>
        </div>
        <div class="mt-12">
          <strong style="font-size:13px;">📜 Lịch Sử Tông Môn</strong>
          <div class="log-list mt-6" style="max-height:140px;">
            ${joinedSect.history.slice(0, 12).map(h => `<div class="log-item"><span class="log-year">[Năm ${h.year}]</span>${h.text}</div>`).join("")}
          </div>
        </div>
      `;
      const pBtn = document.getElementById("btn-sect-promote");
      if (pBtn) {
        pBtn.onclick = () => {
          if (!canPromote) return;
          membership.playerRankIndex += 1;
          const rName = this.getRankName(membership.playerRankIndex);
          this.addSectHistory(joinedSect, PLAYER_STATE.year, `[${PLAYER_STATE.name}] được thăng lên ${rName}.`);
          addLog(`🏯 Bạn đã thăng cấp trong ${joinedSect.name} lên [${rName}]!`);
          StorageManager.save();
          this.renderModal();
        };
      }
      const lBtn = document.getElementById("btn-sect-leave");
      if (lBtn) {
        lBtn.onclick = () => {
          this.addSectHistory(joinedSect, PLAYER_STATE.year, `[${PLAYER_STATE.name}] đã rời khỏi ${joinedSect.name}.`);
          addLog(`Bạn đã rời khỏi [${joinedSect.name}].`);
          membership.sectId = null;
          membership.playerRankIndex = 0;
          membership.contribution = 0;
          StorageManager.save();
          currentSectViewMode = "list";
          this.renderModal();
        };
      }
    } else if (currentSectSubTab === "disciples") {
      body.innerHTML = joinedSect.disciples.map(d => `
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
          const d = joinedSect.disciples.find(x => x.id === btn.dataset.did);
          if (!d) return;
          d.affection += 2;
          this.addSectHistory(joinedSect, PLAYER_STATE.year, `Bạn đàm đạo tu hành cùng [${d.name}].`);
          StorageManager.save();
          this.renderModal();
        };
      });
    } else if (currentSectSubTab === "missions") {
      body.innerHTML = joinedSect.missions.map(m => `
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
          const m = joinedSect.missions.find(x => x.uid === btn.dataset.uid);
          if (!m || m.status === "done") return;
          m.status = "done";
          membership.contribution += m.contribution;
          PLAYER_STATE.spiritStones += m.stoneReward;
          PLAYER_STATE.exp += m.expReward;
          addLog(`🏯 Hoàn thành nhiệm vụ tông môn [${m.title}]: +${m.contribution} Cống Hiến, +${m.stoneReward} 💎, +${m.expReward} Tu Vi.`);
          this.addSectHistory(joinedSect, PLAYER_STATE.year, `[${PLAYER_STATE.name}] hoàn thành [${m.title}].`);
          StorageManager.save();
          renderAll();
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
            <button class="btn btn-sm btn-jade mt-6 btn-merit-buy" data-iid="${it.id}" ${membership.contribution < it.cost ? "disabled" : ""}>Đổi Vật Phẩm</button>
          </div>
        `).join("")}
      `;
      const dBtn = document.getElementById("btn-donate-stones");
      if (dBtn) {
        dBtn.onclick = () => {
          if (PLAYER_STATE.spiritStones < 100) return;
          PLAYER_STATE.spiritStones -= 100;
          joinedSect.resources.spiritStones += 100;
          membership.contribution += 40;
          addLog(`🏯 Đóng góp 100 Linh Thạch cho ${joinedSect.name}, nhận +40 Điểm Cống Hiến.`);
          StorageManager.save();
          renderAll();
          this.renderModal();
        };
      }
      body.querySelectorAll(".btn-merit-buy").forEach(btn => {
        btn.onclick = () => {
          const it = SECT_SHOP_SAMPLE.find(x => x.id === btn.dataset.iid);
          if (!it || membership.contribution < it.cost) return;
          if (!addItemToInventory(it.id, 1)) {
            addLog("Hành Trang 30 ô đã đầy, không thể đổi thêm.");
          } else {
            membership.contribution -= it.cost;
            addLog(`🏯 Đổi 1 [${it.name}] tại Thiện Công Đường (-${it.cost} Cống Hiến).`);
          }
          StorageManager.save();
          renderAll();
          this.renderModal();
        };
      });
    } else if (currentSectSubTab === "elders") {
      body.innerHTML = joinedSect.elders.map(e => `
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
          const e = joinedSect.elders.find(x => x.id === btn.dataset.eid);
          if (!e) return;
          e.affection += 2;
          StorageManager.save();
          this.renderModal();
        };
      });
    } else if (currentSectSubTab === "resources") {
      body.innerHTML = `
        <div class="option-item">
          <div class="opt-name">Kho Tài Nguyên ${joinedSect.name}</div>
          <div class="opt-desc mt-6">💎 Linh Thạch: <strong>${joinedSect.resources.spiritStones}</strong></div>
          <div class="opt-desc">🌿 Linh Thảo: <strong>${joinedSect.resources.herbs}</strong></div>
          <div class="opt-desc">⛏️ Khoáng Thạch: <strong>${joinedSect.resources.ore}</strong></div>
          <div class="muted mt-8">Mỗi năm tông môn tự thu hoạch tài nguyên và chi phí duy trì đệ tử.</div>
        </div>
      `;
    } else if (currentSectSubTab === "relations") {
      body.innerHTML = joinedSect.relations.map(r => `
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
