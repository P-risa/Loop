/* ==========================================
   LOOPLINK - CLOUDFLARE D1 HYBRID JS APP
   ========================================== */

document.addEventListener('DOMContentLoaded', async () => {
  // Initialize Lucide Icons
  if (window.lucide) {
    lucide.createIcons();
  }

  // Application State
  const state = {
    theme: localStorage.getItem('looplink_theme') || 'dark',
    userPoints: parseInt(localStorage.getItem('looplink_points')) || 350,
    totalWasteRecycled: 1420, // kg
    totalCo2Saved: 3.55, // Tons CO2
    sellerEarnings: 4800, // THB
    selectedFarmLocation: 'bkk-sukhumvit',
    maxDistance: 20, // km
    categoryFilter: 'all',
    sortBy: 'distance-asc',
    isCloudflareConnected: false,

    // User Profile State
    userProfile: {
      name: localStorage.getItem('looplink_uname') || 'บจก. เซ็นทารากรุ๊ป',
      phone: localStorage.getItem('looplink_uphone') || '081-234-5678',
      role: localStorage.getItem('looplink_urole') || 'business', // business | farmer | tourist
      bankName: localStorage.getItem('looplink_ubank') || 'ธนาคารกสิกรไทย (KBank)',
      bankNumber: localStorage.getItem('looplink_unum') || '123-4-56789-0',
      accountName: localStorage.getItem('looplink_aname') || 'บจก. เซ็นทารากรุ๊ป'
    },

    // Farm Location Coordinates Matrix
    farmLocations: {
      'bkk-sukhumvit': { name: 'ฟาร์มสุขุมวิท - กรุงเทพฯ (เขตวัฒนา)', lat: 13.7367, lng: 100.5604 },
      'bkk-bangna': { name: 'ฟาร์มเกษตรบางนา - กรุงเทพฯ', lat: 13.6682, lng: 100.6140 },
      'chiangmai-maejo': { name: 'ฟาร์มอินทรีย์แม่โจ้ - เชียงใหม่', lat: 18.8920, lng: 99.0142 },
      'khaoyai-pakchong': { name: 'ฟาร์มปุ๋ยหมักปากช่อง - เขาใหญ่', lat: 14.6961, lng: 101.4131 },
      'phuket-kathu': { name: 'ฟาร์มกะทู้ - ภูเก็ต', lat: 7.9126, lng: 98.3370 }
    },

    // Initial Organic Waste Listings Data
    listings: [
      {
        id: 'w-101',
        title: 'เศษผักสดและเปลือกผลไม้อินทรีย์',
        vendor: 'โรงแรมเซ็นทารากรุ๊ป สุขุมวิท 24',
        category: 'veggie',
        categoryName: '🥦 เศษผัก / ผลไม้',
        weight: 12,
        pricePerKg: 10,
        pickupDeadlineHours: 12,
        createdTime: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
        location: '99/1 ถ.สุขุมวิท 24 เขตคลองเตย กรุงเทพฯ',
        lat: 13.7290, lng: 100.5670,
        description: 'เศษผักสลัด เปลือกแตงโม ส้ม ล้างสะอาดไม่มีพลาสติก',
        status: 'available',
        isUserCreated: false
      },
      {
        id: 'w-102',
        title: 'เศษขอบขนมปังและเศษแป้งเบเกอรี่ประจำวัน',
        vendor: 'ห้างสรรพสินค้าเอ็มควอเทียร์ (โซนเบเกอรี่)',
        category: 'grain',
        categoryName: '🌾 เศษแป้ง / ข้าว / เบเกอรี่',
        weight: 25,
        pricePerKg: 8,
        pickupDeadlineHours: 4,
        createdTime: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
        location: '622 ถ.สุขุมวิท แขวงคลองตันเหนือ เขตวัฒนา กรุงเทพฯ',
        lat: 13.7315, lng: 100.5695,
        description: 'เศษแป้งสาลี ขอบขนมปังอบสด ไม่เสีย สดใหม่ทุกวัน',
        status: 'available',
        isUserCreated: false
      },
      {
        id: 'w-103',
        title: 'เศษอาหารรวมห้องครัวเตรียมวัตถุดิบ (Pre-consumer)',
        vendor: 'ร้านอาหารครัวสวนแก้ว (บางนา)',
        category: 'raw',
        categoryName: '🥩 เศษวัตถุดิบห้องครัว',
        weight: 40,
        pricePerKg: 6,
        pickupDeadlineHours: 24,
        createdTime: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
        location: '45 ถ.บางนา-ตราด เขตบางนา กรุงเทพฯ',
        lat: 13.6690, lng: 100.6200,
        description: 'เศษหัวปลา เศษผักจากการตัดแต่ง ทำก๊าซชีวภาพได้ดีมาก',
        status: 'available',
        isUserCreated: false
      }
    ],

    // Farmer Purchase History List
    farmerPurchases: [
      {
        id: 'pur-801',
        listingId: 'w-999',
        date: '2026-08-03 14:20',
        title: 'เศษผักสลัดอินทรีย์ (20 กก.)',
        vendor: 'โรงแรมเซ็นทารากรุ๊ป',
        weight: 20,
        pricePerKg: 10,
        totalPrice: 200,
        location: '99/1 ถ.สุขุมวิท 24 กรุงเทพฯ',
        distance: '3.2 กม.',
        status: 'pending'
      }
    ],

    touristCheckin: null,

    touristHistory: [
      {
        id: 't-901',
        date: '2026-08-01 09:30',
        location: '🏔️ เส้นทางศึกษาธรรมชาติ อุทยานฯ เขาใหญ่',
        itemsIn: 'ขวดน้ำ 2, ถุงขนม 2, ผ้าเย็น 1',
        itemsOut: 'ขวดน้ำ 2, ถุงขนม 2, ผ้าเย็น 1',
        result: 'ครบถ้วน (100%)',
        pointsEarned: 150
      }
    ],

    rewardsCatalog: [
      {
        id: 'r-1',
        title: 'ส่วนลด 150 บาท สำหรับรับประทานอาหาร',
        vendor: 'ร้านอาหารครัวสวนแก้ว',
        pointsRequired: 150,
        category: 'อาหาร',
        image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop'
      },
      {
        id: 'r-2',
        title: 'ส่วนลด 10% สำหรับห้องพักดีลักซ์',
        vendor: 'โรงแรมเซ็นทารากรุ๊ป',
        pointsRequired: 300,
        category: 'โรงแรม',
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&auto=format&fit=crop'
      },
      {
        id: 'r-3',
        title: 'ฟรี เครื่องดื่มสมูทตี้ออร์แกนิก 1 แก้ว',
        vendor: 'โรงแรมเขาใหญ่กรีนการ์เดน',
        pointsRequired: 100,
        category: 'เครื่องดื่ม',
        image: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=500&auto=format&fit=crop'
      }
    ],

    myCoupons: [
      {
        id: 'c-88392',
        title: 'ส่วนลด 100 บาท',
        vendor: 'โรงแรมเซ็นทารากรุ๊ป',
        code: 'LOOP-88392',
        expiryDate: '2026-12-31'
      }
    ]
  };

  /* ==========================================
     CLOUDFLARE D1 SYNC API INTEGRATION
     ========================================== */
  async function syncWithCloudflareD1() {
    try {
      const res = await fetch('/api/listings');
      if (res.ok) {
        const d1Data = await res.json();
        if (Array.isArray(d1Data) && d1Data.length > 0) {
          state.listings = d1Data.map(item => ({
            id: item.id,
            title: item.title,
            vendor: item.vendor,
            category: item.category,
            categoryName: getCategoryName(item.category),
            weight: item.weight,
            pricePerKg: item.price_per_kg || item.pricePerKg,
            pickupDeadlineHours: item.pickup_hours || item.pickupDeadlineHours || 12,
            location: item.location,
            lat: item.lat,
            lng: item.lng,
            description: item.description,
            status: item.status
          }));
          state.isCloudflareConnected = true;
          showToast('⚡ เชื่อมต่อ Cloudflare D1 Database สำเร็จ!');
        }
      }
    } catch (e) {
      console.log('Running in local offline mode (Cloudflare API fallback)');
    }
  }

  function getCategoryName(catKey) {
    const map = {
      veggie: '🥦 เศษผัก / ผลไม้',
      grain: '🌾 เศษแป้ง / ข้าว / เบเกอรี่',
      mixed: '🍲 เศษอาหารรวม',
      raw: '🥩 เศษวัตถุดิบห้องครัว'
    };
    return map[catKey] || '🍲 เศษอาหาร';
  }

  /* ==========================================
     THEME MANAGEMENT
     ========================================== */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('looplink_theme', theme);
    state.theme = theme;
  }
  applyTheme(state.theme);

  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    showToast(`สลับเป็นธีม ${nextTheme === 'dark' ? 'โหมดมืด (Dark)' : 'โหมดสว่าง (Light)'} เรียบร้อย`);
  });

  /* ==========================================
     ROLE & USER PROFILE MANAGEMENT
     ========================================== */
  const openProfileBtn = document.getElementById('open-profile-btn');
  const modalProfileRegister = document.getElementById('modal-profile-register');
  const formProfileRegister = document.getElementById('form-profile-register');
  const bankAccountSetupBox = document.getElementById('bank-account-setup-box');
  const roleCards = document.querySelectorAll('.role-option-card');

  roleCards.forEach(card => {
    card.addEventListener('click', () => {
      roleCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');

      const radio = card.querySelector('input[type="radio"]');
      if (radio) {
        radio.checked = true;
        toggleBankBoxByRole(radio.value);
      }
    });
  });

  function toggleBankBoxByRole(roleVal) {
    if (bankAccountSetupBox) {
      bankAccountSetupBox.style.display = (roleVal === 'business') ? 'block' : 'none';
    }
  }

  openProfileBtn?.addEventListener('click', () => {
    populateProfileForm();
    openModal('modal-profile-register');
  });

  document.getElementById('btn-edit-bank-account')?.addEventListener('click', () => {
    populateProfileForm();
    openModal('modal-profile-register');
  });

  function populateProfileForm() {
    const nameInput = document.getElementById('reg-user-name');
    const phoneInput = document.getElementById('reg-user-phone');
    const bankSelect = document.getElementById('reg-bank-name');
    const bankNumInput = document.getElementById('reg-bank-number');
    const accNameInput = document.getElementById('reg-bank-account-name');

    if (nameInput) nameInput.value = state.userProfile.name;
    if (phoneInput) phoneInput.value = state.userProfile.phone;
    if (bankSelect) bankSelect.value = state.userProfile.bankName;
    if (bankNumInput) bankNumInput.value = state.userProfile.bankNumber;
    if (accNameInput) accNameInput.value = state.userProfile.accountName;

    const activeRadio = document.querySelector(`input[name="reg-role"][value="${state.userProfile.role}"]`);
    if (activeRadio) {
      activeRadio.checked = true;
      roleCards.forEach(c => c.classList.remove('active'));
      activeRadio.closest('.role-option-card')?.classList.add('active');
      toggleBankBoxByRole(state.userProfile.role);
    }
  }

  formProfileRegister?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('reg-user-name').value;
    const phone = document.getElementById('reg-user-phone').value;
    const roleRadio = document.querySelector('input[name="reg-role"]:checked');
    const role = roleRadio ? roleRadio.value : 'business';
    const bankName = document.getElementById('reg-bank-name').value;
    const bankNumber = document.getElementById('reg-bank-number').value;
    const accountName = document.getElementById('reg-bank-account-name').value;

    state.userProfile = { name, phone, role, bankName, bankNumber, accountName };

    localStorage.setItem('looplink_uname', name);
    localStorage.setItem('looplink_uphone', phone);
    localStorage.setItem('looplink_urole', role);
    localStorage.setItem('looplink_ubank', bankName);
    localStorage.setItem('looplink_unum', bankNumber);
    localStorage.setItem('looplink_aname', accountName);

    // Sync to Cloudflare D1
    try {
      await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state.userProfile)
      });
    } catch(err) {}

    updateUserProfileDisplay();
    closeModal('modal-profile-register');

    if (role === 'business') navTabs[0].click();
    else if (role === 'farmer') navTabs[1].click();
    else if (role === 'tourist') navTabs[2].click();

    showToast(`✅ บันทึกโปรไฟล์เรียบร้อย! บทบาทของคุณคือ: [${getRoleThaiName(role)}]`);
  });

  function getRoleThaiName(role) {
    if (role === 'business') return '🏢 โรงแรม/ร้านอาหาร';
    if (role === 'farmer') return '🌾 เกษตรกร/ฟาร์ม';
    return '🥾 นักท่องเที่ยว';
  }

  function updateUserProfileDisplay() {
    const nameEl = document.getElementById('header-user-name');
    const roleEl = document.getElementById('header-role-badge');
    const avatarEl = document.getElementById('header-user-avatar');
    const bankDisplay = document.getElementById('seller-bank-info-display');

    if (nameEl) nameEl.textContent = state.userProfile.name;
    if (roleEl) roleEl.textContent = getRoleThaiName(state.userProfile.role);
    if (avatarEl) avatarEl.textContent = state.userProfile.name.substring(0, 2).toUpperCase();

    if (bankDisplay) {
      bankDisplay.textContent = `🏦 ${state.userProfile.bankName} • เลขที่ ${state.userProfile.bankNumber} (ชื่อบัญชี: ${state.userProfile.accountName})`;
    }
  }

  /* ==========================================
     ROLE / TAB ROUTING NAVIGATION
     ========================================== */
  const navTabs = document.querySelectorAll('.nav-tab');
  const portalPages = document.querySelectorAll('.portal-page');

  navTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('data-target');
      
      navTabs.forEach(t => t.classList.remove('active'));
      portalPages.forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      const targetPage = document.getElementById(targetId);
      if (targetPage) {
        targetPage.classList.add('active');
      }

      if (targetId === 'farmer-portal') {
        renderMarketplace();
        renderFarmerPurchases();
      } else if (targetId === 'business-portal') {
        renderSellerDashboard();
      } else if (targetId === 'rewards-portal') {
        renderRewardsPortal();
      }
    });
  });

  document.getElementById('brand-home-btn')?.addEventListener('click', () => {
    navTabs[0].click();
  });

  /* ==========================================
     HAVERSINE DISTANCE CALCULATOR MATRIX
     ========================================== */
  function calculateDistanceKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return parseFloat((R * c).toFixed(1));
  }

  function getListingDistanceToFarm(listing) {
    const farm = state.farmLocations[state.selectedFarmLocation];
    if (!farm) return 5.0;
    return calculateDistanceKm(farm.lat, farm.lng, listing.lat, listing.lng);
  }

  /* ==========================================
     PORTAL 1: SELLER / BUSINESS PORTAL
     ========================================== */
  const openAddWasteModalBtn = document.getElementById('open-add-waste-modal');
  const addWasteModal = document.getElementById('modal-add-waste');
  const formAddWaste = document.getElementById('form-add-waste');

  openAddWasteModalBtn?.addEventListener('click', () => {
    openModal('modal-add-waste');
  });

  const inputWeight = document.getElementById('input-waste-weight');
  const inputPricePerKg = document.getElementById('input-price-per-kg');
  const calcTotalPriceEl = document.getElementById('calc-total-price');

  function updateFormCalculations() {
    const weight = parseFloat(inputWeight?.value || 0);
    const price = parseFloat(inputPricePerKg?.value || 0);
    const total = weight * price;

    if (calcTotalPriceEl) calcTotalPriceEl.textContent = `฿ ${total.toLocaleString()}`;
  }

  inputWeight?.addEventListener('input', updateFormCalculations);
  inputPricePerKg?.addEventListener('input', updateFormCalculations);

  formAddWaste?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const businessName = document.getElementById('input-business-name').value;
    const category = document.getElementById('input-waste-category').value;
    const weight = parseFloat(inputWeight.value);
    const pricePerKg = parseFloat(inputPricePerKg.value);
    const pickupHours = parseInt(document.getElementById('input-pickup-hours').value);
    const location = document.getElementById('input-business-location').value;
    const description = document.getElementById('input-waste-description').value;

    const farm = state.farmLocations[state.selectedFarmLocation];

    const newListing = {
      id: 'w-' + Date.now(),
      title: `${getCategoryName(category)} (${weight} กก.)`,
      vendor: businessName,
      category: category,
      categoryName: getCategoryName(category),
      weight: weight,
      pricePerKg: pricePerKg,
      pickupDeadlineHours: pickupHours,
      createdTime: new Date().toISOString(),
      location: location,
      lat: farm.lat + (Math.random() - 0.5) * 0.05,
      lng: farm.lng + (Math.random() - 0.5) * 0.05,
      description: description,
      status: 'available'
    };

    state.listings.unshift(newListing);
    state.totalWasteRecycled += weight;
    state.totalCo2Saved += (weight * 2.5) / 1000;

    // Send to Cloudflare D1
    try {
      await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newListing)
      });
    } catch(err) {}

    closeModal('modal-add-waste');
    formAddWaste.reset();
    updateHeaderMetrics();
    renderSellerDashboard();
    renderMarketplace();

    showToast(`🎉 ประกาศขายเศษอาหารสำเร็จ! [${newListing.title}]`);
  });

  function renderSellerDashboard() {
    const tbody = document.getElementById('seller-listings-tbody');
    const activeCountEl = document.getElementById('active-listings-count');
    const weightRecycledEl = document.getElementById('seller-weight-recycled');
    const totalEarningsEl = document.getElementById('seller-total-earnings');

    const activeListings = state.listings.filter(l => l.status === 'available');
    if (activeCountEl) activeCountEl.textContent = activeListings.length;
    if (weightRecycledEl) weightRecycledEl.textContent = `${state.totalWasteRecycled} กก.`;
    if (totalEarningsEl) totalEarningsEl.textContent = `฿ ${state.sellerEarnings.toLocaleString()}`;

    if (!tbody) return;
    tbody.innerHTML = '';

    state.listings.forEach(listing => {
      const tr = document.createElement('tr');
      const totalPrice = listing.weight * listing.pricePerKg;

      let statusBadgeHtml = '';
      if (listing.status === 'available') {
        statusBadgeHtml = `<span class="badge badge-ready">🟢 พร้อมส่ง (Available)</span>`;
      } else if (listing.status === 'reserved') {
        statusBadgeHtml = `<span class="badge badge-reserved">🟡 ถูกจองแล้ว (Reserved)</span>`;
      } else {
        statusBadgeHtml = `<span class="badge badge-completed">✅ ส่งแล้ว / รับแล้ว (Delivered)</span>`;
      }

      tr.innerHTML = `
        <td><strong>${listing.categoryName}</strong></td>
        <td>${listing.vendor}</td>
        <td>${listing.weight} กก.</td>
        <td>฿ ${listing.pricePerKg} / กก.</td>
        <td><strong class="text-green">฿ ${totalPrice.toLocaleString()}</strong></td>
        <td><i data-lucide="clock" class="text-amber" style="width:14px;"></i> มารับใน ${listing.pickupDeadlineHours} ชม.</td>
        <td>${statusBadgeHtml}</td>
        <td>
          <div style="display:flex; gap:0.4rem;">
            <select class="table-status-select seller-status-change" data-id="${listing.id}">
              <option value="available" ${listing.status==='available'?'selected':''}>🟢 พร้อมส่ง</option>
              <option value="reserved" ${listing.status==='reserved'?'selected':''}>🟡 จองแล้ว</option>
              <option value="completed" ${listing.status==='completed'?'selected':''}>✅ ส่งแล้ว/รับแล้ว</option>
            </select>
            <button class="btn btn-secondary btn-sm delete-listing-btn" data-id="${listing.id}" title="ลบรายการ">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.seller-status-change').forEach(select => {
      select.addEventListener('change', async (e) => {
        const id = select.getAttribute('data-id');
        const newStatus = e.target.value;
        const listing = state.listings.find(l => l.id === id);
        if (listing) {
          listing.status = newStatus;

          const pur = state.farmerPurchases.find(p => p.listingId === id);
          if (pur) pur.status = (newStatus === 'completed') ? 'completed' : 'pending';

          // Sync to Cloudflare D1
          try {
            await fetch('/api/listings/status', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id, status: newStatus })
            });
          } catch(err) {}

          renderSellerDashboard();
          renderMarketplace();
          renderFarmerPurchases();
          showToast(`🔄 อัปเดตสถานะสินค้าเป็น: [${getStatusThaiName(newStatus)}]`);
        }
      });
    });

    tbody.querySelectorAll('.delete-listing-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        state.listings = state.listings.filter(l => l.id !== id);
        renderSellerDashboard();
        renderMarketplace();
        showToast('ลบรายการเศษอาหารเรียบร้อยแล้ว');
      });
    });

    if (window.lucide) lucide.createIcons();
  }

  function getStatusThaiName(status) {
    if (status === 'available') return 'พร้อมส่ง';
    if (status === 'reserved') return 'ถูกจองแล้ว';
    return 'ส่งแล้ว / รับแล้ว';
  }

  /* ==========================================
     PORTAL 2: FARMER MARKETPLACE & PURCHASES
     ========================================== */
  const subtabMarketplace = document.getElementById('subtab-marketplace');
  const subtabMyPurchases = document.getElementById('subtab-my-purchases');
  const farmerMarketplaceSection = document.getElementById('farmer-marketplace-section');
  const farmerHistorySection = document.getElementById('farmer-history-section');

  subtabMarketplace?.addEventListener('click', () => {
    subtabMarketplace.classList.add('active');
    subtabMyPurchases.classList.remove('active');
    farmerMarketplaceSection.classList.remove('hidden');
    farmerHistorySection.classList.add('hidden');
  });

  subtabMyPurchases?.addEventListener('click', () => {
    subtabMyPurchases.classList.add('active');
    subtabMarketplace.classList.remove('active');
    farmerHistorySection.classList.remove('hidden');
    farmerMarketplaceSection.classList.add('hidden');
    renderFarmerPurchases();
  });

  const farmLocationSelect = document.getElementById('farm-location-select');
  const categoryFilterSelect = document.getElementById('category-filter');
  const distanceRangeInput = document.getElementById('distance-range');
  const distanceValDisplay = document.getElementById('distance-val-display');
  const sortSelect = document.getElementById('sort-select');

  farmLocationSelect?.addEventListener('change', (e) => {
    state.selectedFarmLocation = e.target.value;
    const farmName = state.farmLocations[state.selectedFarmLocation].name;
    showToast(`📍 เปลี่ยนตำแหน่งเป็น: ${farmName}`);
    renderMarketplace();
  });

  categoryFilterSelect?.addEventListener('change', (e) => {
    state.categoryFilter = e.target.value;
    renderMarketplace();
  });

  distanceRangeInput?.addEventListener('input', (e) => {
    state.maxDistance = parseInt(e.target.value);
    if (distanceValDisplay) distanceValDisplay.textContent = `${state.maxDistance} กม.`;
    renderMarketplace();
  });

  sortSelect?.addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    renderMarketplace();
  });

  function renderMarketplace() {
    const grid = document.getElementById('marketplace-listings-grid');
    const countEl = document.getElementById('marketplace-count');
    if (!grid) return;

    let items = state.listings.filter(l => l.status === 'available');

    if (state.categoryFilter !== 'all') {
      items = items.filter(l => l.category === state.categoryFilter);
    }

    items.forEach(item => {
      item.calculatedDistance = getListingDistanceToFarm(item);
    });

    items = items.filter(item => item.calculatedDistance <= state.maxDistance);

    if (state.sortBy === 'distance-asc') {
      items.sort((a, b) => a.calculatedDistance - b.calculatedDistance);
    } else if (state.sortBy === 'price-asc') {
      items.sort((a, b) => a.pricePerKg - b.pricePerKg);
    } else if (state.sortBy === 'weight-desc') {
      items.sort((a, b) => b.weight - a.weight);
    }

    if (countEl) countEl.textContent = items.length;
    grid.innerHTML = '';

    if (items.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 3rem; background: var(--bg-card); border-radius: var(--radius-lg);">
          <i data-lucide="info" style="width: 48px; height: 48px; color: var(--text-muted); margin-bottom: 1rem;"></i>
          <h3>ไม่พบรายการเศษอาหารในระยะทางที่กำหนด</h3>
          <p class="text-muted">ลองปรับเพิ่มรัศมีระยะทาง หรือเปลี่ยนประเภทเศษอาหาร</p>
        </div>
      `;
      if (window.lucide) lucide.createIcons();
      return;
    }

    items.forEach(item => {
      const card = document.createElement('div');
      card.className = 'waste-card';
      const totalPrice = item.weight * item.pricePerKg;

      card.innerHTML = `
        <div>
          <div class="waste-card-top">
            <span class="waste-category-badge">${item.categoryName}</span>
            <span class="distance-tag"><i data-lucide="navigation" style="width:12px;"></i> 📍 ${item.calculatedDistance} กม. จากฟาร์ม</span>
          </div>

          <h3 class="waste-card-title">${item.title}</h3>
          <div class="waste-vendor-location">
            <i data-lucide="building-2" style="width:14px;" class="text-green"></i>
            <strong>${item.vendor}</strong>
          </div>

          <div class="waste-card-metrics">
            <div class="metric-box">
              <label>ปริมาณเศษอาหาร</label>
              <strong>${item.weight} กิโลกรัม</strong>
            </div>
            <div class="metric-box">
              <label>ราคาประหยัด</label>
              <strong class="text-green">฿ ${item.pricePerKg} / กก.</strong>
            </div>
          </div>

          <div class="deadline-indicator">
            <i data-lucide="clock" style="width:14px;"></i>
            <span>รับได้ภายใน: <strong>${item.pickupDeadlineHours} ชั่วโมง</strong> (ราคารวม: <strong>฿ ${totalPrice.toLocaleString()}</strong>)</span>
          </div>

          <p class="text-muted" style="font-size:0.82rem; margin-bottom: 1rem;">📍 ${item.location}</p>
        </div>

        <div class="waste-card-actions">
          <button class="btn btn-secondary btn-sm btn-route-map" data-id="${item.id}" style="flex:1;">
            <i data-lucide="map-pin"></i> ดูแผนที่
          </button>
          <button class="btn btn-primary btn-sm btn-buy-waste" data-id="${item.id}" style="flex:1;">
            <i data-lucide="shopping-cart"></i> สั่งซื้อ / จอง
          </button>
        </div>
      `;
      grid.appendChild(card);
    });

    grid.querySelectorAll('.btn-buy-waste').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        openBuyModal(id);
      });
    });

    grid.querySelectorAll('.btn-route-map').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        openRouteMapModal(id);
      });
    });

    if (window.lucide) lucide.createIcons();
  }

  let activeBuyingListingId = null;

  function openBuyModal(listingId) {
    const listing = state.listings.find(l => l.id === listingId);
    if (!listing) return;

    activeBuyingListingId = listingId;
    const body = document.getElementById('buy-waste-modal-body');
    const totalPrice = listing.weight * listing.pricePerKg;
    const distance = getListingDistanceToFarm(listing);

    if (body) {
      body.innerHTML = `
        <div class="waste-card-top mb-3">
          <span class="waste-category-badge">${listing.categoryName}</span>
          <span class="distance-tag">📍 ห่างจากฟาร์มคุณ ${distance} กม.</span>
        </div>
        <h3 class="mb-2">${listing.title}</h3>
        <p class="text-muted mb-3">ผู้ประกอบการ: <strong>${listing.vendor}</strong></p>

        <div class="modal-calc-box">
          <div class="calc-row">
            <span>น้ำหนักวัตถุดิบ:</span>
            <strong>${listing.weight} กิโลกรัม</strong>
          </div>
          <div class="calc-row">
            <span>ราคาต่อหน่วย:</span>
            <span>฿ ${listing.pricePerKg} / กก.</span>
          </div>
          <div class="calc-row">
            <span>ราคารวมที่ต้องชำระ:</span>
            <strong class="text-green text-lg">฿ ${totalPrice.toLocaleString()} บาท</strong>
          </div>
        </div>

        <div style="background: var(--glass-bg); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
          <h4 style="font-size: 0.9rem; margin-bottom: 0.4rem;"><i data-lucide="map-pin" class="text-green"></i> ที่อยู่สำหรับไปรับเศษอาหาร:</h4>
          <p style="font-size: 0.85rem;" class="text-muted">${listing.location}</p>
          <p style="font-size: 0.8rem;" class="text-amber mt-2">⚠️ กรุณามารับสินค้าภายใน ${listing.pickupDeadlineHours} ชั่วโมงหลังจากกดยืนยัน</p>
        </div>
      `;
    }

    openModal('modal-buy-waste');
    if (window.lucide) lucide.createIcons();
  }

  document.getElementById('btn-confirm-purchase')?.addEventListener('click', async () => {
    if (!activeBuyingListingId) return;

    const listing = state.listings.find(l => l.id === activeBuyingListingId);
    if (listing) {
      listing.status = 'reserved';
      state.sellerEarnings += (listing.weight * listing.pricePerKg);

      const distance = getListingDistanceToFarm(listing);
      const newPurchase = {
        id: 'pur-' + Date.now(),
        listingId: listing.id,
        farmerName: state.userProfile.name,
        date: new Date().toISOString().replace('T', ' ').substring(0, 16),
        title: listing.title,
        vendor: listing.vendor,
        weight: listing.weight,
        totalPrice: listing.weight * listing.pricePerKg,
        location: listing.location,
        distance: `${distance} กม.`,
        status: 'pending'
      };

      state.farmerPurchases.unshift(newPurchase);

      // Sync to Cloudflare D1
      try {
        await fetch('/api/purchases', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newPurchase)
        });
      } catch(err) {}

      showToast(`✅ ยืนยันจองเศษอาหารสำเร็จ! ติดต่อรับได้ที่ [${listing.vendor}]`);
      triggerConfetti();
    }

    closeModal('modal-buy-waste');
    renderMarketplace();
    renderSellerDashboard();
    renderFarmerPurchases();
  });

  function renderFarmerPurchases() {
    const tbody = document.getElementById('farmer-history-tbody');
    const myCountEl = document.getElementById('my-purchases-count');

    if (myCountEl) myCountEl.textContent = state.farmerPurchases.length;
    if (!tbody) return;

    tbody.innerHTML = '';

    if (state.farmerPurchases.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center text-muted" style="padding: 2rem;">
            คุณยังไม่มีประวัติการสั่งซื้อเศษอาหาร กดสลับไปที่หน้า "ตลาดเศษอาหารพร้อมจำหน่าย" เพื่อเลือกซื้อ
          </td>
        </tr>
      `;
      return;
    }

    state.farmerPurchases.forEach(pur => {
      const tr = document.createElement('tr');
      const isCompleted = pur.status === 'completed';

      tr.innerHTML = `
        <td>${pur.date}</td>
        <td><strong>${pur.title}</strong></td>
        <td>${pur.vendor}</td>
        <td>${pur.weight} กก. • <strong class="text-green">฿ ${pur.totalPrice.toLocaleString()}</strong></td>
        <td><i data-lucide="map-pin" class="text-green" style="width:14px;"></i> 📍 ${pur.distance} • ${pur.location}</td>
        <td>
          ${isCompleted ? 
            `<span class="badge badge-farmer">✅ ไปรับสินค้าแล้ว</span>` : 
            `<span class="badge badge-seller">🟡 รอไปรับสินค้า</span>`
          }
        </td>
        <td>
          ${isCompleted ? 
            `<button class="btn btn-secondary btn-sm" disabled><i data-lucide="check"></i> เสร็จสิ้น</button>` : 
            `<button class="btn btn-primary btn-sm btn-confirm-pickup" data-id="${pur.id}">
              <i data-lucide="check-circle"></i> ยืนยันไปรับสินค้าแล้ว
             </button>`
          }
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.btn-confirm-pickup').forEach(btn => {
      btn.addEventListener('click', async () => {
        const purId = btn.getAttribute('data-id');
        const pur = state.farmerPurchases.find(p => p.id === purId);
        if (pur) {
          pur.status = 'completed';

          const listing = state.listings.find(l => l.id === pur.listingId);
          if (listing) listing.status = 'completed';

          // Sync to Cloudflare D1
          try {
            await fetch('/api/purchases/status', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: purId, listingId: pur.listingId, status: 'completed' })
            });
          } catch(err) {}

          renderFarmerPurchases();
          renderSellerDashboard();
          renderMarketplace();
          triggerConfetti();
          showToast('🎉 ยืนยันรับเศษอาหารเสร็จสมบูรณ์!');
        }
      });
    });

    if (window.lucide) lucide.createIcons();
  }

  function openRouteMapModal(listingId) {
    const listing = state.listings.find(l => l.id === listingId);
    if (!listing) return;

    const mapContainer = document.getElementById('simulated-map');
    const distance = getListingDistanceToFarm(listing);
    const farmName = state.farmLocations[state.selectedFarmLocation].name;

    if (mapContainer) {
      mapContainer.innerHTML = `
        <div style="position: absolute; top: 15px; left: 15px; background: rgba(15,23,42,0.9); padding: 0.8rem 1.2rem; border-radius: var(--radius-md); border: 1px solid var(--accent-green); z-index: 10;">
          <div style="font-size: 0.85rem; color: var(--accent-green); font-weight:700;">📍 เส้นทางขนส่งจากฟาร์ม</div>
          <div style="font-size: 0.8rem;">จาก: <strong>${farmName}</strong></div>
          <div style="font-size: 0.8rem;">ถึง: <strong>${listing.vendor}</strong></div>
          <div style="font-size: 0.95rem; color: var(--accent-amber); font-weight:700; margin-top:0.3rem;">ระยะทาง: ${distance} กม. (ประมาณ ${Math.round(distance * 2.5)} นาที)</div>
        </div>

        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#00E676" />
              <stop offset="100%" stop-color="#3B82F6" />
            </linearGradient>
          </defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
          </pattern>
          <rect width="100%" height="100%" fill="url(#grid)" />
          <path d="M 80 280 Q 240 80, 520 180" fill="none" stroke="url(#routeGrad)" stroke-width="5" stroke-dasharray="8 8"/>
          <circle cx="80" cy="280" r="14" fill="#00E676" />
          <text x="80" y="285" font-size="12" font-family="Prompt" font-weight="bold" fill="#000" text-anchor="middle">ฟาร์ม</text>
          <circle cx="520" cy="180" r="14" fill="#F59E0B" />
          <text x="520" y="185" font-size="12" font-family="Prompt" font-weight="bold" fill="#000" text-anchor="middle">ร้าน</text>
        </svg>
      `;
    }

    openModal('modal-route-map');
  }

  /* ==========================================
     PORTAL 3: TOURIST ZERO-WASTE & POINTS
     ========================================== */
  const checkinDropzone = document.getElementById('checkin-dropzone');
  const checkinFileInput = document.getElementById('checkin-file-input');
  const checkinPreview = document.getElementById('checkin-items-preview');
  const checkinTagsWrapper = document.getElementById('checkin-tags-wrapper');
  const btnSaveCheckin = document.getElementById('btn-save-checkin');

  const checkoutDropzone = document.getElementById('checkout-dropzone');
  const checkoutFileInput = document.getElementById('checkout-file-input');
  const checkoutPreview = document.getElementById('checkout-items-preview');
  const checkoutTagsWrapper = document.getElementById('checkout-tags-wrapper');
  const btnVerifyReturn = document.getElementById('btn-verify-return');

  checkinDropzone?.addEventListener('click', () => checkinFileInput?.click());
  checkoutDropzone?.addEventListener('click', () => checkoutFileInput?.click());

  checkinFileInput?.addEventListener('change', () => simulateItemScan('checkin'));
  checkoutFileInput?.addEventListener('change', () => simulateItemScan('checkout'));

  function simulateItemScan(mode) {
    if (mode === 'checkin') {
      const items = ['🥤 ขวดน้ำดื่ม (2 ชิ้น)', '🍿 ซองขนมขบเคี้ยว (3 ชิ้น)', '🧻 ผ้าเย็น (1 ชิ้น)', '🍱 กล่องพลาสติก (1 ชิ้น)'];
      checkinTagsWrapper.innerHTML = items.map(i => `<span class="item-tag">${i}</span>`).join('');
      checkinPreview.classList.remove('hidden');
      btnSaveCheckin.disabled = false;
      showToast('📸 สแกนสัมภาระขาขึ้นสำเร็จ พบ 4 รายการ');
    } else {
      const items = ['🥤 ขวดน้ำดื่ม (2 ชิ้น) ✔️', '🍿 ซองขนมขบเคี้ยว (3 ชิ้น) ✔️', '🧻 ผ้าเย็น (1 ซอง) ✔️', '🍱 กล่องพลาสติก (1 ชิ้น) ✔️'];
      checkoutTagsWrapper.innerHTML = items.map(i => `<span class="item-tag matched">${i}</span>`).join('');
      checkoutPreview.classList.remove('hidden');
      btnVerifyReturn.disabled = false;
      showToast('🔍 เปรียบเทียบขยะนำกลับสำเร็จ: ครบถ้วน 100%');
    }
  }

  btnSaveCheckin?.addEventListener('click', () => {
    state.touristCheckin = {
      time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
      items: ['ขวดน้ำ 2', 'ถุงขนม 3', 'ผ้าเย็น 1', 'กล่องพลาสติก 1']
    };
    showToast('💾 บันทึกทริปขาขึ้นสำเร็จ! ขอให้เที่ยวอย่างมีความสุข');
    btnSaveCheckin.disabled = true;
    btnSaveCheckin.innerHTML = '<i data-lucide="check"></i> บันทึกแล้ว';
    if (window.lucide) lucide.createIcons();
  });

  btnVerifyReturn?.addEventListener('click', () => {
    triggerConfetti();
    const pointsAwarded = 150;
    state.userPoints += pointsAwarded;
    localStorage.setItem('looplink_points', state.userPoints);

    const newHistory = {
      id: 't-' + Date.now(),
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      location: '🏔️ เส้นทางศึกษาธรรมชาติ (ทริปปัจจุบัน)',
      itemsIn: 'ขวดน้ำ 2, ถุงขนม 3, ผ้าเย็น 1',
      itemsOut: 'ขวดน้ำ 2, ถุงขนม 3, ผ้าเย็น 1',
      result: 'ครบถ้วน (100%)',
      pointsEarned: pointsAwarded
    };

    state.touristHistory.unshift(newHistory);
    updateHeaderMetrics();
    renderTouristHistory();
    renderRewardsPortal();

    showToast(`🎉 ยินดีด้วย! นำขยะกลับลงมาครบ 100% รับเพิ่ม +${pointsAwarded} LoopPoints!`);
    btnVerifyReturn.disabled = true;
  });

  function renderTouristHistory() {
    const tbody = document.getElementById('tourist-history-tbody');
    if (!tbody) return;

    tbody.innerHTML = '';
    state.touristHistory.forEach(item => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${item.date}</td>
        <td><strong>${item.location}</strong></td>
        <td>${item.itemsIn}</td>
        <td>${item.itemsOut}</td>
        <td><span class="badge badge-farmer">${item.result}</span></td>
        <td><strong class="text-amber">+${item.pointsEarned} Points</strong></td>
      `;
      tbody.appendChild(tr);
    });
  }

  /* ==========================================
     PORTAL 4: REWARDS & COUPONS
     ========================================== */
  function renderRewardsPortal() {
    const catalogGrid = document.getElementById('rewards-catalog-grid');
    const myCouponsGrid = document.getElementById('my-coupons-grid');
    const balanceEl = document.getElementById('rewards-points-balance');

    if (balanceEl) balanceEl.textContent = state.userPoints;

    if (catalogGrid) {
      catalogGrid.innerHTML = '';
      state.rewardsCatalog.forEach(reward => {
        const card = document.createElement('div');
        card.className = 'reward-card';
        card.innerHTML = `
          <div>
            <div class="reward-banner" style="background-image: linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(15,23,42,0.95)), url('${reward.image}');">
              <span class="badge badge-tourist">${reward.category}</span>
              <span class="reward-points-tag"><i data-lucide="award" style="width:14px;"></i> ${reward.pointsRequired} Points</span>
            </div>
            <div class="reward-body">
              <h3 class="reward-title">${reward.title}</h3>
              <p class="reward-vendor"><i data-lucide="building-2" style="width:14px;" class="text-green"></i> ${reward.vendor}</p>
            </div>
          </div>
          <div style="padding: 0 1.2rem 1.2rem 1.2rem;">
            <button class="btn btn-primary w-100 btn-redeem-reward" data-id="${reward.id}" ${state.userPoints < reward.pointsRequired ? 'disabled' : ''}>
              <i data-lucide="ticket"></i> ${state.userPoints >= reward.pointsRequired ? 'กดแลกคูปองส่วนลด' : 'แต้มพอยท์ไม่พอ'}
            </button>
          </div>
        `;
        catalogGrid.appendChild(card);
      });

      catalogGrid.querySelectorAll('.btn-redeem-reward').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-id');
          redeemReward(id);
        });
      });
    }

    if (myCouponsGrid) {
      myCouponsGrid.innerHTML = '';
      state.myCoupons.forEach(coupon => {
        const div = document.createElement('div');
        div.className = 'coupon-card';
        div.innerHTML = `
          <div class="coupon-info">
            <h4>${coupon.title}</h4>
            <p>${coupon.vendor}</p>
            <span class="coupon-code-badge">${coupon.code}</span>
          </div>
          <button class="btn btn-secondary btn-sm btn-view-qr" data-code="${coupon.code}" data-title="${coupon.title}" data-vendor="${coupon.vendor}">
            <i data-lucide="qr-code"></i> แสดง QR
          </button>
        `;
        myCouponsGrid.appendChild(div);
      });

      myCouponsGrid.querySelectorAll('.btn-view-qr').forEach(btn => {
        btn.addEventListener('click', () => {
          const code = btn.getAttribute('data-code');
          const title = btn.getAttribute('data-title');
          const vendor = btn.getAttribute('data-vendor');
          openQrModal(code, title, vendor);
        });
      });
    }

    if (window.lucide) lucide.createIcons();
  }

  function redeemReward(rewardId) {
    const reward = state.rewardsCatalog.find(r => r.id === rewardId);
    if (!reward || state.userPoints < reward.pointsRequired) return;

    state.userPoints -= reward.pointsRequired;
    localStorage.setItem('looplink_points', state.userPoints);

    const code = 'LOOP-' + Math.floor(10000 + Math.random() * 90000);
    state.myCoupons.unshift({
      id: 'c-' + Date.now(),
      title: reward.title,
      vendor: reward.vendor,
      code: code,
      expiryDate: '2026-12-31'
    });

    updateHeaderMetrics();
    renderRewardsPortal();
    triggerConfetti();
    showToast(`🎁 แลกส่วนลด [${reward.title}] สำเร็จ!`);
    openQrModal(code, reward.title, reward.vendor);
  }

  function openQrModal(code, title, vendor) {
    const titleEl = document.getElementById('qr-coupon-title');
    const vendorEl = document.getElementById('qr-coupon-vendor');
    const codeTextEl = document.getElementById('qr-coupon-code-text');
    const qrContainer = document.getElementById('qrcode-canvas');

    if (titleEl) titleEl.textContent = title;
    if (vendorEl) vendorEl.textContent = vendor;
    if (codeTextEl) codeTextEl.textContent = code;

    if (qrContainer) {
      qrContainer.innerHTML = '';
      if (window.QRCode) {
        new QRCode(qrContainer, {
          text: code,
          width: 160,
          height: 160,
          colorDark: '#000000',
          colorLight: '#ffffff'
        });
      } else {
        qrContainer.textContent = `[QR: ${code}]`;
      }
    }

    openModal('modal-qr-coupon');
  }

  /* ==========================================
     GLOBAL HELPER UTILITIES & MODALS
     ========================================== */
  function updateHeaderMetrics() {
    const wasteMetric = document.getElementById('total-waste-metric');
    const co2Metric = document.getElementById('total-co2-metric');
    const pointsMetric = document.getElementById('user-points-display');

    if (wasteMetric) wasteMetric.textContent = state.totalWasteRecycled.toLocaleString();
    if (co2Metric) co2Metric.textContent = state.totalCo2Saved.toFixed(2);
    if (pointsMetric) pointsMetric.textContent = state.userPoints;
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('hidden');
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('hidden');
  }

  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetModalId = btn.getAttribute('data-close');
      closeModal(targetModalId);
    });
  });

  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i data-lucide="info" class="text-green"></i> <span>${message}</span>`;
    container.appendChild(toast);

    if (window.lucide) lucide.createIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(50px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  function triggerConfetti() {
    if (window.confetti) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }

  // Initial Render Launch
  await syncWithCloudflareD1();
  updateUserProfileDisplay();
  updateHeaderMetrics();
  renderSellerDashboard();
  renderMarketplace();
  renderFarmerPurchases();
  renderTouristHistory();
  renderRewardsPortal();
});
