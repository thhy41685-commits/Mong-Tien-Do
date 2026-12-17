/* =====================================================================
 * main.js — Logic vận hành game (lưu trữ, render, bản đồ, hành trang, tuyết)
 * ===================================================================== */

let PLAYER_STATE = null;
let creationTemp = {
  name: "Hàn Lập",
  gender: "Nam",
  originId: GAME_CONFIG.ORIGINS[0].id,
  talentId: GAME_CONFIG.TALENTS[0].id,
  root: GAME_CONFIG.SPIRIT_ROOTS[0],
  rerollsLeft: 5
};
let selectedMapRegionIdx = 0;
let selectedInvSlot = -1;
let snowEnabled = true;

const StorageManager = {
  save() {
    if (!PLAYER_STATE) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(PLAYER_STATE)); } catch (e) {}
  },
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      return ensureWorldMemory(data);
    } catch (e) { return null; }
  },
  clear() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  }
};

function generateWorldMap() {
  return GAME_CONFIG.FIXED_REGIONS.map(rName => {
    const count = 7 + Math.floor(Math.random() * 6); // 7..12 tỉnh
    const provinces = [];
    const usedNames = new Set();
    while (provinces.length < count) {
      const pName =
        GAME_CONFIG.PROVINCE_PREFIX[Math.floor(Math.random() * GAME_CONFIG.PROVINCE_PREFIX.length)] + " " +
        GAME_CONFIG.PROVINCE_SUFFIX[Math.floor(Math.random() * GAME_CONFIG.PROVINCE_SUFFIX.length)];
      if (usedNames.has(pName)) continue;
      usedNames.add(pName);
      provinces.push({ name: pName, isRoyalSeat: false });
    }
    const royalIdx = Math.floor(Math.random() * provinces.length);
    provinces[royalIdx].isRoyalSeat = true;
    return { name: rName, provinces };
  });
}

function rollSpiritRoot() {
  const total = GAME_CONFIG.SPIRIT_ROOTS.reduce((s, r) => s + r.weight, 0);
  let roll = Math.random() * total;
  for (const r of GAME_CONFIG.SPIRIT_ROOTS) {
    roll -= r.weight;
    if (roll <= 0) return r;
  }
  return GAME_CONFIG.SPIRIT_ROOTS[0];
}

function getRealmInfo(state) {
  const r = GAME_CONFIG.REALMS[state.realmIndex] || GAME_CONFIG.REALMS[0];
  const subName = r.sub[state.subRealmIndex] || r.sub[0];
  const display = state.realmIndex === 0 ? "Phàm Nhân" : `${r.name} • ${subName}`;
  const requiredExp = state.requiredExp || 100;
  return { realm: r, subName, display, requiredExp };
}

function addLog(text) {
  PLAYER_STATE.logs.unshift({ year: PLAYER_STATE.year, text });
  if (PLAYER_STATE.logs.length > 80) PLAYER_STATE.logs.pop();
}

function addItemToInventory(itemId, qty = 1) {
  const existing = PLAYER_STATE.inventory.find(x => x.id === itemId);
  if (existing) {
    existing.qty += qty;
    return true;
  }
  if (PLAYER_STATE.inventory.length >= 30) return false;
  PLAYER_STATE.inventory.push({ id: itemId, qty });
  return true;
}

function openItemModal(slotIdx) {
  const entry = PLAYER_STATE.inventory[slotIdx];
  if (!entry) return;
  const item = GAME_CONFIG.ITEMS[entry.id];
  if (!item) return;
  selectedInvSlot = slotIdx;
  document.getElementById("modal-item-title").textContent = `${item.icon} ${item.name} (x${entry.qty})`;
  document.getElementById("modal-item-desc").textContent = item.desc;
  document.getElementById("modal-item").classList.add("open");
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

function renderCreationLists() {
  const oList = document.getElementById("origin-list");
  oList.innerHTML = GAME_CONFIG.ORIGINS.map(o => `
    <div class="option-item ${creationTemp.originId === o.id ? "selected" : ""}" data-oid="${o.id}">
      <div class="opt-name">${o.name}</div>
      <div class="opt-desc">${o.desc}</div>
    </div>
  `).join("");
  oList.querySelectorAll(".option-item").forEach(el => {
    el.onclick = () => { creationTemp.originId = el.dataset.oid; renderCreationLists(); };
  });

  const tList = document.getElementById("talent-list");
  tList.innerHTML = GAME_CONFIG.TALENTS.map(t => `
    <div class="option-item ${creationTemp.talentId === t.id ? "selected" : ""}" data-tid="${t.id}">
      <div class="opt-name">${t.name}</div>
      <div class="opt-desc">${t.desc}</div>
    </div>
  `).join("");
  tList.querySelectorAll(".option-item").forEach(el => {
    el.onclick = () => { creationTemp.talentId = el.dataset.tid; renderCreationLists(); };
  });

  document.getElementById("root-name").textContent = `${creationTemp.root.name} (×${creationTemp.root.mult})`;
  document.getElementById("root-desc").textContent = creationTemp.root.desc;
  document.getElementById("reroll-badge").textContent = `Còn ${creationTemp.rerollsLeft} lần`;
  document.getElementById("btn-reroll-root").disabled = creationTemp.rerollsLeft <= 0;
}

function renderAll() {
  if (!PLAYER_STATE) return;
  ensureWorldMemory(PLAYER_STATE);
  const rInfo = getRealmInfo(PLAYER_STATE);

  document.getElementById("hud-name").textContent = PLAYER_STATE.name;
  document.getElementById("hud-gender").textContent = PLAYER_STATE.gender;
  document.getElementById("hud-realm").textContent = rInfo.display;
  document.getElementById("hud-sub").textContent = `${PLAYER_STATE.root.name} (×${PLAYER_STATE.root.mult}) · ${PLAYER_STATE.talent.name}`;
  document.getElementById("hud-location").textContent = `📍 ${PLAYER_STATE.currentRegionName} · ${PLAYER_STATE.currentProvinceName}`;
  document.getElementById("hud-year-age").textContent = `Năm ${PLAYER_STATE.year} · ${PLAYER_STATE.age}/${PLAYER_STATE.lifespan}t`;
  document.getElementById("hud-stones").textContent = PLAYER_STATE.spiritStones;

  const hpPct = Math.max(0, Math.min(100, (PLAYER_STATE.hp / PLAYER_STATE.maxHp) * 100));
  const dtPct = Math.max(0, Math.min(100, PLAYER_STATE.daoTam));
  const rawExpPct = Math.floor((PLAYER_STATE.exp / rInfo.requiredExp) * 100);
  const expBarPct = Math.max(0, Math.min(100, rawExpPct));

  document.getElementById("hud-hp-text").textContent = `${PLAYER_STATE.hp}/${PLAYER_STATE.maxHp}`;
  document.getElementById("bar-hp").style.width = `${hpPct}%`;
  document.getElementById("hud-dt-text").textContent = `${PLAYER_STATE.daoTam}/100`;
  document.getElementById("bar-dt").style.width = `${dtPct}%`;
  document.getElementById("hud-exp-text").textContent = rawExpPct > 100 ? "100%+" : `${rawExpPct}%`;
  document.getElementById("bar-exp").style.width = `${expBarPct}%`;

  const dots = "●".repeat(PLAYER_STATE.actionsLeft) + "○".repeat(Math.max(0, 3 - PLAYER_STATE.actionsLeft));
  document.getElementById("hud-dots").textContent = dots;
  document.getElementById("hud-turns").textContent = `(${PLAYER_STATE.actionsLeft}/3)`;
  const nextYearBtn = document.getElementById("btn-next-year");
  const canNextYear = PLAYER_STATE.actionsLeft <= 0 && !PLAYER_STATE.activeTravelEventId;
  nextYearBtn.disabled = !canNextYear;
  nextYearBtn.textContent = canNextYear ? "Sang Năm Tiếp Theo ➔" : (PLAYER_STATE.activeTravelEventId ? "Hãy xử lý sự kiện trước" : "Hết lượt mới sang năm");

  document.getElementById("travel-location-desc").textContent =
    `Đang hành tẩu tại ${PLAYER_STATE.currentProvinceName} (${PLAYER_STATE.currentRegionName}).`;
  const btnTravel = document.getElementById("btn-start-travel");
  btnTravel.disabled = PLAYER_STATE.actionsLeft <= 0 || Boolean(PLAYER_STATE.activeTravelEventId);

  const evBox = document.getElementById("active-event-container");
  if (PLAYER_STATE.activeTravelEventId) {
    const ev = GAME_CONFIG.EVENTS.find(e => e.id === PLAYER_STATE.activeTravelEventId);
    if (ev) {
      const text = ev.text
        .replaceAll("{province}", PLAYER_STATE.currentProvinceName)
        .replaceAll("{region}", PLAYER_STATE.currentRegionName);
      const choices = EventDispatcher.getVisibleChoices(ev, PLAYER_STATE);
      evBox.innerHTML = `
        <div class="event-box">
          <div class="event-title">${ev.title}</div>
          <div class="event-text">${text}</div>
          ${choices.map(ch => `
            <button class="choice-btn" data-cidx="${ch.index}" ${ch.locked ? "disabled" : ""}>
              ${ch.text}
              ${ch.locked ? `<span class="choice-lock">(${ch.lockReason})</span>` : ""}
            </button>
          `).join("")}
        </div>
      `;
      evBox.querySelectorAll(".choice-btn").forEach(b => {
        b.onclick = () => {
          const idx = Number(b.dataset.cidx);
          const ch = ev.choices[idx];
          const msg = EventDispatcher.applyChoice(ev, ch, PLAYER_STATE);
          PLAYER_STATE.activeTravelEventId = null;
          addLog(msg);
          StorageManager.save();
          renderAll();
        };
      });
    } else {
      PLAYER_STATE.activeTravelEventId = null;
      evBox.innerHTML = "";
    }
  } else {
    evBox.innerHTML = "";
  }

  const logHtml = PLAYER_STATE.logs.slice(0, 12).map(l =>
    `<div class="log-item"><span class="log-year">[Năm ${l.year}]</span>${l.text}</div>`
  ).join("");
  document.getElementById("recent-log-list").innerHTML = logHtml;
  document.getElementById("full-log-list").innerHTML = PLAYER_STATE.logs.map(l =>
    `<div class="log-item"><span class="log-year">[Năm ${l.year}]</span>${l.text}</div>`
  ).join("");

  const surplus = Math.max(0, PLAYER_STATE.exp - rInfo.requiredExp);
  document.getElementById("self-realm-badge").textContent = rInfo.display;
  document.getElementById("self-exp-detail").textContent =
    `${PLAYER_STATE.exp} / ${rInfo.requiredExp}` + (surplus > 0 ? ` · Dư +${surplus}` : "");
  document.getElementById("self-bar-exp").style.width = `${expBarPct}%`;

  const canBreak = PLAYER_STATE.exp >= rInfo.requiredExp && PLAYER_STATE.realmIndex < GAME_CONFIG.REALMS.length - 1;
  document.getElementById("btn-breakthrough").disabled = !canBreak;
  const actDisabled = PLAYER_STATE.actionsLeft <= 0 || Boolean(PLAYER_STATE.activeTravelEventId);
  document.getElementById("btn-act-cultivate").disabled = actDisabled;
  document.getElementById("btn-act-mind").disabled = actDisabled;
  document.getElementById("btn-act-heal").disabled = actDisabled;

  document.getElementById("inv-count").textContent = `${PLAYER_STATE.inventory.length}/30`;
  const invGrid = document.getElementById("inv-grid");
  let slotsHtml = "";
  for (let i = 0; i < 30; i++) {
    const entry = PLAYER_STATE.inventory[i];
    if (entry && GAME_CONFIG.ITEMS[entry.id]) {
      const it = GAME_CONFIG.ITEMS[entry.id];
      slotsHtml += `<div class="inv-slot" data-slot="${i}" title="${it.name}">${it.icon}<span class="inv-qty">${entry.qty}</span></div>`;
    } else {
      slotsHtml += `<div class="inv-slot empty"></div>`;
    }
  }
  invGrid.innerHTML = slotsHtml;
  invGrid.querySelectorAll(".inv-slot:not(.empty)").forEach(el => {
    el.onclick = () => openItemModal(Number(el.dataset.slot));
  });

  const npcs = Object.values(PLAYER_STATE.npcRelations);
  document.getElementById("npc-list").innerHTML = npcs.length === 0
    ? `<div class="muted">Chưa kết giao với ai trên giang hồ.</div>`
    : npcs.map(n => `
      <div class="option-item">
        <div class="row-between">
          <span class="opt-name">${n.name} <span class="badge">${n.role}</span></span>
          <span class="badge ${n.affection >= 0 ? "badge-jade" : "badge-red"}">Hảo cảm: ${n.affection}</span>
        </div>
        <div class="opt-desc">Quan hệ: ${n.status || "Quen biết"}</div>
      </div>
    `).join("");

  const sList = document.getElementById("secret-list");
  sList.innerHTML = PLAYER_STATE.secretRealms.length === 0
    ? `<div class="muted">Chưa phát hiện bí cảnh nào.</div>`
    : PLAYER_STATE.secretRealms.map(sr => `
      <div class="option-item">
        <div class="row-between">
          <span class="opt-name">${sr.name}</span>
          <span class="badge badge-gold">${sr.tier}</span>
        </div>
        <div class="opt-desc">Cơ duyên dự kiến: ${sr.reward}</div>
        <button class="btn btn-sm btn-jade mt-8 btn-explore-secret" data-sid="${sr.id}" ${sr.explored ? "disabled" : ""}>
          ${sr.explored ? "Đã Khám Phá" : "Khám Phá Bí Cảnh"}
        </button>
      </div>
    `).join("");
  sList.querySelectorAll(".btn-explore-secret").forEach(btn => {
    btn.onclick = () => {
      const sr = PLAYER_STATE.secretRealms.find(x => x.id === btn.dataset.sid);
      if (!sr || sr.explored) return;
      sr.explored = true;
      const expGain = sr.tier === "Thiên Giai" ? 180 : sr.tier === "Địa Giai" ? 110 : sr.tier === "Linh Giai" ? 65 : 35;
      const stoneGain = sr.tier === "Thiên Giai" ? 80 : sr.tier === "Địa Giai" ? 45 : 20;
      PLAYER_STATE.exp += expGain;
      PLAYER_STATE.spiritStones += stoneGain;
      addLog(`Khám phá [${sr.name} (${sr.tier})]: thu được +${expGain} Tu Vi và +${stoneGain} Linh Thạch.`);
      StorageManager.save();
      renderAll();
    };
  });

  document.getElementById("tavern-left-badge").textContent = `Còn ${PLAYER_STATE.tavernLeft}/3 lần`;
  document.getElementById("btn-listen-rumor").disabled = PLAYER_STATE.tavernLeft <= 0;

  const floorsDiv = document.getElementById("market-floors");
  floorsDiv.innerHTML = GAME_CONFIG.PHUONG_THI_FLOORS.map(fl => {
    if (!fl.items || fl.items.length === 0) {
      return `<div class="floor-card"><strong>${fl.title}</strong><div class="muted mt-6">Chưa có vật phẩm bày bán.</div></div>`;
    }
    const itemsHtml = fl.items.map(id => {
      const it = GAME_CONFIG.ITEMS[id];
      return `
        <div class="row-between mt-8" style="border-top:1px dashed var(--border-ink); padding-top:8px;">
          <div>
            <div style="font-weight:700; font-size:14px;">${it.icon} ${it.name}</div>
            <div class="muted">${it.desc}</div>
          </div>
          <button class="btn btn-sm btn-primary btn-buy-item" data-iid="${it.id}">Mua (${it.price} 💎)</button>
        </div>
      `;
    }).join("");
    return `<div class="floor-card"><strong>${fl.title}</strong>${itemsHtml}</div>`;
  }).join("");
  floorsDiv.querySelectorAll(".btn-buy-item").forEach(btn => {
    btn.onclick = () => {
      const it = GAME_CONFIG.ITEMS[btn.dataset.iid];
      if (!it) return;
      if (PLAYER_STATE.spiritStones < it.price) {
        addLog(`Không đủ Linh Thạch để mua [${it.name}] (cần ${it.price} 💎).`);
      } else if (!addItemToInventory(it.id, 1)) {
        addLog("Hành Trang 30 ô đã đầy, không thể mua thêm.");
      } else {
        PLAYER_STATE.spiritStones -= it.price;
        addLog(`Đã mua 1 [${it.name}] tại Phường Thị (-${it.price} Linh Thạch).`);
      }
      StorageManager.save();
      renderAll();
    };
  });
}

function renderMapModal() {
  const tabs = document.getElementById("map-region-tabs");
  tabs.innerHTML = PLAYER_STATE.worldMap.map((r, i) => `
    <button class="region-chip ${i === selectedMapRegionIdx ? "active" : ""}" data-ridx="${i}">${r.name}</button>
  `).join("");
  tabs.querySelectorAll(".region-chip").forEach(b => {
    b.onclick = () => { selectedMapRegionIdx = Number(b.dataset.ridx); renderMapModal(); };
  });

  const region = PLAYER_STATE.worldMap[selectedMapRegionIdx];
  const list = document.getElementById("map-province-list");
  list.innerHTML = region.provinces.map(p => {
    const isCurrent = region.name === PLAYER_STATE.currentRegionName && p.name === PLAYER_STATE.currentProvinceName;
    const cost = region.name === PLAYER_STATE.currentRegionName ? 250 : 750;
    return `
      <div class="province-item">
        <div>
          <strong>${p.name}</strong>
          ${p.isRoyalSeat ? `<span class="badge badge-gold" style="margin-left:4px;">👑 Hoàng Thất</span>` : ""}
          ${isCurrent ? `<span class="badge badge-jade" style="margin-left:4px;">Hiện tại</span>` : ""}
        </div>
        <button class="btn btn-sm btn-move-prov" data-rname="${region.name}" data-pname="${p.name}" data-cost="${cost}" ${isCurrent ? "disabled" : ""}>
          ${isCurrent ? "Đang ở đây" : `Đi (${cost} 💎)`}
        </button>
      </div>
    `;
  }).join("");
  list.querySelectorAll(".btn-move-prov").forEach(b => {
    b.onclick = () => {
      const rName = b.dataset.rname;
      const pName = b.dataset.pname;
      const cost = Number(b.dataset.cost);
      if (PLAYER_STATE.spiritStones < cost) {
        addLog(`Không đủ Linh Thạch di chuyển đến ${pName} (${rName}), cần ${cost} 💎.`);
      } else {
        PLAYER_STATE.spiritStones -= cost;
        PLAYER_STATE.currentRegionName = rName;
        PLAYER_STATE.currentProvinceName = pName;
        addLog(`Bạn tốn ${cost} Linh Thạch di chuyển đến ${pName} (${rName}).`);
        closeModal("modal-map");
      }
      StorageManager.save();
      renderAll();
    };
  });
}

function initSnow() {
  const canvas = document.getElementById("snow-canvas");
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0;
  const flakes = Array.from({ length: 34 }, () => ({
    x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.2, v: 0.0008 + Math.random() * 0.0018, d: (Math.random() - 0.5) * 0.0006
  }));
  function resize() {
    w = canvas.width = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener("resize", resize);
  function tick() {
    ctx.clearRect(0, 0, w, h);
    if (snowEnabled) {
      ctx.fillStyle = "rgba(255,255,255,0.68)";
      for (const f of flakes) {
        f.y += f.v; f.x += f.d;
        if (f.y > 1) { f.y = -0.02; f.x = Math.random(); }
        if (f.x < 0) f.x = 1; if (f.x > 1) f.x = 0;
        ctx.beginPath();
        ctx.arc(f.x * w, f.y * h, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    requestAnimationFrame(tick);
  }
  tick();
}

document.addEventListener("DOMContentLoaded", () => {
  initSnow();

  const saved = StorageManager.load();
  if (saved) {
    document.getElementById("btn-continue-journey").style.display = "block";
    document.getElementById("btn-continue-journey").onclick = () => {
      PLAYER_STATE = saved;
      showScreen("scene-main");
      renderAll();
    };
  }

  document.getElementById("btn-new-journey").onclick = () => showScreen("scene-name");
  document.getElementById("btn-back-title").onclick = () => showScreen("scene-title");

  document.getElementById("btn-gender-nam").onclick = () => {
    creationTemp.gender = "Nam";
    document.getElementById("btn-gender-nam").style.cssText = "border-color:var(--accent-red); background:var(--accent-red-soft);";
    document.getElementById("btn-gender-nu").style.cssText = "";
  };
  document.getElementById("btn-gender-nu").onclick = () => {
    creationTemp.gender = "Nữ";
    document.getElementById("btn-gender-nu").style.cssText = "border-color:var(--accent-red); background:var(--accent-red-soft);";
    document.getElementById("btn-gender-nam").style.cssText = "";
  };
  document.getElementById("btn-random-name").onclick = () => {
    const pool = creationTemp.gender === "Nam" ? GAME_CONFIG.MALE_NAMES : GAME_CONFIG.FEMALE_NAMES;
    document.getElementById("input-name").value = pool[Math.floor(Math.random() * pool.length)];
  };
  document.getElementById("btn-to-scene-3").onclick = () => {
    creationTemp.name = document.getElementById("input-name").value.trim() || "Vô Danh";
    creationTemp.root = rollSpiritRoot();
    creationTemp.rerollsLeft = 5;
    renderCreationLists();
    showScreen("scene-destiny");
  };
  document.getElementById("btn-reroll-root").onclick = () => {
    if (creationTemp.rerollsLeft <= 0) return;
    creationTemp.rerollsLeft -= 1;
    creationTemp.root = rollSpiritRoot();
    renderCreationLists();
  };
  document.getElementById("btn-start-cultivation").onclick = () => {
    const origin = GAME_CONFIG.ORIGINS.find(o => o.id === creationTemp.originId) || GAME_CONFIG.ORIGINS[0];
    const talent = GAME_CONFIG.TALENTS.find(t => t.id === creationTemp.talentId) || GAME_CONFIG.TALENTS[0];
    const worldMap = generateWorldMap();
    const startRegion = worldMap[Math.floor(Math.random() * worldMap.length)];
    const startProv = startRegion.provinces[Math.floor(Math.random() * startRegion.provinces.length)];

    PLAYER_STATE = ensureWorldMemory({
      name: creationTemp.name,
      gender: creationTemp.gender,
      origin, talent,
      root: creationTemp.root,
      realmIndex: 0, subRealmIndex: 0,
      exp: 0,
      requiredExp: 100,
      hp: 100 + (origin.hp || 0),
      maxHp: 100 + (origin.hp || 0),
      daoTam: Math.min(100, 90 + (origin.dt || 0)),
      age: 16, lifespan: 80, year: 1,
      spiritStones: origin.stones || 10,
      actionsLeft: 3, tavernLeft: 3,
      worldMap,
      currentRegionName: startRegion.name,
      currentProvinceName: startProv.name,
      activeTravelEventId: null,
      inventory: [],
      secretRealms: [],
      logs: []
    });
    addLog(`Thiên địa phân làm 5 Châu lớn. Năm 16 tuổi, [${PLAYER_STATE.name}] khởi đầu tại ${startProv.name} (${startRegion.name}).`);
    StorageManager.save();
    showScreen("scene-main");
    renderAll();
  };

  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.onclick = () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
      document.getElementById("panel-" + tab).classList.add("active");
    };
  });

  document.getElementById("subtab-tavern").onclick = () => {
    document.getElementById("subtab-tavern").classList.add("active");
    document.getElementById("subtab-market").classList.remove("active");
    document.getElementById("town-tavern-panel").style.display = "block";
    document.getElementById("town-market-panel").style.display = "none";
  };
  document.getElementById("subtab-market").onclick = () => {
    document.getElementById("subtab-market").classList.add("active");
    document.getElementById("subtab-tavern").classList.remove("active");
    document.getElementById("town-market-panel").style.display = "block";
    document.getElementById("town-tavern-panel").style.display = "none";
  };

  document.getElementById("btn-start-travel").onclick = () => {
    if (PLAYER_STATE.actionsLeft <= 0 || PLAYER_STATE.activeTravelEventId) return;
    const ev = EventDispatcher.pickEvent(PLAYER_STATE);
    if (!ev) return;
    PLAYER_STATE.actionsLeft -= 1;
    PLAYER_STATE.activeTravelEventId = ev.id;
    StorageManager.save();
    renderAll();
  };

  document.getElementById("btn-act-cultivate").onclick = () => {
    if (PLAYER_STATE.actionsLeft <= 0 || PLAYER_STATE.activeTravelEventId) return;
    PLAYER_STATE.actionsLeft -= 1;
    const realm = GAME_CONFIG.REALMS[PLAYER_STATE.realmIndex] || GAME_CONFIG.REALMS[0];
    const base = 10 + (realm.cultAdd || 0);
    const bonus = 1 + (PLAYER_STATE.talent.cultBonus || 0);
    const gain = Math.round(base * PLAYER_STATE.root.mult * bonus);
    PLAYER_STATE.exp += gain;
    addLog(`Bạn tĩnh tọa vận công, Tu Vi tăng thêm +${gain}.`);
    StorageManager.save();
    renderAll();
  };

  document.getElementById("btn-act-mind").onclick = () => {
    if (PLAYER_STATE.actionsLeft <= 0 || PLAYER_STATE.activeTravelEventId) return;
    PLAYER_STATE.actionsLeft -= 1;
    const gain = Math.round(12 * (1 + (PLAYER_STATE.talent.mindBonus || 0)));
    PLAYER_STATE.daoTam = Math.min(100, PLAYER_STATE.daoTam + gain);
    addLog(`Bạn uống trà tĩnh tâm, Đạo Tâm hồi phục +${gain}.`);
    StorageManager.save();
    renderAll();
  };

  document.getElementById("btn-act-heal").onclick = () => {
    if (PLAYER_STATE.actionsLeft <= 0 || PLAYER_STATE.activeTravelEventId) return;
    PLAYER_STATE.actionsLeft -= 1;
    const gain = Math.round(PLAYER_STATE.maxHp * 0.35);
    PLAYER_STATE.hp = Math.min(PLAYER_STATE.maxHp, PLAYER_STATE.hp + gain);
    addLog(`Bạn điều tức dưỡng thương, Khí Huyết hồi phục +${gain}.`);
    StorageManager.save();
    renderAll();
  };

  document.getElementById("btn-breakthrough").onclick = () => {
    const rInfo = getRealmInfo(PLAYER_STATE);
    if (PLAYER_STATE.exp < rInfo.requiredExp) return;
    if (PLAYER_STATE.realmIndex >= GAME_CONFIG.REALMS.length - 1) return;

    const leftover = Math.max(0, PLAYER_STATE.exp - rInfo.requiredExp);
    const chance = Math.min(0.98, 0.78 + (PLAYER_STATE.talent.breakBonus || 0));
    if (Math.random() <= chance) {
      PLAYER_STATE.exp = leftover;
      const r = GAME_CONFIG.REALMS[PLAYER_STATE.realmIndex];
      if (PLAYER_STATE.subRealmIndex < r.sub.length - 1 && PLAYER_STATE.realmIndex > 0) {
        PLAYER_STATE.subRealmIndex += 1;
      } else {
        PLAYER_STATE.realmIndex += 1;
        PLAYER_STATE.subRealmIndex = 0;
      }
      const nr = GAME_CONFIG.REALMS[PLAYER_STATE.realmIndex];
      PLAYER_STATE.requiredExp = Math.round((PLAYER_STATE.requiredExp || 100) * (nr.expMult || 2));
      PLAYER_STATE.lifespan += nr.lifeAdd;
      PLAYER_STATE.maxHp += nr.hpAdd;
      PLAYER_STATE.hp = PLAYER_STATE.maxHp;
      const newInfo = getRealmInfo(PLAYER_STATE);
      addLog(`✨ Đột phá thành công lên [${newInfo.display}]! Thọ mệnh +${nr.lifeAdd} năm` + (leftover > 0 ? `, bảo lưu Tu Vi dư +${leftover}.` : "."));
    } else {
      PLAYER_STATE.exp = Math.max(0, Math.floor(rInfo.requiredExp * 0.85));
      PLAYER_STATE.hp = Math.max(10, PLAYER_STATE.hp - 15);
      addLog(`Đột phá thất bại! Khí huyết dao động (-15 Khí Huyết), giữ lại phần lớn Tu Vi.`);
    }
    StorageManager.save();
    renderAll();
  };

  document.getElementById("btn-next-year").onclick = () => {
    if (PLAYER_STATE.actionsLeft > 0 || PLAYER_STATE.activeTravelEventId) return;
    PLAYER_STATE.year += 1;
    PLAYER_STATE.age += 1;
    PLAYER_STATE.actionsLeft = 3;
    PLAYER_STATE.tavernLeft = 3;
    if (typeof SectSystem !== "undefined") SectSystem.onNewYear(PLAYER_STATE);
    addLog(`Xuân qua thu lại, bạn đã ${PLAYER_STATE.age} tuổi.`);
    StorageManager.save();
    renderAll();
  };

  document.getElementById("btn-listen-rumor").onclick = () => {
    if (PLAYER_STATE.tavernLeft <= 0) return;
    PLAYER_STATE.tavernLeft -= 1;
    const resultEl = document.getElementById("rumor-result");
    if (Math.random() < 0.35) {
      const tpl = GAME_CONFIG.SECRET_TEMPLATES[Math.floor(Math.random() * GAME_CONFIG.SECRET_TEMPLATES.length)];
      PLAYER_STATE.secretRealms.push({
        id: "sr_" + Date.now(),
        name: tpl.name, tier: tpl.tier, reward: tpl.reward, explored: false
      });
      const msg = `🎯 Tin thật! Bạn nghe được manh mối về [${tpl.name} (${tpl.tier})] — đã mở khóa ở tab Bí Cảnh.`;
      resultEl.textContent = msg;
      addLog(msg);
    } else {
      const fake = GAME_CONFIG.FAKE_RUMORS[Math.floor(Math.random() * GAME_CONFIG.FAKE_RUMORS.length)];
      resultEl.textContent = `Tin nhảm: ${fake}`;
    }
    StorageManager.save();
    renderAll();
  };

  document.getElementById("btn-item-use").onclick = () => {
    const entry = PLAYER_STATE.inventory[selectedInvSlot];
    if (!entry) return;
    const item = GAME_CONFIG.ITEMS[entry.id];
    if (item && item.effect && item.effect.exp) {
      PLAYER_STATE.exp += item.effect.exp;
      addLog(`Sử dụng [${item.name}], Tu Vi tăng thẳng +${item.effect.exp}.`);
    }
    entry.qty -= 1;
    if (entry.qty <= 0) PLAYER_STATE.inventory.splice(selectedInvSlot, 1);
    closeModal("modal-item");
    StorageManager.save();
    renderAll();
  };

  document.getElementById("btn-item-discard").onclick = () => {
    const entry = PLAYER_STATE.inventory[selectedInvSlot];
    if (!entry) return;
    const item = GAME_CONFIG.ITEMS[entry.id];
    entry.qty -= 1;
    if (entry.qty <= 0) PLAYER_STATE.inventory.splice(selectedInvSlot, 1);
    addLog(`Bạn đã vứt bỏ 1 [${item ? item.name : "vật phẩm"}].`);
    closeModal("modal-item");
    StorageManager.save();
    renderAll();
  };

  document.getElementById("btn-open-map").onclick = () => {
    selectedMapRegionIdx = Math.max(0, PLAYER_STATE.worldMap.findIndex(r => r.name === PLAYER_STATE.currentRegionName));
    renderMapModal();
    document.getElementById("modal-map").classList.add("open");
  };
  const btnOpenSect = document.getElementById("btn-open-sect");
  if (btnOpenSect) btnOpenSect.onclick = () => SectSystem.openModal();

  document.getElementById("btn-open-settings").onclick = () => document.getElementById("modal-settings").classList.add("open");
  document.getElementById("btn-toggle-snow").onclick = () => { snowEnabled = !snowEnabled; };
  document.getElementById("btn-reset-save").onclick = () => {
    StorageManager.clear();
    PLAYER_STATE = null;
    closeModal("modal-settings");
    document.getElementById("btn-continue-journey").style.display = "none";
    showScreen("scene-title");
  };

  // --- MÃ QUÀ TẶNG (GIFTCODE) ---
  const btnRedeem = document.getElementById("btn-redeem-code");
  if (btnRedeem) {
    btnRedeem.onclick = () => {
      if (!PLAYER_STATE) return;
      const input = document.getElementById("input-giftcode");
      const msg = document.getElementById("giftcode-msg");
      const code = (input.value || "").trim();

      if (!PLAYER_STATE.flags) PLAYER_STATE.flags = {};

      if (code === "devadmin001@") {
        if (PLAYER_STATE.flags.used_devadmin001) {
          msg.style.color = "var(--accent-red)";
          msg.textContent = "Mã này đã được sử dụng trong kiếp này rồi!";
          return;
        }
        PLAYER_STATE.spiritStones = (PLAYER_STATE.spiritStones || 0) + 99999999;
        PLAYER_STATE.flags.used_devadmin001 = true;
        input.value = "";
        msg.style.color = "var(--accent-jade)";
        msg.textContent = "🎉 Đổi mã thành công! +99,999,999 Linh Thạch.";
        addLog("Nhập mã [devadmin001@] thành công, nhận được 99,999,999 Linh Thạch.");
        StorageManager.save();
        renderAll();
      } else if (!code) {
        msg.style.color = "var(--accent-red)";
        msg.textContent = "Vui lòng nhập mã trước khi bấm Nhận.";
      } else {
        msg.style.color = "var(--accent-red)";
        msg.textContent = "Mã không hợp lệ hoặc không tồn tại.";
      }
    };
  }
});
