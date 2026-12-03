// =========================================
// 設定區（只需要改這裡）
// =========================================
const API_URL = 'https://script.google.com/macros/s/AKfycbzHr9b7AB_v2_vP9ONuSd0JQh-FJAGAXklGTg01NRnwfG4-Py4bb0FHOBjhUq_7ygCW/exec';


// =========================================
// 功能一：Google Sheet 卡片＋分類切換
// 只在有 #list 和 #card-template 的頁面執行
// =========================================
function initCards() {
  const container = document.querySelector('#content');
  const template = document.querySelector('#card-template');
  const tabs = document.querySelectorAll('aside .list');

  // 這一頁沒有卡片區塊 → 直接結束，不會報錯
  if (!container || !template) return;

  let allData = [];

  // ---------- 抓資料（只抓一次）----------
  async function loadData() {
    try {
      const res = await fetch(API_URL);
      allData = await res.json();

      if (tabs.length > 0) {
        // 有分類標籤：顯示 active 的那一類，沒有就選第一個
        const activeTab = document.querySelector('aside .list.active') || tabs[0];
        activeTab.classList.add('active');
        render(activeTab.dataset.file);
      } else {
        // 沒有分類標籤的頁面：全部顯示
        render(null);
      }
    } catch (err) {
      container.textContent = '資料載入失敗，請稍後再試';
      console.error(err);
    }
  }

  // ---------- 依分類畫卡片 ----------
  function render(type) {
    container.innerHTML = '';

    const items = type
      ? allData.filter(en => en.type === type)
      : allData;

    if (items.length === 0) {
      container.textContent = '這個分類還沒有作品';
      return;
    }

    items.forEach(en => {
      const card = template.content.cloneNode(true);

      card.querySelectorAll('[data-field]').forEach(el => {
        const value = en[el.dataset.field] ?? '';
        if (el.tagName === 'IMG') {
          el.src = safeUrl(value);
          el.alt = en.title || '';
        } else if (el.tagName === 'A') {
          el.href = safeUrl(value);
        } else {
          el.textContent = value;
        }
      });

      container.appendChild(card);
    });
  }

  // ---------- 點標籤切換 ----------
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      render(tab.dataset.file);
    });
  });

  loadData();
}


// =========================================
// 功能二：（範例）之後要加的功能照這個格式寫
// =========================================
// function initMenu() {
//   const btn = document.querySelector('.hamburger');
//   const menu = document.querySelector('nav');
//   if (!btn || !menu) return;     // 這一頁沒有 → 跳過
//
//   btn.addEventListener('click', () => {
//     menu.classList.toggle('open');
//   });
// }


// =========================================
// 共用工具
// =========================================
function safeUrl(url) {
  try {
    const u = new URL(url);
    return ['http:', 'https:'].includes(u.protocol) ? u.href : '#';
  } catch {
    return '#';
  }
}


// =========================================
// 啟動：每一頁都會跑，但各功能會自己判斷要不要執行
// =========================================
initCards();
// initMenu();
