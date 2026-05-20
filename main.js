// 場館配置，用來存放各個小遊戲的規則說明
const venues = [
    { 
        id: "dorm",
        name: "宿舍",
        x: 140, y: 70, w: 260, h: 140, //進入的判定範圍
        url: "minigames/dorm/index.html",
        targetStat: "stamina", //成功後的加分數值
        bonus: 20, 
        // 對話框顯示的遊戲規則
        rules: "歡迎回到宿舍！在這裡可以好好休息，恢復你的⚡體力。準備好迎接接下來的挑戰了嗎？"
    },
    { 
        id: "library", 
        name: "圖書館", 
        x: 930, y: 330, w: 240, h: 130, 
        url: "minigames/library/index.html", 
        targetStat: "knowledge", 
        bonus: 15, 
        rules: "來到圖書館了！抓緊時間閱讀經典書籍，回答正確答案來大幅提升你的🧠知識吧！"
    },
    { 
        id: "tennis", 
        name: "網球場", 
        x: 910, y: 520, w: 360, h: 170, 
        url: "minigames/tennis/index.html", 
        targetStat: "fitness", 
        bonus: 15, 
        rules: "方向鍵移動，空白鍵發球！在網球場上揮灑汗水，擊敗對手來提升你的💪體能！"
    },
    { 
        id: "bench", 
        name: "小板凳", 
        x: 1080, y: 700, w: 210, h: 100, 
        url: "minigames/bench/index.html", 
        targetStat: "romance", 
        bonus: 15, 
        rules: "浪漫的小板凳。與心儀的對象展開對話，選擇正確的互動選項來增加❤️戀愛運勢！"
    },
    { 
        id: "track", 
        name: "操場", 
        x: 880, y: 90, w: 520, h: 170, 
        url: "minigames/track/index.html",
        targetStat: "fun", 
        bonus: 15, 
        rules: "看準時機按下空白鍵進行跳躍，距離到達50m即可增加娛樂數值！"
    }
];

// 用來記錄目前正在進行哪個遊戲
let activeVenue = null;


// ==========================================
// 1. 全域遊戲數據管理
// ==========================================
let gameTurn = 6; // 總行動次數
let gameState = 'selecting'; // 初始狀態：選擇角色

let currentStats = { 
    stamina: 0, knowledge: 0, fitness: 0, romance: 0, fun: 0 
};

// 定義角色初始值
const charInitialStats = {
    nerd:    { stamina: 10, knowledge: 60, fitness: 20, romance: 10, fun: 30 },
    athlete: { stamina: 10, knowledge: 20, fitness: 60, romance: 30, fun: 40 },
    player:  { stamina: 10, knowledge: 10, fitness: 40, romance: 50, fun: 60 }
};

// ==========================================
// 2. UI 更新與邏輯函式
// ==========================================

// 更新左側面板數值與進度條
function updateStatsUI() {
    for (let key in currentStats) {
        const bar = document.getElementById(`bar-${key}`); // 取得對應進度條填滿層元素
        const text = document.getElementById(`txt-${key}`); // 取得對應數字文字標籤
        if (bar && text) {
            const percentage = Math.min(currentStats[key], 100); // 確保百分比最高不高於100%
            bar.style.width = percentage + "%"; // 設定CSS寬度
            text.innerText = currentStats[key]; // 寫入純文字數字
        }
    }
    // 更新剩餘行動顯示
    const remainText = document.getElementById('remain-count');
    if (remainText) remainText.innerText = gameTurn;

    // 檢查學期是否結束
    if (gameTurn <= 0 && gameState === 'playing') {
        checkGameOver();
    }
}

// 修改角色選擇函式
window.selectCharacter = function(charType) {
    player.selectedChar = charType;
    currentStats = { ...charInitialStats[charType] }; // 載入初始數據
    gameState = 'playing';
    
    // UI 顯示切換
    document.getElementById('charSelectUI').style.display = 'none'; // 隱藏選角畫面
    document.getElementById('stats-panel').style.display = 'block'; // 亮出左側狀態面板

    updateStatsUI(); // 立即同步數值到左側
    
    const charNames = { nerd: "書呆子", athlete: "運動健將", player: "玩咖" };
    showTeacherTalk(`選擇了${charNames[charType]}嗎？你有 ${gameTurn} 次行動機會，開始冒險吧！`, 50);

    // 更新玩家名稱顯示
    document.getElementById('player-name-display').innerText = charNames[charType];

    // 更新角色頭像顯示
    const positionMap = { nerd: '12% 30%', athlete: '54% 30%', player: '95% 30%' };
    const avatar = document.getElementById('player-avatar');
    avatar.style.backgroundPosition = positionMap[charType];
};

// 小遊戲的加分介面
window.addStats = function(statName, amount) {
    if (currentStats.hasOwnProperty(statName)) {
        currentStats[statName] += amount;
        gameTurn--; // 玩完一次遊戲扣除一回合
        updateStatsUI();
    }
};

// ==========================================
// 3. 基礎遊戲設定 (畫布、資源、移動)
// ==========================================
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const viewWidth = 800;
const viewHeight = 600;
canvas.width = viewWidth;
canvas.height = viewHeight;

// 給予畫布獲取鍵盤焦點的能力，防止被 iframe 或外部 DOM 搶走焦點
canvas.tabIndex = 1; 
canvas.style.outline = "none"; // 移除點擊時預設出現的外框黑線

const background = new Image();
background.src = 'images/background.png'; 
const spriteSheet = new Image();
spriteSheet.src = 'images/spritesheet.png'; 

const player = {
    x: 720, y: 450,
    width: 100, height: 130,
    speed: 5,
    direction: 'front',
    selectedChar: null
};

// 角色動畫切換設定
const gridX = 250; 
const gridY = 250; 
const cropW = 200; 
const cropH = 300; 

// 各角色在圖片中的垂直列索引與精細微調偏移
const charRows = {
    nerd:    { index: 0, offsetY: 5,  offsetX: 25 },
    athlete: { index: 1, offsetY: 40, offsetX: 25 }, 
    player:  { index: 2, offsetY: 90, offsetX: 10 }
};
const dirCols = { front: 1, back: 2, right: 3, left: 4 };

// 攝影機與鍵盤
const camera = { x: 0, y: 0 };
const keys = {};

// 將監聽器改為同時綁在 window 與 canvas 上，雙重確保焦點回歸時鍵盤能正常工作
window.addEventListener('keydown', e => keys[e.key] = true);
window.addEventListener('keyup', e => keys[e.key] = false);
canvas.addEventListener('keydown', e => keys[e.key] = true);
canvas.addEventListener('keyup', e => keys[e.key] = false);

// 老師說話效果
let typewriterTimer = null; //打字機內部的計時器
let teacherIdleTimer = null;  // 控制說完話後切回靜止動作的計時器
window.showTeacherTalk = function(text, speed = 100) {
    const textElement = document.getElementById('dialogue-text');
    const avatar = document.querySelector('.teacher-avatar');
    if (!textElement || !avatar) return;

    // 確保對話系統可見
    document.getElementById('dialogue-system').style.display = 'flex';

    // 進入新對話前，強制清空並殺死先前的所有殘留計時器
    clearInterval(typewriterTimer);
    if (teacherIdleTimer) clearTimeout(teacherIdleTimer);
    
    textElement.innerText = ""; 
    let index = 0; // 字串指針歸零
    avatar.classList.remove('idle');
    avatar.classList.add('talking');

    // 打字機定時循環
    typewriterTimer = setInterval(() => {
        if (index < text.length) {
            textElement.innerText += text.charAt(index);
            index++;
        } else {
            // 所有字打印完畢，清除打字循環
            clearInterval(typewriterTimer);

            // 延時 2 秒後，將大頭照的狀態切換回安靜(idle)狀態
            teacherIdleTimer = setTimeout(() => {
                avatar.classList.remove('talking');
                avatar.classList.add('idle');
            }, 2000);
        }
    }, speed);
};

// ==========================================
// 4. 遊戲主迴圈
// ==========================================
function update() {
    if (gameState !== 'playing') return;

    if (keys['ArrowUp'] || keys['w']) {
        player.y -= player.speed;
        player.direction = 'back';
    } else if (keys['ArrowDown'] || keys['s']) {
        player.y += player.speed;
        player.direction = 'front';
    } else if (keys['ArrowLeft'] || keys['a']) {
        player.x -= player.speed;
        player.direction = 'left';
    } else if (keys['ArrowRight'] || keys['d']) {
        player.x += player.speed;
        player.direction = 'right';
    }

    const mapW = background.naturalWidth || 2000;
    const mapH = background.naturalHeight || 1500;
    if (player.x < 0) player.x = 0;
    if (player.y < 0) player.y = 0;
    if (player.x + player.width > mapW) player.x = mapW - player.width;
    if (player.y + player.height > mapH) player.y = mapH - player.height;

    // 攝影機鏡頭跟随演算法：保持角色盡量置於 800x600 畫面正中央
    camera.x = player.x - viewWidth / 2 + player.width / 2;
    camera.y = player.y - viewHeight / 2 + player.height / 2;

    // 限制攝影機邊緣滾動：不滾出地圖四面牆外
    camera.x = Math.max(0, Math.min(camera.x, mapW - viewWidth));
    camera.y = Math.max(0, Math.min(camera.y, mapH - viewHeight));

    // 確認是否撞入任何場館的矩形包圍盒中
    checkVenueCollision();
}

// 矩形碰撞偵測器
function checkVenueCollision() {
    if (gameState !== 'playing') return;

    venues.forEach(venue => {
        if (player.x < venue.x + venue.w &&
            player.x + player.width > venue.x &&
            player.y < venue.y + venue.h &&
            player.y + player.height > venue.y) {
            
            enterMinigame(venue); // 發生碰撞，觸發進入小遊戲
        }
    });
}

function enterMinigame(venue) {
    activeVenue = venue; // 記憶當前活動場館
    gameState = 'minigame'; // 暫停主地圖移動
    
    // 讓老師立刻顯現，並在對話框內跑馬燈輸出該小遊戲的專屬規則文字
    showTeacherTalk(venue.rules, 50);

    // 取得覆蓋層和內嵌 iframe 節點
    const overlay = document.getElementById('minigame-ui') || document.getElementById('minigame-overlay');
    const confirmBox = document.getElementById('popup-confirm');
    const frame = document.getElementById('minigame-frame');
    
    if (!overlay || !frame) {
        console.error("無法載入小遊戲，結構異常。");
        gameState = 'playing';
        return;
    }

    // 進入到特定場所，直接給iframe塞入小遊戲的網址，並顯示覆蓋層
    overlay.style.display = 'flex';
    if (confirmBox) confirmBox.style.display = 'none'; 
    frame.style.display = 'block';
    frame.src = venue.url; // iframe正式發起網路請求加載小遊戲網頁
    
    // 轉移鍵盤焦點至小遊戲
    setTimeout(() => {
        if (frame.contentWindow) frame.contentWindow.focus();
    }, 100);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // 擦除前一幀畫面
    if (background.complete) {
        ctx.drawImage(background, -camera.x, -camera.y);
    }

    // 角色繪製
    if (gameState !== 'selecting' && player.selectedChar && spriteSheet.complete) {
        const charInfo = charRows[player.selectedChar];
        const sx = (dirCols[player.direction] * gridX) + charInfo.offsetX;
        const sy = (charInfo.index * gridY) + charInfo.offsetY;
        ctx.drawImage(
            spriteSheet,
            sx, sy, cropW, cropH,
            player.x - camera.x, player.y - camera.y,
            player.width, player.height
        );
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// 資源加載檢查
let loadedImages = 0;
function onImageLoad() {
    loadedImages++;
    if (loadedImages === 2) gameLoop();
}
background.onload = onImageLoad;
spriteSheet.onload = onImageLoad;
if (background.complete && spriteSheet.complete) gameLoop();

window.addEventListener('message', function(event) {
    if (event.data.type === 'GAME_RESULT') {
        handleGameResult(event.data);
    }
});

// 處理小遊戲結果數據
function handleGameResult(result) {
    // 取得遮罩與內嵌 iframe 元素
    const overlay = document.getElementById('minigame-ui') || document.getElementById('minigame-overlay'); 
    const frame = document.getElementById('minigame-frame');

    // 清空並完美隱藏 iframe 與遮罩，還原探險地圖外觀
    if (overlay) overlay.style.display = 'none';
    if (frame) {
        frame.style.display = 'none';
        frame.src = ""; 
    }

    gameState = 'playing'; // 恢復狀態機為可走地圖探險狀態

    // 清空移動快取，防止方向鍵卡死
    for (let key in keys) {
        keys[key] = false;
    }
    
    // 將角色安全彈出邊界之外，防止重疊卡死
    if (activeVenue) {
        if (player.direction === 'front') {
            player.y = activeVenue.y - player.height - 15;
        } else if (player.direction === 'back') {
            player.y = activeVenue.y + activeVenue.h + 15;
        } else if (player.direction === 'left') {
            player.x = activeVenue.x + activeVenue.w + 15;
        } else if (player.direction === 'right') {
            player.x = activeVenue.x - player.width - 15;
        }
    }

    // 確保返回主畫面時，對話框結構依然保持顯示
    const mainDialogue = document.getElementById('dialogue-system');
    if (mainDialogue) mainDialogue.style.display = 'flex';

    // 延時 50 毫秒強行下達 focus，逼迫瀏覽器把鍵盤讀取主導權從 iframe 還給 Canvas
    setTimeout(() => {
        canvas.focus();
        window.focus();
    }, 50);

    if (!activeVenue) return;

    // 1. 扣除行動次數
    gameTurn--;
    document.getElementById('remain-count').innerText = gameTurn;

    // 2. 根據場館加分與勝敗給予回饋
    const isSuccess = result.status === 'success';
    if (isSuccess) {
        currentStats[activeVenue.targetStat] += activeVenue.bonus;
        showTeacherTalk(`從 ${activeVenue.name} 特訓回來了！${activeVenue.targetStat} 提升了！`, 50);
    } else {
        showTeacherTalk(`在 ${activeVenue.name} 的挑戰失敗了，再接再厲！`, 50);
    }

    // 3. 扣除體力(每次扣5)
    if (activeVenue.id !== 'dorm') {
        currentStats.stamina -= 5; 
    }

    // 4. 數值限制
    for (let key in currentStats) {
        if (currentStats[key] < 0) currentStats[key] = 0;
        if (currentStats[key] > 100) currentStats[key] = 100;
    }

    updateStatsUI();

    // 5. 檢查結局
    checkGameOver();
}

function checkGameOver() {
    if (currentStats.stamina <= 0 || gameTurn <= 0) {
        triggerEndGame();
    }
}

// 在後端路由尚未準備好前，不進行跳轉，而是就地彈出統計，防止遊戲崩潰
function triggerEndGame() {
    gameState = 'ending';
    
    // 將最後數據轉成 Base64 字串（這行保留，供你未來 Flask 串接測試）
    const statsParam = btoa(JSON.stringify(currentStats)); 
    
    console.log("遊戲結束！最終數據編碼為: ", statsParam);
}