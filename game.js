/* ============================================
   Dead Current - 死域电流
   末日僵尸发电模拟经营游戏 - 核心引擎
   ============================================ */

// ==================== 游戏配置 ====================
const CONFIG = {
  // 游戏速度 (ms/tick)
  TICK_INTERVAL: 1000,
  MAX_POWER_HISTORY: 60,
  
  // 僵尸定义
  ZOMBIE_TYPES: {
    common:    { id: 'common',    name: '普通行尸', emoji: '🧟', power: 10,   captureChance: 0.7, escapeRate: 0.02, color: '#6b8e6b', tier: 1 },
    runner:    { id: 'runner',    name: '奔跑者',   emoji: '🏃', power: 25,   captureChance: 0.5, escapeRate: 0.03, color: '#44aaff', tier: 2, burstChance: 0.1 },
    tank:      { id: 'tank',      name: '重装者',   emoji: '🛡️', power: 50,   captureChance: 0.35,escapeRate: 0.01, color: '#88aa44', tier: 3, stable: true },
    mutant:    { id: 'mutant',    name: '变异者',   emoji: '🧪', power: 100,  captureChance: 0.2, escapeRate: 0.04, color: '#aa66ff', tier: 4, volatile: true },
    elite:     { id: 'elite',     name: '精英猎手', emoji: '👹', power: 200,  captureChance: 0.1, escapeRate: 0.05, color: '#ff8844', tier: 5, needsMaintenance: true },
    tyrant:    { id: 'tyrant',    name: '暴君',     emoji: '💀', power: 500,  captureChance: 0.05,escapeRate: 0.06, color: '#ffd700', tier: 6, auraBonus: true },
    hivequeen: { id: 'hivequeen', name: '巢穴母体', emoji: '👾', power: 1000, captureChance: 0.02,escapeRate: 0.08, color: '#ff4444', tier: 7, boss: true }
  },
  
  // 发电机类型
  GENERATORS: {
    basic:     { id: 'basic',     name: '基础生物电池', capacity: 50,   perZombie: 10, cost: null },
    enhanced:  { id: 'enhanced',  name: '强化生物电池', capacity: 200,  perZombie: 50, cost: { material: 50 } },
    neural:    { id: 'neural',    name: '神经接口发电机', capacity: 500,  perZombie: 200, cost: { material: 200, power: 1000 } },
    resonance: { id: 'resonance', name: '脑波共振阵列', capacity: 2000, perZombie: 800, cost: { material: 500, elite: 2 } },
    hivecore:  { id: 'hivecore',  name: '蜂巢意识核心', capacity: 10000,perZombie: 0,   multiplier: 3, cost: { tyrant: 1, hivequeen: 1 } }
  },
  
  // 设施定义
  FACILITIES: {
    command:       { id: 'command',       name: '指挥中心',   icon: '🏛️', desc: '基地核心设施', cost: null, built: true, powerDraw: 0 },
    fence:         { id: 'fence',         name: '僵尸围栏',   icon: '🔒', desc: '容纳僵尸发电', cost: null, built: true, powerDraw: 0, capacity: 5 },
    foodSynth:     { id: 'foodSynth',     name: '食物合成器', icon: '🍖', desc: '消耗电力生产食物', cost: { material: 30 }, powerDraw: 50, foodOutput: 5 },
    materialRecycle:{ id: 'materialRecycle', name: '材料回收站', icon: '♻️', desc: '处理僵尸获得材料', cost: { material: 50 }, powerDraw: 30, materialOutput: 2 },
    stimLab:       { id: 'stimLab',       name: '刺激剂配制室',icon: '💉', desc: '提高僵尸活跃度', cost: { material: 80 }, powerDraw: 40 },
    alarmTower:    { id: 'alarmTower',    name: '警报塔',     icon: '🚨', desc: '降低逃逸率', cost: { material: 60 }, powerDraw: 20, escapeReduction: 0.3 },
    survivorCamp:  { id: 'survivorCamp',  name: '幸存者营地', icon: '⛺', desc: '增加可用幸存者', cost: { material: 100 }, powerDraw: 30, survivors: 3 },
    lab:           { id: 'lab',           name: '研究实验室', icon: '🔬', desc: '解锁科技', cost: { material: 150 }, powerDraw: 100 },
    geneEdit:      { id: 'geneEdit',      name: '基因编辑室', icon: '🧬', desc: '改造僵尸属性', cost: { material: 300 }, powerDraw: 150 },
    energyStorage: { id: 'energyStorage', name: '能量储存室', icon: '🔋', desc: '增加电力存储上限', cost: { material: 80 }, powerDraw: 10, storageBonus: 500 }
  },
  
  // 探索地点
  LOCATIONS: {
    supermarket: { id: 'supermarket', name: '废弃超市', icon: '🏪', risk: 'low', time: 30, reward: { material: [10, 30] }, unlockTier: 1 },
    police:      { id: 'police',      name: '警察局',   icon: '🚔', risk: 'low', time: 45, reward: { material: [20, 50] }, unlockTier: 2 },
    hospital:    { id: 'hospital',    name: '医院',     icon: '🏥', risk: 'medium', time: 60, reward: { dna: [1, 3] }, unlockTier: 2 },
    military:    { id: 'military',    name: '军事基地', icon: '🎖️', risk: 'high', time: 90, reward: { material: [50, 100], zombieChance: 'elite' }, unlockTier: 3 },
    lab_site:    { id: 'lab_site',    name: '实验室',   icon: '🔬', risk: 'extreme', time: 120, reward: { dna: [3, 5], zombieChance: 'mutant' }, unlockTier: 4 },
    hive:        { id: 'hive',        name: '巢穴',     icon: '🕳️', risk: 'extreme', time: 180, reward: { zombieChance: 'hivequeen' }, unlockTier: 5 }
  },
  
  // 科技定义
  TECH: {
    // 生物技术
    zombieActivation:  { id: 'zombieActivation',  name: '僵尸活化术', branch: 'bio', icon: '🧠', desc: '初始激活率+20%', cost: { dna: 3 }, effect: { activationBonus: 0.2 } },
    neuralBoost:       { id: 'neuralBoost',       name: '神经增强',   branch: 'bio', icon: '⚡', desc: '发电效率+30%', cost: { dna: 5 }, effect: { powerBonus: 0.3 } },
    geneUnlock:        { id: 'geneUnlock',        name: '基因锁解除', branch: 'bio', icon: '🧬', desc: '解锁变异僵尸捕获', cost: { dna: 8 }, prereq: 'neuralBoost', effect: { unlockMutant: true } },
    consciousnessUp:   { id: 'consciousnessUp',   name: '意识上传',   branch: 'bio', icon: '☁️', desc: '解锁脑波共振阵列', cost: { dna: 15 }, prereq: 'geneUnlock', effect: { unlockResonance: true } },
    
    // 机械工程
    efficientFence:    { id: 'efficientFence',    name: '高效围栏',   branch: 'mech', icon: '🔒', desc: '逃逸率-30%', cost: { dna: 4 }, effect: { escapeReduction: 0.3 } },
    voltageStabilize:  { id: 'voltageStabilize', name: '电力稳压',   branch: 'mech', icon: '🔌', desc: '损耗-25%', cost: { dna: 6 }, effect: { lossReduction: 0.25 } },
    autoRecycle:       { id: 'autoRecycle',       name: '自动回收系统', branch: 'mech', icon: '🤖', desc: '材料产出+50%', cost: { dna: 8 }, prereq: 'voltageStabilize', effect: { materialBonus: 0.5 } },
    emBarrier:         { id: 'emBarrier',         name: '电磁屏障',   branch: 'mech', icon: '🛡️', desc: '防御力+40%', cost: { dna: 10 }, prereq: 'efficientFence', effect: { defenseBonus: 0.4 } },
    
    // 基地建设
    modularExpand:     { id: 'modularExpand',     name: '模块化扩展', branch: 'build', icon: '📐', desc: '围栏容量+5', cost: { dna: 5 }, effect: { fenceBonus: 5 } },
    energyOptimize:    { id: 'energyOptimize',    name: '能源储备优化', branch: 'build', icon: '🔋', desc: '存储上限+100%', cost: { dna: 7 }, effect: { storageBonus: 1.0 } },
    fastBuild:         { id: 'fastBuild',         name: '快速建造',   branch: 'build', icon: '⚡', desc: '建造时间-50%', cost: { dna: 10 }, prereq: 'energyOptimize', effect: { buildTimeReduce: 0.5 } },
    autoLine:          { id: 'autoLine',          name: '自动化流水线', branch: 'build', icon: '🏭', desc: '全自动运营', cost: { dna: 20 }, prereq: 'fastBuild', effect: { autoPlay: true } }
  },
  
  // 基地等级
  BASE_TIERS: [
    { tier: 1, name: '避难所', requirements: null },
    { tier: 2, name: '前哨站', requirements: { zombies: 5, material: 100 } },
    { tier: 3, name: '据点', requirements: { zombies: 15, generator: 'neural' } },
    { tier: 4, name: '要塞', requirements: { zombies: 30, generator: 'resonance' } },
    { tier: 5, name: '乌托邦', requirements: { zombies: 50, generator: 'hivecore' } }
  ],
  
  // 随机事件
  RANDOM_EVENTS: [
    { id: 'zombieHorde', name: '僵尸潮来袭', condition: (s) => s.totalPower > 1000, weight: 10,
      options: [
        { text: '加强防御 (🔩-200)', effect: (s) => { s.material -= 200; return '防御工事加固完成'; } },
        { text: '冒险捕获 (+精英僵尸)', effect: (s) => { s.zombies.push(createZombie('elite')); return '成功捕获精英僵尸!'; } }
      ]},
    { id: 'survivorAppeal', name: '幸存者求助', condition: (s) => s.baseTier >= 2, weight: 8,
      options: [
        { text: '收留 (+1幸存者)', effect: (s) => { s.survivors += 1; return '新幸存者加入基地'; } },
        { text: '拒绝 (无影响)', effect: (s) => { return '拒绝了幸存者的请求'; } }
      ]},
    { id: 'batteryOverload', name: '电池过载', condition: (s) => s.generator === 'enhanced', weight: 5,
      options: [
        { text: '紧急降温 (🔩-50)', effect: (s) => { s.material -= 50; return '电池温度恢复正常'; } },
        { text: '放任冒险 (+电力)', effect: (s) => { s.power += 100; return '获得额外电力但有风险'; } }
      ]},
    { id: 'virusLeak', name: '病毒泄漏', condition: (s) => s.facilities.lab, weight: 3,
      options: [
        { text: '封锁区域 (-电力)', effect: (s) => { s.power = Math.max(0, s.power - 100); return '泄漏被控制'; } },
        { text: '继续研究 (+DNA)', effect: (s) => { s.dna += 3; return '获得DNA片段'; } }
      ]},
    { id: 'supplyDrop', name: '空投物资', condition: () => true, weight: 5,
      options: [
        { text: '接收物资 (🔩+50)', effect: (s) => { s.material += 50; return '收到空投物资'; } }
      ]}
  ]
};

// ==================== 游戏状态 ====================
class GameState {
  constructor() {
    this.power = 0;
    this.maxPower = 500;
    this.food = 50;
    this.material = 100;
    this.dna = 0;
    this.zombies = [];
    this.generator = 'basic';
    this.baseTier = 1;
    this.facilities = { command: true, fence: true };
    this.techResearch = new Set();
    this.unlockedLocations = ['supermarket'];
    this.missions = [];
    this.day = 1;
    this.survivors = 3;
    this.totalPowerGenerated = 0;
    this.powerHistory = [];
    this.autoGenerate = false;
    this.gameSpeed = 1;
    this.gamePaused = false;
    this.eventLog = [];
    this.lastTick = Date.now();
    this.eventTimer = 0;
  }
}

// ==================== 僵尸工厂 ====================
function createZombie(typeId) {
  const type = CONFIG.ZOMBIE_TYPES[typeId];
  if (!type) return null;
  return {
    typeId: typeId,
    name: type.name,
    emoji: type.emoji,
    power: type.power,
    active: true,
    stamina: 100,
    captureTime: Date.now(),
    id: Math.random().toString(36).substr(2, 9)
  };
}

// ==================== 游戏引擎 ====================
class GameEngine {
  constructor() {
    this.state = new GameState();
    this.canvas = null;
    this.ctx = null;
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.particles = [];
    this.tickInterval = null;
    this.animationFrame = null;
    this.init();
  }
  
  init() {
    this.loadGame();
    this.setupCanvas();
    this.setupEventListeners();
    this.startGameLoop();
    this.renderAll();
    this.addLog('info', '欢迎来到 Dead Current！利用僵尸发电，在末日中生存吧。');
    this.notify('欢迎来到 Dead Current！🧟⚡', 'info');
  }
  
  // ---- Canvas设置 ----
  setupCanvas() {
    this.canvas = document.getElementById('base-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    
    // 拖拽平移
    this.canvas.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.dragStartX = e.clientX - this.panX;
      this.dragStartY = e.clientY - this.panY;
    });
    this.canvas.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      this.panX = e.clientX - this.dragStartX;
      this.panY = e.clientY - this.dragStartY;
      this.drawBase();
    });
    this.canvas.addEventListener('mouseup', () => { this.isDragging = false; });
    this.canvas.addEventListener('mouseleave', () => { this.isDragging = false; });
    
    // 滚轮缩放
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      this.zoom = Math.max(0.5, Math.min(2, this.zoom + delta));
      this.drawBase();
    });
  }
  
  resizeCanvas() {
    const wrapper = document.getElementById('base-canvas-wrapper');
    if (!wrapper) return;
    this.canvas.width = wrapper.clientWidth;
    this.canvas.height = wrapper.clientHeight;
    this.drawBase();
  }
  
  // ---- 事件监听 ----
  setupEventListeners() {
    // 标签页切换
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
      });
    });
    
    // 底部操作按钮
    document.getElementById('btn-quick-capture').addEventListener('click', () => this.quickCapture());
    document.getElementById('btn-quick-explore').addEventListener('click', () => this.quickExplore());
    document.getElementById('btn-auto-generate').addEventListener('click', () => this.toggleAutoGen());
    document.getElementById('btn-save-game').addEventListener('click', () => this.saveGame());
    document.getElementById('btn-load-game').addEventListener('click', () => this.loadGameAndRender());
    document.getElementById('btn-speed-control').addEventListener('click', () => this.cycleSpeed());
    document.getElementById('btn-upgrade-fence').addEventListener('click', () => this.upgradeFence());
    document.getElementById('btn-zoom-in').addEventListener('click', () => { this.zoom = Math.min(2, this.zoom + 0.2); this.drawBase(); });
    document.getElementById('btn-zoom-out').addEventListener('click', () => { this.zoom = Math.max(0.5, this.zoom - 0.2); this.drawBase(); });
    document.getElementById('btn-reset-view').addEventListener('click', () => { this.zoom = 1; this.panX = 0; this.panY = 0; this.drawBase(); });
    
    // 模态框关闭
    document.getElementById('modal-close').addEventListener('click', () => this.closeModal());
    document.getElementById('modal-overlay').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.closeModal();
    });
  }
  
  // ---- 游戏主循环 ----
  startGameLoop() {
    this.tickInterval = setInterval(() => this.tick(), CONFIG.TICK_INTERVAL);
    this.animationLoop();
  }
  
  tick() {
    if (this.state.gamePaused) return;
    
    const now = Date.now();
    const elapsed = (now - this.state.lastTick) / 1000;
    this.state.lastTick = now;
    
    // 计算电力产出
    const powerPerHour = this.calculatePower();
    const powerPerSecond = powerPerHour / 3600;
    const powerGain = powerPerSecond * elapsed * this.state.gameSpeed;
    this.state.power = Math.min(this.state.maxPower, this.state.power + powerGain);
    this.state.totalPowerGenerated += powerGain;
    
    // 电力消耗
    const powerDraw = this.calculatePowerDraw();
    const powerLoss = powerDraw * elapsed / 3600 * this.state.gameSpeed;
    this.state.power = Math.max(0, this.state.power - powerLoss);
    
    // 食物消耗
    const foodConsumption = (this.state.baseTier * 2 + this.state.zombies.length * 0.5) * elapsed / 3600 * this.state.gameSpeed;
    this.state.food -= foodConsumption;
    
    if (this.state.food <= 0) {
      this.state.food = 0;
      // 幸存者减少
      if (Math.random() < 0.01 * this.state.gameSpeed) {
        this.state.survivors = Math.max(1, this.state.survivors - 1);
        this.addLog('danger', '幸存者因饥饿死亡！');
        this.notify('有幸存者饿死了！😱', 'error');
      }
    }
    
    // 食物合成
    if (this.state.facilities.foodSynth && this.state.power >= 10) {
      const foodGain = (CONFIG.FACILITIES.foodSynth.foodOutput || 5) * elapsed / 3600 * this.state.gameSpeed;
      this.state.food += foodGain;
    }
    
    // 材料回收
    if (this.state.facilities.materialRecycle && this.state.zombies.length > 0) {
      const matGain = (CONFIG.FACILITIES.materialRecycle.materialOutput || 2) * elapsed / 3600 * this.state.gameSpeed * (1 + (this.hasTech('autoRecycle') ? 0.5 : 0));
      this.state.material += matGain;
    }
    
    // 僵尸逃逸检查
    this.checkZombieEscape();
    
    // 僵尸活力衰减
    this.updateZombieStamina(elapsed);
    
    // 任务进度
    this.updateMissions(elapsed);
    
    // 随机事件
    this.eventTimer += elapsed * this.state.gameSpeed;
    if (this.eventTimer > 60) { // 每分钟检查一次
      this.eventTimer = 0;
      this.checkRandomEvents();
    }
    
    // 天数推进
    this.state.day = Math.floor((now - this.startTime) / (3600 * 1000)) + 1;
    
    // 电力历史
    this.state.powerHistory.push(powerPerHour - powerDraw);
    if (this.state.powerHistory.length > CONFIG.MAX_POWER_HISTORY) {
      this.state.powerHistory.shift();
    }
    
    // 自动捕获
    if (this.state.autoGenerate && this.state.survivors > this.state.missions.length) {
      if (Math.random() < 0.05 * this.state.gameSpeed) {
        this.quickCapture();
      }
    }
    
    // 更新UI
    this.updateUI();
  }
  
  startTime = Date.now();
  
  // ---- 电力计算 ----
  calculatePower() {
    const genType = CONFIG.GENERATORS[this.state.generator];
    let total = 0;
    
    for (const zombie of this.state.zombies) {
      if (!zombie.active) continue;
      
      let power = zombie.power;
      
      // 活力影响
      power *= (zombie.stamina / 100);
      
      // 发电机加成
      power *= (genType.perZombie / 10);
      
      // 科技加成
      if (this.hasTech('neuralBoost')) {
        power *= 1.3;
      }
      
      // 暴君光环
      if (this.hasTyrantAura(zombie.id)) {
        power *= 1.2;
      }
      
      // 奔跑者爆发
      if (zombie.typeId === 'runner' && Math.random() < 0.01) {
        power *= 2;
      }
      
      // 变异者波动
      if (zombie.typeId === 'mutant') {
        power *= (0.5 + Math.random());
      }
      
      total += power;
    }
    
    // 蜂巢核心加成
    if (this.state.generator === 'hivecore') {
      total *= 3;
    }
    
    return Math.round(total);
  }
  
  hasTyrantAura(zombieId) {
    for (const z of this.state.zombies) {
      if (z.typeId === 'tyrant' && z.id !== zombieId && z.active) {
        return true;
      }
    }
    return false;
  }
  
  calculatePowerDraw() {
    let draw = 0;
    for (const [key, built] of Object.entries(this.state.facilities)) {
      if (built && CONFIG.FACILITIES[key]) {
        draw += CONFIG.FACILITIES[key].powerDraw || 0;
      }
    }
    return draw;
  }
  
  hasTech(techId) {
    return this.state.techResearch.has(techId);
  }
  
  // ---- 僵尸管理 ----
  checkZombieEscape() {
    const escapeReduction = (this.hasTech('efficientFence') ? 0.3 : 0) + 
                            (this.state.facilities.alarmTower ? 0.3 : 0);
    
    for (const zombie of this.state.zombies) {
      if (!zombie.active) continue;
      
      const type = CONFIG.ZOMBIE_TYPES[zombie.typeId];
      let escapeChance = type.escapeRate * (1 - escapeReduction);
      
      if (Math.random() < escapeChance / 3600) { // 每小时概率
        zombie.active = false;
        this.state.zombies = this.state.zombies.filter(z => z.id !== zombie.id);
        this.addLog('warning', `${type.emoji} ${type.name} 从围栏逃跑了！`);
        this.notify('一只僵尸逃跑了！🧟‍♂️', 'warning');
      }
    }
  }
  
  updateZombieStamina(elapsed) {
    for (const zombie of this.state.zombies) {
      if (!zombie.active) continue;
      zombie.stamina = Math.max(20, zombie.stamina - (elapsed / 3600) * 2);
      
      // 精英僵尸需要维护
      if (zombie.typeId === 'elite' && zombie.stamina < 50) {
        if (this.state.material >= 5) {
          this.state.material -= 5;
          zombie.stamina = Math.min(100, zombie.stamina + 30);
        }
      }
    }
  }
  
  // ---- 捕获系统 ----
  quickCapture() {
    const fenceCapacity = this.getFenceCapacity();
    if (this.state.zombies.length >= fenceCapacity) {
      this.notify('围栏已满！请先升级围栏或等待僵尸逃逸。', 'warning');
      return;
    }
    
    if (this.state.survivors <= this.state.missions.length) {
      this.notify('没有可用的幸存者了！', 'warning');
      return;
    }
    
    // 根据基地等级决定可捕获的僵尸类型
    const availableTypes = this.getAvailableZombieTypes();
    if (availableTypes.length === 0) {
      this.notify('当前无法捕获僵尸！', 'warning');
      return;
    }
    
    // 加权随机选择
    const weights = availableTypes.map(t => t.captureChance);
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let rand = Math.random() * totalWeight;
    let chosenType = availableTypes[0];
    
    for (let i = 0; i < availableTypes.length; i++) {
      rand -= weights[i];
      if (rand <= 0) {
        chosenType = availableTypes[i];
        break;
      }
    }
    
    const zombie = createZombie(chosenType.id);
    if (zombie) {
      this.state.zombies.push(zombie);
      this.addLog('success', `${chosenType.emoji} 成功捕获 ${chosenType.name}！`);
      this.notify(`捕获成功！${chosenType.emoji} ${chosenType.name}`, 'success');
      this.renderZombieGrid();
      this.drawBase();
    }
  }
  
  getAvailableZombieTypes() {
    const types = [];
    for (const [key, type] of Object.entries(CONFIG.ZOMBIE_TYPES)) {
      if (type.tier <= this.state.baseTier + 1) {
        // 基因锁解除后才可捕获变异者
        if (type.id === 'mutant' && !this.hasTech('geneUnlock')) continue;
        types.push(type);
      }
    }
    return types;
  }
  
  getFenceCapacity() {
    let capacity = CONFIG.FACILITIES.fence.capacity;
    if (this.hasTech('modularExpand')) {
      capacity += CONFIG.TECH.modularExpand.effect.fenceBonus;
    }
    return capacity;
  }
  
  // ---- 探索系统 ----
  quickExplore() {
    const availableLocations = this.state.unlockedLocations.filter(id => {
      const loc = CONFIG.LOCATIONS[id];
      return loc && !this.state.missions.find(m => m.locationId === id);
    });
    
    if (availableLocations.length === 0) {
      this.notify('没有可用的探索地点！', 'warning');
      return;
    }
    
    // 选择风险最低的可用地点
    const locationId = availableLocations[0];
    this.startMission(locationId);
  }
  
  startMission(locationId) {
    const location = CONFIG.LOCATIONS[locationId];
    if (!location) return;
    
    const mission = {
      locationId: locationId,
      locationName: location.name,
      icon: location.icon,
      timeRemaining: location.time,
      totalTime: location.time,
      risk: location.risk
    };
    
    this.state.missions.push(mission);
    this.addLog('info', `🗺️ 派遣队伍前往 ${location.name}`);
    this.notify(`探索开始：${location.name}`, 'info');
    this.renderMissions();
  }
  
  updateMissions(elapsed) {
    for (let i = this.state.missions.length - 1; i >= 0; i--) {
      const mission = this.state.missions[i];
      mission.timeRemaining -= elapsed * this.state.gameSpeed;
      
      if (mission.timeRemaining <= 0) {
        this.completeMission(i);
      }
    }
    this.renderMissions();
  }
  
  completeMission(index) {
    const mission = this.state.missions[index];
    const location = CONFIG.LOCATIONS[mission.locationId];
    
    // 结算奖励
    let rewardText = [];
    
    // 材料奖励
    if (location.reward.material) {
      const amount = Math.floor(location.reward.material[0] + Math.random() * (location.reward.material[1] - location.reward.material[0]));
      this.state.material += amount;
      rewardText.push(`🔩+${amount}`);
    }
    
    // DNA奖励
    if (location.reward.dna) {
      const amount = Math.floor(location.reward.dna[0] + Math.random() * (location.reward.dna[1] - location.reward.dna[0]));
      this.state.dna += amount;
      rewardText.push(`🧬+${amount}`);
    }
    
    // 僵尸奖励
    if (location.reward.zombieChance) {
      const zombie = createZombie(location.reward.zombieChance);
      if (zombie) {
        this.state.zombies.push(zombie);
        rewardText.push(`${zombie.emoji}${zombie.name}`);
      }
    }
    
    // 风险判定
    let survived = true;
    if (mission.risk === 'high' && Math.random() < 0.2) {
      survived = false;
      this.state.survivors = Math.max(1, this.state.survivors - 1);
      this.addLog('danger', '探索队伍遭遇危险，有幸存者遇难！');
    } else if (mission.risk === 'extreme' && Math.random() < 0.3) {
      survived = false;
      this.state.survivors = Math.max(1, this.state.survivors - 1);
      this.addLog('danger', '探索队伍遭遇严重事故！');
    }
    
    this.state.missions.splice(index, 1);
    this.addLog('success', `✅ ${location.name} 探索完成: ${rewardText.join(', ')}`);
    
    if (!survived) {
      this.notify(`探索完成但有人遇难了！${rewardText.join(' ')}`, 'error');
    } else {
      this.notify(`探索完成！${rewardText.join(' ')}`, 'success');
    }
    
    this.renderMissions();
    this.updateUI();
  }
  
  // ---- 基地建设 ----
  upgradeFence() {
    const cost = 50;
    if (this.state.material < cost) {
      this.notify(`材料不足！需要🔩${cost}`, 'error');
      return;
    }
    this.state.material -= cost;
    CONFIG.FACILITIES.fence.capacity += 5;
    this.addLog('success', '🔒 围栏升级完成！容量+5');
    this.notify('围栏升级成功！容量+5', 'success');
    this.updateUI();
  }
  
  buildFacility(facilityId) {
    const facility = CONFIG.FACILITIES[facilityId];
    if (!facility || this.state.facilities[facilityId]) return;
    
    if (facility.cost) {
      for (const [resource, amount] of Object.entries(facility.cost)) {
        if (this.state[resource] < amount) {
          this.notify(`${resource}不足！`, 'error');
          return;
        }
      }
      for (const [resource, amount] of Object.entries(facility.cost)) {
        this.state[resource] -= amount;
      }
    }
    
    this.state.facilities[facilityId] = true;
    this.addLog('success', `🏗️ 建造完成: ${facility.name}`);
    this.notify(`建造完成: ${facility.name}`, 'success');
    this.updateUI();
    this.renderFacilities();
  }
  
  upgradeGenerator(genId) {
    const genType = CONFIG.GENERATORS[genId];
    if (!genType || genType.cost) {
      for (const [resource, amount] of Object.entries(genType.cost)) {
        if (resource === 'power') {
          if (this.state.power < amount) {
            this.notify('电力不足！', 'error');
            return;
          }
          this.state.power -= amount;
        } else if (resource === 'material') {
          if (this.state.material < amount) {
            this.notify('材料不足！', 'error');
            return;
          }
          this.state.material -= amount;
        } else if (resource === 'elite' || resource === 'tyrant' || resource === 'hivequeen') {
          const count = this.state.zombies.filter(z => z.typeId === resource && z.active).length;
          if (count < amount) {
            this.notify(`需要${amount}只${CONFIG.ZOMBIE_TYPES[resource].name}！`, 'error');
            return;
          }
          // 消耗僵尸
          let consumed = 0;
          this.state.zombies = this.state.zombies.filter(z => {
            if (z.typeId === resource && consumed < amount) {
              consumed++;
              return false;
            }
            return true;
          });
        }
      }
    }
    
    this.state.generator = genId;
    this.addLog('success', `⚡ 发电机升级: ${genType.name}`);
    this.notify(`发电机升级: ${genType.name}`, 'success');
    this.updateUI();
  }
  
  researchTech(techId) {
    const tech = CONFIG.TECH[techId];
    if (!tech || this.state.techResearch.has(techId)) return;
    
    // 检查前置科技
    if (tech.prereq && !this.state.techResearch.has(tech.prereq)) {
      this.notify('需要先研究前置科技！', 'warning');
      return;
    }
    
    // 检查消耗
    if (this.state.dna < tech.cost.dna) {
      this.notify('DNA不足！', 'error');
      return;
    }
    
    this.state.dna -= tech.cost.dna;
    this.state.techResearch.add(techId);
    
    // 应用效果
    for (const [key, value] of Object.entries(tech.effect)) {
      // 效果在游戏逻辑中动态判断
    }
    
    this.addLog('success', `🔬 研究完成: ${tech.name}`);
    this.notify(`研究完成: ${tech.name}`, 'success');
    this.updateUI();
    this.renderTechTree();
  }
  
  checkBaseUpgrade() {
    if (this.state.baseTier >= 5) return;
    
    const nextTier = CONFIG.BASE_TIERS[this.state.baseTier];
    if (!nextTier || !nextTier.requirements) return;
    
    const req = nextTier.requirements;
    let canUpgrade = true;
    
    if (req.zombies && this.state.zombies.filter(z => z.active).length < req.zombies) canUpgrade = false;
    if (req.material && this.state.material < req.material) canUpgrade = false;
    if (req.generator && this.state.generator !== req.generator) canUpgrade = false;
    
    if (canUpgrade) {
      this.state.baseTier++;
      const tierInfo = CONFIG.BASE_TIERS[this.state.baseTier - 1];
      
      // 解锁新地点
      for (const [key, loc] of Object.entries(CONFIG.LOCATIONS)) {
        if (loc.unlockTier <= this.state.baseTier && !this.state.unlockedLocations.includes(key)) {
          this.state.unlockedLocations.push(key);
        }
      }
      
      // 增加最大电力
      this.state.maxPower += 500;
      
      this.addLog('success', `🎉 基地升级到 ${tierInfo.tier} - ${tierInfo.name}！`);
      this.notify(`基地升级到 ${tierInfo.name}！🎉`, 'success');
      this.updateUI();
    }
  }
  
  // ---- 随机事件 ----
  checkRandomEvents() {
    const eligibleEvents = CONFIG.RANDOM_EVENTS.filter(e => e.condition(this.state));
    if (eligibleEvents.length === 0) return;
    
    // 加权随机
    const totalWeight = eligibleEvents.reduce((sum, e) => sum + e.weight, 0);
    let rand = Math.random() * totalWeight;
    let chosenEvent = eligibleEvents[0];
    
    for (const event of eligibleEvents) {
      rand -= event.weight;
      if (rand <= 0) {
        chosenEvent = event;
        break;
      }
    }
    
    this.showEventModal(chosenEvent);
  }
  
  showEventModal(event) {
    const modal = document.getElementById('game-modal');
    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-body');
    const footer = document.getElementById('modal-footer');
    
    title.textContent = `⚠️ ${event.name}`;
    body.innerHTML = '<p>请选择你的应对策略：</p>';
    
    footer.innerHTML = '';
    event.options.forEach(option => {
      const btn = document.createElement('button');
      btn.className = 'btn primary';
      btn.textContent = option.text;
      btn.addEventListener('click', () => {
        const result = option.effect(this.state);
        this.addLog('event', `事件 "${event.name}": ${result}`);
        this.notify(result, 'info');
        this.closeModal();
        this.updateUI();
      });
      footer.appendChild(btn);
    });
    
    modal.classList.remove('hidden');
  }
  
  closeModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
  }
  
  // ---- UI更新 ----
  updateUI() {
    // 资源显示
    document.getElementById('power-display').textContent = Math.floor(this.state.power);
    document.getElementById('food-display').textContent = Math.floor(this.state.food);
    document.getElementById('material-display').textContent = Math.floor(this.state.material);
    document.getElementById('dna-display').textContent = Math.floor(this.state.dna);
    
    // 电力速率
    const netPower = this.state.powerHistory.length > 0 
      ? this.state.powerHistory[this.state.powerHistory.length - 1] 
      : 0;
    const rateEl = document.getElementById('power-rate');
    rateEl.textContent = `(${netPower >= 0 ? '+' : ''}${Math.floor(netPower)}/h)`;
    rateEl.className = 'res-rate ' + (netPower >= 0 ? 'positive' : 'negative');
    
    // 电力不足警告
    const powerItem = document.getElementById('res-power');
    if (netPower < 0 && this.state.power < 50) {
      powerItem.classList.add('power-warning');
    } else {
      powerItem.classList.remove('power-warning');
    }
    
    // 天数和等级
    document.getElementById('day-display').textContent = this.state.day;
    const tierInfo = CONFIG.BASE_TIERS[this.state.baseTier - 1];
    document.getElementById('base-tier').textContent = `${this.state.baseTier} - ${tierInfo.name}`;
    
    // 僵尸信息
    const activeZombies = this.state.zombies.filter(z => z.active).length;
    document.getElementById('fence-count').textContent = activeZombies;
    document.getElementById('fence-max').textContent = this.getFenceCapacity();
    
    // 发电机信息
    const genType = CONFIG.GENERATORS[this.state.generator];
    document.getElementById('gen-type').textContent = genType.name;
    document.getElementById('gen-output').textContent = `${this.calculatePower()} W`;
    const perUnit = activeZombies > 0 ? Math.floor(this.calculatePower() / activeZombies) : 0;
    document.getElementById('gen-per-unit').textContent = `${perUnit} W/只`;
    
    // 幸存者信息
    document.getElementById('survivor-count').textContent = this.state.survivors;
    document.getElementById('survivor-mission').textContent = this.state.missions.length;
    
    // 检查基地升级
    this.checkBaseUpgrade();
    
    // 更新设施列表
    this.renderFacilities();
    this.renderExploreLocations();
    this.renderTechTree();
  }
  
  // ---- 渲染函数 ----
  renderAll() {
    this.updateUI();
    this.renderZombieGrid();
    this.renderFacilities();
    this.renderExploreLocations();
    this.renderTechTree();
    this.renderMissions();
    this.drawBase();
    this.drawPowerChart();
  }
  
  renderZombieGrid() {
    const grid = document.getElementById('zombie-grid');
    if (!grid) return;
    
    const activeZombies = this.state.zombies.filter(z => z.active);
    let html = '';
    
    for (let i = 0; i < this.getFenceCapacity(); i++) {
      if (i < activeZombies.length) {
        const z = activeZombies[i];
        const type = CONFIG.ZOMBIE_TYPES[z.typeId];
        const rarityClass = type.tier <= 2 ? 'common' : type.tier <= 3 ? 'uncommon' : type.tier <= 4 ? 'rare' : type.tier <= 5 ? 'epic' : type.tier <= 6 ? 'legendary' : 'boss';
        
        html += `<div class="zombie-slot ${rarityClass}" title="${type.name}: ${type.power}W/h">
          <span>${type.emoji}</span>
          <span class="zombie-power">${type.power}W</span>
        </div>`;
      } else {
        html += `<div class="zombie-slot empty"><span style="opacity:0.2">⬜</span></div>`;
      }
    }
    
    grid.innerHTML = html;
  }
  
  renderFacilities() {
    const container = document.getElementById('facilities-list');
    if (!container) return;
    
    let html = '';
    for (const [key, facility] of Object.entries(CONFIG.FACILITIES)) {
      if (facility.id === 'command') continue;
      
      const built = this.state.facilities[key];
      const costStr = facility.cost ? Object.entries(facility.cost).map(([k,v]) => {
        const names = { material: '🔩', dna: '🧬', power: '⚡', elite: '👹', tyrant: '💀', hivequeen: '👾' };
        return `${names[k] || k}${v}`;
      }).join(' ') : '免费';
      
      html += `<div class="facility-card ${built ? 'built' : ''}">
        <div class="facility-icon">${facility.icon}</div>
        <div class="facility-info">
          <div class="facility-name">${facility.name}</div>
          <div class="facility-desc">${facility.desc}</div>
          ${!built ? `<div class="facility-cost">消耗: ${costStr}</div>` : ''}
        </div>
        ${built ? '<span class="facility-status active">✓ 运行中</span>' : `<button class="btn-small" onclick="game.buildFacility('${key}')">建造</button>`}
      </div>`;
    }
    
    container.innerHTML = html;
    
    // 升级列表
    const upgradeContainer = document.getElementById('upgrade-list');
    if (upgradeContainer) {
      let upgradeHtml = '';
      for (let i = 0; i < CONFIG.BASE_TIERS.length; i++) {
        const tier = CONFIG.BASE_TIERS[i];
        const isCurrent = i + 1 === this.state.baseTier;
        const isNext = i === this.state.baseTier;
        const isLocked = i > this.state.baseTier;
        
        let statusClass = isCurrent ? 'current' : isLocked ? 'locked' : 'available';
        let statusText = isCurrent ? '当前等级' : isLocked ? '未解锁' : '已完成';
        
        upgradeHtml += `<div class="upgrade-card ${statusClass}">
          <div class="upgrade-name">${tier.tier} - ${tier.name}</div>
          <div class="upgrade-desc">${tier.requirements ? `需要: ${Object.entries(tier.requirements).map(([k,v]) => `${k}=${v}`).join(', ')}` : '起始等级'}</div>
          <div class="upgrade-cost">${statusText}</div>
        </div>`;
      }
      upgradeContainer.innerHTML = upgradeHtml;
      
      // 发电机升级
      let genHtml = '<h3 style="margin-top:16px">⚡ 发电机升级</h3>';
      for (const [key, gen] of Object.entries(CONFIG.GENERATORS)) {
        const isCurrent = key === this.state.generator;
        const isLocked = gen.cost && !isCurrent;
        
        let costStr = '初始';
        if (gen.cost) {
          costStr = Object.entries(gen.cost).map(([k,v]) => {
            const names = { material: '🔩', power: '⚡', elite: '👹', tyrant: '💀', hivequeen: '👾' };
            return `${names[k] || k}${v}`;
          }).join(' ');
        }
        
        genHtml += `<div class="upgrade-card ${isCurrent ? 'current' : ''}">
          <div class="upgrade-name">${gen.name}</div>
          <div class="upgrade-desc">容量: ${gen.capacity}W, 每僵尸: ${gen.perZombie || '×'+gen.multiplier}倍</div>
          <div class="upgrade-cost">${costStr}</div>
          ${!isCurrent && !gen.cost ? `<button class="btn-small" onclick="game.upgradeGenerator('${key}')">切换</button>` : ''}
          ${!isCurrent && gen.cost ? `<button class="btn-small" onclick="game.upgradeGenerator('${key}')">升级</button>` : ''}
        </div>`;
      }
      upgradeContainer.innerHTML += genHtml;
    }
  }
  
  renderExploreLocations() {
    const container = document.getElementById('explore-locations');
    if (!container) return;
    
    let html = '';
    for (const [key, loc] of Object.entries(CONFIG.LOCATIONS)) {
      const unlocked = this.state.unlockedLocations.includes(key);
      const hasMission = this.state.missions.find(m => m.locationId === key);
      
      let rewardStr = [];
      if (loc.reward.material) rewardStr.push(`🔩${loc.reward.material[0]}-${loc.reward.material[1]}`);
      if (loc.reward.dna) rewardStr.push(`🧬${loc.reward.dna[0]}-${loc.reward.dna[1]}`);
      if (loc.reward.zombieChance) rewardStr.push(CONFIG.ZOMBIE_TYPES[loc.reward.zombieChance].emoji);
      
      html += `<div class="location-card ${!unlocked ? 'locked' : ''}" ${unlocked && !hasMission ? `onclick="game.startMission('${key}')"` : ''}>
        <div class="location-icon">${loc.icon}</div>
        <div class="location-info">
          <div class="location-name">${loc.name} ${!unlocked ? '🔒' : ''}</div>
          <div class="location-reward">${rewardStr.join(' | ') || '未知奖励'}</div>
        </div>
        <span class="location-risk ${loc.risk}">${{low:'低',medium:'中',high:'高',extreme:'极'}[loc.risk]}</span>
      </div>`;
    }
    
    container.innerHTML = html;
  }
  
  renderTechTree() {
    const container = document.getElementById('tech-tree');
    if (!container) return;
    
    const branches = { bio: '🧬 生物技术', mech: '⚙️ 机械工程', build: '🏗️ 基地建设' };
    let html = '';
    
    for (const [branchKey, branchName] of Object.entries(branches)) {
      html += `<div class="tech-branch">
        <div class="tech-branch-title">${branchName}</div>`;
      
      for (const [key, tech] of Object.entries(CONFIG.TECH)) {
        if (tech.branch !== branchKey) continue;
        
        const researched = this.state.techResearch.has(key);
        const prereqMet = !tech.prereq || this.state.techResearch.has(tech.prereq);
        const canResearch = !researched && prereqMet && this.state.dna >= tech.cost.dna;
        const locked = !prereqMet || researched;
        
        let statusClass = researched ? 'researched' : canResearch ? 'available' : 'locked';
        
        html += `<div class="tech-item ${statusClass}" ${canResearch ? `onclick="game.researchTech('${key}')"` : ''}>
          <div class="tech-icon">${tech.icon}</div>
          <div class="tech-info">
            <div class="tech-name">${tech.name}</div>
            <div class="tech-desc">${tech.desc}</div>
          </div>
          <div class="tech-cost">🧬${tech.cost.dna}</div>
        </div>`;
      }
      
      html += '</div>';
    }
    
    container.innerHTML = html;
  }
  
  renderMissions() {
    const container = document.getElementById('mission-list');
    if (!container) return;
    
    if (this.state.missions.length === 0) {
      container.innerHTML = '<p class="empty-hint">暂无任务</p>';
      return;
    }
    
    let html = '';
    for (const mission of this.state.missions) {
      const progress = ((mission.totalTime - mission.timeRemaining) / mission.totalTime * 100).toFixed(0);
      html += `<div class="mission-card">
        <div class="mission-location">${mission.icon} ${mission.locationName}</div>
        <div class="mission-progress">进度: ${progress}%</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${progress}%"></div></div>
        <div class="mission-time">剩余: ${Math.ceil(mission.timeRemaining)}秒</div>
      </div>`;
    }
    
    container.innerHTML = html;
  }
  
  // ---- 基地绘制 ----
  drawBase() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    
    ctx.clearRect(0, 0, w, h);
    
    ctx.save();
    ctx.translate(w/2, h/2);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(this.panX, this.panY);
    
    // 背景网格
    ctx.strokeStyle = 'rgba(0,255,136,0.05)';
    ctx.lineWidth = 1;
    const gridSize = 40;
    for (let x = -500; x < 500; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, -500);
      ctx.lineTo(x, 500);
      ctx.stroke();
    }
    for (let y = -500; y < 500; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(-500, y);
      ctx.lineTo(500, y);
      ctx.stroke();
    }
    
    // 指挥中心
    this.drawBuilding(ctx, 0, 0, 80, 60, '🏛️', '指挥中心', '#2a4a35');
    
    // 围栏
    const zombieCount = this.state.zombies.filter(z => z.active).length;
    const fenceCapacity = this.getFenceCapacity();
    const fenceProgress = zombieCount / fenceCapacity;
    this.drawBuilding(ctx, -150, -100, 100, 80, '🔒', `围栏 (${zombieCount}/${fenceCapacity})`, '#1a3a2a', fenceProgress);
    
    // 设施位置
    const facilities = [
      { id: 'foodSynth', x: 150, y: -100, color: '#3a2a1a' },
      { id: 'materialRecycle', x: -150, y: 100, color: '#2a2a3a' },
      { id: 'alarmTower', x: 150, y: 100, color: '#3a1a1a' },
      { id: 'survivorCamp', x: -100, y: -150, color: '#1a2a3a' },
      { id: 'lab', x: 100, y: -150, color: '#2a1a3a' },
      { id: 'energyStorage', x: -100, y: 150, color: '#1a3a3a' }
    ];
    
    for (const fac of facilities) {
      const built = this.state.facilities[fac.id];
      const config = CONFIG.FACILITIES[fac.id];
      if (config) {
        this.drawBuilding(ctx, fac.x, fac.y, 60, 50, config.icon, config.name, fac.color, built ? 1 : 0.3);
      }
    }
    
    // 僵尸粒子效果
    if (zombieCount > 0) {
      const genType = CONFIG.GENERATORS[this.state.generator];
      const powerPerHour = this.calculatePower();
      
      // 电力流动粒子
      const time = Date.now() / 1000;
      for (let i = 0; i < Math.min(zombieCount, 20); i++) {
        const angle = (time * 0.5 + i * Math.PI * 2 / zombieCount) % (Math.PI * 2);
        const radius = 80 + Math.sin(time + i) * 20;
        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius - 50;
        
        ctx.fillStyle = `rgba(0,255,136,${0.3 + Math.sin(time * 2 + i) * 0.2})`;
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // 中央电力光晕
      const glowIntensity = Math.min(1, powerPerHour / 1000);
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 100);
      gradient.addColorStop(0, `rgba(0,255,136,${glowIntensity * 0.3})`);
      gradient.addColorStop(1, 'rgba(0,255,136,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, 100, 0, Math.PI * 2);
      ctx.fill();
    }
    
    ctx.restore();
  }
  
  drawBuilding(ctx, x, y, w, h, icon, label, color, fill = 1) {
    // 建筑底色
    ctx.fillStyle = color;
    ctx.globalAlpha = fill;
    ctx.fillRect(x - w/2, y - h/2, w, h);
    ctx.globalAlpha = 1;
    
    // 边框
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - w/2, y - h/2, w, h);
    
    // 图标
    ctx.font = '24px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(icon, x, y - 5);
    
    // 标签
    ctx.font = '10px sans-serif';
    ctx.fillStyle = '#c8e6d0';
    ctx.fillText(label, x, y + 25);
  }
  
  // ---- 电力图表 ----
  drawPowerChart() {
    const canvas = document.getElementById('power-chart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.parentElement.clientWidth - 24;
    canvas.height = 60;
    
    const data = this.state.powerHistory;
    if (data.length < 2) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 零线
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
    
    // 数据线
    const maxVal = Math.max(...data.map(Math.abs), 100);
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    for (let i = 0; i < data.length; i++) {
      const x = (i / (data.length - 1)) * canvas.width;
      const y = canvas.height / 2 - (data[i] / maxVal) * (canvas.height / 2 - 5);
      
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    
    ctx.stroke();
    
    // 填充区域
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.lineTo(0, canvas.height / 2);
    ctx.closePath();
    
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, 'rgba(0,255,136,0.2)');
    gradient.addColorStop(0.5, 'rgba(0,255,136,0)');
    gradient.addColorStop(1, 'rgba(0,255,136,0.2)');
    ctx.fillStyle = gradient;
    ctx.fill();
  }
  
  // ---- 动画循环 ----
  animationLoop() {
    this.drawBase();
    this.drawPowerChart();
    this.animationFrame = requestAnimationFrame(() => this.animationLoop());
  }
  
  // ---- 控制功能 ----
  toggleAutoGen() {
    this.state.autoGenerate = !this.state.autoGenerate;
    document.getElementById('auto-gen-status').textContent = this.state.autoGenerate ? '开启' : '关闭';
    this.addLog('info', this.state.autoGenerate ? '自动捕获已开启' : '自动捕获已关闭');
  }
  
  cycleSpeed() {
    const speeds = [1, 2, 5, 10];
    const currentIndex = speeds.indexOf(this.state.gameSpeed);
    this.state.gameSpeed = speeds[(currentIndex + 1) % speeds.length];
    document.getElementById('speed-display').textContent = `${this.state.gameSpeed}x`;
    this.addLog('info', `游戏速度: ${this.state.gameSpeed}x`);
  }
  
  // ---- 存档系统 ----
  saveGame() {
    const saveData = {
      state: this.state,
      timestamp: Date.now()
    };
    localStorage.setItem('deadcurrent_save', JSON.stringify(saveData));
    this.addLog('success', '💾 游戏已保存');
    this.notify('游戏已保存！💾', 'success');
  }
  
  loadGame() {
    const saveData = localStorage.getItem('deadcurrent_save');
    if (saveData) {
      try {
        const parsed = JSON.parse(saveData);
        Object.assign(this.state, parsed.state);
        this.addLog('info', '📂 存档已加载');
      } catch (e) {
        console.error('存档加载失败:', e);
      }
    }
  }
  
  loadGameAndRender() {
    this.loadGame();
    this.renderAll();
    this.notify('存档已加载！', 'info');
  }
  
  // ---- 日志系统 ----
  addLog(type, message) {
    const time = new Date().toLocaleTimeString('zh-TW');
    this.state.eventLog.unshift({ time, type, message });
    if (this.state.eventLog.length > 100) {
      this.state.eventLog.pop();
    }
    this.renderLog();
  }
  
  renderLog() {
    const container = document.getElementById('event-log');
    if (!container) return;
    
    let html = '';
    for (const entry of this.state.eventLog.slice(0, 50)) {
      html += `<div class="log-entry ${entry.type}">
        <span class="log-time">${entry.time}</span>
        <span class="log-message">${entry.message}</span>
      </div>`;
    }
    container.innerHTML = html;
  }
  
  // ---- 通知系统 ----
  notify(message, type = 'info') {
    const area = document.getElementById('notification-area');
    const notif = document.createElement('div');
    notif.className = `notification ${type}`;
    notif.textContent = message;
    area.appendChild(notif);
    
    setTimeout(() => {
      notif.style.opacity = '0';
      notif.style.transform = 'translateX(100px)';
      notif.style.transition = 'all 0.3s ease';
      setTimeout(() => notif.remove(), 300);
    }, 3000);
  }
}

// ==================== 启动游戏 ====================
let game;

window.addEventListener('DOMContentLoaded', () => {
  // 启动画面
  const splash = document.getElementById('splash-screen');
  if (splash) {
    splash.addEventListener('click', () => {
      splash.classList.add('fade-out');
      setTimeout(() => splash.remove(), 500);
    });
    
    // 3秒后自动进入
    setTimeout(() => {
      if (!splash.classList.contains('fade-out')) {
        splash.classList.add('fade-out');
        setTimeout(() => splash.remove(), 500);
      }
    }, 5000);
  }
  
  game = new GameEngine();
});
