const roles = {
  student:{label:"Học sinh", short:"HS", links:[
    ["overview","🧭","Tổng quan hải trình"],
    ["lessons","📜","Kho bài học (2018/2025)"],
    ["practice","🪙","Luyện tập kho báu"],
    ["maps","🗺️","Bản đồ & Quả cầu 3D"],
    ["layers","🧩","Lớp chồng bản đồ"],
    ["submissions","📝","Nộp bài & Phản hồi"],
    ["ai","🤖","AI trợ giảng"],
    ["notifications","🔔","Thông báo"],
    ["settings","⚙️","Cài đặt"],
    ["profile","👤","Hồ sơ cá nhân"]
  ]},
  teacher:{label:"Giáo viên", short:"GV", links:[
    ["overview","☸️","Tổng quan giảng dạy"],
    ["lessons","📜","Bài giảng THPT"],
    ["classes","👥","Quản lý lớp học"],
    ["regions","📍","Vùng & địa danh"],
    ["mapbuild","🧩","Dựng bản đồ & lớp"],
    ["questions","📝","Ngân hàng câu hỏi"],
    ["reports","📊","Chấm điểm & Tiến độ"],
    ["ai","🤖","AI hỗ trợ giáo viên"],
    ["notifications","🔔","Thông báo"],
    ["settings","⚙️","Cài đặt"],
    ["profile","👤","Hồ sơ cá nhân"]
  ]},
  admin:{label:"Quản trị viên", short:"AD", links:[
    ["overview","🛡️","Trung tâm quản trị"],
    ["users","👥","Quản lý người dùng"],
    ["lessons","📜","Quản lý nội dung"],
    ["system","⚙️","Quản lý hệ thống"],
    ["security","🔒","Bảo mật & Phân quyền"],
    ["notifications","🔔","Thông báo"],
    ["settings","⚙️","Cài đặt giao diện"],
    ["profile","👤","Hồ sơ cá nhân"]
  ]},
  guest:{label:"Khách", short:"KH", links:[
    ["overview","🧭","Trang khám phá"],
    ["lessons","📜","Bài học công khai"],
    ["maps","🗺️","Bản đồ & Quả cầu 3D"],
    ["profile","👤","Tài khoản"]
  ]}
};

const NAV = Object.fromEntries(Object.entries(roles).map(([r, cfg]) => [
  r,
  cfg.links.map(([id, icon, label]) => [(typeof PAGE_FILES !== "undefined" && PAGE_FILES[r] && PAGE_FILES[r][id]) || (id + ".html"), icon, label])
]));

let users = safeGet("geoatlas_users", null) || [
  {username:"student", password:"123456", name:"Nguyễn Minh Anh", email:"anh.nm11a1@geoatlas.edu.vn", className:"11A1", role:"student", active:true},
  {username:"teacher", password:"123456", name:"Cô Nguyễn Thu Hà", email:"ha.nt@geoatlas.edu.vn", role:"teacher", active:true},
  {username:"admin", password:"123456", name:"Quản trị viên", email:"admin@geoatlas.edu.vn", role:"admin", active:true}
];
let currentUser = null;
let currentPage = "overview";

/* =================== DỮ LIỆU BÀI HỌC GDPT 2018 & THÔNG TƯ 17/2025 =================== */
let lessons = [
  // LỚP 10
  {grade:10, stage:"Chặng 1", title:"Sử dụng bản đồ trong học tập & đời sống", topic:"Bản đồ học", icon:"🧭",
   desc:"Các phương pháp biểu hiện đối tượng địa lí (kí hiệu, đường chuyển động, chấm điểm, khoanh vùng, bản đồ-biểu đồ) và ứng dụng GPS, bản đồ số.",
   summary:"• 5 phương pháp biểu hiện phổ biến trên bản đồ: kí hiệu, kí hiệu đường chuyển động, chấm điểm, khoanh vùng và bản đồ - biểu đồ.\n• Sử dụng bản đồ cần chú ý tỉ lệ bản đồ, hệ thống kinh vĩ tuyến, bảng chú giải.\n• Hệ thống định vị toàn cầu (GPS) và bản đồ số giúp xác định vị trí, dẫn đường và quản lí không gian hiệu quả."},
  {grade:10, stage:"Chặng 2", title:"Trái Đất & các chuyển động của Trái Đất", topic:"Địa lí tự nhiên", icon:"🌍",
   desc:"Chuyển động tự quay quanh trục (ngày đêm, giờ trên Trái Đất, lực Côriôlit) và chuyển động quanh Mặt Trời (các mùa, ngày đêm dài ngắn).",
   summary:"• Tự quay quanh trục (Tây → Đông): sinh ra luân phiên ngày đêm, giờ địa phương/múi giờ (24 múi giờ, Việt Nam thuộc múi giờ số 7) và lực Côriôlit làm lệch hướng chuyển động.\n• Quay quanh Mặt Trời (trục nghiêng 66°33'): tạo nên 4 mùa rõ rệt ở vùng ôn đới và hiện tượng ngày đêm dài ngắn theo mùa, theo vĩ độ."},
  {grade:10, stage:"Chặng 3", title:"Thạch quyển, nội lực & ngoại lực", topic:"Địa lí tự nhiên", icon:"🌋",
   desc:"Cấu trúc vỏ Trái Đất, thuyết kiến tạo mảng, tác động của nội lực (nâng lên, hạ xuống, uốn nếp, đứt gãy) và ngoại lực (phong hóa, bóc mòn, bồi tụ).",
   summary:"• Thạch quyển gồm vỏ Trái Đất và phần trên của lớp Manti; gồm các mảng kiến tạo lớn dịch chuyển trên lớp quánh dẻo.\n• Nội lực (nguồn gốc bên trong) tạo ra các dạng địa hình lớn (núi, cao nguyên, vực sâu) qua vận động kiến tạo.\n• Ngoại lực (năng lượng Mặt Trời) phá hủy, san bằng địa hình qua 4 quá trình: phong hóa, bóc mòn, vận chuyển và bồi tụ."},
  {grade:10, stage:"Chặng 4", title:"Khí quyển, các yếu tố khí hậu & đới khí hậu", topic:"Địa lí tự nhiên", icon:"🌪️",
   desc:"Cấu trúc khí quyển, bức xạ Mặt Trời, nhiệt độ không khí, khí áp, gió, mưa và sự phân bố các đới khí hậu trên Trái Đất.",
   summary:"• Nhiệt độ giảm theo vĩ độ, giảm theo độ cao (lên cao 100m giảm ~0,6°C) và chịu ảnh hưởng của lục địa - đại dương.\n• Các đai khí áp cao - thấp phân bố xen kẽ từ Xích đạo về cực, sinh ra gió Tín phong, gió Tây ôn đới, gió Đông cực.\n• Lượng mưa phụ thuộc khí áp, frông, gió, dòng biển và địa hình."},
  {grade:10, stage:"Chặng 5", title:"Thủy quyển: Nước trên lục địa & Biển, đại dương", topic:"Địa lí tự nhiên", icon:"🌊",
   desc:"Vòng tuần hoàn nước, nhân tố ảnh hưởng chế độ nước sông, nước ngầm, băng hà; sóng, thủy triều và dòng biển.",
   summary:"• Chế độ nước sông phụ thuộc chế độ mưa, băng tuyết tan, nước ngầm và đặc điểm địa thế, thực vật, hồ đầm.\n• Sóng biển chủ yếu do gió; thủy triều do sức hút của Mặt Trăng và Mặt Trời (triều cường ngày trăng tròn/không trăng, triều kém ngày trăng khuyết).\n• Dòng biển nóng và lạnh ảnh hưởng mạnh đến khí hậu vùng ven bờ."},
  {grade:10, stage:"Chặng 6", title:"Sinh quyển & các quy luật địa lí", topic:"Địa lí tự nhiên", icon:"🌿",
   desc:"Khái niệm sinh quyển, nhân tố ảnh hưởng đến sự phân bố sinh vật, quy luật thống nhất hoàn chỉnh, địa đới và phi địa đới.",
   summary:"• Sinh vật chịu tác động của khí hậu (nhiệt, ẩm, ánh sáng), đất, địa hình, sinh vật và con người.\n• Quy luật địa đới: sự thay đổi có quy luật theo vĩ độ (do góc chiếu sáng Mặt Trời).\n• Quy luật phi địa đới: thay đổi theo kinh độ (địa ô) và theo độ cao (đai cao)."},
  {grade:10, stage:"Chặng 7", title:"Địa lí dân cư thế giới", topic:"Địa lí dân cư", icon:"👥",
   desc:"Gia tăng dân số tự nhiên & cơ học, cơ cấu dân số theo tuổi/giới tính/lao động, phân bố dân cư và đô thị hóa.",
   summary:"• Gia tăng tự nhiên phụ thuộc tỉ suất sinh thô và tỉ suất tử thô; gia tăng thực tế gồm tự nhiên + cơ học.\n• Tháp dân số phản ánh cơ cấu tuổi (trẻ, vàng, già) và giới tính.\n• Đô thị hóa gắn liền với công nghiệp hóa nhưng có sự khác biệt giữa nhóm nước phát triển và đang phát triển."},
  {grade:10, stage:"Chặng 8", title:"Cơ cấu kinh tế & Nông - Lâm - Thủy sản, Công nghiệp, Dịch vụ", topic:"Địa lí kinh tế", icon:"🏭",
   desc:"Các nguồn lực phát triển kinh tế, cơ cấu ngành/thành phần/lãnh thổ, vai trò và phân bố các ngành kinh tế chủ chốt.",
   summary:"• Cơ cấu kinh tế gồm 3 bộ phận: cơ cấu ngành (Nông-Lâm-Thủy sản; Công nghiệp-Xây dựng; Dịch vụ), thành phần kinh tế và lãnh thổ.\n• Nông nghiệp phụ thuộc chặt chẽ vào tự nhiên và có tính mùa vụ; Công nghiệp tập trung cao theo không gian; Dịch vụ ngày càng giữ tỉ trọng cao trong GDP."},

  // LỚP 11
  {grade:11, stage:"Chặng 9", title:"Toàn cầu hóa & Khu vực hóa kinh tế", topic:"Địa lí thế giới", icon:"🌐",
   desc:"Biểu hiện, hệ quả của toàn cầu hóa (thương mại, đầu tư, tài chính, công ty xuyên quốc gia) và các tổ chức liên kết khu vực.",
   summary:"• Toàn cầu hóa biểu hiện qua thương mại quốc tế tăng nhanh, đầu tư nước ngoài (FDI) mở rộng, thị trường tài chính liên kết và vai trò của các TNCs.\n• Khu vực hóa tạo ra các tổ chức như EU, ASEAN, USMCA, APEC giúp thúc đẩy tăng trưởng và tăng sức cạnh tranh khu vực."},
  {grade:11, stage:"Chặng 10", title:"An ninh toàn cầu", topic:"Vấn đề toàn cầu", icon:"🛡️",
   desc:"An ninh lương thực, an ninh năng lượng, an ninh nguồn nước, an ninh mạng và trách nhiệm hợp tác quốc tế.",
   summary:"• An ninh lương thực đòi hỏi mọi người tiếp cận đủ lương thực an toàn; giải pháp là nông nghiệp bền vững và giảm thất thoát.\n• An ninh năng lượng hướng tới chuyển dịch năng lượng tái tạo.\n• An ninh nguồn nước và an ninh mạng là thách thức phi truyền thống cấp bách trong thế kỉ XXI."},
  {grade:11, stage:"Chặng 11", title:"Khu vực Mỹ Latinh", topic:"Khu vực thế giới", icon:"🦜",
   desc:"Tự nhiên giàu tài nguyên (rừng Amazon, khoáng sản), dân cư đa dạng nguồn gốc và chuyển biến kinh tế khu vực.",
   summary:"• Mỹ Latinh trải dài từ Bắc xuống Nam Mỹ, giàu rừng nhiệt đới Amazon, đất đai màu mỡ và khoáng sản (dầu mỏ, đồng, sắt).\n• Dân cư có tỉ lệ đô thị hóa rất cao nhưng phân hóa giàu nghèo lớn; kinh tế phụ thuộc nhiều vào xuất khẩu nông-khoáng sản và vốn đầu tư nước ngoài."},
  {grade:11, stage:"Chặng 12", title:"Liên minh châu Âu (EU)", topic:"Khu vực thế giới", icon:"🏰",
   desc:"Quy mô, vị thế trung tâm kinh tế hàng đầu thế giới, thị trường chung châu Âu (tự do lưu thông 4 yếu tố) và đồng Euro.",
   summary:"• EU là liên kết khu vực thành công nhất với 4 quyền tự do lưu thông: hàng hóa, dịch vụ, vốn và con người.\n• Đồng tiền chung Euro (EUR) giúp tăng cường hội nhập tài chính.\n• EU dẫn đầu thế giới về thương mại, công nghiệp công nghệ cao và chuyển đổi xanh."},
  {grade:11, stage:"Chặng 13", title:"Khu vực Đông Nam Á", topic:"Khu vực thế giới", icon:"⛵",
   desc:"Vị trí cầu nối Á - Âu, Thái Bình Dương - Ấn Độ Dương; khí hậu nhiệt đới gió mùa/xích đạo; cơ cấu kinh tế và ASEAN.",
   summary:"• Đông Nam Á gồm lục địa và hải đảo, nằm trên tuyến hàng hải huyết mạch quốc tế.\n• Kinh tế chuyển dịch mạnh từ nông nghiệp sang công nghiệp chế biến và dịch vụ; giữ vững hòa bình, hợp tác qua Cộng đồng ASEAN."},
  {grade:11, stage:"Chặng 14", title:"Khu vực Tây Nam Á", topic:"Khu vực thế giới", icon:"🏜️",
   desc:"Vị trí ngã ba 3 châu lục, trữ lượng dầu mỏ hàng đầu thế giới, khí hậu khô hạn và bài toán phát triển bền vững.",
   summary:"• Tây Nam Á nằm ở ngã ba Á - Âu - Phi, kiểm soát các tuyến hàng hải chiến lược (kênh đào Suez, eo biển Hormuz).\n• Chiếm phần lớn trữ lượng dầu mỏ thế giới; các quốc gia đang đa dạng hóa kinh tế sang du lịch, hàng không và công nghệ cao."},
  {grade:11, stage:"Chặng 15", title:"Các quốc gia: Hoa Kỳ, Nhật Bản, Trung Quốc, Liên bang Nga", topic:"Quốc gia tiêu biểu", icon:"🗽",
   desc:"Đặc điểm tự nhiên, dân cư và thế mạnh kinh tế của 4 nền kinh tế lớn có ảnh hưởng sâu rộng toàn cầu.",
   summary:"• Hoa Kỳ: siêu cường kinh tế - công nghệ - tài chính, nông nghiệp hàng hóa hiện đại.\n• Nhật Bản: nghèo tài nguyên, thiên tai nhiều nhưng dẫn đầu công nghiệp công nghệ cao, tự động hóa.\n• Trung Quốc: dân số đông, công xưởng thế giới với tốc độ tăng trưởng và công nghệ số mạnh.\n• LB Nga: diện tích lớn nhất thế giới, giàu tài nguyên năng lượng, công nghiệp quốc phòng và hàng không vũ trụ."},

  // LỚP 12 (CẬP NHẬT 2025)
  {grade:12, stage:"Chặng 16", title:"Vị trí địa lí & Phạm vi lãnh thổ (34 tỉnh/thành 2025)", topic:"Địa lí Việt Nam", icon:"🇻🇳",
   desc:"Vị trí rìa đông bán đảo Đông Dương, vùng đất, vùng biển, vùng trời và hệ thống 34 đơn vị hành chính cấp tỉnh (28 tỉnh, 6 TP trực thuộc TW từ 2025).",
   summary:"• Việt Nam nằm ở múi giờ số 7, tiếp giáp Biển Đông rộng lớn (gồm 2 quần đảo Hoàng Sa, Trường Sa).\n• Theo Nghị quyết 202/2025/QH15 (hiệu lực từ 2025), cả nước có 34 đơn vị hành chính cấp tỉnh: 28 tỉnh và 6 thành phố trực thuộc Trung ương (Hà Nội, Hải Phòng, Huế, Đà Nẵng, TP.HCM, Cần Thơ).\n• Vị trí địa lí tạo nên thiên nhiên nhiệt đới ẩm gió mùa và vị thế giao lưu kinh tế - văn hóa quốc tế thuận lợi."},
  {grade:12, stage:"Chặng 17", title:"Thiên nhiên nhiệt đới ẩm gió mùa & Phân hóa đa dạng", topic:"Địa lí Việt Nam", icon:"🌦️",
   desc:"Tính chất nhiệt đới, ẩm, gió mùa; sự phân hóa theo Bắc - Nam, Đông - Tây và theo độ cao (3 đai cao tự nhiên).",
   summary:"• Tính chất nhiệt đới ẩm gió mùa thể hiện rõ qua bức xạ cao, mưa lớn (1.500–2.000mm/năm) và gió mùa Đông Bắc - Tây Nam.\n• Phân hóa Bắc - Nam (ranh giới dãy Bạch Mã), Đông - Tây (biển - đồng bằng - đồi núi) và 3 đai cao: nhiệt đới gió mùa, cận nhiệt đới gió mùa trên núi, ôn đới gió mùa trên núi."},
  {grade:12, stage:"Chặng 18", title:"Dân số, lao động & việc làm ở Việt Nam", topic:"Địa lí Việt Nam", icon:"👨‍👩‍👧‍👦",
   desc:"Quy mô, cơ cấu dân số già hóa nhanh, phân bố dân cư không đều, chất lượng nguồn lao động và chuyển dịch cơ cấu việc làm.",
   summary:"• Việt Nam có quy mô dân số hơn 100 triệu người, nhiều thành phần dân tộc.\n• Cơ cấu dân số đang chuyển từ dân số vàng sang già hóa; phân bố tập trung ở đồng bằng và ven biển.\n• Chất lượng lao động ngày càng nâng cao, chuyển dịch từ nông nghiệp sang công nghiệp và dịch vụ."},
  {grade:12, stage:"Chặng 19", title:"Chuyển dịch cơ cấu kinh tế Việt Nam", topic:"Địa lí Việt Nam", icon:"📈",
   desc:"Xu hướng chuyển dịch theo ngành (tăng công nghiệp - xây dựng và dịch vụ), theo thành phần kinh tế và theo lãnh thổ.",
   summary:"• Cơ cấu ngành chuyển dịch tích cực theo hướng công nghiệp hóa, hiện đại hóa và kinh tế số.\n• Kinh tế tư nhân và khu vực có vốn đầu tư nước ngoài (FDI) đóng góp ngày càng lớn.\n• Hình thành các vùng kinh tế trọng điểm, khu công nghiệp và khu kinh tế ven biển."},
  {grade:12, stage:"Chặng 20", title:"Các ngành kinh tế trọng điểm Việt Nam", topic:"Địa lí Việt Nam", icon:"🌾",
   desc:"Nông nghiệp xanh, thủy sản, công nghiệp năng lượng - chế biến chế tạo, giao thông vận tải, thương mại và du lịch.",
   summary:"• Nông - Lâm - Thủy sản phát triển theo hướng sản xuất hàng hóa, ứng dụng công nghệ cao và xuất khẩu chủ lực.\n• Công nghiệp chế biến - chế tạo và năng lượng tái tạo tăng trưởng mạnh.\n• Dịch vụ (logistics, thương mại điện tử, du lịch) bứt phá mạnh mẽ."},
  {grade:12, stage:"Chặng 21", title:"Các vùng kinh tế - xã hội Việt Nam", topic:"Địa lí Việt Nam", icon:"🗺️",
   desc:"Thế mạnh và định hướng phát triển các vùng: Trung du miền núi Bắc Bộ, ĐB sông Hồng, Bắc Trung Bộ, Duyên hải Nam Trung Bộ, Tây Nguyên, Đông Nam Bộ, ĐB sông Cửu Long.",
   summary:"• Mỗi vùng phát huy lợi thế đặc thù gắn với liên kết vùng sau sắp xếp 34 tỉnh/thành.\n• Đông Nam Bộ (hạt nhân TP.HCM mở rộng) dẫn đầu cả nước về công nghiệp và dịch vụ.\n• ĐB sông Hồng là trung tâm chính trị, văn hóa và công nghiệp công nghệ cao; ĐB sông Cửu Long là vựa lúa, trái cây và thủy sản lớn nhất cả nước."}
];

/* =================== 18 CÂU HỎI LUYỆN TẬP CÓ GIẢI THÍCH TỨC THÌ =================== */
const questions = [
  // LỚP 10 (6 câu)
  {grade:10, q:"Để thể hiện sự phân bố các điểm dân cư nông thôn hoặc các cơ sở chăn nuôi trên bản đồ, phương pháp nào thích hợp nhất?",
   options:["Phương pháp kí hiệu đường chuyển động","Phương pháp chấm điểm","Phương pháp khoanh vùng","Phương pháp bản đồ - biểu đồ"],
   answer:1, explain:"Phương pháp chấm điểm dùng các chấm có kích thước/giá trị giống nhau để thể hiện các đối tượng phân tán lẻ tẻ như điểm dân cư nông thôn, cơ sở chăn nuôi."},
  {grade:10, q:"Việt Nam nằm hoàn toàn trong múi giờ số mấy theo giờ quốc tế (GMT/UTC)?",
   options:["Múi giờ số 6","Múi giờ số 7","Múi giờ số 8","Múi giờ số 9"],
   answer:1, explain:"Kinh tuyến trục 105°Đ đi qua lãnh thổ Việt Nam (105 : 15 = 7), nên Việt Nam sử dụng múi giờ số 7 (UTC+7)."},
  {grade:10, q:"Hiện tượng uốn nếp và đứt gãy của các lớp đất đá trong vỏ Trái Đất chủ yếu là kết quả của:",
   options:["Quá trình phong hóa lí học","Vận động kiến tạo theo phương nằm ngang của nội lực","Quá trình bồi tụ của sông ngòi","Hoạt động của gió và sóng biển"],
   answer:1, explain:"Nội lực tác động theo phương nằm ngang làm các lớp đá mềm bị uốn nếp, còn các lớp đá cứng bị đứt gãy tạo thành địa hào, địa lũy."},
  {grade:10, q:"Trong tầng đối lưu của khí quyển, trung bình cứ lên cao 100m thì nhiệt độ không khí giảm khoảng bao nhiêu độ C?",
   options:["0,6°C","1,0°C","1,5°C","2,0°C"],
   answer:0, explain:"Theo quy luật tiêu chuẩn trong tầng đối lưu, cứ lên cao 100m nhiệt độ không khí ẩm giảm trung bình khoảng 0,6°C."},
  {grade:10, q:"Nguyên nhân chủ yếu sinh ra hiện tượng thủy triều trên Trái Đất là:",
   options:["Gió Tín phong thổi thường xuyên","Sự chênh lệch nhiệt độ giữa các đại dương","Sức hút của Mặt Trăng và Mặt Trời","Hoạt động động đất dưới đáy biển"],
   answer:2, explain:"Thủy triều là dao động thường xuyên, có chu kì của các khối nước biển do lực hấp dẫn của Mặt Trăng và Mặt Trời tác động lên Trái Đất."},
  {grade:10, q:"Sự thay đổi của thảm thực vật và đất từ chân núi lên đỉnh núi là biểu hiện của quy luật nào?",
   options:["Quy luật địa đới","Quy luật đai cao (phi địa đới)","Quy luật thống nhất hoàn chỉnh","Quy luật địa ô"],
   answer:1, explain:"Quy luật đai cao là sự thay đổi có quy luật của các thành phần tự nhiên và cảnh quan theo độ cao địa hình (nhiệt độ giảm, độ ẩm thay đổi theo độ cao)."},

  // LỚP 11 (6 câu)
  {grade:11, q:"Biểu hiện rõ nét nhất của toàn cầu hóa kinh tế hiện nay là:",
   options:["Các nước đóng cửa thị trường nội địa","Thương mại, đầu tư quốc tế và các công ty xuyên quốc gia phát triển mạnh","Giảm sự phụ thuộc giữa các nền kinh tế","Loại bỏ hoàn toàn các tổ chức liên kết khu vực"],
   answer:1, explain:"Toàn cầu hóa kinh tế gắn liền với tự do hóa thương mại, dòng vốn FDI tăng nhanh, thị trường tài chính kết nối và vai trò dẫn dắt của các TNCs."},
  {grade:11, q:"Tổ chức liên kết khu vực nào thực hiện đầy đủ 4 quyền tự do lưu thông (hàng hóa, dịch vụ, vốn, con người) và sử dụng đồng tiền chung Euro?",
   options:["ASEAN","APEC","Liên minh châu Âu (EU)","USMCA"],
   answer:2, explain:"Liên minh châu Âu (EU) đã thiết lập Thị trường chung châu Âu với 4 quyền tự do lưu thông và đồng tiền chung Euro cho khu vực Eurozone."},
  {grade:11, q:"Thế mạnh tài nguyên nổi bật nhất của khu vực Tây Nam Á trong nền kinh tế thế giới là:",
   options:["Rừng rậm nhiệt đới","Dầu mỏ và khí tự nhiên","Thủy điện dồi dào","Đất đen ôn đới"],
   answer:1, explain:"Tây Nam Á nắm giữ trữ lượng dầu mỏ lớn nhất thế giới (tập trung quanh vịnh Ba Tư), là nguồn xuất khẩu năng lượng trọng yếu toàn cầu."},
  {grade:11, q:"Đặc điểm dân cư nổi bật của khu vực Mỹ Latinh là:",
   options:["Tỉ lệ dân thành thị rất cao, trên 80%","Dân số già hóa nhanh nhất thế giới","Mật độ dân số cao nhất châu Á","Chủ yếu tập trung ở vùng nội địa Amazon"],
   answer:0, explain:"Mỹ Latinh có tỉ lệ đô thị hóa rất cao (trên 80%), tuy nhiên quá trình đô thị hóa tự phát kéo theo nhiều vấn đề về việc làm và hạ tầng."},
  {grade:11, q:"Nền kinh tế Nhật Bản phát triển vượt bậc dù nghèo tài nguyên khoáng sản chủ yếu nhờ vào:",
   options:["Khai thác tài nguyên từ châu Phi","Nguồn lao động chất lượng cao, kỷ luật và đi đầu về công nghệ","Diện tích đồng bằng rộng lớn nhất châu Á","Trữ lượng dầu mỏ khổng lồ"],
   answer:1, explain:"Nhật Bản chú trọng giáo dục, khoa học - công nghệ, tự động hóa và quản trị hiện đại để bù đắp sự thiếu hụt tài nguyên thiên nhiên."},
  {grade:11, q:"Vị trí địa lí của khu vực Đông Nam Á có ý nghĩa chiến lược quan trọng vì:",
   options:["Nằm hoàn toàn ở bán cầu Tây","Là cầu nối giữa lục địa Á - Âu và châu Đại Dương, giữa Thái Bình Dương và Ấn Độ Dương","Nằm sâu trong nội địa lục địa Á - Âu","Tiếp giáp với Bắc Băng Dương"],
   answer:1, explain:"Đông Nam Á án ngữ tuyến hàng hải quốc tế nhộn nhịp qua eo biển Malacca, nối liền Thái Bình Dương với Ấn Độ Dương."},

  // LỚP 12 (6 câu)
  {grade:12, q:"Theo Nghị quyết 202/2025/QH15 có hiệu lực từ năm 2025, Việt Nam có bao nhiêu đơn vị hành chính cấp tỉnh?",
   options:["63 tỉnh, thành phố","34 đơn vị (28 tỉnh và 6 thành phố trực thuộc TW)","30 đơn vị (25 tỉnh và 5 thành phố)","40 đơn vị (34 tỉnh và 6 thành phố)"],
   answer:1, explain:"Từ 2025, Việt Nam sắp xếp lại từ 63 còn 34 đơn vị hành chính cấp tỉnh, gồm 28 tỉnh và 6 thành phố trực thuộc Trung ương (Hà Nội, Hải Phòng, Huế, Đà Nẵng, TP.HCM, Cần Thơ)."},
  {grade:12, q:"Sáu thành phố trực thuộc Trung ương của Việt Nam hiện nay (sau năm 2025) gồm:",
   options:["Hà Nội, Hải Phòng, Vinh, Đà Nẵng, TP.HCM, Cần Thơ","Hà Nội, Hải Phòng, Huế, Đà Nẵng, TP. Hồ Chí Minh, Cần Thơ","Hà Nội, Quảng Ninh, Huế, Đà Nẵng, TP.HCM, Nha Trang","Hà Nội, Hải Phòng, Huế, Quy Nhơn, TP.HCM, Cần Thơ"],
   answer:1, explain:"6 thành phố trực thuộc Trung ương hiện nay gồm: Hà Nội, Hải Phòng (hợp nhất Hải Dương + Hải Phòng), Huế, Đà Nẵng (hợp nhất Quảng Nam + Đà Nẵng), TP. Hồ Chí Minh (hợp nhất Bình Dương + Bà Rịa-Vũng Tàu + TP.HCM) và Cần Thơ (hợp nhất Sóc Trăng + Hậu Giang + Cần Thơ)."},
  {grade:12, q:"Ranh giới tự nhiên tạo nên sự phân hóa khí hậu rõ rệt giữa miền Bắc và miền Nam nước ta là:",
   options:["Dãy Hoàng Liên Sơn","Dãy Trường Sơn Bắc","Dãy Bạch Mã (khoảng vĩ tuyến 16°B)","Đèo Cả"],
   answer:2, explain:"Dãy núi Bạch Mã (khoảng 16°B) chắn gió mùa Đông Bắc vào mùa đông, tạo nên ranh giới khí hậu giữa phần lãnh thổ phía Bắc (có mùa đông lạnh) và phía Nam (cận xích đạo gió mùa)."},
  {grade:12, q:"Đai ôn đới gió mùa trên núi ở Việt Nam (độ cao trên 2.600m) chỉ xuất hiện ở vùng nào?",
   options:["Tây Nguyên","Hoàng Liên Sơn (vùng núi Tây Bắc)","Trường Sơn Nam","Đông Bắc"],
   answer:1, explain:"Chỉ có dãy Hoàng Liên Sơn (với đỉnh Fansipan 3.147m) có độ cao vượt trên 2.600m để hình thành đai ôn đới gió mùa trên núi."},
  {grade:12, q:"Trong chuyển dịch cơ cấu ngành kinh tế của Việt Nam hiện nay, xu hướng chủ đạo là:",
   options:["Tăng tỉ trọng Nông - Lâm - Thủy sản, giảm Công nghiệp","Giảm tỉ trọng Nông - Lâm - Thủy sản, tăng tỉ trọng Công nghiệp - Xây dựng và Dịch vụ","Chỉ tập trung phát triển khai khoáng","Giảm tỉ trọng khu vực dịch vụ"],
   answer:1, explain:"Phù hợp với quá trình công nghiệp hóa, hiện đại hóa và kinh tế tri thức, tỉ trọng Nông-Lâm-Thủy sản giảm dần trong khi Công nghiệp-Xây dựng và Dịch vụ tăng lên."},
  {grade:12, q:"Hai quần đảo xa bờ có vị trí chiến lược đặc biệt về kinh tế và an ninh quốc phòng của Việt Nam trên Biển Đông là:",
   options:["Cát Bà và Bạch Long Vĩ","Quần đảo Hoàng Sa và Quần đảo Trường Sa","Phú Quốc và Thổ Chu","Côn Đảo và Lý Sơn"],
   answer:1, explain:"Quần đảo Hoàng Sa (thuộc TP. Đà Nẵng) và Quần đảo Trường Sa (thuộc tỉnh Khánh Hòa) là hai quần đảo tiền tiêu quan trọng của Việt Nam trên Biển Đông."}
];

/* =================== DỮ LIỆU 34 TỈNH/THÀNH VIỆT NAM (SAU SÁP NHẬP 2025) + 8 ĐẢO/QUẦN ĐẢO =================== */
const vnUnits = [
  // 6 THÀNH PHỐ TRỰC THUỘC TW
  {id:"hanoi", name:"TP. Hà Nội", type:"Thành phố TW", lon:105.84, lat:21.03, region:"Đồng bằng sông Hồng",
   merged:"Giữ nguyên (không sáp nhập)", center:"Hà Nội", area:"3.359,8 km²", pop:"8,81 triệu",
   culture:"Thủ đô ngàn năm văn hiến với Hoàng thành Thăng Long, Hồ Gươm, Văn Miếu - Quốc Tử Giám, nghệ thuật ca trù.",
   specialty:"Phở Hà Nội, cốm Làng Vòng, bún chả, chả cá Lã Vọng."},
  {id:"haiphong", name:"TP. Hải Phòng", type:"Thành phố TW", lon:106.58, lat:20.85, region:"Đồng bằng sông Hồng",
   merged:"Hợp nhất TP. Hải Phòng và tỉnh Hải Dương", center:"TP. Hải Phòng (Thủy Nguyên)", area:"3.194,7 km²", pop:"4,66 triệu",
   culture:"Thành phố Cảng hoa phượng đỏ kết nối vùng di sản Côn Sơn - Kiếp Bạc, lễ hội chọi trâu Đồ Sơn.",
   specialty:"Bánh đa cua Hải Phòng, nem cua bể, bánh đậu xanh Hải Dương, vải thiều Thanh Hà."},
  {id:"hue", name:"TP. Huế", type:"Thành phố TW", lon:107.59, lat:16.46, region:"Bắc Trung Bộ",
   merged:"Giữ nguyên (không sáp nhập)", center:"TP. Huế", area:"4.947,1 km²", pop:"1,24 triệu",
   culture:"Kinh đô cổ với Quần thể di tích Cố đô Huế, Nhã nhạc cung đình Huế (di sản UNESCO), sông Hương - núi Ngự.",
   specialty:"Bún bò Huế, cơm hến, mè xửng, bánh bột lọc, trà cung đình."},
  {id:"danang", name:"TP. Đà Nẵng", type:"Thành phố TW", lon:108.15, lat:15.88, region:"Duyên hải Nam Trung Bộ",
   merged:"Hợp nhất TP. Đà Nẵng và tỉnh Quảng Nam", center:"TP. Đà Nẵng (Hải Châu)", area:"11.859,6 km²", pop:"3,07 triệu",
   culture:"Thành phố đáng sống kết hợp Di sản Phố cổ Hội An, Thánh địa Mỹ Sơn và lễ hội pháo hoa quốc tế.",
   specialty:"Mì Quảng, cao lầu Hội An, bánh tráng cuốn thịt heo, nước mắm Nam Ô."},
  {id:"hcm", name:"TP. Hồ Chí Minh", type:"Thành phố TW", lon:106.78, lat:10.82, region:"Đông Nam Bộ",
   merged:"Hợp nhất TP. Hồ Chí Minh, tỉnh Bình Dương và tỉnh Bà Rịa - Vũng Tàu", center:"TP. Hồ Chí Minh (P. Sài Gòn)", area:"6.772,6 km²", pop:"13,6 triệu",
   culture:"Siêu đô thị năng động bậc nhất cả nước, giao thoa kiến trúc Sài Gòn xưa, làng nghề gốm Bình Dương và du lịch biển Vũng Tàu.",
   specialty:"Cơm tấm Sài Gòn, bánh mì, hủ tiếu, bánh khọt Vũng Tàu, măng cụt Lái Thiêu."},
  {id:"cantho", name:"TP. Cần Thơ", type:"Thành phố TW", lon:105.78, lat:9.92, region:"Đồng bằng sông Cửu Long",
   merged:"Hợp nhất TP. Cần Thơ, tỉnh Sóc Trăng và tỉnh Hậu Giang", center:"TP. Cần Thơ", area:"6.360 km²", pop:"4,2 triệu",
   culture:"Đô thị sông nước miền Tây với Chợ nổi Cái Răng, Đờn ca tài tử, lễ hội Ok Om Bok của đồng bào Khmer.",
   specialty:"Bánh pía Sóc Trăng, bún nước lèo, lẩu mắm Cần Thơ, khóm Cầu Đúc."},

  // 28 TỈNH
  {id:"tuyenquang", name:"Tuyên Quang", type:"Tỉnh", lon:105.10, lat:22.45, region:"Trung du & MN Bắc Bộ",
   merged:"Hợp nhất tỉnh Tuyên Quang và tỉnh Hà Giang", center:"TP. Tuyên Quang", area:"13.795,6 km²", pop:"1,87 triệu",
   culture:"Thủ đô Khu giải phóng Tân Trào, Công viên địa chất toàn cầu Cao nguyên đá Đồng Văn, lễ hội Thành Tuyên.",
   specialty:"Cam sành Hàm Yên, chè Shan tuyết Hoàng Su Phì, thắng cố, mật ong bạc hà."},
  {id:"caobang", name:"Cao Bằng", type:"Tỉnh", lon:106.25, lat:22.67, region:"Trung du & MN Bắc Bộ",
   merged:"Giữ nguyên (không sáp nhập)", center:"TP. Cao Bằng", area:"6.700,4 km²", pop:"0,57 triệu",
   culture:"Khu di tích lịch sử Pác Bó, thác Bản Giốc hùng vĩ và Công viên địa chất Non nước Cao Bằng.",
   specialty:"Vịt quay 7 vị, bánh cuốn Cao Bằng, hạt dẻ Trùng Khánh, phở chua."},
  {id:"laichau", name:"Lai Châu", type:"Tỉnh", lon:103.40, lat:22.39, region:"Trung du & MN Bắc Bộ",
   merged:"Giữ nguyên (không sáp nhập)", center:"TP. Lai Châu", area:"9.068,7 km²", pop:"0,51 triệu",
   culture:"Đỉnh Pu Ta Leng, đèo Ô Quy Hồ, bản sắc văn hóa dân tộc Thái, Mông, Dao, Hà Nhì.",
   specialty:"Lợn cắp nách, cá bống vùi tro, gạo Séng Cù, mật ong rừng."},
  {id:"laocai", name:"Lào Cai", type:"Tỉnh", lon:104.35, lat:22.05, region:"Trung du & MN Bắc Bộ",
   merged:"Hợp nhất tỉnh Lào Cai và tỉnh Yên Bái", center:"TP. Yên Bái", area:"13.257,0 km²", pop:"1,78 triệu",
   culture:"Đỉnh Fansipan - Nóc nhà Đông Dương, ruộng bậc thang Mù Cang Chải, Sa Pa và văn hóa H'Mông, Dao đỏ.",
   specialty:"Thắng cố Sa Pa, cá hồi vân, chè Suối Giàng, nếp Tú Lệ, táo mèo."},
  {id:"thainguyen", name:"Thái Nguyên", type:"Tỉnh", lon:105.84, lat:21.92, region:"Trung du & MN Bắc Bộ",
   merged:"Hợp nhất tỉnh Thái Nguyên và tỉnh Bắc Kạn", center:"TP. Thái Nguyên", area:"8.375,3 km²", pop:"1,80 triệu",
   culture:"Thủ đô gió ngàn ATK Định Hóa, Hồ Ba Bể thơ mộng và nghệ thuật hát Then, đàn Tính.",
   specialty:"Chè Tân Cương Thái Nguyên, bánh chưng Bờ Đậu, miến dong Na Rì, cá nướng hồ Ba Bể."},
  {id:"dienbien", name:"Điện Biên", type:"Tỉnh", lon:103.02, lat:21.39, region:"Trung du & MN Bắc Bộ",
   merged:"Giữ nguyên (không sáp nhập)", center:"TP. Điện Biên Phủ", area:"9.539,9 km²", pop:"0,67 triệu",
   culture:"Di tích chiến trường Điện Biên Phủ lừng lẫy năm châu, lễ hội Hoa Ban, múa xòe Thái.",
   specialty:"Gạo Điện Biên, thịt trâu gác bếp, chẳm chéo, măng đắng."},
  {id:"langson", name:"Lạng Sơn", type:"Tỉnh", lon:106.76, lat:21.85, region:"Trung du & MN Bắc Bộ",
   merged:"Giữ nguyên (không sáp nhập)", center:"TP. Lạng Sơn", area:"8.310,2 km²", pop:"0,88 triệu",
   culture:"Nàng Tô Thị, động Tam Thanh - Nhị Thanh, ải Chi Lăng lịch sử và hát Sli, hát Lượn.",
   specialty:"Vịt quay lá mắc mật, khâu nhục, phở chua Lạng Sơn, na Chi Lăng."},
  {id:"sonla", name:"Sơn La", type:"Tỉnh", lon:103.91, lat:21.33, region:"Trung du & MN Bắc Bộ",
   merged:"Giữ nguyên (không sáp nhập)", center:"TP. Sơn La", area:"14.109,8 km²", pop:"1,40 triệu",
   culture:"Cao nguyên Mộc Châu xanh mát, Nhà tù Sơn La, thủy điện Sơn La và lễ hội Hết Chá.",
   specialty:"Sữa tươi & mận hậu Mộc Châu, bê chao, nậm pịa, pa pỉnh tộp."},
  {id:"phutho", name:"Phú Thọ", type:"Tỉnh", lon:105.28, lat:21.18, region:"Trung du & MN Bắc Bộ",
   merged:"Hợp nhất tỉnh Phú Thọ, tỉnh Vĩnh Phúc và tỉnh Hòa Bình", center:"TP. Việt Trì", area:"9.361,4 km²", pop:"4,02 triệu",
   culture:"Đất Tổ Hùng Vương (Giỗ Tổ 10/3), Hát Xoan, danh thắng Tam Đảo và văn hóa Mường Hòa Bình.",
   specialty:"Thịt chua Thanh Sơn, bánh chưng bánh giầy Đất Tổ, cam Cao Phong, cá sông Đà."},
  {id:"bacninh", name:"Bắc Ninh", type:"Tỉnh", lon:106.20, lat:21.25, region:"Đồng bằng sông Hồng",
   merged:"Hợp nhất tỉnh Bắc Ninh và tỉnh Bắc Giang", center:"TP. Bắc Giang", area:"4.718,6 km²", pop:"3,62 triệu",
   culture:"Cái nôi Dân ca Quan họ Bắc Ninh (UNESCO), chùa Vĩnh Nghiêm, tranh dân gian Đông Hồ.",
   specialty:"Bánh phu thê Đình Bảng, nem Bùi, vải thiều Lục Ngạn, mì Chũ."},
  {id:"quangninh", name:"Quảng Ninh", type:"Tỉnh", lon:107.25, lat:21.02, region:"Trung du & MN Bắc Bộ",
   merged:"Giữ nguyên (không sáp nhập)", center:"TP. Hạ Long", area:"6.207,9 km²", pop:"1,50 triệu",
   culture:"Di sản thiên nhiên thế giới Vịnh Hạ Long, Non thiêng Yên Tử và lễ hội Carnaval Hạ Long.",
   specialty:"Chả mực Hạ Long, sá sùng Vân Đồn, gà đồi Tiên Yên, sam biển."},
  {id:"hungyen", name:"Hưng Yên", type:"Tỉnh", lon:106.18, lat:20.62, region:"Đồng bằng sông Hồng",
   merged:"Hợp nhất tỉnh Hưng Yên và tỉnh Thái Bình", center:"TP. Hưng Yên", area:"2.514,8 km²", pop:"3,57 triệu",
   culture:"Phố Hiến cổ kính ('Thứ nhất Kinh Kỳ, thứ nhì Phố Hiến'), chùa Keo Thái Bình, nghệ thuật chèo.",
   specialty:"Nhãn lồng Hưng Yên, gà Đông Tảo, bánh cáy làng Nguyễn, canh cá Quỳnh Côi."},
  {id:"ninhbinh", name:"Ninh Bình", type:"Tỉnh", lon:106.05, lat:20.30, region:"Đồng bằng sông Hồng",
   merged:"Hợp nhất tỉnh Ninh Bình, tỉnh Hà Nam và tỉnh Nam Định", center:"TP. Hoa Lư", area:"3.942,6 km²", pop:"4,41 triệu",
   culture:"Cố đô Hoa Lư, Quần thể danh thắng Tràng An, Đền Trần Nam Định, chùa Tam Chúc.",
   specialty:"Cơm cháy dê núi Ninh Bình, phở bò Nam Định, cá kho làng Vũ Đại, nem nắm Giao Thủy."},
  {id:"thanhhoa", name:"Thanh Hóa", type:"Tỉnh", lon:105.77, lat:19.81, region:"Bắc Trung Bộ",
   merged:"Giữ nguyên (không sáp nhập)", center:"TP. Thanh Hóa", area:"11.114,7 km²", pop:"4,32 triệu",
   culture:"Di sản Thành Nhà Hồ, khu di tích Lam Kinh, biển Sầm Sơn và hò Sông Mã.",
   specialty:"Nem chua Thanh Hóa, bánh răng bừa, chả tôm, mắm tép Hà Yên."},
  {id:"nghean", name:"Nghệ An", type:"Tỉnh", lon:105.05, lat:19.25, region:"Bắc Trung Bộ",
   merged:"Giữ nguyên (không sáp nhập)", center:"TP. Vinh", area:"16.486,5 km²", pop:"3,83 triệu",
   culture:"Quê hương Chủ tịch Hồ Chí Minh (Làng Sen Kim Liên), dân ca Ví Giặm Nghệ Tĩnh, Vườn quốc gia Pù Mát.",
   specialty:"Cháo lươn xứ Nghệ, nhút Thanh Chương, tương Nam Đàn, cam Xã Đoài."},
  {id:"hatinh", name:"Hà Tĩnh", type:"Tỉnh", lon:105.88, lat:18.34, region:"Bắc Trung Bộ",
   merged:"Giữ nguyên (không sáp nhập)", center:"TP. Hà Tĩnh", area:"5.994,5 km²", pop:"1,62 triệu",
   culture:"Khu di tích Nguyễn Du, Ngã ba Đồng Lộc, núi Hồng - sông La và dân ca Ví Giặm.",
   specialty:"Kẹo cu đơ, cam bù Hương Sơn, mực nhảy Vũng Áng, bưởi Phúc Trạch."},
  {id:"quangtri", name:"Quảng Trị", type:"Tỉnh", lon:106.85, lat:17.15, region:"Bắc Trung Bộ",
   merged:"Hợp nhất tỉnh Quảng Bình và tỉnh Quảng Trị", center:"TP. Đồng Hới", area:"12.700,0 km²", pop:"1,87 triệu",
   culture:"Vườn quốc gia Phong Nha - Kẻ Bàng (hang Sơn Đoòng), Thành cổ Quảng Trị, cầu Hiền Lương - sông Bến Hải.",
   specialty:"Khoai deo Quảng Bình, bánh lọc bột sắn, cháo canh cá lóc, bún hến Mai Xá."},
  {id:"quangngai", name:"Quảng Ngãi", type:"Tỉnh", lon:108.35, lat:14.85, region:"Duyên hải Nam Trung Bộ",
   merged:"Hợp nhất tỉnh Quảng Ngãi và tỉnh Kon Tum", center:"TP. Quảng Ngãi", area:"14.832,6 km²", pop:"2,16 triệu",
   culture:"Văn hóa Sa Huỳnh, đảo Lý Sơn, Không gian văn hóa Cồng chiêng Tây Nguyên và ngã ba Đông Dương.",
   specialty:"Tỏi Lý Sơn, kẹo gương mạch nha, cá bống sông Trà, gỏi lá Kon Tum, sâm Ngọc Linh."},
  {id:"gialai", name:"Gia Lai", type:"Tỉnh", lon:108.65, lat:13.95, region:"Tây Nguyên & Nam Trung Bộ",
   merged:"Hợp nhất tỉnh Gia Lai và tỉnh Bình Định", center:"TP. Quy Nhơn", area:"21.576,5 km²", pop:"3,58 triệu",
   culture:"Đất võ Tây Sơn - Bình Định, nghệ thuật Bài chòi, Biển Hồ Pleiku và nhà Rông Tây Nguyên.",
   specialty:"Bánh ít lá gai, nem chợ Huyện, phở khô Gia Lai, bún cá Quy Nhơn, cà phê."},
  {id:"daklak", name:"Đắk Lắk", type:"Tỉnh", lon:108.60, lat:12.85, region:"Tây Nguyên & Nam Trung Bộ",
   merged:"Hợp nhất tỉnh Đắk Lắk và tỉnh Phú Yên", center:"TP. Buôn Ma Thuột", area:"18.096,4 km²", pop:"3,35 triệu",
   culture:"Thủ phủ Cà phê Buôn Ma Thuột, lễ hội Cồng chiêng, Gành Đá Đĩa và Mũi Điện Phú Yên.",
   specialty:"Cà phê Buôn Ma Thuột, cơm lam gà nướng Bản Đôn, cá ngừ đại dương Phú Yên, bánh hỏi lòng heo."},
  {id:"khanhhoa", name:"Khánh Hòa", type:"Tỉnh", lon:109.05, lat:12.00, region:"Duyên hải Nam Trung Bộ",
   merged:"Hợp nhất tỉnh Khánh Hòa và tỉnh Ninh Thuận", center:"TP. Nha Trang", area:"8.555,9 km²", pop:"2,24 triệu",
   culture:"Vịnh Nha Trang, Tháp Bà Ponagar, văn hóa Chăm Pa cổ tại Tháp Pô Klông Garai và Quần đảo Trường Sa.",
   specialty:"Yến sào Khánh Hòa, nem nướng Ninh Hòa, nho & táo Ninh Thuận, cừu nướng Phan Rang."},
  {id:"lamdong", name:"Lâm Đồng", type:"Tỉnh", lon:108.15, lat:11.65, region:"Tây Nguyên & Nam Trung Bộ",
   merged:"Hợp nhất tỉnh Lâm Đồng, tỉnh Đắk Nông và tỉnh Bình Thuận", center:"TP. Đà Lạt", area:"24.233,1 km²", pop:"3,87 triệu",
   culture:"Thành phố ngàn hoa Đà Lạt, Công viên địa chất Đắk Nông, đồi cát Mũi Né và văn hóa Chăm - K'Ho.",
   specialty:"Rau hoa & trà atisô Đà Lạt, bánh căn, thanh long Bình Thuận, nước mắm Phan Thiết."},
  {id:"dongnai", name:"Đồng Nai", type:"Tỉnh", lon:107.02, lat:11.35, region:"Đông Nam Bộ",
   merged:"Hợp nhất tỉnh Đồng Nai và tỉnh Bình Phước", center:"TP. Biên Hòa", area:"12.737,2 km²", pop:"4,49 triệu",
   culture:"Vườn quốc gia Cát Tiên, Văn miếu Trấn Biên, gốm Biên Hòa và Sóc Bom Bo lịch sử.",
   specialty:"Bưởi Tân Triều, chôm chôm Long Khánh, hạt điều Bình Phước, gỏi cá Biên Hòa."},
  {id:"tayninh", name:"Tây Ninh", type:"Tỉnh", lon:106.25, lat:11.05, region:"Đông Nam Bộ",
   merged:"Hợp nhất tỉnh Tây Ninh và tỉnh Long An", center:"TP. Tân An", area:"8.536,4 km²", pop:"3,25 triệu",
   culture:"Núi Bà Đen - nóc nhà Nam Bộ, Tòa Thánh Cao Đài, Làng nổi Tân Lập và vùng Đồng Tháp Mười.",
   specialty:"Bánh tráng phơi sương Trảng Bàng, muối tôm Tây Ninh, lẩu mắm Long An, gạo nàng thơm Chợ Đào."},
  {id:"dongthap", name:"Đồng Tháp", type:"Tỉnh", lon:105.95, lat:10.45, region:"Đồng bằng sông Cửu Long",
   merged:"Hợp nhất tỉnh Đồng Tháp và tỉnh Tiền Giang", center:"TP. Mỹ Tho", area:"5.938,6 km²", pop:"4,37 triệu",
   culture:"Làng hoa Sa Đéc, Vườn quốc gia Tràm Chim, Chợ nổi Cái Bè và Cù lao Thới Sơn.",
   specialty:"Hủ tiếu Mỹ Tho, hủ tiếu Sa Đéc, xoài cát Hòa Lộc, nem Lai Vung, sen Đồng Tháp."},
  {id:"vinhlong", name:"Vĩnh Long", type:"Tỉnh", lon:106.22, lat:10.05, region:"Đồng bằng sông Cửu Long",
   merged:"Hợp nhất tỉnh Vĩnh Long, tỉnh Bến Tre và tỉnh Trà Vinh", center:"TP. Vĩnh Long", area:"6.296,2 km²", pop:"4,26 triệu",
   culture:"Xứ Dừa Bến Tre, cù lao An Bình, chùa Hang & Ao Bà Om Trà Vinh của đồng bào Khmer.",
   specialty:"Kẹo dừa Bến Tre, bưởi Năm Roi, dừa sáp Cầu Kè, bún suông Trà Vinh."},
  {id:"angiang", name:"An Giang", type:"Tỉnh", lon:105.12, lat:10.22, region:"Đồng bằng sông Cửu Long",
   merged:"Hợp nhất tỉnh An Giang và tỉnh Kiên Giang", center:"TP. Rạch Giá", area:"9.888,9 km²", pop:"4,95 triệu",
   culture:"Rừng tràm Trà Sư, Miếu Bà Chúa Xứ Núi Sam, vùng Bảy Núi và thiên đường đảo ngọc Phú Quốc.",
   specialty:"Mắm Châu Đốc, bún cá Long Xuyên, bún quậy Phú Quốc, nước mắm Phú Quốc, thốt nốt."},
  {id:"camau", name:"Cà Mau", type:"Tỉnh", lon:105.35, lat:9.18, region:"Đồng bằng sông Cửu Long",
   merged:"Hợp nhất tỉnh Cà Mau và tỉnh Bạc Liêu", center:"TP. Cà Mau", area:"7.942,4 km²", pop:"2,61 triệu",
   culture:"Mũi Cà Mau - cực Nam Tổ quốc, rừng ngập mặn U Minh Hạ, Nhà Công tử Bạc Liêu và Dạ cổ hoài lang.",
   specialty:"Cua Cà Mau, tôm khô Rạch Gốc, ba khía, mật ong rừng U Minh, bánh tằm bì Bạc Liêu."}
];

const vnIslands = [
  {id:"hoangsa", name:"Quần đảo Hoàng Sa", type:"Quần đảo", lon:112.0, lat:16.5, unit:"Thuộc TP. Đà Nẵng",
   pos:"Nằm ở phía Bắc Biển Đông, cách đất liền Đà Nẵng khoảng 170 hải lý.",
   detail:"Gồm hơn 30 đảo đá, bãi cạn (như đảo Hoàng Sa, Phú Lâm, Linh Côn...). Có vị trí chiến lược về hàng hải, quốc phòng và ngư trường truyền thống.",
   specialty:"Tài nguyên hải sản phong phú, tiềm năng năng lượng tái tạo biển."},
  {id:"truongsa", name:"Quần đảo Trường Sa", type:"Quần đảo", lon:114.3, lat:10.0, unit:"Thuộc tỉnh Khánh Hòa",
   pos:"Nằm ở phía Nam Biển Đông, trải rộng trên vùng biển rộng lớn với hàng trăm đảo, đá, bãi cạn.",
   detail:"Gồm các đảo nổi như Trường Sa Lớn, Song Tử Tây, Sinh Tồn, Nam Yết... là phên giậu thiêng liêng bảo vệ chủ quyền biển đảo Tổ quốc.",
   specialty:"Ngư trường đánh bắt xa bờ, trạm khí tượng hải văn và cây phong ba, bàng vuông."},
  {id:"catba", name:"Đảo Cát Bà", type:"Đảo ven bờ", lon:107.05, lat:20.73, unit:"Thuộc TP. Hải Phòng",
   pos:"Nằm ở phía Nam vịnh Hạ Long, vịnh Lan Hạ (Vịnh Bắc Bộ).",
   detail:"Khu dự trữ sinh quyển thế giới, nổi tiếng với rừng quốc gia Cát Bà và loài voọc đầu trắng quý hiếm.",
   specialty:"Tu hài, bề bề, nước mắm Cát Hải, mật ong rừng Cát Bà."},
  {id:"bachlongvi", name:"Đảo Bạch Long Vĩ", type:"Đảo xa bờ", lon:107.73, lat:20.13, unit:"Thuộc TP. Hải Phòng",
   pos:"Nằm ở giữa Vịnh Bắc Bộ, cách đất liền Hải Phòng khoảng 110 km.",
   detail:"Đảo tiền tiêu có vị trí quan trọng bậc nhất ở Vịnh Bắc Bộ, nơi đặt ngọn hải đăng và trung tâm hậu cần nghề cá.",
   specialty:"Bào ngư Bạch Long Vĩ nổi tiếng thơm ngon."},
  {id:"lyson", name:"Đảo Lý Sơn", type:"Đảo núi lửa", lon:109.12, lat:15.38, unit:"Thuộc tỉnh Quảng Ngãi",
   pos:"Cách bờ biển tỉnh Quảng Ngãi khoảng 15 hải lý về phía Đông.",
   detail:"Hình thành từ 5 miệng núi lửa đã tắt, là nơi lưu giữ nhiều di tích lịch sử về Đội Hoàng Sa kiêm quản Bắc Hải.",
   specialty:"Tỏi cô đơn Lý Sơn, hành tím, cua huỳnh đế, gỏi rong biển."},
  {id:"condao", name:"Côn Đảo", type:"Quần đảo", lon:106.60, lat:8.68, unit:"Thuộc TP. Hồ Chí Minh",
   pos:"Nằm ngoài khơi biển Đông Nam Bộ, cách Vũng Tàu khoảng 97 hải lý.",
   detail:"Vườn quốc gia Côn Đảo nổi tiếng với hệ sinh thái rạn san hô, bãi đẻ của rùa biển và khu di tích lịch sử cách mạng.",
   specialty:"Hạt bàng Côn Đảo, ốc vú nàng, mứt hạt bàng, cua mặt trăng."},
  {id:"phuquoc", name:"Đảo Phú Quốc", type:"Đảo lớn nhất VN", lon:103.98, lat:10.22, unit:"Thuộc tỉnh An Giang",
   pos:"Nằm trong vịnh Thái Lan, phía Tây Nam đất nước.",
   detail:"Là hòn đảo lớn nhất Việt Nam (~574 km²), trung tâm du lịch biển đảo và kinh tế biển tầm cỡ quốc tế.",
   specialty:"Nước mắm Phú Quốc, hồ tiêu, ngọc trai, bún quậy, rượu sim."},
  {id:"thochu", name:"Quần đảo Thổ Chu", type:"Quần đảo cực Tây Nam", lon:103.46, lat:9.30, unit:"Thuộc tỉnh An Giang",
   pos:"Nằm ở cực Tây Nam trên vùng biển vịnh Thái Lan.",
   detail:"Vị trí tiền tiêu quan trọng xác lập đường cơ sở vùng biển Tây Nam Việt Nam, cảnh quan hoang sơ và san hô đa dạng.",
   specialty:"Hải sản tươi sống, cá trích, mực câu đêm."}
];

/* =================== DỮ LIỆU CHÂU LỤC, ĐẠI DƯƠNG & QUỐC GIA CHO QUẢ CẦU 3D =================== */
const continentsData = [
  {id:"asia", name:"Châu Á", center:[95, 34], scaleMul:1.75, area:"44,58 triệu km²", pop:"~4,75 tỉ người",
   desc:"Châu lục lớn nhất và đông dân nhất thế giới, cái nôi của nhiều nền văn minh cổ đại và là động lực tăng trưởng kinh tế năng động.",
   countries:[
     {name:"Việt Nam", lon:106.5, lat:16.0, capital:"Hà Nội", pos:"Phía đông bán đảo Đông Dương (Đông Nam Á)", feat:"34 tỉnh/thành (từ 2025), kinh tế tăng trưởng năng động, xuất khẩu nông sản, điện tử, dệt may hàng đầu."},
     {name:"Nhật Bản", lon:138.2, lat:36.2, capital:"Tokyo", pos:"Quần đảo phía đông châu Á (Thái Bình Dương)", feat:"Cường quốc công nghệ cao, robot, ô tô; thường xuyên chịu động đất, sóng thần."},
     {name:"Trung Quốc", lon:104.2, lat:35.8, capital:"Bắc Kinh", pos:"Đông Á, giáp Thái Bình Dương", feat:"Nền kinh tế lớn thứ 2 thế giới, dân số hơn 1,4 tỉ người, trung tâm sản xuất và thương mại toàn cầu."},
     {name:"Ấn Độ", lon:78.9, lat:21.5, capital:"New Delhi", pos:"Nam Á, giáp Ấn Độ Dương", feat:"Quốc gia đông dân nhất thế giới, thế mạnh công nghệ thông tin, dược phẩm và nông nghiệp."},
     {name:"Hàn Quốc", lon:127.8, lat:36.5, capital:"Seoul", pos:"Nam bán đảo Triều Tiên (Đông Á)", feat:"Nền kinh tế công nghiệp phát triển, nổi bật về bán dẫn, đóng tàu, điện tử và văn hóa Hallyu."},
     {name:"Ả Rập Xê Út", lon:45.0, lat:24.0, capital:"Riyadh", pos:"Bán đảo Ả Rập (Tây Nam Á)", feat:"Quốc gia xuất khẩu dầu mỏ hàng đầu thế giới, đang chuyển dịch mạnh sang năng lượng sạch và du lịch."}
   ]},
  {id:"europe", name:"Châu Âu", center:[15, 50], scaleMul:2.4, area:"10,18 triệu km²", pop:"~742 triệu người",
   desc:"Châu lục phát triển công nghiệp sớm nhất, mật độ đô thị cao và có Liên minh châu Âu (EU) liên kết sâu rộng.",
   countries:[
     {name:"Pháp", lon:2.2, lat:46.6, capital:"Paris", pos:"Tây Âu, giáp Đại Tây Dương & Địa Trung Hải", feat:"Cường quốc hàng không vũ trụ (Airbus), nông nghiệp hiện đại và quốc gia thu hút khách du lịch hàng đầu."},
     {name:"Đức", lon:10.4, lat:51.1, capital:"Berlin", pos:"Trung Âu", feat:"Nền kinh tế lớn nhất EU, nổi tiếng về cơ khí chính xác, ô tô, hóa chất và chuyển dịch năng lượng xanh."},
     {name:"Liên bang Nga", lon:45.0, lat:58.0, capital:"Moskva", pos:"Trải dài Đông Âu và Bắc Á", feat:"Quốc gia có diện tích lớn nhất thế giới (17,1 triệu km²), giàu dầu khí, than, gỗ và công nghiệp vũ trụ."},
     {name:"Vương quốc Anh", lon:-2.5, lat:54.0, capital:"London", pos:"Quần đảo phía Tây Bắc châu Âu", feat:"Trung tâm tài chính toàn cầu (London), dịch vụ, giáo dục và công nghiệp công nghệ cao."},
     {name:"I-ta-li-a", lon:12.5, lat:42.8, capital:"Roma", pos:"Bán đảo Nam Âu, vươn ra Địa Trung Hải", feat:"Thành viên G7, giàu di sản Phục Hưng - La Mã và nổi tiếng về thời trang, thiết kế, cơ khí."}
   ]},
  {id:"africa", name:"Châu Phi", center:[20, 2], scaleMul:1.8, area:"30,37 triệu km²", pop:"~1,48 tỉ người",
   desc:"Châu lục lớn thứ hai thế giới, giàu tài nguyên khoáng sản (vàng, kim cương, dầu khí), có hoang mạc Sahara rộng lớn và dân số trẻ nhất.",
   countries:[
     {name:"Ai Cập", lon:30.8, lat:26.8, capital:"Cairo", pos:"Đông Bắc châu Phi, sở hữu kênh đào Suez", feat:"Nền văn minh sông Nin rực rỡ, kênh đào Suez nối Địa Trung Hải với Biển Đỏ."},
     {name:"Nam Phi", lon:24.0, lat:-29.0, capital:"Pretoria / Cape Town", pos:"Cực Nam châu Phi", feat:"Nền kinh tế công nghiệp - khai khoáng phát triển nhất châu Phi, giàu vàng, kim cương, bạch kim."},
     {name:"Nigeria", lon:8.6, lat:9.0, capital:"Abuja", pos:"Tây Phi, giáp vịnh Guinea", feat:"Quốc gia đông dân nhất châu Phi (~220 triệu người), sản xuất dầu mỏ và điện ảnh Nollywood."},
     {name:"Kenya", lon:37.9, lat:0.0, capital:"Nairobi", pos:"Đông Phi, có đường Xích đạo đi qua", feat:"Trung tâm tài chính Đông Phi, nổi tiếng với thảo nguyên xavan, du lịch sinh thái và trà, cà phê."}
   ]},
  {id:"north_america", name:"Bắc Mỹ", center:[-100, 42], scaleMul:1.75, area:"24,71 triệu km²", pop:"~605 triệu người",
   desc:"Trải dài từ Bắc Cực đến vùng nhiệt đới Trung Mỹ, gồm những nền kinh tế công nghệ - tài chính hàng đầu thế giới.",
   countries:[
     {name:"Hoa Kỳ", lon:-98.5, lat:39.8, capital:"Washington, D.C.", pos:"Trung tâm Bắc Mỹ, giáp cả Đại Tây Dương & Thái Bình Dương", feat:"Siêu cường kinh tế số 1 thế giới, dẫn đầu công nghệ (Silicon Valley), tài chính và nông nghiệp hàng hóa."},
     {name:"Canada", lon:-106.3, lat:56.1, capital:"Ottawa", pos:"Phía Bắc châu Mỹ", feat:"Diện tích lớn thứ 2 thế giới, giàu rừng, dầu khí, khoáng sản và chất lượng sống cao."},
     {name:"Mexico", lon:-102.5, lat:23.6, capital:"Thành phố Mexico", pos:"Phía Nam Bắc Mỹ", feat:"Nền kinh tế lớn thuộc khu vực Mỹ Latinh, thế mạnh sản xuất ô tô, điện tử và di sản văn hóa Maya - Aztec."}
   ]},
  {id:"south_america", name:"Nam Mỹ", center:[-60, -15], scaleMul:1.85, area:"17,84 triệu km²", pop:"~440 triệu người",
   desc:"Sở hữu dãy núi Andes hùng vĩ, đồng bằng Amazon - lá phổi xanh của hành tinh và nguồn tài nguyên sinh học phong phú.",
   countries:[
     {name:"Brazil", lon:-51.9, lat:-14.2, capital:"Brasília", pos:"Phía Đông Nam Mỹ, giáp Đại Tây Dương", feat:"Quốc gia lớn nhất Nam Mỹ, sở hữu phần lớn rừng Amazon, dẫn đầu xuất khẩu cà phê, đậu tương, thịt bò."},
     {name:"Argentina", lon:-63.6, lat:-38.4, capital:"Buenos Aires", pos:"Phía Nam Nam Mỹ", feat:"Thảo nguyên Pampa trù phú, thế mạnh chăn nuôi bò, lúa mì, rượu vang và văn hóa Tango."},
     {name:"Chile", lon:-71.5, lat:-33.4, capital:"Santiago", pos:"Dải đất hẹp ven Thái Bình Dương phía Tây Andes", feat:"Quốc gia khai thác và xuất khẩu đồng (Cu) lớn nhất thế giới, nông sản ôn đới chất lượng cao."}
   ]},
  {id:"oceania", name:"Châu Đại Dương", center:[135, -24], scaleMul:2.1, area:"8,53 triệu km²", pop:"~46 triệu người",
   desc:"Gồm lục địa Ô-xtrây-li-a và hàng vạn đảo lớn nhỏ trên Thái Bình Dương (Melanesia, Micronesia, Polynesia).",
   countries:[
     {name:"Ô-xtrây-li-a (Australia)", lon:133.7, lat:-25.2, capital:"Canberra", pos:"Giữa Ấn Độ Dương và Thái Bình Dương", feat:"Lục địa đảo giàu quặng sắt, than đá, khí đốt; chăn nuôi cừu, bò và giáo dục đại học phát triển."},
     {name:"New Zealand", lon:174.8, lat:-40.9, capital:"Wellington", pos:"Tây Nam Thái Bình Dương", feat:"Cảnh quan núi lửa, sông băng tuyệt đẹp; thế mạnh xuất khẩu sữa, thịt cừu và năng lượng địa nhiệt."}
   ]},
  {id:"antarctica", name:"Châu Nam Cực", center:[0, -82], scaleMul:1.85, area:"14,2 triệu km²", pop:"0 dân cư cố định (~1.000–5.000 nhà khoa học)",
   desc:"Lục địa lạnh nhất, gió mạnh nhất và khô nhất Trái Đất; được bảo vệ theo Hiệp ước Nam Cực chỉ phục vụ mục đích hòa bình và nghiên cứu khoa học.",
   countries:[
     {name:"Các trạm nghiên cứu Quốc tế", lon:0, lat:-80, capital:"Không có quốc gia", pos:"Quanh cực Nam Trái Đất", feat:"Nơi đặt hàng chục trạm nghiên cứu khí hậu, băng hà và sinh học biển (như McMurdo, Vostok, Amundsen-Scott)."}
   ]}
];

const oceansData = [
  {id:"pacific", name:"Thái Bình Dương", lon:-155, lat:5, area:"165,25 triệu km²", depth:"TB 4.280m (Sâu nhất: Rãnh Mariana 10.984m)",
   desc:"Đại dương lớn nhất và sâu nhất Trái Đất, chiếm gần 1/3 diện tích bề mặt hành tinh. Bao quanh bởi 'Vành đai lửa Thái Bình Dương' nhiều núi lửa, động đất."},
  {id:"atlantic", name:"Đại Tây Dương", lon:-35, lat:15, area:"106,46 triệu km²", depth:"TB 3.646m (Sâu nhất: Rãnh Puerto Rico 8.376m)",
   desc:"Đại dương lớn thứ hai thế giới, ngăn cách châu Mỹ với châu Âu và châu Phi; tuyến giao thương hàng hải sôi động bậc nhất lịch sử."},
  {id:"indian", name:"Ấn Độ Dương", lon:78, lat:-18, area:"70,56 triệu km²", depth:"TB 3.741m (Sâu nhất: Rãnh Java 7.258m)",
   desc:"Đại dương ấm nhất thế giới, chịu tác động mạnh của gió mùa, là tuyến đường dầu mỏ trọng yếu nối Tây Nam Á với Đông Á."},
  {id:"arctic", name:"Bắc Băng Dương", lon:10, lat:82, area:"14,06 triệu km²", depth:"TB 1.205m (Sâu nhất: Bồn Molloy ~5.550m)",
   desc:"Đại dương nhỏ nhất và nông nhất, phần lớn mặt nước bị băng bao phủ theo mùa, nhạy cảm nhất với biến đổi khí hậu toàn cầu."},
  {id:"southern", name:"Nam Đại Dương", lon:0, lat:-62, area:"21,96 triệu km²", depth:"TB 3.270m (Sâu nhất: Rãnh Nam Sandwich 7.235m)",
   desc:"Bao quanh Châu Nam Cực từ vĩ tuyến 60°N trở xuống, nổi tiếng với dòng hải lưu vòng Nam Cực mạnh mẽ và hệ sinh thái nhuyễn thể phong phú."}
];

/* =================== DỮ LIỆU GIÁO VIÊN: LỚP HỌC, HỌC SINH & TIẾN ĐỘ GIẢNG DẠY =================== */
let classes = [
  {name:"10A1", code:"GEO101", grade:10, count:32, avg:8.3,
   todayLesson:"Bài 4: Khí quyển, các yếu tố khí hậu & đới khí hậu",
   nextLesson:"Bài 5: Thủy quyển: Nước trên lục địa & Biển, đại dương",
   progressPct:50,
   students:[
     {name:"Trần Bảo Ngọc", email:"ngoc.tb10a1@geoatlas.edu.vn", progress:92, score:9.2},
     {name:"Lê Hoàng Minh", email:"minh.lh10a1@geoatlas.edu.vn", progress:85, score:8.5},
     {name:"Phạm Thảo Vy", email:"vy.pt10a1@geoatlas.edu.vn", progress:78, score:8.0},
     {name:"Nguyễn Đức Huy", email:"huy.nd10a1@geoatlas.edu.vn", progress:68, score:7.4},
     {name:"Vũ Khánh Linh", email:"linh.vk10a1@geoatlas.edu.vn", progress:95, score:9.5},
     {name:"Đỗ Quốc Anh", email:"anh.dq10a1@geoatlas.edu.vn", progress:74, score:7.8}
   ]},
  {name:"10A2", code:"GEO102", grade:10, count:30, avg:7.6,
   todayLesson:"Bài 3: Thạch quyển, nội lực & ngoại lực",
   nextLesson:"Bài 4: Khí quyển, các yếu tố khí hậu & đới khí hậu",
   progressPct:38,
   students:[
     {name:"Hoàng Gia Bảo", email:"bao.hg10a2@geoatlas.edu.vn", progress:80, score:8.1},
     {name:"Nguyễn Quỳnh Anh", email:"anh.nq10a2@geoatlas.edu.vn", progress:72, score:7.5},
     {name:"Trịnh Tuấn Kiệt", email:"kiet.tt10a2@geoatlas.edu.vn", progress:64, score:7.0},
     {name:"Bùi Minh Thư", email:"thu.bm10a2@geoatlas.edu.vn", progress:88, score:8.4},
     {name:"Đặng Hải Nam", email:"nam.dh10a2@geoatlas.edu.vn", progress:58, score:6.8}
   ]},
  {name:"11A1", code:"GEO111", grade:11, count:34, avg:8.0,
   todayLesson:"Bài 12: Liên minh châu Âu (EU)",
   nextLesson:"Bài 13: Khu vực Đông Nam Á",
   progressPct:62,
   students:[
     {name:"Nguyễn Minh Anh", email:"anh.nm11a1@geoatlas.edu.vn", progress:90, score:8.8},
     {name:"Phan Tấn Phát", email:"phat.pt11a1@geoatlas.edu.vn", progress:82, score:8.2},
     {name:"Lý Ngọc Hân", email:"han.ln11a1@geoatlas.edu.vn", progress:76, score:7.6},
     {name:"Tô Nhật Quang", email:"quang.tn11a1@geoatlas.edu.vn", progress:69, score:7.3},
     {name:"Cao Phương Linh", email:"linh.cp11a1@geoatlas.edu.vn", progress:86, score:8.5}
   ]},
  {name:"12A1", code:"GEO121", grade:12, count:30, avg:8.5,
   todayLesson:"Bài 16: Vị trí địa lí & Phạm vi lãnh thổ (34 tỉnh/thành 2025)",
   nextLesson:"Bài 17: Thiên nhiên nhiệt đới ẩm gió mùa & Phân hóa đa dạng",
   progressPct:75,
   students:[
     {name:"Đinh Trọng Nghĩa", email:"nghia.dt12a1@geoatlas.edu.vn", progress:94, score:9.3},
     {name:"Ngô Thanh Trúc", email:"truc.nt12a1@geoatlas.edu.vn", progress:88, score:8.7},
     {name:"Võ Anh Tuấn", email:"tuan.va12a1@geoatlas.edu.vn", progress:81, score:8.0},
     {name:"Lâm Bảo Châu", email:"chau.lb12a1@geoatlas.edu.vn", progress:91, score:9.0},
     {name:"Mai Hữu Phước", email:"phuoc.mh12a1@geoatlas.edu.vn", progress:73, score:7.5}
   ]}
];

let teacherQuestions = [
  {q:"Theo Nghị quyết 202/2025/QH15, Việt Nam có bao nhiêu đơn vị hành chính cấp tỉnh?", type:"Trắc nghiệm"},
  {q:"Phân tích sự phân hóa thiên nhiên theo độ cao ở vùng núi Tây Bắc nước ta.", type:"Tự luận"},
  {q:"Giải thích vì sao đồng bằng sông Cửu Long là vùng sản xuất lúa gạo và thủy sản lớn nhất cả nước.", type:"Tự luận"}
];

/* =================== QUIZ & MAP STATE =================== */
let quizGradeFilter = "all";
let quizIndex = 0;
let quizAnswers = {};
let quizSubmitted = false;

let activeMapTab = "vn"; // 'vn' | 'world' | 'thematic'
let selectedVnId = "hanoi";
let vnSearchTerm = "";
let activeThematic = "climate";

// 3D Globe State
let globeTopo = null;
let globeRot = [-100, -16, 0];
let globeZoomContinent = null; // null = toàn cầu, hoặc object trong continentsData
let globeSelection = null; // thông tin đại dương / châu lục / quốc gia đang chọn
let globeDragStart = null;
let globeDragging = false;
let globeMoved = false;

/* =================== SEED DỮ LIỆU CHO MOCK API (api.js, crud.js, sketchmap.js) =================== */
const SEED = {
  regions: [
    {id:1, name:"Trung du và miền núi Bắc Bộ", desc:"Địa hình núi cao hùng vĩ (Fansipan 3.147m), giàu thủy điện, khoáng sản và cây công nghiệp cận nhiệt.", status:"active"},
    {id:2, name:"Đồng bằng sông Hồng", desc:"Vùng đồng bằng châu thổ trù phú, mật độ dân số cao, trung tâm chính trị - kinh tế - công nghệ phía Bắc.", status:"active"},
    {id:3, name:"Bắc Trung Bộ", desc:"Dải đất hẹp ngang chuyển tiếp khí hậu Bắc - Nam, thế mạnh kinh tế biển, rừng và du lịch di sản.", status:"active"},
    {id:4, name:"Duyên hải Nam Trung Bộ", desc:"Bờ biển khúc khuỷu nhiều vũng vịnh nước sâu, nắng gió dồi dào, phát triển cảng biển và năng lượng tái tạo.", status:"active"},
    {id:5, name:"Tây Nguyên", desc:"Các cao nguyên xếp tầng đất đỏ badan màu mỡ, thủ phủ cà phê, hồ tiêu và thủy điện bậc thang.", status:"active"},
    {id:6, name:"Đông Nam Bộ", desc:"Vùng kinh tế phát triển năng động nhất cả nước với hạt nhân TP. Hồ Chí Minh mở rộng.", status:"active"},
    {id:7, name:"Đồng bằng sông Cửu Long", desc:"Vựa lúa gạo, trái cây và thủy sản lớn nhất Việt Nam, thích ứng với biến đổi khí hậu.", status:"active"}
  ],
  places: [
    {id:1, name:"Đỉnh Fansipan (Lào Cai)", regionId:1, lat:22.30, lng:103.78, icon:"⛰️", desc:"Nóc nhà Đông Dương cao 3.147m, nơi duy nhất có đai ôn đới gió mùa trên núi ở Việt Nam.", status:"active"},
    {id:2, name:"TP. Hà Nội", regionId:2, lat:21.03, lng:105.84, icon:"🏛️", desc:"Thủ đô Việt Nam, trung tâm chính trị, văn hóa, giáo dục và khoa học công nghệ hàng đầu.", status:"active"},
    {id:3, name:"TP. Hải Phòng", regionId:2, lat:20.85, lng:106.58, icon:"⚓", desc:"Thành phố cảng cửa ngõ phía Bắc (hợp nhất Hải Phòng và Hải Dương từ 2025).", status:"active"},
    {id:4, name:"TP. Huế", regionId:3, lat:16.46, lng:107.59, icon:"🏯", desc:"Thành phố trực thuộc Trung ương, nằm ngay phía bắc dãy Bạch Mã - ranh giới khí hậu hai miền.", status:"active"},
    {id:5, name:"TP. Đà Nẵng", regionId:4, lat:15.88, lng:108.15, icon:"🏖️", desc:"Trung tâm kinh tế biển và du lịch miền Trung (hợp nhất Đà Nẵng và Quảng Nam từ 2025).", status:"active"},
    {id:6, name:"Buôn Ma Thuột (Đắk Lắk)", regionId:5, lat:12.67, lng:108.04, icon:"☕", desc:"Trung tâm vùng Tây Nguyên trên cao nguyên đất đỏ badan, nổi tiếng về cà phê và văn hóa cồng chiêng.", status:"active"},
    {id:7, name:"TP. Hồ Chí Minh", regionId:6, lat:10.82, lng:106.78, icon:"🏙️", desc:"Siêu đô thị và đầu tàu kinh tế cả nước (hợp nhất TP.HCM, Bình Dương và Bà Rịa - Vũng Tàu).", status:"active"},
    {id:8, name:"TP. Cần Thơ", regionId:7, lat:9.92, lng:105.78, icon:"🚤", desc:"Đô thị trung tâm vùng ĐB sông Cửu Long (hợp nhất Cần Thơ, Sóc Trăng và Hậu Giang).", status:"active"}
  ],
  layerTypes: [
    {id:1, code:"climate", name:"Khí hậu", status:"active"},
    {id:2, code:"terrain", name:"Địa hình", status:"active"},
    {id:3, code:"population", name:"Dân cư", status:"active"},
    {id:4, code:"economy", name:"Kinh tế", status:"active"}
  ],
  mapLayers: [
    {id:1, mapName:"Bản đồ Việt Nam", typeCode:"climate", name:"Lượng mưa trung bình năm", color:"#1565c0", status:"active"},
    {id:2, mapName:"Bản đồ Việt Nam", typeCode:"terrain", name:"Độ cao địa hình", color:"#b45309", status:"active"},
    {id:3, mapName:"Bản đồ Việt Nam", typeCode:"population", name:"Mật độ dân số", color:"#a93226", status:"active"},
    {id:4, mapName:"Bản đồ Việt Nam", typeCode:"economy", name:"Trọng điểm công nghiệp - dịch vụ", color:"#1f6f54", status:"active"}
  ],
  layerData: [
    {id:1, layerId:1, placeId:1, value:"2.400 – 2.800 mm/năm", level:5, status:"active"},
    {id:2, layerId:1, placeId:4, value:"2.500 – 3.000 mm/năm", level:5, status:"active"},
    {id:3, layerId:1, placeId:2, value:"1.600 – 1.800 mm/năm", level:3, status:"active"},
    {id:4, layerId:1, placeId:7, value:"1.800 – 2.000 mm/năm", level:4, status:"active"},
    {id:5, layerId:2, placeId:1, value:"Núi cao (> 2.600m)", level:5, status:"active"},
    {id:6, layerId:2, placeId:6, value:"Cao nguyên badan (500–800m)", level:3, status:"active"},
    {id:7, layerId:2, placeId:8, value:"Đồng bằng phù sa (< 10m)", level:1, status:"active"},
    {id:8, layerId:3, placeId:2, value:"Rất cao (> 2.600 người/km²)", level:5, status:"active"},
    {id:9, layerId:3, placeId:7, value:"Cao nhất cả nước (~2.000 người/km²)", level:5, status:"active"},
    {id:10, layerId:3, placeId:6, value:"Trung bình (~185 người/km²)", level:2, status:"active"},
    {id:11, layerId:4, placeId:7, value:"Đầu tàu kinh tế quốc gia", level:5, status:"active"},
    {id:12, layerId:4, placeId:3, value:"Trung tâm cảng biển - công nghiệp", level:4, status:"active"}
  ],
  assignments: [
    {id:1, title:"Phân tích 34 đơn vị hành chính Việt Nam sau sáp nhập 2025", desc:"Trình bày tên 6 thành phố trực thuộc Trung ương mới và nêu ít nhất 2 ý nghĩa của việc sắp xếp lại đơn vị hành chính cấp tỉnh theo Nghị quyết 202/2025/QH15.", due:"2026-12-20", status:"active"},
    {id:2, title:"So sánh đặc điểm khí hậu miền Bắc và miền Nam qua dãy Bạch Mã", desc:"Phân tích tác động của gió mùa Đông Bắc và địa hình dãy Bạch Mã (16°B) đến sự phân hóa thiên nhiên theo chiều Bắc - Nam.", due:"2026-12-28", status:"active"}
  ],
  submissions: [
    {id:1, assignmentId:1, username:"student", studentName:"Nguyễn Minh Anh", content:"Theo Nghị quyết 202/2025/QH15, Việt Nam có 34 đơn vị hành chính cấp tỉnh gồm 28 tỉnh và 6 thành phố trực thuộc Trung ương là Hà Nội, Hải Phòng, Huế, Đà Nẵng, TP. Hồ Chí Minh và Cần Thơ. Việc sắp xếp giúp mở rộng không gian phát triển vùng, tinh gọn bộ máy và kết nối hạ tầng liên tỉnh hiệu quả hơn.", status:"graded", score:9, feedback:"Trình bày chính xác, đầy đủ 6 thành phố TW và nêu rõ ý nghĩa liên kết vùng.", submittedAt:"2026-12-04 19:30:00"}
  ],
  notifications: [
    {id:1, title:"Cập nhật bản đồ 34 tỉnh/thành theo Nghị quyết 202/2025/QH15", body:"Hệ thống đã cập nhật đầy đủ dữ liệu sáp nhập 28 tỉnh và 6 thành phố trực thuộc TW trong Hải đồ Việt Nam.", audience:"all", status:"active", createdAt:"2026-12-04 08:00:00"},
    {id:2, title:"Nhắc hạn nộp bài Địa lí Việt Nam", body:"Các em học sinh hoàn thành bài phân tích 34 đơn vị hành chính và nộp tại mục Nộp bài & Phản hồi.", audience:"student", status:"active", createdAt:"2026-12-05 09:00:00"},
    {id:3, title:"Hướng dẫn sử dụng công cụ Dựng bản đồ & lớp", body:"Giáo viên có thể tạo thêm vùng, địa danh và lớp chồng chuyên đề mới để minh họa trực tiếp trên lớp.", audience:"teacher", status:"active", createdAt:"2026-12-05 10:15:00"}
  ]
};
