/* ================================================================
   暖爪學堂｜台灣動物保護知識網 Data Layer & LocalStorage Store
   All public interactions sync live with the Admin Analytics Dashboard
   ================================================================ */

(function () {
  const STORAGE_KEY = "pawguard_taiwan_store_v1";

  const CATEGORIES = [
    {
      id: "law",
      name: "法規與權益",
      color: "terra",
      hex: "#C6623E",
      icon: "scale",
      desc: "認識台灣《動物保護法》、虐待通報與飼主責任義務。"
    },
    {
      id: "care",
      name: "照護與健康",
      color: "forest",
      hex: "#1E4A3A",
      icon: "heart-pulse",
      desc: "犬貓營養、疫苗驅蟲、TNR 絕育與特寵飼養照護要點。"
    },
    {
      id: "wildlife",
      name: "野生動物保育",
      color: "sky",
      hex: "#2F6F8F",
      icon: "trees",
      desc: "石虎、穿山甲、綠蠵龜與黑面琵鷺的生態與救傷指引。"
    },
    {
      id: "adoption",
      name: "領養與認養",
      color: "amber",
      hex: "#D98E2B",
      icon: "home",
      desc: "以領養代替購買，從認養前評估到毛孩適應新家。"
    },
    {
      id: "volunteer",
      name: "志工與行動",
      color: "sage",
      hex: "#3B735C",
      icon: "users",
      desc: "收容所志工、淨灘減塑與日常友善動物的公民實踐。"
    }
  ];

  const COUNTIES = ["台北市", "新北市", "台中市", "台南市", "高雄市", "花蓮縣"];

  const PHOTO_LIBRARY = [
    { label: "黃金獵犬（陽光草地）", path: "images/hero-dog.jpg" },
    { label: "台灣石虎（真實野生攝影）", path: "images/leopard-cat.jpg" },
    { label: "台灣穿山甲（真實野生攝影）", path: "images/pangolin.jpg" },
    { label: "綠蠵龜（真實水下攝影）", path: "images/sea-turtle.jpg" },
    { label: "黑面琵鷺（真實生態攝影）", path: "images/spoonbill.jpg" },
    { label: "黃嘴角鴞（真實猛禽攝影）", path: "images/scops-owl.jpg" },
    { label: "台灣獼猴（真實生態攝影）", path: "images/formosan-macaque.jpg" },
    { label: "台灣藍鵲（真實生態攝影）", path: "images/blue-magpie.jpg" },
    { label: "梅花鹿（真實生態攝影）", path: "images/sika-deer.jpg" },
    { label: "兔寶照護", path: "images/rabbit-care.jpg" },
    { label: "收容犬隻互動", path: "images/dog-shelter.jpg" },
    { label: "犬隻散步訓練", path: "images/dog-walk.jpg" },
    { label: "居家犬隻照護", path: "images/dog-care.jpg" },
    { label: "居家貓咪照護", path: "images/cat-care.jpg" },
    { label: "街貓 TNR 照護", path: "images/cat-tnr.jpg" }
  ];

  const INITIAL_ARTICLES = [
    {
      id: "art-1",
      title: "台灣《動物保護法》核心重點：飼主責任與虐待通報罰則一次看懂",
      category: "法規與權益",
      author: "林柏叡（動保法務講師）",
      date: "2026-12-18",
      readTime: "6 分鐘",
      image: "images/dog-walk.jpg",
      status: "published",
      views: 4820,
      likes: 412,
      bookmarks: 186,
      excerpt: "棄養、未植入晶片、未牽繩或虐待動物會面臨哪些法律責任？本文用淺顯易懂的條列整理，幫助每位民眾掌握守護動物的法律工具。",
      content: `
        <p>台灣的《動物保護法》旨在尊重動物生命、保護動物福利，並明確規範飼主責任與社會各界的義務。無論您是毛孩家長，或在日常中遇見需要協助的動物，了解基本法規都能讓救援更有效率。</p>
        <h3>一、飼主的五大法定責任</h3>
        <ul>
          <li><strong>晶片登記與寵物登記：</strong>犬貓依規定應完成植入晶片及寵物登記，防止走失並杜絕棄養。</li>
          <li><strong>絕育或免絕育申報：</strong>家犬與家貓原則上須完成絕育，避免不當繁殖造成流浪問題。</li>
          <li><strong>適當飼養環境與醫療：</strong>須提供充足食物、乾淨飲水、遮蔽空間及必要醫療照顧。</li>
          <li><strong>外出防護措施：</strong>犬隻外出應由 7 歲以上人士伴同，並採取適當防護（如牽繩或提籠）。</li>
          <li><strong>禁止任意棄養：</strong>惡意棄養動物最高可處新台幣 15 萬元以下罰鍰。</li>
        </ul>
        <h3>二、遭遇虐待或不當飼養如何通報？</h3>
        <p>發現疑似虐待、重傷或緊急危難案件時，請立刻撥打 <strong>1959 全國動物保護專線</strong>，或於本平台「通報與協尋」填寫紀錄。通報時請盡可能保留清楚的<strong>時間、地點、行為影片或照片</strong>，並以自身安全為最高原則。</p>
      `
    },
    {
      id: "art-2",
      title: "淺山精靈的回家路：認識台灣石虎與友善農作共存計畫",
      category: "野生動物保育",
      author: "陳妍希（生態研究員）",
      date: "2026-12-15",
      readTime: "8 分鐘",
      image: "images/leopard-cat.jpg",
      status: "published",
      views: 6290,
      likes: 684,
      bookmarks: 321,
      excerpt: "全台野生石虎族群估計不到 500 隻，棲地破碎化、路殺與毒餌是三大生存危機。從石虎標章農產品到生態廊道，每個人都能參與保育。",
      content: `
        <p>石虎（<em>Prionailurus bengalensis</em>）是台灣唯一現存的原生貓科動物，主要分布於苗栗、台中與南投等地的淺山丘陵。牠們的額頭有兩條明顯白線、耳後有白斑，與一般虎斑家貓截然不同。</p>
        <h3>石虎面臨的三大威脅</h3>
        <ul>
          <li><strong>棲地破碎與開發：</strong>淺山農地與住宅交錯，使石虎活動範圍不斷縮小。</li>
          <li><strong>道路路殺風險：</strong>夜間穿越省道與縣道時，容易因車速過快發生撞擊。</li>
          <li><strong>農藥、老鼠藥與遊蕩犬貓衝突：</strong>二次中毒及疾病傳染嚴重威脅幼獸存活率。</li>
        </ul>
        <h3>一般民眾可以怎麼做？</h3>
        <p>行經石虎出沒路段（如苗 140 縣道、台 3 線部分路段）請減速慢行；支持採用「友善石虎農作」標章的在地水果與稻米；並將家犬家貓妥善管理於室內，減少野生動物干擾。</p>
      `
    },
    {
      id: "art-3",
      title: "台灣穿山甲夜間救傷守則：遇到捲成球的小盔甲怎麼辦？",
      category: "野生動物保育",
      author: "張宇翔（野動救傷志工）",
      date: "2026-12-11",
      readTime: "5 分鐘",
      image: "images/pangolin.jpg",
      status: "published",
      views: 5140,
      likes: 538,
      bookmarks: 244,
      excerpt: "台灣是全球穿山甲密度最高的棲地之一，但每年仍有大量穿山甲因犬隻攻擊或路殺送醫。記住「不餵食、少驚擾、速通報」三原則。",
      content: `
        <p>台灣穿山甲（<em>Manis pentadactyla pentadactyla</em>）以螞蟻與白蟻為食，身上覆蓋堅硬角質鱗片。遇到威脅時牠們會立刻捲曲成球，這雖然能防禦自然界天敵，卻難以抵擋現代車輛與犬群。</p>
        <h3>發現受傷或迷途穿山甲的處理步驟</h3>
        <ul>
          <li><strong>切勿強行扳開：</strong>穿山甲受驚會緊緊捲縮，強行拉開可能造成骨折與緊迫。</li>
          <li><strong>保持安靜與避光：</strong>可使用厚紙箱鋪上乾淨毛巾暫時遮蔽，但請避免圍觀拍照與閃光燈。</li>
          <li><strong>禁止餵食牛奶或食物：</strong>穿山甲腸胃極為特殊，錯誤餵食會導致嚴重腹瀉甚至致命。</li>
          <li><strong>立即聯繫專業單位：</strong>撥打 1959 或所在縣市農業局／特生中心急救站專線。</li>
        </ul>
      `
    },
    {
      id: "art-4",
      title: "犬貓 TNR 科學解析：捕捉、絕育、回置如何友善控管街頭數量？",
      category: "照護與健康",
      author: "黃詩涵（獸醫師）",
      date: "2026-12-09",
      readTime: "7 分鐘",
      image: "images/cat-tnr.jpg",
      status: "published",
      views: 3980,
      likes: 345,
      bookmarks: 162,
      excerpt: "街貓「左耳剪一角、右耳剪一角」代表什麼意思？了解 TNR（誘捕、絕育、回置）與後續 TNVR 的執行細節與動物福利平衡。",
      content: `
        <p>TNR 代表 <strong>Trap（誘捕）、Neuter（絕育）、Return（回置）</strong>，若加上施打狂犬病疫苗則稱為 TNVR。這是透過人道且具科學依據的方法，逐步降低流浪犬貓族群繁殖率與社區發情噪音衝突。</p>
        <h3>如何辨識已完成絕育的街貓？</h3>
        <p>獸醫師會在麻醉絕育時將貓咪的耳尖平剪一小角做為標記，國際與台灣多數協會慣例為<strong>「男左女右」</strong>（公貓剪左耳、母貓剪右耳），讓其他愛心民眾與動保人員一眼辨識，避免重複誘捕造成緊迫。</p>
        <h3>乾淨餵食與環境衛生一樣重要</h3>
        <p>執行 TNVR 的社區若能搭配定時定量、當餐收碗的「乾淨餵食」，不僅能減少環境髒亂與鄰里誤解，也能更容易觀察街貓健康狀況與新進個體。</p>
      `
    },
    {
      id: "art-5",
      title: "大海裡的長途旅人：綠蠵龜擱淺救援與減塑行動指南",
      category: "野生動物保育",
      author: "周庭羽（海洋保育講師）",
      date: "2026-12-04",
      readTime: "6 分鐘",
      image: "images/sea-turtle.jpg",
      status: "published",
      views: 4470,
      likes: 492,
      bookmarks: 215,
      excerpt: "浮在海面上的塑膠袋常被綠蠵龜誤認為水母。除了日常減塑，當你在海邊發現擱淺海龜時，正確的保濕與通報步驟能救牠一命。",
      content: `
        <p>台灣的小琉球、蘭嶼與澎湖周邊海域，是保育類綠蠵龜（<em>Chelonia mydas</em>）重要的覓食與產卵棲地。然而海洋廢棄物、廢棄漁網與船隻螺旋槳，每年都造成數百起海龜擱淺事件。</p>
        <h3>海邊發現擱淺海龜的「三要三不」</h3>
        <ul>
          <li><strong>要通報：</strong>立即撥打海巡署 <strong>118</strong> 專線，說明地點、潮汐與海龜狀態。</li>
          <li><strong>要保濕與遮陽：</strong>可使用濕毛巾覆蓋龜殼（切勿蓋住鼻孔），避免陽光曝曬脫水。</li>
          <li><strong>不要推回海裡：</strong>虛弱或肺部感染的海龜強行推回海裡可能直接溺水。</li>
          <li><strong>不要拉扯四肢或移除藤壺：</strong>錯誤施力會撕裂皮膚造成致命感染。</li>
        </ul>
      `
    },
    {
      id: "art-6",
      title: "認養前的 10 個靈魂拷問：準備好陪牠走過下一個 15 年了嗎？",
      category: "領養與認養",
      author: "吳佳蓉（收容所行為訓練師）",
      date: "2026-11-29",
      readTime: "5 分鐘",
      image: "images/dog-shelter.jpg",
      status: "published",
      views: 3620,
      likes: 319,
      bookmarks: 198,
      excerpt: "一時的喜歡很容易，長期的陪伴需要評估時間、居住空間、經濟預算與家人共識。這份檢核清單幫你安心迎接第一位毛家人。",
      content: `
        <p>每年有上萬隻犬貓進入公立動物之家與民間中途家庭等待一個家。在決定認養之前，理性評估生活條件，是給毛孩最溫柔的承諾。</p>
        <h3>核心評估清單</h3>
        <ul>
          <li><strong>同住者共識：</strong>房東是否允許飼養寵物？家人對毛髮過敏或照護分工是否達成一致？</li>
          <li><strong>每日時間投入：</strong>狗狗平均每天需要 1–2 次散步與互動；貓咪也需要陪伴遊戲與清潔砂盆。</li>
          <li><strong>醫療預備金：</strong>除日常飼料、預防針與驅蟲外，年老後的慢性病或急診可能花費數萬元。</li>
          <li><strong>3-3-3 適應期法則：</strong>前 3 天讓毛孩安靜觀察、前 3 週建立作息、前 3 個月建立深厚信任。</li>
        </ul>
      `
    },
    {
      id: "art-7",
      title: "貓咪居家照護全攻略：挑對貓砂、飲水與環境豐容減壓法",
      category: "照護與健康",
      author: "黃詩涵（獸醫師）",
      date: "2026-11-22",
      readTime: "6 分鐘",
      image: "images/cat-care.jpg",
      status: "published",
      views: 4190,
      likes: 376,
      bookmarks: 204,
      excerpt: "貓咪天生愛乾淨又容易緊張，懂得從垂直空間、藏身紙箱與流動飲水著手，就能顯著降低泌尿道疾病與行為焦慮。",
      content: `
        <p>現代室內貓平均壽命可達 15 至 18 歲，但壓力與飲水不足常引發自發性膀胱炎或慢性腎臟病。打造符合貓咪天性的居家環境，是最好的預防醫學。</p>
        <h3>三大關鍵配置</h3>
        <ul>
          <li><strong>貓砂盆 N+1 原則：</strong>家中若有 1 隻貓，建議擺放 2 個寬敞貓砂盆，並每天至少清理兩次。</li>
          <li><strong>提高飲水量：</strong>將水碗遠離食盆與砂盆擺放，並透過主食罐或流動飲水機提升喝水意願。</li>
          <li><strong>垂直領域與隱蔽處：</strong>設置窗邊跳台與貓窩，並做好穩固的防護網，防止貓咪墜樓發生意外。</li>
        </ul>
      `
    },
    {
      id: "art-8",
      title: "冬候鳥的台灣驛站：黑面琵鷺濕地保育與友善賞鳥禮儀",
      category: "野生動物保育",
      author: "鄭家明（濕地保育志工）",
      date: "2026-11-16",
      readTime: "5 分鐘",
      image: "images/spoonbill.jpg",
      status: "published",
      views: 2890,
      likes: 264,
      bookmarks: 118,
      excerpt: "每年秋冬，全球超過六成的黑面琵鷺會飛抵台南七股與嘉義布袋過冬。認識牠們可愛的湯匙嘴覓食法，也一起遵守賞鳥五不原則。",
      content: `
        <p>黑面琵鷺（<em>Platalea minor</em>）因扁平長喙形似湯匙而聞名。在台南七股、四草與嘉義螯鼓濕地，透過生態漁塭與民間團體長期合作，讓來台度冬族群數量屢創新高。</p>
        <h3>友善賞鳥守則</h3>
        <ul>
          <li>使用雙筒或單筒望遠鏡遠距離欣賞，不驚擾鳥群覓食與休息。</li>
          <li>關閉相機閃光燈，避免穿著過於鮮豔反光的衣物。</li>
          <li>不丟擲物品或發出尖銳聲響誘拍「起飛畫面」。</li>
          <li>垃圾全數帶走，共同維護魚塭與濕地清潔。</li>
        </ul>
      `
    },
    {
      id: "art-9",
      title: "兔子不是迷你犬貓！新手兔爸媽必懂的牧草飲食與醫療觀念",
      category: "照護與健康",
      author: "徐筱雯（特寵獸醫師）",
      date: "2026-11-10",
      readTime: "5 分鐘",
      image: "images/rabbit-care.jpg",
      status: "published",
      views: 2540,
      likes: 218,
      bookmarks: 139,
      excerpt: "別再只餵紅蘿蔔了！成年兔子的主食其實是無限量提摩西牧草，錯誤飲食容易造成牙齒過長與致命的腸胃停滯。",
      content: `
        <p>兔子屬於高度草食性且極易緊張的動物，在台灣是僅次於犬貓的常見伴侶動物，但因大眾常受卡通形象誤導，導致棄養與錯誤飼養案例層出不窮。</p>
        <h3>兔寶照護三大核心</h3>
        <ul>
          <li><strong>80% 無限量牧草：</strong>成兔主食為提摩西牧草，幫助磨牙並維持腸胃蠕動。</li>
          <li><strong>勿長期關鐵網籠：</strong>鐵網會導致腳底磨損發炎（足底皮膚炎），建議鋪設軟墊並每天放風。</li>
          <li><strong>尋找兔科專科獸醫：</strong>兔子的代謝與麻醉方式與犬貓完全不同，必須定期由專科醫師健檢與結紮。</li>
        </ul>
      `
    },
    {
      id: "art-10",
      title: "週末走進動物之家：成為稱職收容所志工的準備與行動指南",
      category: "志工與行動",
      author: "王映潔（動保教育企劃）",
      date: "2026-11-04",
      readTime: "4 分鐘",
      image: "images/hero-dog.jpg",
      status: "published",
      views: 3110,
      likes: 295,
      bookmarks: 152,
      excerpt: "除了捐款，陪伴犬隻散步社會化、協助拍攝清晰認養照、整理物資清單，都是能立即提升毛孩被看見機會的具體力量。",
      content: `
        <p>許多公立動物之家與民間中途都非常歡迎經過培訓的志工加入。穩定且具專業觀念的志工協助，能大幅提升收容動物的生活品質與出養率。</p>
        <h3>常見的志工服務類型</h3>
        <ul>
          <li><strong>散步與社會化陪伴：</strong>幫助害羞的狗狗練習親近人類與佩戴牽繩，更容易融入未來新家庭。</li>
          <li><strong>影像攝影與文案志工：</strong>一張陽光下充滿笑容的清晰照片，往往能讓毛孩提早數個月找到幸福。</li>
          <li><strong>教育宣導與社群擴散：</strong>協助轉發經查證的領養、走失協尋與正確法規資訊。</li>
        </ul>
      `
    }
  ];

  const INITIAL_ADOPTIONS = [
    {
      id: "pet-1",
      name: "柚子",
      species: "犬",
      breed: "柴犬",
      gender: "男生",
      age: "2 歲",
      county: "台北市",
      shelter: "台北市動物之家",
      status: "待領養",
      vaccinated: true,
      neutered: true,
      image: "images/adopt-shiba.jpg",
      story: "個性溫和愛散步，見人會微笑搖尾巴，會基本坐下與定點上廁所。"
    },
    {
      id: "pet-2",
      name: "布丁",
      species: "犬",
      breed: "威爾斯柯基",
      gender: "女生",
      age: "1.5 歲",
      county: "新北市",
      shelter: "板橋動物之家",
      status: "待領養",
      vaccinated: true,
      neutered: true,
      image: "images/adopt-corgi.jpg",
      story: "親人又聰明的短腿小女孩，喜歡追軟球，適合有規律作息的家庭。"
    },
    {
      id: "pet-3",
      name: "麻糬",
      species: "貓",
      breed: "米克斯",
      gender: "女生",
      age: "1 歲",
      county: "台中市",
      shelter: "台中市動物之家",
      status: "待領養",
      vaccinated: true,
      neutered: true,
      image: "images/adopt-cat-1.jpg",
      story: "剛開始會有點害羞，熟悉後非常愛撒嬌討摸，喜歡在窗邊曬太陽。"
    },
    {
      id: "pet-4",
      name: "阿福",
      species: "犬",
      breed: "米格魯",
      gender: "男生",
      age: "3 歲",
      county: "台南市",
      shelter: "台南市灣裡動物之家",
      status: "預約中",
      vaccinated: true,
      neutered: true,
      image: "images/adopt-beagle.jpg",
      story: "嗅覺超靈敏的快樂大男孩，跟其他狗狗相處融洽，吃貨一枚！"
    },
    {
      id: "pet-5",
      name: "奶茶",
      species: "貓",
      breed: "米克斯",
      gender: "男生",
      age: "8 個月",
      county: "高雄市",
      shelter: "高雄市壽山動物之家",
      status: "待領養",
      vaccinated: true,
      neutered: true,
      image: "images/adopt-cat-2.jpg",
      story: "活潑愛玩逗貓棒，會使用礦砂與豆腐砂，對聲音適應力佳。"
    },
    {
      id: "pet-6",
      name: "棉花",
      species: "犬",
      breed: "薩摩耶",
      gender: "女生",
      age: "2.5 歲",
      county: "花蓮縣",
      shelter: "花蓮縣狗貓躍動園區",
      status: "待領養",
      vaccinated: true,
      neutered: true,
      image: "images/adopt-samoyed.jpg",
      story: "有著療癒系笑容的天使犬，需要定期梳毛與涼爽室內環境。"
    },
    {
      id: "pet-7",
      name: "黑糖",
      species: "犬",
      breed: "臘腸犬",
      gender: "男生",
      age: "4 歲",
      county: "台北市",
      shelter: "台北市動物之家",
      status: "已領養",
      vaccinated: true,
      neutered: true,
      image: "images/adopt-dachshund.jpg",
      story: "穩重溫柔的熟齡紳士，已順利找到溫暖新家，展開幸福退休生活！"
    },
    {
      id: "pet-8",
      name: "芝麻",
      species: "貓",
      breed: "米克斯",
      gender: "女生",
      age: "10 個月",
      county: "新北市",
      shelter: "新店動物之家",
      status: "待領養",
      vaccinated: true,
      neutered: true,
      image: "images/adopt-cat-3.jpg",
      story: "好奇心滿滿的小探險家，喜歡窩在毯子裡發出呼嚕聲。"
    }
  ];

  const INITIAL_REPORTS = [
    { id: "R-2026-101", date: "2026-12-23", county: "台中市", type: "受傷野生動物", urgency: "高", location: "霧峰區桐林產業道路旁", reporter: "林小姐", phone: "0912-345-678", desc: "發現一隻受傷的黃嘴角鴞停在路邊水溝旁，疑似碰撞護欄無法飛行。", status: "待處理", note: "已通知台中野生動物保育學會值班人員" },
    { id: "R-2026-102", date: "2026-12-22", county: "新北市", type: "疑似不當飼養", urgency: "高", location: "板橋區文化路二段巷弄", reporter: "陳先生", phone: "0928-112-304", desc: "陽台長期拴養大型犬，連續三日未見飲水與遮蔽雨棚，夜間頻繁哀鳴。", status: "處理中", note: "動保處稽查員排定 12/24 上午現場訪視" },
    { id: "R-2026-103", date: "2026-12-21", county: "台南市", type: "走失協尋", urgency: "中", location: "安平區觀夕平台附近", reporter: "張小姐", phone: "0933-801-225", desc: "黃白米克斯犬（戴紅色項圈，有植入晶片），於晚間散步受鞭炮驚嚇跑離。", status: "處理中", note: "已協助轉貼至台南協尋平台" },
    { id: "R-2026-104", date: "2026-12-20", county: "高雄市", type: "流浪犬貓通報", urgency: "低", location: "鼓山區哈瑪星公園", reporter: "周先生", phone: "0955-221-890", desc: "近期新增 3 隻未剪耳幼貓於涼亭附近活動，希望能安排 TNVR 評估。", status: "已結案", note: "志工團隊已於 12/22 完成誘捕與絕育安排" },
    { id: "R-2026-105", date: "2026-12-19", county: "花蓮縣", type: "受傷野生動物", urgency: "高", location: "壽豐鄉台 11 線海邊", reporter: "王小姐", phone: "0972-641-009", desc: "退潮沙灘上發現一隻綠蠵龜，右前肢疑似纏繞廢棄漁網。", status: "已結案", note: "海巡 118 已接手送往海洋生物救傷中心" },
    { id: "R-2026-106", date: "2026-12-18", county: "台北市", type: "疑似不當飼養", urgency: "中", location: "文山區木柵路三段", reporter: "許先生", phone: "0911-903-441", desc: "店家門口長時間放置小型鐵籠飼養兔隻，缺乏遮陽且環境髒亂。", status: "處理中", note: "已發文要求限期改善並進行飼主衛教" },
    { id: "R-2026-107", date: "2026-12-17", county: "台中市", type: "受傷野生動物", urgency: "高", location: "大肚區華南路山坡", reporter: "吳先生", phone: "0963-502-118", desc: "夜間騎車發現捲縮的穿山甲，鱗片有輕微擦傷。", status: "已結案", note: "救傷隊順利接回觀察，狀況穩定" },
    { id: "R-2026-108", date: "2026-12-15", county: "台北市", type: "流浪犬貓通報", urgency: "低", location: "大安區和平東路公園", reporter: "鄭小姐", phone: "0988-204-552", desc: "公園角落有一隻未剪耳虎斑貓，個性親人，建議協助評估掃晶片。", status: "已結案", note: "掃描確認有晶片，已成功聯繫飼主帶回" },
    { id: "R-2026-109", date: "2026-12-14", county: "新北市", type: "受傷野生動物", urgency: "中", location: "淡水區忠寮里步道", reporter: "謝小姐", phone: "0921-776-309", desc: "台灣藍鵲幼鳥落巢，周圍未見親鳥且有貓群靠近。", status: "待處理", note: "等待當地野鳥學會志工電話確認位置" },
    { id: "R-2026-110", date: "2026-12-12", county: "高雄市", type: "走失協尋", urgency: "中", location: "左營區蓮池潭步道", reporter: "劉先生", phone: "0937-118-994", desc: "黑褐色臘腸犬走失，個性膽小怕生，請勿大聲追逐。", status: "已結案", note: "熱心民眾通報後已順利團聚" },
    { id: "R-2026-111", date: "2026-12-10", county: "台南市", type: "流浪犬貓通報", urgency: "低", location: "七股區魚塭堤防", reporter: "黃小姐", phone: "0919-442-670", desc: "發現遊蕩犬群進入黑面琵鷺保護區邊緣，建議增設巡護與圍離宣導。", status: "處理中", note: "已轉知生態保育科評估友善圍網措施" },
    { id: "R-2026-112", date: "2026-12-08", county: "花蓮縣", type: "走失協尋", urgency: "中", location: "吉安鄉慶修院附近", reporter: "蔡先生", phone: "0926-883-102", desc: "白色薩摩耶走失，胸背帶為深藍色。", status: "待處理", note: "待核實附近監視器畫面" }
  ];

  const QUIZ_QUESTIONS = [
    {
      category: "法規與權益",
      q: "在台灣發現疑似虐待動物或急難傷病案件時，應該撥打哪一支全國 24 小時免付費動物保護專線？",
      options: ["1959", "1999", "165", "113"],
      answer: 0,
      explain: "農業部建置的「1959」為全國統一 24 小時免費動物保護專線，會自動轉接所在縣市動保處處理。"
    },
    {
      category: "野生動物保育",
      q: "如果在郊區道路發現捲曲成一球的受傷台灣穿山甲，下列哪一種處置最正確？",
      options: [
        "先強行扳開確認受傷位置",
        "餵食溫牛奶補充體力",
        "保持安靜避光，以厚紙箱暫時遮蔽並通報專業單位",
        "用閃光燈近距離拍完再放回樹叢"
      ],
      answer: 2,
      explain: "穿山甲極易受緊迫且腸胃無法消化牛奶，切勿強行扳開或餵食，應降低干擾並交由專業救傷人員處理。"
    },
    {
      category: "照護與健康",
      q: "街貓的耳尖被平剪一小角（俗稱剪耳），在台灣多數 TNVR 實務上代表什麼意義？",
      options: [
        "貓咪在爭地盤時打架受傷",
        "已完成絕育手術的辨識標記（通常公左母右）",
        "患有傳染性耳疥蟲",
        "屬於特定飼主的記號"
      ],
      answer: 1,
      explain: "「剪耳」是國際與台灣通用的絕育標記，一般慣例為「男左女右」，能避免已經絕育的街貓遭到重複誘捕。"
    },
    {
      category: "野生動物保育",
      q: "在海邊遇到擱淺但仍有呼吸的綠蠵龜，以下哪一個動作「絕對不能做」？",
      options: [
        "撥打海巡署 118 專線通報",
        "用濕毛巾覆蓋龜殼保持濕潤（避開鼻孔）",
        "盡力遮陽減少熱緊迫",
        "直接將海龜推回海裡讓牠游走"
      ],
      answer: 3,
      explain: "擱淺海龜通常已處於虛弱或肺部感染狀態，貿然推回海裡極易導致溺水，務必等專業海保救援人員到場。"
    },
    {
      category: "領養與認養",
      q: "領養毛孩適應新家的「3-3-3 法則」中，大約需要多久時間毛孩才能與家人建立穩固的信任感？",
      options: ["3 天", "3 週", "3 個月", "3 年"],
      answer: 2,
      explain: "「3-3-3 法則」指前 3 天減壓觀察、前 3 週建立日常作息、前 3 個月逐步產生深厚安全感與信任。"
    },
    {
      category: "照護與健康",
      q: "成年伴侶兔的主食應該以哪一種食物佔比最高（約 80%）？",
      options: ["紅蘿蔔與蘋果", "無限量提摩西牧草", "燕麥與穀物飼料", "高麗菜葉"],
      answer: 1,
      explain: "成年兔子的主食是高纖維的提摩西牧草，能幫助持續磨牙並預防致命的腸胃停滯問題。"
    },
    {
      category: "法規與權益",
      q: "依台灣《動物保護法》規定，飼主帶犬隻進出公共場所應採取適當防護措施，否則將面臨罰鍰。此項規範主要目的是？",
      options: [
        "減少寵物毛髮掉落",
        "保護犬隻避免車禍、衝突並維護公共安全",
        "限制特定品種進入公園",
        "提高寵物美容產業收入"
      ],
      answer: 1,
      explain: "正確使用牽繩與提籠，不僅避免路人驚嚇，更能保護愛犬不致突發衝撞車陣或誤食毒餌。"
    },
    {
      category: "志工與行動",
      q: "參加冬候鳥黑面琵鷺賞鳥活動時，下列哪種行為符合友善賞鳥倫理？",
      options: [
        "大聲拍手讓鳥群起飛以便拍照",
        "用望遠鏡保持適當距離安靜觀察",
        "丟擲麵包屑吸引黑面琵鷺靠近",
        "開啟強力閃光燈進行夜間補光"
      ],
      answer: 1,
      explain: "保持距離、不驚擾、不誘拍、不餵食、不開閃光燈，才是守護冬候鳥安心過冬的最佳行動。"
    }
  ];

  // Deterministic pseudo-random helper so seeded analytics stay realistic & consistent
  function seeded(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function buildSeededDailyMetrics() {
    const rows = [];
    const today = new Date("2026-12-23T00:00:00");
    const catWeights = {
      "法規與權益": 0.21,
      "照護與健康": 0.24,
      "野生動物保育": 0.29,
      "領養與認養": 0.16,
      "志工與行動": 0.10
    };
    const countyWeights = {
      "台北市": 0.23,
      "新北市": 0.22,
      "台中市": 0.19,
      "台南市": 0.13,
      "高雄市": 0.15,
      "花蓮縣": 0.08
    };

    for (let i = 89; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const dow = d.getDay();
      const isWeekend = dow === 0 || dow === 6;
      const baseGrowth = 1 + (90 - i) * 0.0055; // upward organic growth trend
      const weekendFactor = isWeekend ? 1.24 : 1.0;

      CATEGORIES.forEach((cat, cIdx) => {
        COUNTIES.forEach((county, rIdx) => {
          const r = seeded(i * 101 + cIdx * 17 + rIdx * 7);
          const factor = baseGrowth * weekendFactor * catWeights[cat.name] * countyWeights[county];
          const views = Math.max(4, Math.round(factor * (560 + r * 280)));
          const bookmarks = Math.max(0, Math.round(views * (0.04 + r * 0.03)));
          const likes = Math.max(1, Math.round(views * (0.08 + r * 0.04)));
          const reports = r > 0.89 ? Math.round(1 + seeded(i + rIdx) * 1.5) : 0;
          const adoptions = r > 0.92 && cat.name === "領養與認養" ? 1 : (r > 0.965 ? 1 : 0);
          rows.push({ date: dateStr, category: cat.name, county, views, bookmarks, likes, reports, adoptions });
        });
      });
    }
    return rows;
  }

  function buildSeededHeatmap() {
    // 7 days (0=週一..6=週日) × 6 time slots
    const slots = ["00–04", "04–08", "08–12", "12–16", "16–20", "20–24"];
    const days = ["週一", "週二", "週三", "週四", "週五", "週六", "週日"];
    const base = [
      [14, 22, 68, 76, 88, 94], // Mon
      [12, 24, 72, 74, 84, 92], // Tue
      [16, 26, 75, 79, 91, 98], // Wed
      [13, 21, 70, 77, 86, 95], // Thu
      [18, 25, 74, 81, 96, 108], // Fri
      [24, 34, 88, 112, 118, 104], // Sat
      [22, 30, 84, 109, 115, 96]  // Sun
    ];
    const data = [];
    for (let y = 0; y < days.length; y++) {
      for (let x = 0; x < slots.length; x++) {
        data.push([x, y, base[y][x]]);
      }
    }
    return { slots, days, data };
  }

  function createDefaultStore() {
    return {
      version: 1,
      announcement: "動保緊急通報專線 1959 全台 24 小時免費服務｜遇到受傷野生動物請保持距離、勿隨意餵食。",
      articles: INITIAL_ARTICLES,
      adoptions: INITIAL_ADOPTIONS,
      reports: INITIAL_REPORTS,
      bookmarks: ["art-2", "art-1"],
      likedArticles: [],
      quizStats: {
        "法規與權益": { attempts: 184, correct: 151 },
        "照護與健康": { attempts: 212, correct: 168 },
        "野生動物保育": { attempts: 256, correct: 224 },
        "領養與認養": { attempts: 148, correct: 112 },
        "志工與行動": { attempts: 126, correct: 109 }
      },
      quizHistory: [
        { date: "2026-12-22", score: 88, total: 8 },
        { date: "2026-12-21", score: 75, total: 8 }
      ],
      dailyMetrics: buildSeededDailyMetrics(),
      heatmap: buildSeededHeatmap(),
      adminAuthenticated: false
    };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createDefaultStore();
        saveStore(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.articles)) {
        const fresh = createDefaultStore();
        saveStore(fresh);
        return fresh;
      }
      return parsed;
    } catch (err) {
      console.warn("Store load failed, using defaults:", err);
      return createDefaultStore();
    }
  }

  function saveStore(store) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (err) {
      console.warn("Store save failed:", err);
    }
  }

  function resetStore() {
    const fresh = createDefaultStore();
    saveStore(fresh);
    return fresh;
  }

  function recordMetricEvent(category, county, delta) {
    const store = window.PawStore;
    const today = "2026-12-23";
    const targetCounty = county || "台北市";
    let row = store.dailyMetrics.find(
      (r) => r.date === today && r.category === category && r.county === targetCounty
    );
    if (!row) {
      row = { date: today, category, county: targetCounty, views: 0, bookmarks: 0, likes: 0, reports: 0, adoptions: 0 };
      store.dailyMetrics.push(row);
    }
    row.views += delta.views || 0;
    row.bookmarks += delta.bookmarks || 0;
    row.likes += delta.likes || 0;
    row.reports += delta.reports || 0;
    row.adoptions += delta.adoptions || 0;
    saveStore(store);
  }

  window.PAW_CONFIG = {
    CATEGORIES,
    COUNTIES,
    PHOTO_LIBRARY,
    QUIZ_QUESTIONS
  };
  window.PawStore = loadStore();
  window.PawDB = {
    save: () => saveStore(window.PawStore),
    reset: () => {
      window.PawStore = resetStore();
      return window.PawStore;
    },
    recordMetricEvent
  };
})();
