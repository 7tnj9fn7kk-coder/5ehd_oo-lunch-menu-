// State Management
let menus = [];
// Default Menus when localStorage is empty
const DEFAULT_MENUS = [
    { id: 1, name: "김치찌개", emoji: "🍲" },
    { id: 2, name: "삼겹살", emoji: "🥩" },
    { id: 3, name: "돈가스", emoji: "🍛" },
    { id: 4, name: "초밥", emoji: "🍣" },
    { id: 5, name: "파스타", emoji: "🍝" },
    { id: 6, name: "떡볶이", emoji: "🌶️" },
    { id: 7, name: "햄버거", emoji: "🍔" },
    { id: 8, name: "쌀국수", emoji: "🍜" },
    { id: 9, name: "비빔밥", emoji: "🥗" },
    { id: 10, name: "제육볶음", emoji: "🥓" }
];
// Emoji mapping helper based on keywords
function getEmojiForMenu(menuName) {
    const name = menuName.trim();
    if (name.includes("초밥") || name.includes("스시") || name.includes("회")) return "🍣";
    if (name.includes("햄버거") || name.includes("버거") || name.includes("맥도날드") || name.includes("롯데리아") || name.includes("버거킹")) return "🍔";
    if (name.includes("피자")) return "🍕";
    if (name.includes("파스타") || name.includes("스파게티") || name.includes("면") && name.includes("이탈리")) return "🍝";
    if (name.includes("라면") || name.includes("국수") || name.includes("쌀국수") || name.includes("우동") || name.includes("짬뽕") || name.includes("냉면") || name.includes("칼국수")) return "🍜";
    if (name.includes("삼겹살") || name.includes("소고기") || name.includes("갈비") || name.includes("고기") || name.includes("스테이크")) return "🥩";
    if (name.includes("밥") || name.includes("비빔밥") || name.includes("볶음밥") || name.includes("덮밥") || name.includes("국밥") || name.includes("해장국")) return "🍚";
    if (name.includes("찌개") || name.includes("탕") || name.includes("전골") || name.includes("훠궈") || name.includes("샤브")) return "🍲";
    if (name.includes("떡볶이") || name.includes("분식") || name.includes("순대") || name.includes("튀김")) return "🌶️";
    if (name.includes("돈가스") || name.includes("돈까스") || name.includes("가츠")) return "🍛";
    if (name.includes("샌드위치") || name.includes("빵") || name.includes("토스트") || name.includes("베이글")) return "🥪";
    if (name.includes("샐러드") || name.includes("다이어트")) return "🥗";
    if (name.includes("만두") || name.includes("딤섬")) return "🥟";
    if (name.includes("카레") || name.includes("커리")) return "🍛";
    if (name.includes("치킨") || name.includes("닭") || name.includes("백숙")) return "🍗";
    if (name.includes("커피") || name.includes("카페") || name.includes("디저트") || name.includes("케이크")) return "☕";
    if (name.includes("제육") || name.includes("주물럭") || name.includes("불고기")) return "🥓";
    if (name.includes("짜장") || name.includes("중식") || name.includes("탕수육")) return "🥢";
    
    // General food emojis fallback
    const foodEmojis = ["🍽️", "🍱", "🍲", "😋", "🥢", "🥙", "🌮", "🌯"];
    const index = Math.abs(name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)) % foodEmojis.length;
    return foodEmojis[index];
}
// DOM Elements
const slotDisplay = document.getElementById("slotDisplay");
const btnRecommend = document.getElementById("btnRecommend");
const menuList = document.getElementById("menuList");
const menuCount = document.getElementById("menuCount");
const menuAddForm = document.getElementById("menuAddForm");
const menuInput = document.getElementById("menuInput");
const toastContainer = document.getElementById("toastContainer");
// Modal Elements
const resultModal = document.getElementById("resultModal");
const winnerEmoji = document.getElementById("winnerEmoji");
const winnerName = document.getElementById("winnerName");
const btnAccept = document.getElementById("btnAccept");
const btnRetry = document.getElementById("btnRetry");
const confettiContainer = document.getElementById("confettiContainer");
// Initialize application
function init() {
    // Load menus from localStorage
    const savedMenus = localStorage.getItem("lunch_menus");
    if (savedMenus) {
        try {
            menus = JSON.parse(savedMenus);
        } catch (e) {
            menus = [...DEFAULT_MENUS];
        }
    } else {
        menus = [...DEFAULT_MENUS];
        saveMenusToStorage();
    }
    
    renderMenus();
    setupEventListeners();
    lucide.createIcons();
}
// Save menus to localStorage
function saveMenusToStorage() {
    localStorage.setItem("lunch_menus", JSON.stringify(menus));
}
// Render Menu List
function renderMenus() {
    menuList.innerHTML = "";
    menuCount.textContent = menus.length;
    
    if (menus.length === 0) {
        menuList.innerHTML = `<div class="slot-placeholder" style="width:100%; text-align:center; padding: 20px 0;">등록된 메뉴가 없습니다. 아래에서 새로 추가해보세요!</div>`;
        return;
    }
    
    menus.forEach(menu => {
        const menuItem = document.createElement("div");
        menuItem.className = "menu-item";
        menuItem.innerHTML = `
            <span>${menu.emoji} ${escapeHTML(menu.name)}</span>
            <button class="btn-delete" data-id="${menu.id}" title="삭제">
                <i data-lucide="x"></i>
            </button>
        `;
        menuList.appendChild(menuItem);
    });
    
    // Refresh Lucide Icons for dynamic content
    lucide.createIcons();
}
// Setup Event Listeners
function setupEventListeners() {
    // Recommendation click
    btnRecommend.addEventListener("click", handleRecommendClick);
    
    // Delete menu click (event delegation)
    menuList.addEventListener("click", function(e) {
        const deleteBtn = e.target.closest(".btn-delete");
        if (deleteBtn) {
            const id = parseInt(deleteBtn.dataset.id);
            deleteMenu(id);
        }
    });
    
    // Add menu submission
    menuAddForm.addEventListener("submit", function(e) {
        e.preventDefault();
        const value = menuInput.value.trim();
        if (value) {
            addMenu(value);
        } else {
            showToast("메뉴 이름을 입력해주세요.", "error");
        }
    });
    
    // Modal buttons
    btnAccept.addEventListener("click", () => {
        closeModal();
        showToast("오늘 점심 맛있게 드세요! 👍", "success");
    });
    
    btnRetry.addEventListener("click", () => {
        closeModal();
        // Delay slightly for smooth transition
        setTimeout(() => {
            handleRecommendClick();
        }, 300);
    });
}
// Add menu
function addMenu(name) {
    if (name.length > 15) {
        showToast("메뉴 이름은 최대 15자까지 입력 가능합니다.", "error");
        return;
    }
    
    // Duplicate check
    const isDuplicate = menus.some(menu => menu.name.toLowerCase() === name.toLowerCase());
    if (isDuplicate) {
        showToast(`"${name}"은(는) 이미 등록된 메뉴입니다.`, "error");
        return;
    }
    
    const newId = menus.length > 0 ? Math.max(...menus.map(m => m.id)) + 1 : 1;
    const newEmoji = getEmojiForMenu(name);
    const newMenu = { id: newId, name: name, emoji: newEmoji };
    
    menus.push(newMenu);
    saveMenusToStorage();
    renderMenus();
    
    menuInput.value = "";
    showToast(`"${name}" 메뉴가 등록되었습니다!`, "success");
}
// Delete menu
function deleteMenu(id) {
    const targetMenu = menus.find(m => m.id === id);
    if (!targetMenu) return;
    
    menus = menus.filter(m => m.id !== id);
    saveMenusToStorage();
    
    // Find the DOM item and apply fade-out class
    const buttons = menuList.querySelectorAll(".btn-delete");
    buttons.forEach(btn => {
        if (parseInt(btn.dataset.id) === id) {
            const item = btn.closest(".menu-item");
            item.style.animation = "fadeOutLeft 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards";
            setTimeout(() => {
                renderMenus();
            }, 300);
        }
    });
    
    showToast(`"${targetMenu.name}" 메뉴를 삭제했습니다.`, "success");
}
// Handle Recommend Button click (Roulette spin animation)
function handleRecommendClick() {
    if (menus.length === 0) {
        showToast("추천받을 메뉴가 없습니다. 메뉴를 추가해 주세요!", "error");
        return;
    }
    
    // If only one menu exists
    if (menus.length === 1) {
        showWinner(menus[0]);
        return;
    }
    
    // UI state: Disable recommend button
    btnRecommend.disabled = true;
    slotDisplay.classList.add("spinning");
    
    let currentStep = 0;
    const maxSteps = 28; // Number of menu shifts
    let delay = 50; // Initial interval delay in ms
    let prevIndex = -1;
    
    function spin() {
        currentStep++;
        
        // Pick random index different from previous to look active
        let randomIndex;
        do {
            randomIndex = Math.floor(Math.random() * menus.length);
        } while (randomIndex === prevIndex && menus.length > 1);
        
        prevIndex = randomIndex;
        const tempMenu = menus[randomIndex];
        
        // Display intermediate selection
        slotDisplay.innerHTML = `<span>${tempMenu.emoji} ${escapeHTML(tempMenu.name)}</span>`;
        
        if (currentStep < maxSteps) {
            // Decelerating rotation speed (exponential delay increase)
            if (currentStep > maxSteps * 0.7) {
                delay += 40;
            } else if (currentStep > maxSteps * 0.4) {
                delay += 15;
            }
            
            setTimeout(spin, delay);
        } else {
            // Animation complete
            setTimeout(() => {
                slotDisplay.classList.remove("spinning");
                btnRecommend.disabled = false;
                
                // Select winner
                const winner = menus[randomIndex];
                showWinner(winner);
            }, 200);
        }
    }
    
    spin();
}
// Show Winner Modal
function showWinner(winner) {
    winnerEmoji.textContent = winner.emoji;
    winnerName.textContent = winner.name;
    
    resultModal.classList.add("active");
    spawnConfetti();
}
// Close Modal
function closeModal() {
    resultModal.classList.remove("active");
    clearConfetti();
}
// Toast System
function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    
    const iconName = type === "success" ? "check-circle" : "alert-circle";
    toast.innerHTML = `
        <i data-lucide="${iconName}" class="toast-icon"></i>
        <span>${escapeHTML(message)}</span>
    `;
    
    toastContainer.appendChild(toast);
    lucide.createIcons(); // Initialize the icon
    
    // Remove toast after animation finishes (3 seconds total: 0.3s enter + 2.4s stay + 0.3s leave)
    setTimeout(() => {
        toast.remove();
    }, 3000);
}
// Dynamic Confetti Spawner
function spawnConfetti() {
    clearConfetti();
    const colors = ["#6366f1", "#ec4899", "#10b981", "#fbbf24", "#3b82f6", "#a855f7"];
    const confettiCount = 50;
    
    for (let i = 0; i < confettiCount; i++) {
        const piece = document.createElement("div");
        piece.className = "confetti-piece";
        
        // Random properties
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        const leftPos = Math.random() * 100; // in %
        const animationDelay = Math.random() * 2; // in seconds
        const scale = 0.5 + Math.random() * 0.7;
        const animationDuration = 2.5 + Math.random() * 1.5; // in seconds
        
        piece.style.backgroundColor = randomColor;
        piece.style.left = `${leftPos}%`;
        piece.style.animationDelay = `${animationDelay}s`;
        piece.style.animationDuration = `${animationDuration}s`;
        piece.style.transform = `scale(${scale})`;
        
        confettiContainer.appendChild(piece);
    }
}
function clearConfetti() {
    confettiContainer.innerHTML = "";
}
// Helper to escape HTML tags to prevent XSS
function escapeHTML(str) {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
// Run application on load
window.addEventListener("DOMContentLoaded", init);
