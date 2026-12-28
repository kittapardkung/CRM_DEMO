// ข้อมูลทั้งหมดในไฟล์นี้มาจากสเปกและราคาที่ขึ้นอยู่บน wulingjtgroup.com แล้ว
// เอฟเฟกต์ที่ปิดได้: เปลี่ยนเป็น false เพื่อให้ท้องฟ้านิ่ง (หรือเติม ?sky=0 ท้ายลิงก์เพื่อลองเทียบ)
export const EFFECTS = { movingSky: true };
export const SITE = 'https://wulingjtgroup.com';

// h = ความสูงของรถในฉาก (เมตรโดยประมาณ ใช้จัดสัดส่วนภาพเท่านั้น)
// views = มุมที่มีรูปถ่ายจริง เรียงตามทิศที่รถหมุน
// shots: at = จุดที่กล้องเล็ง (0-1 ในรูป), w = ความกว้างที่เห็นเทียบกับตัวรถ, side = ฝั่งของการ์ด
export const CARS = [
  {
    id: 'mini', slug: 'mini-ev-gen5', name: 'MINI EV', full: 'WULING MINI EV', kind: 'ซิตี้คาร์ไฟฟ้า 4 ที่นั่ง', from: 329990, h: 1.66,
    desk: [-6.1, 0.5], port: [-2.0, -2.2], views: ['mini', 'm_f34r', 'm_rear', 'm_r34', 'm_side'],
    d3: { open: 'g/mini.glb', base: -.42 },
    trims: [['LITE', 329990, 'แบตเตอรี่ 16.2 kWh วิ่ง 205 กม. (NEDC)'], ['PRO', 359990, 'แบตเตอรี่ 25.1 kWh วิ่ง 301 กม. (NEDC)']],
    facts: [['301 กม.', 'ระยะวิ่ง PRO (NEDC)'], ['4', 'ที่นั่ง'], ['25.1 kWh', 'แบตเตอรี่ PRO'], ['35 นาที', 'ชาร์จ DC 30–80%']],
    shots: [
      { view: 'mini', at: [.5, .55], w: 1.9, side: 'r', big: '301 กม.', t: 'วิ่งไกลสุดต่อการชาร์จ', d: 'รุ่น PRO ตามมาตรฐาน NEDC ส่วนรุ่น LITE วิ่งได้ 205 กม.' },
      { view: 'mini', at: [.40, .48], w: .62, side: 'r', big: 'ไฟหน้า LED', t: 'ดีไซน์ Yuanqu Star Ring', d: 'พร้อมไฟหรี่หน่วงเวลา Follow Me Home ส่องทางให้หลังล็อกรถ' },
      { view: 'mini', at: [.24, .58], w: .8, side: 'r', big: '35 นาที', t: 'ชาร์จเร็ว DC จาก 30 ถึง 80%', d: 'ชาร์จ AC 4.8 ชั่วโมงในรุ่น LITE และ 7.2 ชั่วโมงในรุ่น PRO (20 ถึง 100%)' },
      { view: 'm_side', at: [.5, .55], w: 1.7, side: 'l', big: '3,286 มม.', t: 'ตัวรถสั้น เข้าซอยและจอดง่าย', d: 'กว้าง 1,550 มม. สูง 1,575 มม. ระยะฐานล้อ 2,190 มม.' },
      { img: 'i_mini-front', mag: 'pale', pos: '60% 50%', view: 'm_side', at: [.45, .4], w: .5, side: 'l', big: 'เบาะหน้า', t: 'ผ้าลายตาราง ปรับได้ 4 ทิศทาง', d: 'Smart Key 2 ชิ้น ช่อง USB 3 ช่อง และแอป MyWuling+' },
      { img: 'i_mini-ev-gen5-interior-rear-seats', mag: 'navy', pos: '50% 50%', view: 'm_side', at: [.62, .45], w: .5, side: 'l', big: '4 ที่นั่ง', t: 'เบาะหลังพับแยกได้ 50:50', d: 'หุ้มผ้าลายตารางสีน้ำตาล-ขาว มีจุดยึดเบาะเด็ก ISOFIX 2 ตำแหน่ง' },
      { img: 'i_mini-ev-gen5-interior-center-display', mag: 'lime', pos: '92% 50%', view: 'm_side', at: [.45, .4], w: .5, side: 'r', big: '10.1 นิ้ว', t: 'จอสัมผัสกลาง', d: 'คู่กับจอแสดงข้อมูลการขับขี่แบบสีขนาด 7 นิ้ว' },
      { view: 'm_r34', at: [.62, .45], w: .95, side: 'l', big: 'ไฟท้าย LED', t: 'พร้อมไฟเบรกดวงที่ 3 แบบ LED', d: 'มีกล้องมองหลังและเซนเซอร์ช่วยจอดด้านหลัง' },
      { view: 'm_r34', at: [.40, .5], w: 1.1, side: 'r', big: 'ปลอดภัย', t: 'ถุงลมคู่หน้า ABS EBD และ ESC', d: 'ระบบช่วยออกตัวบนทางลาด และตรวจวัดแรงดันลมยาง' },
      { img: 'i_mini-ev-gen5-interior-cargo-seats-folded', mag: 'blue', pos: '50% 50%', view: 'm_r34', at: [.7, .45], w: .5, side: 'r', big: '838 ลิตร', t: 'พื้นที่เก็บของเมื่อพับเบาะหลัง', d: 'ใช้งานปกติ 170 ลิตร พับเบาะแล้วขยายได้สูงสุด 838 ลิตร' },
    ],
  },
  {
    id: 'porta', slug: 'porta', name: 'PORTA EV', full: 'WULING PORTA EV', kind: 'รถตู้ไฟฟ้าเพื่อธุรกิจ', from: 659000, h: 2.12,
    // รถ 3 มิติ (GLB) ใช้เฉพาะบนแท่นหมุน: base = องศาตั้งต้นให้ตรงกับรูป ห้ามใช้วัดขนาดจริง
    // doors: ชื่อปุ่ม, มุมที่รถหันมาให้เห็นบานนั้น, ชื่อท่าในไฟล์ · matte: ลดเงาสะท้อนบนตัวถัง เพราะผิวโมเดลรุ่นนี้ยังไม่เรียบ
    d3: { open: 'g/porta-2.glb', base: -.42, matte: true, doors: { front: ['ประตูหน้า', .1, ['open_front_L', 'open_front_R']], slide: ['ประตูข้าง', -.75, ['open_slide_L', 'open_slide_R']], rear: ['ประตูท้าย', -2.2, ['open_rear_L', 'open_rear_R']] } },
    desk: [-3.35, -1.0], port: [-2.6, -20], views: ['porta'],
    trims: [['Standard', 659000, 'พื้นที่บรรทุก 6.5 ลบ.ม. รับประกันแบตเตอรี่ 5 ปี / 200,000 กม.']],
    facts: [['400 กม.', 'ระยะวิ่ง (CLTC)'], ['6.5 ลบ.ม.', 'พื้นที่บรรทุก'], ['1,249 กก.', 'น้ำหนักบรรทุกสูงสุด'], ['30 นาที', 'ชาร์จ DC 30–80%']],
    shots: [
      { view: 'porta', at: [.5, .55], w: 1.9, side: 'r', big: '400 กม.', t: 'ระยะวิ่งต่อการชาร์จ', d: 'มาตรฐาน CLTC แบตเตอรี่ LFP ขนาด 56.9 kWh ขับเคลื่อนล้อหลัง' },
      { view: 'porta', at: [.40, .52], w: .72, side: 'r', big: 'ไฟหน้า LED', t: 'เห็นทางชัด ขับงานเช้ามืดหรือกลางคืน', d: '' },
      { view: 'porta', at: [.22, .56], w: .8, side: 'r', big: '30 นาที', t: 'ชาร์จเร็ว DC จาก 30 ถึง 80%', d: 'ชาร์จปกติ AC ใช้ 6 ถึง 8 ชั่วโมง หัวชาร์จ CCS Type 2' },
      { view: 'porta', at: [.60, .80], w: .6, side: 'l', big: '180 Nm', t: 'มอเตอร์ 75 kW ขับเคลื่อนล้อหลัง', d: 'ล้อเหล็ก 15 นิ้ว ยางบรรทุก 195/70 R15C' },
      { view: 'porta', at: [.80, .45], w: .7, side: 'l', big: '1,249 กก.', t: 'น้ำหนักบรรทุกสูงสุด', d: 'ตู้ทึบยาว 2.83 เมตร กว้าง 1.65 เมตร สูงใต้หลังคา 1.35 เมตร' },
      { img: 'i_porta-slide-both', mag: 'lime', pos: '50% 50%', view: 'porta', at: [.78, .5], w: .4, side: 'r', big: 'ประตูสไลด์', t: 'เปิดข้างได้ 2 บาน', d: 'ขนของขึ้นลงจากข้างรถ⁠ได้ แม้จอดชิดในที่แคบ' },
      { img: 'i_porta-size', mag: 'navy', whole: true, view: 'porta', at: [.85, .5], w: .4, side: 'l', big: '6.5 ลบ.ม.', t: 'ห้องบรรทุก และประตู⁠ท้ายเปิดกว้าง 270 องศา', d: 'ความกว้างระหว่างซุ้มล้อ 1.25 เมตร' },
      { img: 'i_porta-interior-dashboard', mag: 'pale', pos: '62% 50%', view: 'porta', at: [.6, .35], w: .4, side: 'r', big: '2 ที่นั่ง', t: 'ห้องโดยสารสำหรับทีมส่งของ', d: 'จอเครื่องเสียง 7 นิ้ว บลูทูธ กล้องมองหลัง ถุงลมคู่หน้า' },
      { img: 'i_porta-steer', mag: 'blue', pos: '50% 50%', view: 'porta', at: [.6, .35], w: .4, side: 'l', big: 'ปลอดภัย', t: 'ถุงลมคู่หน้า ABS และ EBD', d: 'มีระบบควบคุมเสถียรภาพและกล้องมองหลัง' },
      { view: 'porta', at: [.5, .5], w: 1.5, side: 'r', big: '5 ปี', t: 'รับประกันแบตเตอรี่และมอเตอร์', d: 'หรือ 200,000 กม. ส่วนตัวรถรับประกัน 3 ปี หรือ 100,000 กม.' },
    ],
  },
  {
    id: 'darion', slug: 'darion', name: 'DARION', full: 'WULING STARLIGHT DARION EV', kind: 'MPV ไฟฟ้า 7 ที่นั่ง', from: 839000, h: 1.96,
    desk: [0, 1.2], port: [0, 9], views: ['d_f34', 'd_front', 'd_f34r', 'd_r34'],
    d3: { open: 'g/darion.glb', base: -.42, doors: { left: ['สไลด์ซ้าย', -.75, ['open_slide_L']], right: ['สไลด์ขวา', 1.99, ['open_slide_R']], rear: ['ประตูท้าย', -2.2, ['open_tailgate']] } },
    trims: [['Comfort', 839000, 'Captain Seat แถวสอง จอกลาง 12.8 นิ้ว ADAS Level-2'], ['Premium', 899000, 'ประตูสไลด์ไฟฟ้า 2 ฝั่ง ซันรูฟไฟฟ้า กล้อง 360 องศา']],
    facts: [['540 กม.', 'ระยะวิ่ง (CLTC)'], ['7', 'ที่นั่ง'], ['69.2 kWh', 'แบตเตอรี่'], ['20 นาที', 'ชาร์จ DC 30–80%']],
    shots: [
      { view: 'd_f34', at: [.5, .55], w: 1.75, side: 'r', big: '540 กม.', t: 'ระยะวิ่งต่อการชาร์จ', d: 'มาตรฐาน CLTC แบตเตอรี่ 69.2 kWh มอเตอร์ 150 kW แรงบิด 310 Nm' },
      { view: 'd_f34', at: [.30, .47], w: .55, side: 'r', big: 'ไฟหน้า LED', t: 'พร้อมไฟส่องมุมและไฟกลางวัน (DRL)', d: '' },
      { view: 'd_f34', at: [.22, .60], w: .7, side: 'r', big: '20 นาที', t: 'ชาร์จเร็ว DC จาก 30 ถึง 80%', d: 'แบตเตอรี่ลิเธียมไอออน 69.2 kWh ขับเคลื่อนล้อหน้า' },
      { view: 'd_f34', at: [.50, .76], w: .5, side: 'l', big: 'ล้อ 17 นิ้ว', t: 'ล้ออัลลอย ยาง 215/55 R17', d: 'ดิสก์เบรกทั้งสี่ล้อ ช่วงล่างอิสระ' },
      { view: 'd_f34', at: [.73, .42], w: .6, side: 'l', big: 'ประตูสไลด์', t: 'ไฟฟ้าอัตโนมัติทั้ง 2 ฝั่ง', d: 'ในรุ่น Premium เลื่อนต่อเพื่อเข้าไปดูภายใน' },
      { img: 'i_darion-interior-rear-seats', mag: 'navy', pos: '50% 60%', view: 'd_f34', at: [.73, .42], w: .28, side: 'l', big: 'Captain Seat', t: 'เบาะแถวสองแยกซ้ายขวา', d: 'นั่งได้ 7 ที่นั่ง เบาะแถวสองมีระบบทำความเย็นในรุ่น Premium' },
      { img: 'i_darion-interior-dashboard', mag: 'lime', pos: '50% 60%', view: 'd_f34', at: [.62, .3], w: .28, side: 'r', big: '12.8 นิ้ว', t: 'จอกลาง HD คู่กับจอมาตรวัด 8.8 นิ้ว', d: 'เบาะคนขับปรับไฟฟ้า 6 ทิศทาง แอร์อัตโนมัติพร้อมแผ่นกรอง PM2.5' },
      { img: 'i_darion-front', mag: 'pale', pos: '50% 60%', view: 'd_f34', at: [.62, .3], w: .28, side: 'r', big: 'เบาะหน้า', t: 'หนังสังเคราะห์ ปรับไฟฟ้าฝั่งคนขับ', d: 'กุญแจอัจฉริยะพร้อมปุ่มสตาร์ท ลำโพง 6 ตัว สั่งงานด้วยเสียงได้' },
      { view: 'd_f34', at: [.58, .10], w: .75, side: 'l', big: 'ซันรูฟ', t: 'หลังคาเปิดด้วยไฟฟ้า', d: 'ในรุ่น Premium' },
      { view: 'd_r34', at: [.42, .42], w: .95, side: 'r', big: 'กล้องมองหลัง', t: 'เพิ่มเป็นกล้อง 360 องศาในรุ่น Premium', d: 'มีเตือนมุมอับสายตาและเตือนรถตัดหลังขณะถอย' },
      { view: 'd_r34', at: [.66, .42], w: .9, side: 'l', big: 'ADAS Level-2', t: 'ช่วยคุมระยะ เบรกฉุกเฉิน และเตือนออกนอกเลน', d: 'มี ISOFIX ที่เบาะแถว 2 และ 3 เบรกมือไฟฟ้าพร้อม Auto-Hold' },
      { img: 'i_darion-interior-cargo-seats-folded', mag: 'blue', pos: '50% 60%', view: 'd_r34', at: [.4, .5], w: .35, side: 'l', big: 'พับเบาะแถวสาม', t: 'ได้พื้นที่สัมภาระเพิ่ม', d: 'เปิดท้ายแล้ววางของชิ้นใหญ่ได้สะดวก' },
    ],
  },
  {
    id: 'eksion', slug: 'ekxion', name: 'EKXION', full: 'WULING EKXION', kind: 'SUV ไฟฟ้า 3 แถว 7 ที่นั่ง', from: 799000, h: 1.96,
    desk: [3.8, -1.0], port: [2.6, -20], views: ['eksion'],
    d3: { open: 'g/eksion.glb', base: -.42 },
    trims: [['Comfort', 799000, 'ระบบเชื่อมต่อสมาร์ตโฟน กล้องมองหลัง'], ['Premium', 859000, 'ระบบ ADAS จอคู่ ชุดแต่งรอบคัน']],
    facts: [['530 กม.', 'ระยะวิ่ง (CLTC)'], ['69.2 kWh', 'แบตเตอรี่ LFP'], ['310 Nm', 'แรงบิดสูงสุด'], ['20 นาที', 'ชาร์จ DC 30–80%']],
    shots: [
      { view: 'eksion', at: [.5, .55], w: 1.75, side: 'r', big: '530 กม.', t: 'ระยะวิ่งต่อการชาร์จ', d: 'มาตรฐาน CLTC หรือ 511 กม. ตามมาตรฐาน NEDC' },
      { view: 'eksion', at: [.24, .52], w: .62, side: 'r', big: '20 นาที', t: 'ชาร์จเร็ว DC จาก 30 ถึง 80%', d: 'แบตเตอรี่ LFP 69.2 kWh ชาร์จ AC 9.7 ชั่วโมง (20 ถึง 100%)' },
      { view: 'eksion', at: [.50, .74], w: .55, side: 'l', big: '310 Nm', t: 'แรงบิดสูงสุด', d: 'มอเตอร์ 152 kW หรือ 204 แรงม้า' },
      { view: 'eksion', at: [.68, .36], w: .8, side: 'l', big: '7 ที่นั่ง', t: 'SUV ไฟฟ้า 3 แถว', d: '' },
    ],
  },
  {
    id: 'binguo', slug: 'binguo', name: 'BINGUO', full: 'WULING BINGUO', kind: 'รถไฟฟ้าในเมือง 4 ที่นั่ง', from: 399000, h: 1.68,
    desk: [6.55, 0.5], port: [2.0, -2.2], views: ['binguo'],
    trims: [['LITE', 399000, 'กระจกมองข้างปรับไฟฟ้า'], ['PRO', 429000, 'จอคู่ 10.25 นิ้ว รองรับ Apple CarPlay และ Android Auto']],
    facts: [['333 กม.', 'ระยะวิ่ง (CLTC)'], ['4', 'ที่นั่ง'], ['31.9 kWh', 'แบตเตอรี่ LFP'], ['35 นาที', 'ชาร์จ DC 30–80%']],
    shots: [
      { view: 'binguo', at: [.5, .55], w: 1.85, side: 'r', big: '333 กม.', t: 'ระยะวิ่งต่อการชาร์จ', d: 'มาตรฐาน CLTC แบตเตอรี่ LFP ขนาด 31.9 kWh' },
      { view: 'binguo', at: [.38, .42], w: .62, side: 'r', big: 'ไฟหน้า LED', t: 'ไฟท้าย LED ทรง X-shape', d: '' },
      { view: 'binguo', at: [.22, .60], w: .75, side: 'r', big: '35 นาที', t: 'ชาร์จเร็ว DC จาก 30 ถึง 80%', d: 'ชาร์จ AC 4.5 ชั่วโมง (20 ถึง 100%)' },
      { view: 'binguo', at: [.52, .30], w: .7, side: 'l', big: 'จอคู่ 10.25 นิ้ว', t: 'รองรับ Apple CarPlay และ Android Auto', d: 'ในรุ่น PRO เบาะหนังสังเคราะห์ สีภายใน Caramel Latte คนขับปรับไฟฟ้า 6 ทิศทาง' },
      { view: 'binguo', at: [.60, .72], w: .62, side: 'l', big: '790 ลิตร', t: 'พื้นที่เก็บของเมื่อพับเบาะหลัง', d: 'ใช้งานปกติ 310 ลิตร พับเบาะได้ในจังหวะเดียว' },
      { view: 'binguo', at: [.46, .55], w: 1.1, side: 'r', big: 'ปลอดภัย', t: 'ถุงลมคู่หน้า ESC และกล้องมองหลัง', d: 'ดิสก์เบรกหน้าหลังพร้อม Auto Hold ระบบช่วยออกตัวบนทางลาด และ ISOFIX' },
      { view: 'binguo', at: [.5, .5], w: 1.5, side: 'r', big: '8 ปี', t: 'รับประกันแบตเตอรี่', d: 'หรือ 120,000 กม. ส่วนตัวรถรับประกัน 3 ปี หรือ 100,000 กม.' },
    ],
  },
];

export const VIDEOS = [
  { car: 'porta', view: 'porta', t: 'หนึ่งวันทดลองขับ PORTA EV ทำอะไรบ้าง', from: 'TikTok', href: 'https://www.tiktok.com/@wuling_chonburi/video/7683417035094658312' },
  { car: 'porta', view: 'porta', t: 'ชวนมาทดลองขับ PORTA EV', from: 'YouTube', href: 'https://www.youtube.com/watch?v=yY8Swqy2udI' },
  { car: 'porta', view: 'porta', t: 'ส่งมอบ PORTA EV 3 คัน ให้ลูกค้าธุรกิจ', from: 'YouTube', href: 'https://www.youtube.com/watch?v=_0q5LvHvzTw' },
];
export const REAL = [
  ['i_porta-loading-1', 'PORTA EV ขึ้นของหน้าคลังสินค้า'],
  ['i_porta-loading-2', 'สินค้าเต็มห้องบรรทุก'],
  ['i_porta-loading-4', 'จัดเรียงลังน้ำและกล่องสินค้า'],
];
export const DEALER = { tel: '082-324-7915', telHref: 'tel:0823247915', line: 'https://lin.ee/ZSQFaMd', map: 'https://maps.app.goo.gl/96HHoHDMUTiYHAwF7', addr: 'ถนนบายพาส ชลบุรี ตำบลนาป่า อำเภอเมืองชลบุรี จังหวัดชลบุรี 20000', hours: 'เปิดทุกวัน 08:30–17:00 น.', fb: 'https://www.facebook.com/Wulingevchonburi', tt: 'https://www.tiktok.com/@wuling_chonburi', yt: 'https://www.youtube.com/@WULINGChonburiJTGROUP' };
