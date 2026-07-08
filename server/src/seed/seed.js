/**
 * 种子数据脚本
 * 首次运行时插入初始分类、管理员账号和示例商品
 */
const bcrypt = require('bcryptjs');
const { queryOne, queryAll, runAndGetId, saveDatabase } = require('../database');

async function seedData() {
  try {
    // 检查是否已经播种过
    const catCount = queryOne('SELECT COUNT(*) as count FROM categories');
    if (catCount && catCount.count > 0) {
      console.log('[种子数据] 数据库已有数据，跳过种子填充');
      return;
    }

    // 1. 插入分类
    const cat1Id = runAndGetId("INSERT INTO categories (name, description, sort_order) VALUES (?, ?, ?)", ['玩具遥控车', '各种遥控玩具车、越野车、漂移车', 1]);
    const cat2Id = runAndGetId("INSERT INTO categories (name, description, sort_order) VALUES (?, ?, ?)", ['吸塑产品', '吸塑包装制品、玩具配件、展示盒', 2]);

    // 2. 插入管理员账号 (admin/admin123)
    const adminPwd = bcrypt.hashSync('admin123', 10);
    runAndGetId("INSERT INTO users (username, password, email, role) VALUES (?, ?, ?, 'admin')", ['admin', adminPwd, 'admin@toyworld.com']);

    // 3. 插入示例商品
    const rcProducts = [
      { name: '极速越野遥控车', desc: '1:14大比例四驱越野遥控车，2.4G遥控，时速可达40km/h，防撞耐摔ABS材质', price: 299, stock: 150, specs: { '比例': '1:14', '频率': '2.4GHz', '电池': '7.4V 1500mAh锂电池', '充电时间': '90分钟', '续航时间': '30分钟', '颜色': '红/蓝/绿' } },
      { name: '漂移特技遥控车', desc: '专业漂移特技车，可360°旋转漂移、侧身行驶，炫彩LED灯光，适合室内外', price: 199, stock: 200, specs: { '比例': '1:28', '频率': '2.4GHz', '电池': '3.7V 500mAh', '功能': '漂移/翻滚/侧行', '适用年龄': '6岁以上' } },
      { name: '变形金刚联名遥控车', desc: '正版授权变形金刚擎天柱造型遥控车，一键变形，精美涂装', price: 399, stock: 80, specs: { '品牌': '变形金刚正版授权', '频率': '2.4GHz', '功能': '一键变形/遥控行驶', '适用年龄': '8岁以上' } },
      { name: '儿童遥控工程车', desc: '仿真挖掘机造型，可升降铲斗，适合儿童早教玩具，锻炼手眼协调', price: 129, stock: 300, specs: { '材质': '环保ABS+PP', '电池': '3.7V 400mAh', '功能': '前进/后退/转向/挖掘', '适用年龄': '3-8岁' } },
      { name: '四驱攀爬遥控车', desc: '1:10大脚攀爬车，四轮独立悬挂，全地形轮胎，可爬45°陡坡', price: 499, stock: 60, specs: { '比例': '1:10', '频率': '2.4GHz', '电池': '7.4V 2000mAh', '续航时间': '45分钟', '防水等级': 'IPX4' } },
      { name: '迷你遥控赛车套装', desc: '4辆迷你赛车套装含赛道，适合亲子互动，多人竞技', price: 159, stock: 250, specs: { '数量': '4辆车+赛道', '比例': '1:43', '电池': 'AAA电池(需自备)', '适用年龄': '5岁以上' } },
      { name: '高速遥控快艇', desc: '双马达高速遥控快艇，自动翻正设计，防水密封舱体', price: 259, stock: 100, specs: { '速度': '20km/h', '频率': '2.4GHz', '电池': '7.4V 1200mAh', '适用场景': '湖泊/泳池/浴缸' } },
      { name: 'RC遥控坦克对战套装', desc: '2辆红外对战坦克，仿真发动机音效和炮击声，可360°旋转炮塔', price: 349, stock: 70, specs: { '套装': '2辆坦克+遥控器', '频率': '2.4GHz', '功能': '红外对战/音效/灯光', '电池': '可充电锂电池' } },
    ];

    const blisterProducts = [
      { name: '玩具遥控车吸塑包装盒', desc: '定制PVC吸塑盒，防静电处理，适合遥控车展示和运输', price: 15, stock: 5000, specs: { '材质': 'PVC', '厚度': '0.5mm', '颜色': '透明', '尺寸': '300x200x100mm' } },
      { name: '遥控器吸塑内衬托', desc: '遥控器专用吸塑内托，精准开模，防震防刮', price: 8, stock: 8000, specs: { '材质': 'PET', '厚度': '0.4mm', '颜色': '黑色', '尺寸': '180x120x40mm' } },
      { name: '玩具配件吸塑盒套装', desc: '10个装玩具配件分类吸塑盒，带隔断分区设计', price: 25, stock: 3000, specs: { '数量': '10个/套', '材质': 'PET食品级', '尺寸': '150x100x50mm', '颜色': '透明' } },
      { name: '展示用吸塑罩', desc: '透明吸塑展示罩，高透光率，适用于玩具陈列展示', price: 12, stock: 6000, specs: { '材质': 'APET环保料', '厚度': '0.6mm', '透光率': '≥92%', '尺寸': '250x180x120mm' } },
      { name: '快递运输吸塑保护壳', desc: '定制吸塑保护壳，抗震抗压，确保运输安全', price: 6, stock: 10000, specs: { '材质': 'PS', '厚度': '0.8mm', '特性': '防震/抗压', '颜色': '白色' } },
      { name: '数码产品吸塑托', desc: '通用型电子产品吸塑内托，可用于电池、充电器等配件包装', price: 9, stock: 7000, specs: { '材质': 'PVC', '厚度': '0.5mm', '颜色': '透明/黑色可选', '尺寸': '200x150x50mm' } },
      { name: '化妆品吸塑收纳盒', desc: '多规格化妆品吸塑分装盒，防尘防潮', price: 18, stock: 4000, specs: { '材质': 'PET食品级', '规格': '6格/9格/12格可选', '颜色': '透明', '尺寸': '200x150x40mm' } },
      { name: '工业零件吸塑托盘', desc: '耐酸碱工业级吸塑托盘，可堆叠使用，承重5kg', price: 22, stock: 3500, specs: { '材质': 'HIPS', '厚度': '1.2mm', '承重': '5kg', '耐温': '-20°C~80°C' } },
    ];

    for (let i = 0; i < rcProducts.length; i++) {
      const p = rcProducts[i];
      runAndGetId(
        'INSERT INTO products (name, description, price, stock, category_id, images, specs, sales) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [p.name, p.desc, p.price, p.stock, cat1Id, '[]', JSON.stringify(p.specs), Math.floor(Math.random() * 200) + 10]
      );
    }

    for (let i = 0; i < blisterProducts.length; i++) {
      const p = blisterProducts[i];
      runAndGetId(
        'INSERT INTO products (name, description, price, stock, category_id, images, specs, sales) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [p.name, p.desc, p.price, p.stock, cat2Id, '[]', JSON.stringify(p.specs), Math.floor(Math.random() * 300) + 50]
      );
    }

    saveDatabase();
    console.log('[种子数据] 播种完成：2个分类、1个管理员、16个示例商品');
  } catch (err) {
    console.error('[种子数据] 播种失败:', err.message);
  }
}

module.exports = { seedData };
