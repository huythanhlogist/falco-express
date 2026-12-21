export type BlogContentBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "list"; items: string[] }
  | { type: "note"; text: string };

export type BlogPost = {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  excerpt: string;
  publishedAt: string;
  content: BlogContentBlock[];
};

/**
 * Nguồn dữ liệu bài blog — mỗi bài là 1 object tĩnh trong mảng này, không
 * lấy từ CMS/DB. Trang danh sách (/blog) và trang chi tiết (/blog/[slug])
 * đều generateStaticParams từ mảng này nên được prerender thành HTML tĩnh
 * ở build time, giống các trang /gui-hang-di-*.
 */
export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "gui-thuc-pham-dac-san-di-chau-au-dung-cach",
    title:
      "Gửi thực phẩm, đặc sản Việt Nam đi châu Âu: loại nào gửi được, loại nào bị giữ ở hải quan?",
    metaTitle: "Gửi đồ ăn, đặc sản đi châu Âu đúng cách | Falco Express",
    metaDescription:
      "Thịt, sữa tươi hầu như không được gửi vào EU và Anh từ Việt Nam. Xem danh sách thực phẩm được gửi, bị cấm và cách đóng gói để hàng đến tay người thân ở Anh, Đức, Pháp nguyên vẹn.",
    excerpt:
      "Thịt, sữa tươi hầu như không được phép gửi vào EU và Anh từ Việt Nam — trong khi đồ khô đóng gói kín lại rất dễ đi. Danh sách cụ thể và cách đóng gói đúng để hàng đến tay người nhận nguyên vẹn.",
    publishedAt: "2026-09-12",
    content: [
      {
        type: "p",
        text: "Thực phẩm khô và đặc sản quê nhà luôn là mặt hàng được gửi nhiều nhất cho người thân, du học sinh Việt đang sống ở Anh, Đức, Pháp, Hà Lan, Séc, Ba Lan. Nhưng đây cũng là loại hàng dễ gặp rắc rối nhất: gửi nhầm mặt hàng bị hạn chế, hàng có thể bị hải quan nước nhận giữ lại, tiêu huỷ hoặc trả về — vừa mất hàng vừa mất phí. Dưới đây là những gì bạn nên biết trước khi đóng gói.",
      },
      {
        type: "h2",
        text: "Nhóm thực phẩm hầu như KHÔNG được gửi vào EU và Anh từ Việt Nam",
      },
      {
        type: "p",
        text: "Theo quy định chung của Liên minh châu Âu (áp dụng cho Đức, Pháp, Hà Lan, Séc, Ba Lan) và Vương quốc Anh, các sản phẩm có nguồn gốc động vật gửi từ nước ngoài khối như Việt Nam tới một cá nhân gần như không được phép nhập cảnh — kể cả khi đã đóng gói kín, hút chân không hay cấp đông. Mục đích là ngăn dịch bệnh động vật lây lan qua đường thực phẩm.",
      },
      {
        type: "list",
        items: [
          "Thịt tươi, thịt đông lạnh, thịt hun khói, giò chả, ruốc thịt, xúc xích, jambon",
          "Sữa tươi, sữa bột, phô mai, bơ và các chế phẩm từ sữa",
          "Trứng và các sản phẩm chế biến từ trứng chưa qua xử lý công nghiệp",
          "Hải sản tươi sống, ốc, hàu chưa qua chế biến đóng hộp",
        ],
      },
      {
        type: "note",
        text: "EU có một vài ngoại lệ rất hẹp (ví dụ mật ong, một số loại hải sản/ốc sên tới 2kg, cá và sản phẩm cá tới 20kg theo quy định về hàng gửi cho cá nhân), và sữa bột trẻ em dưới 2kg còn nguyên bao bì thương hiệu cho nhu cầu y tế. Đây là ngưỡng tối đa được phép, không đồng nghĩa mọi lô hàng thuộc nhóm này đều được chấp nhận — Falco Express khuyến nghị không gửi các mặt hàng động vật tươi/chế biến qua đường bưu kiện cá nhân để tránh rủi ro bị giữ hoặc tiêu huỷ tại hải quan.",
      },
      {
        type: "h2",
        text: "Nhóm thực phẩm thường gửi được nếu đóng gói đúng cách",
      },
      {
        type: "list",
        items: [
          "Đồ khô đóng gói kín, hạn sử dụng dài: miến, bún khô, phở khô, mì gói",
          "Gia vị khô: tiêu, nghệ, sả bột, ớt bột; nước mắm, nước tương đóng chai kín, chống rò rỉ",
          "Bánh kẹo, đặc sản đóng gói công nghiệp có hạn dùng rõ ràng: bánh đậu xanh, mứt, kẹo dừa, cà phê, trà",
          "Đồ ăn vặt đóng gói kín: bim bim, rong biển, hạt điều, hạt sen sấy, trái cây sấy khô",
        ],
      },
      {
        type: "note",
        text: "Đây là nhóm rủi ro thấp nhưng không có nghĩa 100% được chấp nhận trong mọi trường hợp — hải quan nước nhận vẫn có thể kiểm tra ngẫu nhiên bất kỳ kiện hàng nào. Khai đúng, khai đủ nội dung trên tờ khai vẫn là yếu tố quan trọng nhất.",
      },
      {
        type: "h2",
        text: "3 nguyên tắc đóng gói để thực phẩm không hỏng, không bị giữ",
      },
      {
        type: "list",
        items: [
          "Ưu tiên hàng khô, hút chân không; hạn chế gửi chất lỏng hoặc hàng dễ vỡ nếu không thật sự cần thiết",
          "Ghi nhãn rõ ràng bằng tiếng Anh: tên sản phẩm, thành phần chính, để hải quan nước nhận dễ đối chiếu",
          "Khai đúng và đủ trên tờ khai hải quan — không khai chung chung là \"quà tặng\" cho mọi loại hàng và không khai thấp giá trị hơn thực tế, vì đây là nguyên nhân phổ biến khiến kiện hàng bị giữ lâu hơn hoặc phát sinh phí kiểm tra",
        ],
      },
      {
        type: "h2",
        text: "Chưa chắc mặt hàng của bạn có gửi được không?",
      },
      {
        type: "p",
        text: "Vì quy định hải quan khác nhau theo từng nước và có thể thay đổi theo thời gian, Falco Express luôn kiểm tra trước khi nhận đóng gói. Bạn chỉ cần nhắn Zalo hoặc gọi hotline mô tả loại hàng muốn gửi, đội ngũ Falco sẽ tư vấn miễn phí có gửi được hay không trước khi bạn mất công đóng gói.",
      },
      {
        type: "note",
        text: "Thông tin trong bài viết tổng hợp từ quy định chung của Liên minh châu Âu và Vương quốc Anh về nhập khẩu sản phẩm có nguồn gốc động vật cho mục đích cá nhân (cập nhật 09/2026), mang tính tham khảo, không phải tư vấn pháp lý hay hải quan chính thức. Quy định có thể thay đổi và khác nhau theo từng lô hàng cụ thể — liên hệ Falco Express hoặc cơ quan hải quan nước nhận để được tư vấn chính xác cho trường hợp của bạn.",
      },
    ],
  },
  {
    slug: "ddp-la-gi-gui-hang-quoc-te-tron-goi-thue-hai-quan",
    title:
      "DDP là gì? Vì sao gửi quà, đồ dùng cho người thân ở nước ngoài nên chọn dịch vụ lo trọn thuế, hải quan",
    metaTitle: "DDP là gì trong gửi hàng quốc tế? | Falco Express",
    metaDescription:
      "DDP và DAP/DDU khác nhau ở chỗ ai trả thuế nhập khẩu khi hàng đến nơi. Tìm hiểu vì sao chọn đúng hình thức giúp người nhận ở Anh, Đức, Pháp... không bị bất ngờ vì phí phát sinh khi nhận hàng.",
    excerpt:
      "Rất nhiều người chỉ biết mình phải trả thêm phí hải quan khi bưu tá đã đứng trước cửa. DDP và DAP/DDU khác nhau ở đúng chỗ này — hiểu rõ trước khi gửi giúp người nhận đỡ bất ngờ, đỡ mất thời gian.",
    publishedAt: "2026-09-21",
    content: [
      {
        type: "p",
        text: "Một tình huống khá phổ biến: người thân ở Anh, Đức, Pháp... nhận được tin nhắn từ bưu tá hoặc hải quan báo phải đóng thêm một khoản phí mới được nhận hàng — dù người gửi ở Việt Nam đã trả tiền cước đầy đủ. Đây không phải lỗi của bên vận chuyển, mà là do hình thức khai hải quan của lô hàng đó thuộc loại người nhận tự trả thuế. Bài viết này giải thích sự khác nhau giữa hai hình thức phổ biến, để bạn biết cần hỏi gì trước khi gửi.",
      },
      {
        type: "h2",
        text: "DDP và DAP/DDU khác nhau ở điểm nào?",
      },
      {
        type: "list",
        items: [
          "DDP (Delivered Duty Paid — giao hàng đã trả thuế): đơn vị vận chuyển/người gửi đã tính và nộp thuế nhập khẩu, VAT, phí thông quan từ trước. Người nhận chỉ việc nhận hàng, không phải trả thêm khoản nào.",
          "DAP / DDU (Delivered At Place / Delivered Duty Unpaid — giao hàng, thuế chưa trả): hàng được giao tới địa chỉ nhận, nhưng thuế nhập khẩu và phí thông quan (nếu có) do người nhận tự đóng trực tiếp cho hải quan hoặc bưu tá khi nhận hàng.",
        ],
      },
      {
        type: "note",
        text: "DDU là cách gọi quen thuộc trong ngành chuyển phát, tuy không còn là thuật ngữ Incoterms chính thức (đã được thay bằng DAP từ năm 2010) nhưng vẫn được nhiều đơn vị vận chuyển và khách hàng dùng với cùng ý nghĩa: người nhận tự lo phần thuế.",
      },
      {
        type: "h2",
        text: "Vì sao hình thức này quan trọng với hàng gửi cho cá nhân?",
      },
      {
        type: "p",
        text: "Khi gửi quà, thực phẩm, đồ dùng cho người thân, du học sinh ở nước ngoài, người nhận thường không rành thủ tục hải quan tại nước sở tại. Nếu lô hàng đi theo hình thức DAP/DDU và vượt ngưỡng miễn thuế hàng cá nhân của nước nhận, người nhận có thể phải tự liên hệ hải quan, tự đóng phí, thậm chí hàng bị giữ tại kho vài ngày cho tới khi hoàn tất — gây bất tiện và đôi khi phát sinh thêm phí lưu kho.",
      },
      {
        type: "p",
        text: "Với hình thức DDP, toàn bộ phần này được xử lý trước ở đầu gửi, người nhận chỉ cần ký nhận — phù hợp hơn khi người nhận là người lớn tuổi, không quen thủ tục giấy tờ, hoặc chỉ đang ở nước ngoài ngắn hạn (du học sinh, người mới sang).",
      },
      {
        type: "h2",
        text: "3 câu nên hỏi trước khi gửi để tránh bất ngờ",
      },
      {
        type: "list",
        items: [
          "Cước phí đã bao gồm thuế nhập khẩu và phí thông quan ở đầu nhận chưa, hay người nhận sẽ phải trả thêm?",
          "Nếu lô hàng vượt ngưỡng miễn thuế của nước nhận, ai là người đứng ra khai và nộp thuế?",
          "Nếu hàng bị giữ ở hải quan để kiểm tra, đơn vị vận chuyển có hỗ trợ xử lý hay người nhận phải tự liên hệ?",
        ],
      },
      {
        type: "h2",
        text: "Falco Express xử lý phần thủ tục hải quan như thế nào?",
      },
      {
        type: "p",
        text: "Với dịch vụ chuyển phát quốc tế, Falco Express hỗ trợ trọn gói thủ tục hải quan và chứng từ xuất khẩu ngay từ đầu gửi tại Việt Nam — khách gửi chỉ cần đóng gói và khai đúng, đủ giá trị hàng hoá, đội ngũ Falco lo phần chứng từ và thủ tục còn lại. Ngưỡng miễn thuế hàng cá nhân khác nhau theo từng nước (ví dụ EU, Anh) đã được Falco tổng hợp riêng trong phần Hỏi–đáp hải quan ở từng trang tuyến (Đức, Anh, Pháp, Hà Lan, Séc, Ba Lan).",
      },
      {
        type: "note",
        text: "Ngưỡng miễn thuế và quy định thông quan có thể thay đổi theo thời gian và khác nhau theo loại hàng, giá trị khai báo của từng lô hàng cụ thể. Nội dung bài viết mang tính tham khảo chung, không phải tư vấn thuế/hải quan chính thức. Trước khi gửi, hãy nhắn Zalo hoặc gọi hotline Falco Express để được kiểm tra cụ thể cho lô hàng của bạn, tránh phát sinh chi phí ngoài dự kiến cho người nhận.",
      },
    ],
  },
  {
    slug: "hang-cam-hang-han-che-khi-gui-di-chau-au-va-anh",
    title:
      "Gửi hàng đi Anh, Đức, Pháp, Hà Lan, Séc, Ba Lan: hàng gì bị cấm hoặc hạn chế, ngoài thực phẩm?",
    metaTitle: "Hàng cấm, hàng hạn chế khi gửi đi châu Âu & Anh | Falco Express",
    metaDescription:
      "Pin lithium, nước hoa, hàng giả, vũ khí... là những nhóm hàng dễ bị giữ hoặc từ chối nhất khi gửi đi Anh, Đức, Pháp. Xem danh sách cụ thể trước khi đóng gói để tránh mất hàng, mất phí.",
    excerpt:
      "Không chỉ thực phẩm tươi sống mới bị giữ ở hải quan — pin sạc dự phòng, nước hoa, hàng giả hay đồ cổ cũng là những nhóm hàng rất dễ gặp rắc rối. Danh sách cụ thể để kiểm tra trước khi đóng gói.",
    publishedAt: "2026-09-28",
    content: [
      {
        type: "p",
        text: "Nhiều khách hỏi Falco Express không chỉ về thực phẩm mà còn về pin sạc dự phòng, nước hoa, mỹ phẩm, hàng xách tay, đồ cổ... \"gửi được không?\". Câu trả lời phụ thuộc vào việc mặt hàng đó bị cấm hoàn toàn theo luật hải quan nước đến, hay chỉ bị hạn chế và cần khai báo/đóng gói đúng cách. Phân biệt rõ hai nhóm này trước khi đóng gói giúp bạn tránh mất hàng, mất phí kiểm tra hoặc bị trả hàng về.",
      },
      {
        type: "h2",
        text: "Nhóm hàng bị cấm hoàn toàn (theo luật hải quan nước đến)",
      },
      {
        type: "p",
        text: "Lấy ví dụ từ danh mục hàng cấm nhập khẩu chính thức của Vương quốc Anh (gov.uk, cập nhật 09/2026) — các nhóm hàng dưới đây bị cấm tuyệt đối, không có ngoại lệ cho hàng cá nhân/quà tặng:",
      },
      {
        type: "list",
        items: [
          "Hàng giả, hàng nhái vi phạm quyền sở hữu trí tuệ (nhãn hiệu, bản quyền)",
          "Ma tuý, chất kích thích, dược phẩm thuộc danh mục kiểm soát không có giấy phép nhập khẩu",
          "Vũ khí, đạn dược, súng/vũ khí giả giống thật, mìn sát thương",
          "Sản phẩm từ động vật, thực vật quý hiếm thuộc danh mục CITES (ngà voi, một số loại lông thú, mai rùa...) nếu không có giấy phép đặc biệt",
          "Ấn phẩm khiêu dâm, phản cảm theo quy định pháp luật nước sở tại",
        ],
      },
      {
        type: "note",
        text: "Đây là ví dụ theo danh mục của Anh — Đức, Pháp, Hà Lan, Séc, Ba Lan (đều thuộc EU) có khung pháp lý về hàng giả, vũ khí, CITES tương tự nhau ở mức độ chung, nhưng danh mục chi tiết và mức xử phạt có thể khác nhau theo từng nước. Không nên suy ra một mặt hàng được phép ở nước này thì cũng được phép ở nước khác.",
      },
      {
        type: "h2",
        text: "Nhóm hàng hạn chế — không bị cấm, nhưng cần khai báo hoặc đóng gói đúng chuẩn",
      },
      {
        type: "list",
        items: [
          "Pin lithium, pin sạc dự phòng: phần lớn hãng vận chuyển hàng không hạn chế nghiêm ngặt việc gửi pin rời (không gắn liền thiết bị) do quy định an toàn hàng không, nhiều trường hợp phải khai báo riêng hoặc không nhận gửi pin tách rời",
          "Chất lỏng dễ cháy: nước hoa, sơn móng tay, một số mỹ phẩm/gel chứa cồn — cần đóng gói kín, khai đúng loại hàng, một số nước giới hạn thể tích/số lượng",
          "Thực phẩm chức năng, thuốc không kê đơn: cần khai rõ thành phần, tên hoạt chất; một số nước yêu cầu giấy tờ nếu số lượng lớn",
          "Đồ cổ, đồ có giá trị nghệ thuật/lịch sử: một số nước yêu cầu giấy tờ chứng minh nguồn gốc trước khi cho xuất/nhập khẩu",
        ],
      },
      {
        type: "note",
        text: "Phần lớn hạn chế về pin và chất lỏng dễ cháy đến từ quy định an toàn vận chuyển hàng không quốc tế (áp dụng chung cho ngành, không riêng đơn vị nào), nên gần như mọi đơn vị chuyển phát quốc tế đều áp dụng nguyên tắc tương tự — không phải điều riêng của Falco Express.",
      },
      {
        type: "h2",
        text: "Vì sao \"cứ đóng gói rồi gửi thử\" là cách dễ mất tiền nhất",
      },
      {
        type: "p",
        text: "Với hàng thuộc nhóm hạn chế, việc đóng gói xong mới phát hiện không gửi được thường dẫn tới một trong ba tình huống: hàng bị giữ lại tại kho ở Việt Nam hoặc hải quan nước đến để kiểm tra thêm (mất thời gian), phải tháo bỏ phần không hợp lệ trước khi gửi tiếp (ví dụ tháo pin rời), hoặc hàng bị trả lại người gửi — trong mọi trường hợp bạn đều mất công đóng gói và có thể mất thêm phí xử lý.",
      },
      {
        type: "h2",
        text: "Cách kiểm tra nhanh trước khi đóng gói",
      },
      {
        type: "p",
        text: "Vì danh mục hàng cấm/hạn chế khác nhau theo từng nước và có thể thay đổi theo thời gian, Falco Express luôn kiểm tra trước khi nhận đóng gói. Bạn chỉ cần nhắn Zalo hoặc gọi hotline mô tả loại hàng và nước đến, đội ngũ Falco sẽ tư vấn miễn phí có gửi được hay không, cần khai báo gì trước khi bạn đóng gói — áp dụng cho cả hàng thực phẩm (xem bài viết riêng về thực phẩm/đặc sản) lẫn các mặt hàng khác trong bài này.",
      },
      {
        type: "note",
        text: "Thông tin trong bài viết tổng hợp từ danh mục hàng cấm/hạn chế nhập khẩu chính thức của Chính phủ Anh (gov.uk, cập nhật 09/2026) và các quy định an toàn phổ biến trong ngành vận chuyển hàng không quốc tế, mang tính tham khảo chung, không phải tư vấn pháp lý hay hải quan chính thức. Danh mục cụ thể khác nhau theo từng nước và từng lô hàng — liên hệ Falco Express hoặc cơ quan hải quan nước nhận để được tư vấn chính xác cho trường hợp của bạn.",
      },
    ],
  },
  {
    slug: "gui-do-cho-du-hoc-sinh-moi-sang-chau-au",
    title:
      "Gửi đồ cho du học sinh Việt mới sang Anh, Đức, Pháp, Hà Lan, Séc, Ba Lan: nên chuẩn bị gì, đóng gói thế nào?",
    metaTitle: "Gửi đồ cho du học sinh mới sang châu Âu, Anh | Falco Express",
    metaDescription:
      "Sau vài tuần ổn định chỗ ở, nhiều phụ huynh muốn gửi thêm đồ cho con mới sang du học. Nên gửi gì, đóng gói ra sao, cần lưu ý gì về địa chỉ và hải quan — hướng dẫn thực tế từ Falco Express.",
    excerpt:
      "Mùa nhập học mới, sau khi con đã ổn định chỗ ở vài tuần, nhiều phụ huynh muốn gửi thêm thực phẩm, đồ dùng quen thuộc. Nên gửi gì, đóng gói thế nào để hàng đến nguyên vẹn, không vướng hải quan?",
    publishedAt: "2026-10-05",
    content: [
      {
        type: "p",
        text: "Tháng 9–10 là thời điểm nhiều du học sinh Việt Nam bắt đầu năm học mới tại Anh, Đức, Pháp, Hà Lan, Séc, Ba Lan. Sau vài tuần đầu bận rộn làm quen chỗ ở, trường lớp, không ít phụ huynh muốn gửi thêm một gói đồ hỗ trợ con: vài món ăn quen vị, gia vị để tự nấu, hay đơn giản là vài món đồ dùng còn thiếu. Vì đây thường là lần gửi đồ đầu tiên cho một địa chỉ mới, chưa quen, nên cần chuẩn bị kỹ hơn bình thường một chút.",
      },
      {
        type: "h2",
        text: "Nhóm đồ phụ huynh thường gửi thêm sau vài tuần con ổn định chỗ ở",
      },
      {
        type: "list",
        items: [
          "Thực phẩm khô, gia vị nấu ăn quen thuộc (mì, miến, gia vị khô, nước mắm/nước tương đóng chai kín) — giúp con tự nấu ăn tiết kiệm hơn ăn ngoài, xem nhóm thực phẩm được phép gửi trong bài viết riêng về thực phẩm/đặc sản",
          "Đặc sản, bánh kẹo quê nhà đóng gói công nghiệp, hạn sử dụng rõ ràng",
          "Quần áo ấm phù hợp khí hậu lạnh hơn Việt Nam, nếu con sang vào mùa thu/đông chưa kịp mua sắm đầy đủ",
          "Vài món đồ dùng cá nhân, kỷ niệm nhỏ gọn mà con quên mang hoặc không mua được ngay ở nước sở tại",
        ],
      },
      {
        type: "h2",
        text: "Những nhóm hàng nên cân nhắc kỹ trước khi gửi kèm",
      },
      {
        type: "p",
        text: "Vì đây thường là kiện hàng gửi gấp, phụ huynh dễ gói kèm luôn những món thuộc nhóm hạn chế hoặc cấm mà không để ý. Một số nhóm cần kiểm tra lại trước khi đóng gói — đã nêu chi tiết trong bài viết riêng về hàng cấm/hạn chế:",
      },
      {
        type: "list",
        items: [
          "Pin lithium rời: sạc dự phòng, pin thay thế cho tai nghe/đèn pin — phần lớn hãng vận chuyển hàng không hạn chế nghiêm ngặt khi tách rời khỏi thiết bị",
          "Thực phẩm tươi sống, chế phẩm từ sữa và thịt (giò chả, ruốc, phô mai tự làm...) — gần như không được phép gửi vào EU và Anh dù đã cấp đông hay hút chân không",
          "Chất lỏng dễ cháy hoặc dễ rò rỉ: nước hoa, dầu gió, một số mỹ phẩm dạng gel — nếu vẫn muốn gửi, cần đóng gói kín, khai đúng loại hàng",
          "Thực phẩm chức năng, thuốc không kê đơn — cần khai rõ thành phần, tên hoạt chất, tránh gửi số lượng lớn nếu chưa hỏi trước",
        ],
      },
      {
        type: "h2",
        text: "3 nguyên tắc đóng gói để đồ đến nơi nguyên vẹn",
      },
      {
        type: "list",
        items: [
          "Tách riêng thực phẩm với quần áo, đồ điện tử trong các lớp đóng gói khác nhau, tránh mùi hoặc rò rỉ ảnh hưởng lẫn nhau khi vận chuyển dài ngày",
          "Chèn lót kỹ từng món dễ vỡ, dùng thùng đúng kích cỡ thay vì thùng quá to khiến đồ xô lệch bên trong",
          "Khai đúng và đủ nội dung, giá trị từng món trên tờ khai hải quan — không khai chung chung \"quà tặng\" cho toàn bộ kiện hàng, đặc biệt nếu có vài món giá trị cao hơn bình thường",
        ],
      },
      {
        type: "h2",
        text: "Lưu ý riêng khi người nhận là du học sinh mới sang",
      },
      {
        type: "p",
        text: "Khác với gửi cho người đã ở ổn định lâu năm, du học sinh mới sang đôi khi chưa có địa chỉ lâu dài ngay (ở tạm ký túc xá ngắn hạn, chờ chuyển phòng, chờ ký hợp đồng thuê nhà...). Trước khi gửi, nên xác nhận lại với con: địa chỉ ghi trên vận đơn có phải nơi con sẽ ở đủ lâu để nhận hàng không, số điện thoại liên hệ còn dùng được không — tránh trường hợp hàng tới nơi nhưng người nhận đã chuyển chỗ ở.",
      },
      {
        type: "note",
        text: "Vì đây thường là lần đầu con tự nhận và làm việc với hải quan nước sở tại, dịch vụ DDP (Falco Express lo trọn thuế, thủ tục hải quan từ phía Việt Nam) giúp con không phải tự đóng thêm phí hay làm thủ tục phát sinh khi nhận hàng — xem thêm trong bài viết riêng về DDP.",
      },
      {
        type: "h2",
        text: "Chưa chắc nên gửi gì hoặc đóng gói thế nào?",
      },
      {
        type: "p",
        text: "Mỗi gia đình có nhu cầu khác nhau — có nhà muốn gửi nhiều thực phẩm, có nhà ưu tiên quần áo ấm hoặc đồ dùng học tập. Bạn chỉ cần nhắn Zalo hoặc gọi hotline mô tả những món muốn gửi và nước con đang ở, đội ngũ Falco Express sẽ tư vấn miễn phí món nào gửi được, cần đóng gói ra sao trước khi bạn chuẩn bị kiện hàng.",
      },
      {
        type: "note",
        text: "Thông tin trong bài viết mang tính hướng dẫn chung dựa trên kinh nghiệm đóng gói, không phải tư vấn pháp lý hay hải quan chính thức. Quy định hàng cấm/hạn chế cụ thể theo từng nước đã nêu trong bài viết riêng — liên hệ Falco Express để được kiểm tra chính xác cho từng món hàng trước khi gửi.",
      },
    ],
  },
  {
    slug: "chuyen-do-ca-nhan-dinh-cu-chau-au-anh-ho-so-can-chuan-bi",
    title:
      "Chuyển đồ cá nhân sang châu Âu, Anh khi định cư dài hạn: khác gửi quà ngắn hạn thế nào, cần hồ sơ gì?",
    metaTitle: "Chuyển đồ cá nhân khi định cư châu Âu, Anh | Falco Express",
    metaDescription:
      "Định cư dài hạn ở Đức, Pháp, Hà Lan, Séc, Ba Lan hoặc Anh có thể được miễn thuế nhập khẩu đồ dùng cá nhân mang theo, nhưng cần đúng điều kiện và hồ sơ. Xem checklist cụ thể trước khi đóng gói.",
    excerpt:
      "Khác với gửi quà hay gửi đồ ngắn hạn, chuyển đồ cá nhân khi định cư dài hạn có một loại miễn thuế riêng (Transfer of Residence) — nhưng chỉ áp dụng nếu đúng điều kiện và có đủ hồ sơ từ trước.",
    publishedAt: "2026-10-12",
    content: [
      {
        type: "p",
        text: "Các bài viết trước của Falco Express chủ yếu nói về gửi quà, gửi đồ ăn, đồ dùng ngắn hạn cho người thân, du học sinh đang sống ở nước ngoài. Nhưng có một nhóm khách hàng khác hẳn: những người chuẩn bị định cư dài hạn — đoàn tụ gia đình, chuyển diện cư trú, ở lại làm việc lâu dài sau khi tốt nghiệp — cần chuyển cả một phần đồ đạc cá nhân, không chỉ vài món quà. Đây là nhóm hàng có quy định thuế quan khác hẳn, và nếu chuẩn bị đúng cách có thể được miễn phần lớn thuế nhập khẩu.",
      },
      {
        type: "h2",
        text: "Vì sao \"chuyển đồ định cư\" khác với \"gửi quà, gửi đồ ngắn hạn\"?",
      },
      {
        type: "p",
        text: "Gửi quà hay gửi đồ cho người đã ở sẵn nước ngoài áp dụng ngưỡng miễn thuế hàng cá nhân thông thường (đã nêu trong bài viết về DDP và từng trang tuyến riêng) — thường chỉ vài chục euro/bảng Anh mỗi lô hàng. Nhưng khi một người chuyển nơi cư trú thường xuyên từ Việt Nam sang EU hoặc Anh, pháp luật hải quan của cả khối EU và Anh có một chế độ riêng gọi là miễn thuế chuyển nơi cư trú (Transfer of Residence relief), cho phép mang theo đồ dùng cá nhân đã sở hữu từ trước mà không phải nộp thuế nhập khẩu — với điều kiện đúng quy định và có hồ sơ chứng minh.",
      },
      {
        type: "h2",
        text: "Điều kiện chung tại EU (áp dụng cho Đức, Pháp, Hà Lan, Séc, Ba Lan)",
      },
      {
        type: "p",
        text: "Theo Quy định (EC) số 1186/2009 của Liên minh châu Âu về miễn thuế hải quan, một người chuyển nơi cư trú thường xuyên từ nước ngoài EU (như Việt Nam) vào EU có thể được miễn thuế nhập khẩu cho đồ dùng cá nhân nếu đáp ứng các điều kiện sau:",
      },
      {
        type: "list",
        items: [
          "Đã sở hữu và sử dụng các đồ vật không tiêu hao (đồ nội thất, vật dụng cá nhân...) tối thiểu 6 tháng trước khi rời Việt Nam",
          "Đã cư trú liên tục ngoài EU tối thiểu 12 tháng trước khi chuyển sang",
          "Phải khai báo nhập khẩu đồ đạc trong vòng 12 tháng kể từ khi bắt đầu cư trú tại EU — có thể nhập một lần hoặc chia làm nhiều đợt",
          "Trong 12 tháng sau khi khai báo, không được bán, cho mượn, cho thuê hoặc chuyển nhượng đồ đã miễn thuế nếu chưa thông báo trước cho hải quan — nếu vi phạm sẽ bị truy thu thuế theo mức tại thời điểm đó",
        ],
      },
      {
        type: "note",
        text: "Rượu, thuốc lá, phương tiện vận tải dùng cho mục đích thương mại không thuộc diện miễn thuế này. Dụng cụ, thiết bị cá nhân phục vụ nghề nghiệp (ví dụ máy tính, dụng cụ hành nghề) thường vẫn được tính vào diện miễn thuế.",
      },
      {
        type: "h2",
        text: "Điều kiện riêng tại Anh (UK) — hồ sơ ToR1",
      },
      {
        type: "p",
        text: "Tại Anh, người chuyển nơi cư trú cần nộp đơn xin miễn thuế chuyển cư trú (Transfer of Residence relief, mẫu ToR1) trực tuyến với Hải quan Anh (HMRC) trước khi hàng được thông quan — có thể nộp trước cả khi hàng được gửi đi. Hồ sơ cần chuẩn bị:",
      },
      {
        type: "list",
        items: [
          "Danh sách đồ đạc: liệt kê theo nhóm (ví dụ: sách, bát đĩa, quần áo...), ước lượng số lượng — không cần ghi giá trị hay thương hiệu từng món, không cần chụp ảnh riêng từng món",
          "Trang hộ chiếu có ảnh của người nộp đơn",
          "Giấy tờ chứng minh địa chỉ tại Anh trong vòng 3 tháng gần nhất (sao kê ngân hàng, hoá đơn điện nước, hợp đồng thuê/mua nhà) — nếu chưa có địa chỉ cố định, có thể dùng giấy tờ của người sẽ ở cùng hoặc bằng chứng chỗ ở tạm thời",
          "Giấy tờ chứng minh địa chỉ cũ ở Việt Nam trong vòng 6 tháng gần nhất",
          "Nếu có mang theo thú cưng: giấy chứng nhận sức khoẻ hoặc hộ chiếu cho từng con vật",
          "Nếu có mang theo xe: năm sản xuất, hãng, số khung (VIN), biển số, ngày đăng ký, ngày mua",
        ],
      },
      {
        type: "note",
        text: "Sau khi đơn ToR1 được chấp thuận, mã thủ tục hải quan tương ứng cần được ghi trên tờ khai nhập khẩu khi hàng tới Anh — phần này đơn vị vận chuyển/khai hải quan sẽ hỗ trợ, người nhận không cần tự làm việc trực tiếp với hải quan nếu đã uỷ quyền.",
      },
      {
        type: "h2",
        text: "Checklist nên chuẩn bị trước khi liên hệ gửi đồ",
      },
      {
        type: "list",
        items: [
          "Xác định chính xác ngày bắt đầu cư trú hợp pháp tại nước đến (ngày nhập cảnh theo diện định cư/đoàn tụ/lao động dài hạn, không phải ngày đi du lịch) — đây là mốc tính thời hạn 12 tháng được nhập đồ miễn thuế",
          "Lập danh sách đồ đạc muốn chuyển theo nhóm, ước lượng số lượng mỗi nhóm",
          "Chuẩn bị bản sao hộ chiếu, visa/giấy tờ cư trú, và giấy tờ chứng minh địa chỉ cũ tại Việt Nam, địa chỉ mới tại nước đến (nếu đã có)",
          "Với đồ đã dùng dưới 6 tháng hoặc mua ngay trước khi chuyển, nên hỏi trước — nhóm này thường không đủ điều kiện miễn thuế theo diện chuyển cư trú",
        ],
      },
      {
        type: "h2",
        text: "Falco Express hỗ trợ phần nào trong quy trình này?",
      },
      {
        type: "p",
        text: "Falco Express hỗ trợ đóng gói, vận chuyển và chuẩn bị chứng từ xuất khẩu phía Việt Nam cho đồ đạc cá nhân khi định cư dài hạn. Vì hồ sơ xin miễn thuế chuyển cư trú (như ToR1 tại Anh) do chính người định cư đứng tên nộp trực tiếp với hải quan nước đến, Falco sẽ tư vấn trước những giấy tờ cần chuẩn bị theo kinh nghiệm thực tế, nhưng không thay mặt khách làm thủ tục pháp lý về cư trú hoặc nộp đơn xin miễn thuế — phần này khách cần tự thực hiện hoặc nhờ đơn vị tư vấn di trú/hải quan chuyên trách.",
      },
      {
        type: "note",
        text: "Thông tin trong bài tổng hợp từ Quy định (EC) số 1186/2009 của Liên minh châu Âu về miễn thuế hải quan và hướng dẫn ToR1 của Chính phủ Anh (gov.uk, cập nhật 10/2026), mang tính tham khảo chung, không phải tư vấn pháp lý, thuế hay di trú chính thức. Điều kiện cụ thể có thể khác nhau theo từng trường hợp (diện cư trú, quốc gia thành viên EU tiếp nhận...) — hãy liên hệ cơ quan hải quan nước đến hoặc đơn vị tư vấn di trú để được xác nhận chính xác cho trường hợp của bạn trước khi đóng gói. Với phần vận chuyển, nhắn Zalo hoặc gọi hotline Falco Express để được tư vấn cụ thể.",
      },
    ],
  },
  {
    slug: "gui-do-gia-dung-vat-dung-cong-kenh-di-chau-au",
    title:
      "Gửi đồ gia dụng, vật dụng cồng kềnh (nồi cơm điện, máy xay, máy ép...) đi châu Âu: đóng gói sao cho an toàn, có phải đóng thuế không?",
    metaTitle: "Gửi đồ gia dụng, vật dụng cồng kềnh đi châu Âu | Falco Express",
    metaDescription:
      "Nồi cơm điện, máy xay, máy ép trái cây gửi đi Anh, Đức, Pháp có phải đóng thuế không, điện Việt Nam có dùng được bên châu Âu không, đóng gói sao để không vỡ, không bị giữ vì pin. Hướng dẫn thực tế từ Falco Express.",
    excerpt:
      "Khác với gửi quà nhỏ, một món đồ gia dụng thường vượt ngưỡng miễn thuế và bị tính thuế trên toàn bộ giá trị, không phải phần vượt. Đây là những gì cần biết trước khi gửi nồi cơm điện, máy xay, máy ép trái cây... sang châu Âu.",
    publishedAt: "2026-10-19",
    content: [
      {
        type: "p",
        text: "Không ít khách hỏi Falco có gửi được nồi cơm điện, máy xay sinh tố, máy ép trái cây hay bàn ủi hơi nước cho người thân ở nước ngoài không — thường là đồ dùng quen tay, khó mua loại tương tự ở châu Âu, hoặc đơn giản là muốn người thân có đúng món đồ quen dùng ở nhà. Đây là nhóm hàng khác hẳn với quà tặng nhỏ (thực phẩm, đồ lặt vặt) đã nói ở các bài trước: giá trị cao hơn, có pin hoặc động cơ, và dễ vỡ nếu đóng gói không đúng cách. Dưới đây là 3 điều cần biết trước khi gửi.",
      },
      {
        type: "h2",
        text: "1. Có phải đóng thuế không? Khác gì so với gửi quà nhỏ",
      },
      {
        type: "p",
        text: "Hàng gửi cho cá nhân ở EU được miễn thuế nhập khẩu và VAT nếu tổng giá trị không quá 45 euro mỗi lô, với điều kiện là quà tặng phi thương mại giữa cá nhân với cá nhân (đã nêu ở bài viết về DDP). Nhưng có một điểm quan trọng hay bị hiểu nhầm: nếu một món đồ đơn lẻ (ví dụ 1 máy ép trái cây) có giá trị vượt 45 euro, theo quy định hải quan Đức (zoll.de), món đồ đó được tính là \"không thể chia nhỏ\" — nghĩa là thuế tính trên toàn bộ giá trị món hàng, không chỉ phần vượt 45 euro. Khác với trường hợp một lô nhiều món nhỏ cộng lại vượt ngưỡng, khi đó chỉ phần vượt mới bị tính thuế.",
      },
      {
        type: "note",
        text: "Ví dụ: một máy ép trái cây trị giá 80 euro gửi dạng quà cho cá nhân sẽ bị tính thuế trên toàn bộ 80 euro (vì là 1 món không chia nhỏ được), không phải chỉ phần 35 euro vượt ngưỡng. Mức thuế cụ thể tuỳ loại hàng và nước nhận — Falco sẽ báo trước nếu lô hàng có khả năng phát sinh thuế để khách chủ động quyết định.",
      },
      {
        type: "h2",
        text: "2. Điện Việt Nam có dùng được ở châu Âu không? Có cần đổi phích cắm?",
      },
      {
        type: "p",
        text: "Việt Nam dùng điện 220V, tần số 50Hz. Châu Âu lục địa (Đức, Pháp, Hà Lan, Séc, Ba Lan) dùng 230V/50Hz, còn Anh dùng khoảng 230V/50Hz nhưng ổ cắm khác hẳn. Vì mức điện áp khá gần nhau (220V và 230V), phần lớn đồ gia dụng hiện nay (có ghi trên nhãn máy dải điện áp \"220-240V~50/60Hz\") dùng được bình thường ở châu Âu mà không cần bộ đổi điện (converter) — chỉ cần đổi đầu phích cắm (adapter). Tuy nhiên luôn kiểm tra nhãn thông số kỹ thuật dưới đáy máy trước khi gửi: nếu máy chỉ ghi đúng 220V (không có dải 220-240V) hoặc là hàng xách tay từ nước dùng điện 110-120V, nên hỏi Falco trước khi gửi để tránh rủi ro khi dùng.",
      },
      {
        type: "list",
        items: [
          "Đức, Hà Lan: ổ cắm Type F (2 chân tròn, có tiếp đất 2 bên) — phích Việt Nam (Type A/C) cắm được vào ổ Type F nếu là phích tròn 2 chân, nhưng nên dùng adapter để chắc chắn và an toàn",
          "Pháp, Séc, Ba Lan: ổ cắm Type E (2 chân tròn, có chấu tiếp đất nhô ra) — cần adapter phù hợp, không phải loại adapter dùng cho Đức/Hà Lan luôn vừa khít",
          "Anh: ổ cắm Type G (3 chân vuông) — khác hẳn Việt Nam và toàn bộ châu Âu lục địa, bắt buộc phải có adapter riêng cho Anh",
        ],
      },
      {
        type: "h2",
        text: "3. Đóng gói đồ có pin hoặc động cơ sao cho an toàn, không bị giữ ở hải quan",
      },
      {
        type: "p",
        text: "Đồ gia dụng có động cơ (máy xay, máy ép) hoặc pin sạc (một số bàn ủi, máy hút bụi cầm tay) cần đóng gói kỹ hơn đồ thường — vừa để hàng không vỡ khi vận chuyển, vừa để không bị giữ lại kiểm tra vì khai báo không rõ ràng.",
      },
      {
        type: "list",
        items: [
          "Giữ nguyên hộp gốc của máy nếu còn — hộp gốc đã được thiết kế vừa khít, chống va đập tốt hơn hộp tự đóng",
          "Nếu không còn hộp gốc, bọc riêng phần lưỡi dao, cối thuỷ tinh/nhựa bằng xốp hơi, chèn kín khoảng trống trong thùng để máy không xê dịch khi vận chuyển",
          "Pin rời (không gắn liền máy) cần được bảo vệ cực pin (dán băng keo lên 2 đầu cực hoặc để trong vỏ gốc), không để pin rời lẫn trong hành lý — pin lắp sẵn trong máy thường ít bị hạn chế hơn pin rời",
          "Khai báo đúng tên hàng và số lượng thực tế khi gửi — khai sai hoặc khai chung chung (ví dụ chỉ ghi \"đồ gia dụng\") dễ khiến hải quan nước nhận mở kiểm tra, làm chậm thời gian giao hàng",
        ],
      },
      {
        type: "h2",
        text: "Falco Express hỗ trợ gì cho nhóm hàng này?",
      },
      {
        type: "p",
        text: "Falco tư vấn trước cho khách nếu món hàng có khả năng phát sinh thuế theo giá trị khai báo thực tế, hỗ trợ đóng gói đồ có động cơ/pin đúng tiêu chuẩn vận chuyển quốc tế, và khai báo hải quan đúng với giá trị và tên hàng thực tế — Falco không khai thấp hơn giá trị thật để né thuế, vì đây là rủi ro pháp lý cho cả người gửi và người nhận nếu bị phát hiện.",
      },
      {
        type: "note",
        text: "Thông tin về ngưỡng miễn thuế quà tặng cá nhân tham khảo từ trang hải quan Đức (zoll.de, mục Gifts, cập nhật 2026); thông tin điện áp/ổ cắm tổng hợp từ các nguồn tham khảo quốc tế về tiêu chuẩn điện lưới (worldstandards.eu và các nguồn du lịch uy tín). Mức thuế, ngưỡng miễn thuế cụ thể có thể thay đổi theo từng nước và từng thời điểm — đây là thông tin tham khảo chung, không phải tư vấn thuế chính thức. Nhắn Zalo hoặc gọi hotline Falco Express để được báo giá và tư vấn cụ thể cho từng món hàng.",
      },
    ],
  },
  {
    slug: "gui-tai-lieu-giay-to-quan-trong-di-chau-au-anh",
    title:
      "Gửi tài liệu, giấy tờ quan trọng (bằng cấp, hồ sơ, hợp đồng) sang châu Âu, Anh: đóng gói và lưu ý gì để không thất lạc, hư hỏng?",
    metaTitle: "Gửi tài liệu, giấy tờ đi châu Âu, Anh | Falco Express",
    metaDescription:
      "Bằng cấp, bảng điểm, hồ sơ, hợp đồng là tài liệu chứ không phải hàng hoá thương mại — thường không bị tính thuế nhập khẩu nhưng dễ hư, dễ thất lạc nếu đóng gói sai. Cách gửi an toàn sang Anh, Đức, Pháp, Hà Lan, Séc, Ba Lan.",
    excerpt:
      "Bằng gốc, hồ sơ visa, hợp đồng kinh doanh là loại hàng không thể gửi lại lần hai nếu mất. Khác với quà hay đồ dùng cá nhân, tài liệu có cách gửi và đóng gói riêng — biết trước để không phải làm lại từ đầu.",
    publishedAt: "2026-11-02",
    content: [
      {
        type: "p",
        text: "Nhiều người cần gửi bằng cấp, bảng điểm cho hồ sơ du học, hồ sơ xin visa, hợp đồng kinh doanh hoặc giấy tờ pháp lý sang Anh, Đức, Pháp, Hà Lan, Séc, Ba Lan — nhưng đây là loại hàng khác hẳn quà tặng hay đồ dùng cá nhân: thường không thể xin cấp lại nhanh nếu bị thất lạc, và chỉ cần gấp nếp hay ướt nước là coi như hỏng. Bài viết này nói về cách gửi tài liệu, giấy tờ sao cho an toàn và đúng mục đích sử dụng ở nơi nhận.",
      },
      {
        type: "h2",
        text: "Tài liệu khác gì so với hàng hoá khi gửi quốc tế?",
      },
      {
        type: "p",
        text: "Trong ngành chuyển phát quốc tế, các đơn vị vận chuyển thường phân biệt \"tài liệu\" (document) với \"hàng hoá\" (non-document/parcel). Tài liệu — ví dụ giấy tờ cá nhân, bằng cấp, hợp đồng, hồ sơ — được xem là không có giá trị thương mại, nên thường không cần hoá đơn thương mại và thường không bị tính thuế nhập khẩu như một món hàng mua bán. Hàng hoá (quần áo, đồ dùng, thiết bị...) thì ngược lại, vẫn phải khai giá trị và có thể bị tính thuế theo quy định từng nước.",
      },
      {
        type: "note",
        text: "Đây là quy ước phổ biến trong ngành chuyển phát quốc tế, không phải quy định cố định áp dụng giống nhau ở mọi nơi — một số nước hoặc một số loại giấy tờ (ví dụ hồ sơ có đính kèm vật phẩm, mẫu vật) vẫn có thể yêu cầu khai giá trị tượng trưng cho mục đích bảo hiểm/hải quan. Falco sẽ xác nhận cụ thể theo loại giấy tờ và nước đến trước khi gửi.",
      },
      {
        type: "h2",
        text: "Những lỗi thường gặp khi gửi tài liệu ra nước ngoài",
      },
      {
        type: "list",
        items: [
          "Thiếu giấy tờ đi kèm mà nơi nhận yêu cầu — ví dụ bản dịch công chứng, bản sao hợp pháp hoá lãnh sự — khiến hồ sơ bị trả lại hoặc chậm xét duyệt dù đã gửi đúng địa chỉ",
          "Đóng gói sơ sài: bỏ giấy tờ vào phong bì thường, không chống nước, không chống gấp nếp — dễ nhăn, rách, mờ chữ trong quá trình vận chuyển",
          "Không theo dõi đơn hàng hoặc không cân nhắc bảo hiểm cho bằng gốc, hồ sơ gốc — loại giấy tờ khó hoặc tốn nhiều thời gian xin cấp lại nếu thất lạc",
          "Chọn dịch vụ chuyển phát không phù hợp với thời hạn cần — nhất là khi hồ sơ có deadline nộp cụ thể (ví dụ hạn nộp hồ sơ visa, hạn nhập học)",
        ],
      },
      {
        type: "h2",
        text: "Đóng gói đúng cách để tài liệu không hư, không thất lạc",
      },
      {
        type: "list",
        items: [
          "Dùng bìa cứng, ống đựng tài liệu hoặc túi chống nước chuyên dụng thay vì phong bì giấy thường — tránh gấp các giấy tờ quan trọng, đặc biệt là bằng gốc và giấy tờ có dấu mộc, chữ ký",
          "Nếu gửi nhiều loại giấy tờ cùng lúc, tách riêng từng loại và kèm theo danh sách nội dung để người nhận dễ đối chiếu, tránh thất lạc từng tờ rời",
          "Ghi rõ, ghi đúng thông tin người gửi và người nhận, kèm số điện thoại liên lạc được ở cả hai đầu — để xử lý nhanh nếu hải quan hoặc bưu tá cần xác minh",
          "Với bằng gốc, hồ sơ gốc hoặc giấy tờ khó thay thế, nên chọn dịch vụ có theo dõi đơn hàng (tracking) xuyên suốt và cân nhắc mua bảo hiểm cho lô hàng",
        ],
      },
      {
        type: "h2",
        text: "Gửi bằng cấp, bảng điểm du học, hồ sơ visa cần lưu ý thêm gì?",
      },
      {
        type: "p",
        text: "Yêu cầu cụ thể về giấy tờ — cần bản gốc hay bản sao công chứng, có cần dịch thuật hoặc hợp pháp hoá lãnh sự hay không — do trường học, cơ quan di trú hoặc đối tác nhận hồ sơ quy định, không phải quy định của bên vận chuyển. Nên xác nhận trực tiếp với nơi nhận trước khi đóng gói và gửi đi, để tránh trường hợp gửi đúng nhưng vẫn thiếu giấy tờ theo yêu cầu riêng của họ. Falco Express hỗ trợ phần vận chuyển an toàn, đúng hẹn, nhưng không tư vấn thay cho yêu cầu hồ sơ pháp lý hay di trú của từng trường hợp cụ thể.",
      },
      {
        type: "h2",
        text: "Falco Express hỗ trợ gì khi gửi tài liệu, giấy tờ?",
      },
      {
        type: "p",
        text: "Falco nhận gửi tài liệu, giấy tờ cùng với các lô hàng cá nhân khác sang Anh, Đức, Pháp, Hà Lan, Séc, Ba Lan — tư vấn cách đóng gói phù hợp với loại giấy tờ, chọn tốc độ chuyển phát theo đúng thời hạn cần (đặc biệt khi hồ sơ có deadline), và theo dõi đơn hàng xuyên suốt tới khi người nhận ký nhận.",
      },
      {
        type: "note",
        text: "Thông tin về cách phân loại tài liệu/hàng hoá và lưu ý đóng gói trong bài tổng hợp từ hướng dẫn chung của các đơn vị chuyển phát quốc tế (DHL, Pitney Bowes, cập nhật 2026), mang tính tham khảo, không phải tư vấn hải quan hay pháp lý chính thức. Quy định cụ thể có thể khác nhau theo từng nước và từng loại giấy tờ — nhắn Zalo hoặc gọi hotline Falco Express để được tư vấn cụ thể cho lô hàng của bạn.",
      },
    ],
  },
  {
    slug: "gui-qua-do-ca-nhan-cho-nguoi-than-chau-au-anh",
    title:
      "Gửi quà, đồ cá nhân cho người thân ở Anh, Đức, Pháp, Hà Lan, Séc, Ba Lan: đóng gói sao để không vỡ, không bị giữ hải quan?",
    metaTitle: "Gửi quà cho người thân ở châu Âu, Anh đúng cách | Falco Express",
    metaDescription:
      "Quà tặng cá nhân gửi vào EU, Anh được miễn thuế nếu đúng giá trị và cách khai báo quy định — nhưng dễ vỡ, dễ bị giữ nếu đóng gói hay khai sai. Cách gửi quà, đồ cá nhân an toàn, kịp Tết, Noel sang Anh, Đức, Pháp, Hà Lan, Séc, Ba Lan.",
    excerpt:
      "Gửi quà cho người thân, đặc biệt vào mùa Tết, Noel, là nhu cầu quen thuộc nhưng dễ gặp rủi ro nhất: hàng vỡ trên đường đi, hoặc bị giữ lại vì khai báo sai. Cách đóng gói, khai báo đúng để quà đến tay người nhận nguyên vẹn, đúng dịp.",
    publishedAt: "2026-11-09",
    content: [
      {
        type: "p",
        text: "Gửi quà cho người thân, con em du học, hoặc bạn bè đang sống ở Anh, Đức, Pháp, Hà Lan, Séc, Ba Lan là nhu cầu quen thuộc quanh năm, và tăng mạnh vào mùa Tết, Noel. Nhưng quà tặng cá nhân lại có quy định riêng về thuế, khai báo và cách đóng gói — khác với khi mua hàng online hay gửi hàng hoá thương mại. Hiểu đúng trước khi gửi giúp quà đến tay người nhận nguyên vẹn, đúng dịp và không bị phát sinh thuế ngoài dự tính.",
      },
      {
        type: "h2",
        text: "Quà tặng cá nhân có được miễn thuế không?",
      },
      {
        type: "p",
        text: "Có, nhưng chỉ khi đáp ứng đúng điều kiện. EU (áp dụng cho Đức, Pháp, Hà Lan, Séc, Ba Lan) có quy định riêng miễn thuế nhập khẩu và VAT cho quà tặng gửi giữa hai cá nhân — không phải mua bán — nếu mang tính không thường xuyên (ví dụ quà sinh nhật, Tết, Noel), không nhằm mục đích thương mại, và tổng giá trị hàng không vượt 45 euro. Anh áp dụng miễn VAT riêng cho quà tặng cá nhân giá trị không vượt 39 bảng Anh (đã nêu ở các trang tuyến của Falco). Đây là ngưỡng dành riêng cho quà tặng cá nhân, tách biệt với ngưỡng miễn thuế hàng hoá mua bán online.",
      },
      {
        type: "note",
        text: "Từ 1/7/2026, EU đã bỏ ngưỡng miễn thuế 150 euro áp dụng cho hàng hoá mua bán online giá trị thấp từ ngoài khối (cải cách hải quan thương mại). Đây là thay đổi riêng cho hàng hoá thương mại — kiểm tra lại các nguồn chính thức (zoll.de, revenue.ie, cập nhật 2026) cho thấy quy định miễn thuế 45 euro cho quà tặng cá nhân, phi thương mại giữa hai người không nằm trong phạm vi thay đổi này và vẫn áp dụng như trước. Mức thuế, ngưỡng miễn thuế cụ thể vẫn có thể thay đổi theo thời gian — đây là thông tin tham khảo chung tại thời điểm viết bài, không phải tư vấn thuế chính thức.",
      },
      {
        type: "h2",
        text: "Lưu ý khi khai báo để quà không bị giữ ở hải quan",
      },
      {
        type: "list",
        items: [
          "Khai đúng là \"quà tặng\" (gift) trên tờ khai, không khai là hàng mua bán — nếu thông tin khai báo thiếu rõ ràng hoặc không ghi đúng tính chất quà tặng, đơn hàng vẫn có thể bị tính thuế dù thực tế đủ điều kiện miễn",
          "Một món hàng có giá trị vượt ngưỡng miễn thuế không được \"chia nhỏ\" thành nhiều phần để né thuế — hải quan tính thuế trên giá trị thực của từng món hàng, không chia nhỏ được",
          "Rượu, thuốc lá, nước hoa dù là quà tặng cũng không được miễn VAT và thuế tiêu thụ đặc biệt, chỉ được miễn thuế nhập khẩu trong hạn mức số lượng rất nhỏ — nên hạn chế chọn các mặt hàng này làm quà nếu không chắc về hạn mức áp dụng",
          "Khai đúng giá trị thực tế của món quà, không khai thấp hơn để né thuế — đây là rủi ro pháp lý cho người nhận nếu bị phát hiện, không phải cách Falco tư vấn áp dụng",
        ],
      },
      {
        type: "h2",
        text: "Đóng gói quà, đồ dễ vỡ để không hư hỏng trên đường vận chuyển",
      },
      {
        type: "list",
        items: [
          "Dùng thùng carton chắc chắn (2-3 lớp cho đồ dễ vỡ hoặc nặng), không dùng lại thùng cũ đã giảm độ cứng — nhất là khi gửi gốm, sứ, chai thuỷ tinh, đồ trang trí Tết dễ vỡ",
          "Bọc riêng từng món bằng xốp hơi hoặc giấy chống sốc, không để các món chạm trực tiếp vào nhau hoặc chạm vách thùng — nên cách vách thùng tối thiểu vài centimet",
          "Lấp đầy mọi khoảng trống còn lại trong thùng bằng vật liệu chống sốc (xốp, giấy vụn, túi khí) để hàng không xô lệch khi vận chuyển và bốc dỡ",
          "Với đồ rất dễ vỡ, nên đóng theo kiểu \"thùng trong thùng\": đặt thùng nhỏ chứa đồ vào giữa một thùng ngoài lớn hơn, đệm đều các mặt xung quanh",
          "Dán nhãn \"hàng dễ vỡ\" (fragile) và mũi tên chỉ chiều để hàng lên mặt ngoài thùng, để nhân viên vận chuyển xử lý và sắp xếp đúng cách",
        ],
      },
      {
        type: "h2",
        text: "Gửi quà kịp Tết, Noel: nên chuẩn bị từ khi nào?",
      },
      {
        type: "p",
        text: "Tết Nguyên Đán 2027 rơi vào đầu tháng 2/2027, cùng với mùa Noel và năm mới dương lịch, là giai đoạn nhu cầu gửi quà tăng cao nhất trong năm. Khối lượng hàng tăng mạnh ở cả phía gửi đi và thông quan tại nước nhận trong giai đoạn này, nên thời gian vận chuyển thực tế có thể lâu hơn ngày thường, đặc biệt với các mặt hàng cần đóng gói kỹ hoặc kiểm tra hải quan kỹ hơn. Falco khuyến nghị khách chủ động gửi sớm nếu quà cần đến đúng dịp lễ, và liên hệ trực tiếp để được báo thời gian vận chuyển ước tính thực tế theo từng tuyến trong giai đoạn cao điểm.",
      },
      {
        type: "h2",
        text: "Falco Express hỗ trợ gì khi gửi quà cho người thân?",
      },
      {
        type: "p",
        text: "Falco tư vấn cách đóng gói phù hợp theo từng loại quà (đồ dễ vỡ, thực phẩm, đồ gia dụng...), khai báo đúng là quà tặng cá nhân theo giá trị thực tế, và theo dõi đơn hàng xuyên suốt tới khi người nhận ký nhận — kể cả trong giai đoạn cao điểm Tết, Noel.",
      },
      {
        type: "note",
        text: "Thông tin về ngưỡng miễn thuế quà tặng cá nhân tham khảo từ trang hải quan chính thức của Đức (zoll.de) và Ireland (revenue.ie, cập nhật 2026), dựa trên Quy định (EC) số 1186/2009 của EU; thông tin về cải cách hải quan EU áp dụng từ 1/7/2026 tham khảo từ các nguồn tin ngành logistics quốc tế (cập nhật 2026); hướng dẫn đóng gói đồ dễ vỡ tham khảo từ DHL (cập nhật 2026). Mức thuế, ngưỡng miễn thuế cụ thể có thể thay đổi theo từng nước và từng thời điểm — đây là thông tin tham khảo chung, không phải tư vấn thuế hoặc hải quan chính thức. Nhắn Zalo hoặc gọi hotline Falco Express để được tư vấn cụ thể cho lô hàng của bạn.",
      },
    ],
  },
  {
    slug: "gui-hang-qua-dhl-tu-lam-hay-dich-vu-gui-hang-ca-nhan",
    title:
      "Gửi hàng đi châu Âu, Anh: tự đặt DHL hay dùng dịch vụ gửi hàng cá nhân trọn gói — khác nhau thế nào?",
    metaTitle: "Tự gửi DHL hay dịch vụ gửi hàng trọn gói? | Falco Express",
    metaDescription:
      "Tự đặt DHL, người nhận ở châu Âu, Anh có thể phải tự trả thuế khi hàng tới nếu không đăng ký trả trước. So sánh khác biệt về hải quan, thủ tục, trách nhiệm giữa tự gửi DHL và dịch vụ gửi hàng cá nhân trọn gói.",
    excerpt:
      "Nhiều người cân nhắc giữa tự đặt DHL và dùng dịch vụ gửi hàng cá nhân khi gửi quà, đồ dùng cho người thân ở châu Âu, Anh. Khác biệt lớn nhất không phải ở tốc độ, mà ở ai lo thủ tục hải quan và ai chịu rủi ro nếu khai sai.",
    publishedAt: "2026-11-16",
    content: [
      {
        type: "p",
        text: "Gửi đồ cho người thân, du học sinh ở Anh, Đức, Pháp, Hà Lan, Séc, Ba Lan, nhiều người nghĩ đến việc tự ra bưu cục đặt DHL hoặc một hãng chuyển phát nhanh quốc tế tương tự, vì đây là tên tuổi quen thuộc. Cách này không sai, nhưng có vài điểm cần hiểu rõ trước — đặc biệt về việc ai lo thủ tục hải quan và ai phải trả thêm phí nếu khai báo chưa đúng — để không khiến người nhận ở nước ngoài bị bất ngờ.",
      },
      {
        type: "h2",
        text: "Ai trả thuế, phí hải quan khi hàng tới nơi?",
      },
      {
        type: "p",
        text: "Theo trang hỏi đáp chính thức của DHL Express về thuế và phí hải quan, việc trả thuế nhập khẩu khi hàng tới nước nhận \"thường là trách nhiệm của người nhận\": DHL tạm nộp các khoản này thay người nhận để hàng được thông quan, sau đó gửi hoá đơn đòi lại. Nếu người gửi muốn tự chịu toàn bộ chi phí này ngay từ đầu — để người thân ở nước ngoài không phải trả thêm gì khi nhận hàng — DHL có dịch vụ trả trước thuế, phí riêng, nhưng người gửi phải chủ động đăng ký khi tạo đơn, không phải mặc định.",
      },
      {
        type: "note",
        text: "DHL cũng nêu rõ: nhìn chung, hãng không giao được hàng nếu các khoản thuế, phí này chưa được thanh toán. Nghĩa là nếu người nhận chưa kịp trả, không đồng ý trả, hoặc không rõ vì sao phải trả thêm, đơn hàng có thể bị giữ lại chờ xử lý — đúng lúc người thân đang mong nhận quà.",
      },
      {
        type: "p",
        text: "Đây chính là khái niệm DDP (Delivered Duty Paid) Falco đã giải thích ở bài viết riêng về DDP. Điểm khác nhau trong thực tế: tự đặt DHL, người gửi phải tự biết để hỏi và đăng ký dịch vụ trả trước này mỗi lần gửi; dùng dịch vụ gửi hàng cá nhân trọn gói, việc này thường được xử lý sẵn trong quy trình ngay từ đầu nên người nhận không bị yêu cầu trả thêm khi hàng tới.",
      },
      {
        type: "h2",
        text: "Khai báo hải quan: ai làm, và dễ sai ở đâu nhất?",
      },
      {
        type: "p",
        text: "Tự đặt gửi qua DHL hoặc hãng chuyển phát nhanh quốc tế tương tự, người gửi tự điền mô tả hàng hoá, mã số hàng hoá và giá trị khai báo trên hệ thống — giao diện và phần hỗ trợ chủ yếu bằng tiếng Anh. Với hàng có hoá đơn mua bán rõ ràng, việc này không khó. Nhưng với hàng cá nhân không có hoá đơn — quà tặng, đồ dùng cá nhân mang theo khi đi học hoặc định cư — việc tự xác định nên khai là gì, giá trị bao nhiêu để đúng và không bị tính nhầm thuế lại là phần dễ sai nhất với người lần đầu gửi hàng quốc tế.",
      },
      {
        type: "p",
        text: "Dùng dịch vụ gửi hàng cá nhân trọn gói, nhân viên hỏi trực tiếp bằng tiếng Việt về loại hàng, mục đích gửi (quà tặng, đồ cá nhân, tài liệu...) rồi khai báo thay theo đúng tính chất lô hàng — giảm rủi ro khai sai dẫn tới bị giữ hàng hoặc phát sinh thuế ngoài dự tính mà người gửi không lường trước.",
      },
      {
        type: "h2",
        text: "Khi nào tự đặt DHL vẫn là lựa chọn hợp lý?",
      },
      {
        type: "p",
        text: "Không phải lúc nào dùng dịch vụ trọn gói cũng là lựa chọn duy nhất. Tự đặt DHL hoặc hãng chuyển phát nhanh quốc tế tương tự phù hợp hơn khi: hàng có hoá đơn mua bán rõ ràng (ví dụ mẫu hàng kinh doanh, hàng đã qua xử lý thương mại), người gửi đã quen thao tác khai hải quan quốc tế, cần gửi một món hàng gấp và không ngại tự theo dõi, tự liên hệ xử lý nếu có vướng mắc bằng tiếng Anh.",
      },
      {
        type: "list",
        items: [
          "Dùng dịch vụ gửi hàng cá nhân trọn gói phù hợp hơn khi: gửi quà, thực phẩm, đồ cá nhân, đồ cho du học sinh hoặc người chuẩn bị định cư — loại hàng không có hoá đơn mua bán rõ ràng",
          "Cần người hỗ trợ tiếng Việt từ lúc gửi tới khi người nhận ký nhận, không phải tự xử lý vướng mắc hải quan bằng tiếng Anh",
          "Muốn biết trước sẽ xử lý DDP ra sao để người nhận không bị bất ngờ phải trả thêm thuế, phí khi hàng tới",
        ],
      },
      {
        type: "h2",
        text: "Falco Express xử lý phần nào trong số này?",
      },
      {
        type: "p",
        text: "Falco hỏi và khai báo thay khách theo đúng tính chất lô hàng, theo dõi đơn xuyên suốt tới khi người nhận ký nhận, và trao đổi trực tiếp bằng tiếng Việt qua Zalo hoặc hotline nếu phía hải quan nước nhận cần làm rõ thêm điều gì.",
      },
      {
        type: "note",
        text: "Thông tin về trách nhiệm trả thuế, phí và dịch vụ trả trước thuế (DDP) tham khảo trực tiếp từ trang hỏi đáp chính thức của DHL Express về thuế và phí hải quan (mydhl.express.dhl, cập nhật 2026). Đây là quy định chung của DHL Express tại thời điểm viết bài, không đại diện cho mọi hãng chuyển phát nhanh quốc tế hoặc mọi thị trường, và không phải tư vấn hải quan chính thức. Nhắn Zalo hoặc gọi hotline Falco Express để được tư vấn cụ thể cho lô hàng của bạn.",
      },
    ],
  },
  {
    slug: "gui-hang-cho-shop-online-ban-hang-o-chau-au-can-biet-gi",
    title:
      "Gửi hàng cho shop online bán hàng ở châu Âu, Anh: khác gửi quà cá nhân thế nào, cần biết gì về thuế?",
    metaTitle: "Gửi hàng cho shop online ở châu Âu, Anh | Falco Express",
    metaDescription:
      "Hàng gửi cho shop online để bán lại không được hưởng mức miễn thuế quà tặng cá nhân, và từ 2026 EU đã bỏ thêm ngưỡng miễn thuế nhập khẩu cho lô hàng giá trị thấp. Những gì người bán hàng Việt ở châu Âu, Anh cần biết trước khi gửi hàng định kỳ từ Việt Nam.",
    excerpt:
      "Gửi hàng cho shop online để bán lại ở nước ngoài khác hẳn gửi quà cho người thân: không được hưởng mức miễn thuế quà tặng cá nhân, và từ 2026 EU đã bỏ thêm ngưỡng miễn thuế nhập khẩu cho lô hàng giá trị thấp. Đây là những gì người bán hàng Việt ở châu Âu, Anh cần biết trước khi gửi hàng định kỳ.",
    publishedAt: "2026-11-23",
    content: [
      {
        type: "p",
        text: "Ngày càng nhiều người Việt bán hàng online ở Anh, Đức, Pháp, Hà Lan, Séc, Ba Lan — quần áo, mỹ phẩm, đồ gia dụng, đồ ăn đóng gói — cần nguồn hàng gửi đều đặn từ Việt Nam sang để bán lại. Nhu cầu này khác hẳn gửi quà cho người thân một lần: lặp lại theo lô, số lượng lớn hơn, và quan trọng nhất — hải quan nước nhận coi đây là hàng hoá mang tính thương mại, không phải quà tặng cá nhân, nên áp dụng quy định hoàn toàn khác.",
      },
      {
        type: "h2",
        text: "Khác biệt quan trọng nhất: không có mức miễn thuế như quà tặng cá nhân",
      },
      {
        type: "p",
        text: "Falco đã có bài viết riêng về mức miễn thuế dành cho quà tặng cá nhân (45 EUR ở EU, 39 GBP ở Anh) — nhưng mức miễn này chỉ áp dụng cho quà tặng không mang tính thương mại, gửi không thường xuyên giữa hai cá nhân, người gửi không nhận lại tiền. Hàng gửi cho một shop online để bán lại, dù đóng gói nhỏ lẻ hay giá trị thấp, về bản chất vẫn là hàng hoá thương mại — không đủ điều kiện hưởng mức miễn thuế quà tặng này, kể cả khi khai báo là \"quà\" trên vận đơn.",
      },
      {
        type: "note",
        text: "Khai báo một lô hàng mang tính thương mại là \"quà tặng\" để né thuế là rủi ro thực sự, không chỉ về mặt thủ tục: hải quan có thể giữ hàng để kiểm tra lại khi phát hiện dấu hiệu bất thường (nhiều kiện cùng người nhận, cùng loại hàng, gửi lặp lại đều đặn), dẫn tới chậm trễ và phát sinh chi phí ngoài dự tính.",
      },
      {
        type: "h2",
        text: "EU và Anh đã bỏ mức miễn thuế cho hàng hoá thương mại giá trị thấp",
      },
      {
        type: "p",
        text: "Từ 1/7/2021, Liên minh châu Âu bỏ mức miễn thuế VAT nhập khẩu từng áp dụng cho các kiện hàng thương mại giá trị dưới 22 EUR — từ thời điểm này, VAT nhập khẩu phải được tính trên mọi lô hàng thương mại vào EU, bất kể giá trị bao nhiêu. Anh cũng bỏ mức miễn thuế tương tự (Low Value Consignment Relief) từ 1/1/2021. Falco đã xác nhận ở các bài viết trước: từ giữa năm 2026, EU bỏ thêm ngưỡng miễn thuế nhập khẩu (import duty, khác với VAT) 150 EUR từng áp dụng cho hàng hoá thương mại giá trị thấp — nghĩa là hàng cho shop online gửi vào EU hiện không còn ngưỡng giá trị nào được miễn hoàn toàn cả VAT lẫn thuế nhập khẩu.",
      },
      {
        type: "note",
        text: "Thông tin về thay đổi VAT/thuế nhập khẩu tham khảo từ trang chính sách thuế của Uỷ ban châu Âu (taxation-customs.ec.europa.eu), gov.uk và các bài viết trước của Falco đã xác minh qua zoll.de, revenue.ie — mang tính tổng quan, không phải tư vấn thuế/hải quan. Quy định chi tiết (ngưỡng tính thuế, mã HS, mức thuế suất) khác nhau theo loại hàng và có thể thay đổi — liên hệ Falco để được tư vấn cụ thể cho lô hàng của bạn.",
      },
      {
        type: "h2",
        text: "Gửi hàng cho shop online cần chuẩn bị gì khác gửi quà cá nhân?",
      },
      {
        type: "list",
        items: [
          "Khai báo đúng tính chất thương mại của lô hàng, có bảng kê/hoá đơn giá trị hàng rõ ràng theo từng loại sản phẩm — không khai là quà tặng để né thuế",
          "Mô tả hàng hoá rõ ràng theo từng nhóm (quần áo, mỹ phẩm, phụ kiện, đồ gia dụng...) để tính đúng thuế nhập khẩu và VAT theo đúng loại hàng",
          "Tính thêm VAT và thuế nhập khẩu vào chi phí vốn khi định giá bán lại, vì từ 2026 không còn lô nào ở EU được miễn hoàn toàn hai khoản này",
          "Với lô gửi định kỳ, số lượng lớn, cước thường được báo theo kg/sản lượng cả lô — khác với gửi quà cá nhân từng kiện nhỏ lẻ",
        ],
      },
      {
        type: "h2",
        text: "Falco Express hỗ trợ gì cho người bán hàng online",
      },
      {
        type: "p",
        text: "Falco Express có dịch vụ riêng cho nhóm khách này — nhận gửi lô định kỳ cho người bán hàng Việt ở nước ngoài, báo giá theo sản lượng thay vì tính theo từng kiện nhỏ lẻ như gửi quà cá nhân. Đội ngũ Falco tư vấn khai báo đúng tính chất thương mại của lô hàng và báo trước các khoản thuế, phí dự kiến để người bán chủ động tính vào giá vốn, tránh bị động khi hàng đã tới nơi.",
      },
      {
        type: "note",
        text: "Thông tin trong bài mang tính tham khảo chung, không phải tư vấn thuế/pháp lý — mức thuế, thủ tục cụ thể còn tuỳ loại hàng, giá trị lô hàng và quy định hiện hành của từng nước. Nhắn Zalo hoặc gọi hotline Falco Express để được báo giá và tư vấn cụ thể cho lô hàng shop online của bạn.",
      },
    ],
  },
  {
    slug: "can-nang-quy-doi-gui-hang-di-chau-au-anh",
    title:
      "Cân nặng quy đổi (thể tích) là gì? Vì sao thùng nhẹ vẫn bị tính phí cao khi gửi hàng đi châu Âu, Anh",
    metaTitle: "Cân nặng quy đổi khi gửi hàng quốc tế | Falco Express",
    metaDescription:
      "Thùng nhẹ nhưng cồng kềnh vẫn có thể bị tính cước cao hơn cân thực tế, vì ngành chuyển phát nhanh quốc tế tính phí theo cân nặng quy đổi theo thể tích. Cách tính, ví dụ cụ thể và mẹo đóng gói tiết kiệm chi phí khi gửi hàng đi châu Âu, Anh.",
    excerpt:
      "Thùng nhẹ nhưng cồng kềnh vẫn có thể bị tính cước cao hơn cân nặng thực tế — do cách tính \"cân nặng quy đổi\" theo thể tích mà hầu hết hãng chuyển phát nhanh quốc tế đều áp dụng. Cách tính, ví dụ cụ thể và mẹo đóng gói để không trả thêm phí không cần thiết.",
    publishedAt: "2026-11-30",
    content: [
      {
        type: "p",
        text: "Không ít người thắc mắc: thùng hàng chỉ nặng vài cân, vậy sao báo giá gửi đi châu Âu, Anh vẫn cao hơn tưởng tượng? Phần lớn trường hợp, lý do không nằm ở cân thực tế trên bàn cân, mà ở cách ngành chuyển phát nhanh quốc tế tính phí: dựa trên \"cân nặng tính cước\" — con số có thể lớn hơn nhiều so với cân nặng thật của kiện hàng.",
      },
      {
        type: "h2",
        text: "Phí gửi hàng quốc tế tính theo \"cân nặng tính cước\", không chỉ cân thực tế",
      },
      {
        type: "p",
        text: "Hầu hết các hãng chuyển phát nhanh quốc tế (DHL, FedEx, UPS...) đều tính phí dựa trên cân nặng tính cước (chargeable weight) — là cân nặng LỚN HƠN giữa hai con số: cân nặng thực tế (đặt lên cân) và cân nặng quy đổi theo thể tích (volumetric/dimensional weight, tính từ kích thước dài-rộng-cao của kiện hàng). Đây là thông lệ chung của ngành, áp dụng cho hàng chuyển phát nhanh quốc tế nói chung, không riêng một hãng nào.",
      },
      {
        type: "h2",
        text: "Cân nặng quy đổi theo thể tích tính thế nào",
      },
      {
        type: "p",
        text: "Công thức chung: (Dài × Rộng × Cao, đo bằng cm) chia cho một hệ số quy đổi, ra kết quả tính bằng kg. Hệ số này khác nhau tuỳ hãng vận chuyển và loại dịch vụ. Theo trang hướng dẫn chính thức của FedEx, hệ số dùng cho hàng chuyển phát nhanh quốc tế là 5.000 (Dài × Rộng × Cao tính bằng cm, chia 5.000 ra kg). Với hàng vận chuyển lô lớn (forwarding) thay vì chuyển phát nhanh từng kiện, DHL Global Forwarding công bố hệ số riêng theo phương thức: đường hàng không chia 6.000, đường biển (LCL) chia 1.000, đường sắt chia 3.000.",
      },
      {
        type: "note",
        text: "Nguồn: trang hướng dẫn tính cân nặng theo kích thước của FedEx (fedex.com/vi-vn, hệ số 5.000 cho chuyển phát nhanh quốc tế) và trang trung tâm giảng dạy vận chuyển hàng hoá của DHL Global Forwarding (dhl.com/vn-vi, hệ số theo phương thức vận chuyển lô lớn). Hệ số quy đổi cụ thể có thể khác nhau tuỳ hãng vận chuyển thực tế và loại dịch vụ Falco Express sử dụng cho từng lô hàng — Falco sẽ nói rõ cách tính khi báo giá, không áp dụng hệ số cố định cho mọi trường hợp.",
      },
      {
        type: "h2",
        text: "Ví dụ minh hoạ dễ hình dung",
      },
      {
        type: "p",
        text: "Một thùng hàng kích thước 40 × 30 × 25cm, cân thực tế trên bàn cân là 3kg. Cân nặng quy đổi theo thể tích (dùng hệ số 5.000 làm ví dụ) = (40 × 30 × 25) ÷ 5.000 = 6kg. Vì 6kg lớn hơn 3kg, cước phí sẽ được tính theo 6kg chứ không phải 3kg — dù thùng hàng thực tế chỉ nặng một nửa con số đó.",
      },
      {
        type: "note",
        text: "Đây là ví dụ minh hoạ cách tính chung của ngành để dễ hình dung, không phải cách tính hay báo giá thực tế của Falco Express cho một lô hàng cụ thể. Giá và cách tính áp dụng còn tuỳ tuyến, loại hàng và dịch vụ vận chuyển — liên hệ Falco để được báo giá chính xác cho kiện hàng của bạn.",
      },
      {
        type: "h2",
        text: "Loại hàng nào dễ bị tính cước theo cân nặng quy đổi hơn cân thực tế",
      },
      {
        type: "list",
        items: [
          "Quần áo, chăn ga gối, đồ bông phồng to nhưng nhẹ",
          "Đồ chơi nhồi bông, đồ nhựa cồng kềnh, vật dụng rỗng bên trong",
          "Đồ gia dụng như nồi cơm điện, máy xay, máy ép — Falco đã có bài viết riêng hướng dẫn đóng gói và lưu ý về thuế cho nhóm hàng này",
          "Hộp đóng gói to hơn nhiều so với hàng thực tế bên trong, còn nhiều khoảng trống",
        ],
      },
      {
        type: "h2",
        text: "Mẹo đóng gói để giảm cân nặng quy đổi, tiết kiệm chi phí",
      },
      {
        type: "list",
        items: [
          "Dùng túi hút chân không cho quần áo, chăn, gối để giảm thể tích đáng kể trước khi đóng hộp",
          "Chọn hộp sát với kích thước hàng thực tế, tránh hộp thừa quá nhiều khoảng trống rỗng",
          "Tháo rời các phần có thể tháo được (chân, tay cầm, phụ kiện rời) để xếp gọn hơn",
          "Vẫn cần đệm lót đủ để bảo vệ hàng dễ vỡ — không nên bỏ hoàn toàn vật liệu chống sốc chỉ để giảm kích thước, tránh hỏng hàng trên đường đi",
        ],
      },
      {
        type: "h2",
        text: "Falco Express báo giá dựa trên cân nặng tính cước ra sao",
      },
      {
        type: "p",
        text: "Falco Express tính cước theo cân nặng tính cước — lấy số lớn hơn giữa cân thực tế và cân nặng quy đổi theo thể tích — đúng theo thông lệ chung của ngành, không áp thêm phụ phí ẩn ngoài cách tính này. Gửi trước kích thước và cân nặng ước tính của kiện hàng qua Zalo hoặc hotline để được báo giá chính xác trước khi đóng gói, tránh bất ngờ khi nhận báo giá.",
      },
      {
        type: "note",
        text: "Thông tin trong bài mang tính tham khảo chung về cách tính phổ biến của ngành chuyển phát nhanh quốc tế, không phải bảng giá hay cam kết cụ thể của Falco Express. Nhắn Zalo hoặc gọi hotline Falco Express để được tư vấn đóng gói và báo giá chính xác cho lô hàng của bạn.",
      },
    ],
  },
  {
    slug: "gui-laptop-dien-thoai-pin-du-phong-di-chau-au-anh",
    title:
      "Gửi laptop, điện thoại, pin dự phòng đi châu Âu, Anh: quy định pin lithium cần biết trước khi gửi",
    metaTitle: "Gửi laptop, pin dự phòng đi châu Âu, Anh | Falco Express",
    metaDescription:
      "Laptop, điện thoại dùng pin lắp sẵn trong máy mới đủ điều kiện gửi quốc tế; pin dự phòng (power bank) rời thường KHÔNG gửi được. Quy định pin lithium, giới hạn công suất và cách đóng gói đúng khi gửi đi châu Âu, Anh.",
    excerpt:
      "Muốn gửi laptop cũ hay điện thoại cho con đi du học, hay gửi kèm pin dự phòng cho người thân ở xa? Đây là nhóm hàng bị kiểm soát chặt theo quy định hàng không quốc tế — không phải cứ đóng gói cẩn thận là gửi được. Quy định pin lithium, giới hạn công suất và lý do pin dự phòng rời thường bị từ chối.",
    publishedAt: "2026-12-07",
    content: [
      {
        type: "p",
        text: "Nhiều người chuẩn bị đồ cho con đi du học, hoặc muốn gửi tặng người thân ở châu Âu một chiếc laptop cũ, điện thoại không dùng tới, hay vài cục pin dự phòng phòng khi cần — nhưng không chắc những món này có gửi được qua đường chuyển phát nhanh quốc tế hay không. Đây là nhóm hàng bị kiểm soát chặt hơn hẳn hàng thông thường, vì bên trong luôn có pin lithium.",
      },
      {
        type: "h2",
        text: "Vì sao pin lithium bị kiểm soát chặt khi gửi bằng đường hàng không",
      },
      {
        type: "p",
        text: "Pin lithium-ion có nguy cơ cháy, nổ nếu bị hư hỏng, chập mạch hoặc chịu áp lực/nhiệt độ bất thường — rủi ro này tăng lên đáng kể ở môi trường khoang chở hàng trên máy bay. Vì vậy, vận chuyển pin lithium quốc tế bằng đường hàng không chịu sự kiểm soát của quy định hàng hóa nguy hiểm chung của ngành hàng không, áp dụng cho mọi hãng chuyển phát nhanh vận chuyển bằng máy bay (DHL, FedEx, UPS...), không riêng một hãng hay một quốc gia nào.",
      },
      {
        type: "h2",
        text: "Gửi laptop, điện thoại nguyên máy: có gửi được không",
      },
      {
        type: "p",
        text: "Có thể gửi được, nhưng với điều kiện bắt buộc: pin phải được lắp sẵn trong máy, không được tháo rời ra gửi riêng. Theo hướng dẫn gửi laptop của DHL (dhl.com/vi-vn): \"Pin lithium-ion BẮT BUỘC phải được lắp sẵn trong Laptop khi gửi đi nước ngoài\" — laptop dùng pin rời hoàn toàn không đủ điều kiện gửi. Pin bị phồng, rò rỉ, móp méo, hoặc đã từng được sửa chữa/thay thế không đúng chuẩn của nhà sản xuất cũng sẽ bị từ chối nhận gửi.",
      },
      {
        type: "h2",
        text: "Giới hạn công suất pin (Wh) và số lượng mỗi kiện hàng",
      },
      {
        type: "p",
        text: "Theo cùng hướng dẫn của DHL, tổng dung lượng Watt-giờ (Wh) của tất cả pin lithium-ion trong một kiện hàng không được vượt quá 100 Wh — tức một laptop cần có pin từ 100 Wh trở xuống, và nếu gửi hai laptop trong cùng một kiện, tổng dung lượng hai pin cộng lại cũng không được vượt mức này. Số lượng tối đa theo hướng dẫn này là 2 laptop mỗi kiện và 4 laptop mỗi lô hàng; nhiều hơn phải tách thành các đơn vận chuyển riêng. Thông số Wh của pin có thể tra trên Windows bằng lệnh `powercfg /batteryreport`, hoặc trên Mac qua mục \"About This Mac\" rồi đối chiếu với trang hỗ trợ của nhà sản xuất.",
      },
      {
        type: "note",
        text: "Nguồn: hướng dẫn gửi laptop ra nước ngoài của DHL (dhl.com/vi-vn). Ngưỡng Wh và số lượng cụ thể áp dụng theo hãng vận chuyển thực tế mà Falco Express sử dụng cho từng lô hàng, có thể khác với con số trên — đây là ví dụ tham khảo theo quy định phổ biến của một hãng lớn trong ngành, không phải ngưỡng cố định áp dụng cho mọi trường hợp.",
      },
      {
        type: "h2",
        text: "Pin dự phòng (power bank), pin rời: vì sao phần lớn trường hợp KHÔNG gửi được",
      },
      {
        type: "p",
        text: "Khác với pin lắp sẵn trong máy, pin dự phòng hoặc pin lithium rời không đi kèm thiết bị bị xếp vào nhóm hàng nguy hiểm cần kiểm soát riêng. Theo trang hướng dẫn của DHL Express, việc vận chuyển pin lithium theo diện này đòi hỏi \"tài khoản đã được DHL Express phê duyệt\" từ trước — loại tài khoản dành cho khách hàng doanh nghiệp đã đăng ký và được đào tạo vận chuyển hàng nguy hiểm, không áp dụng cho một lô hàng cá nhân gửi lẻ thông thường. Vì vậy, trên thực tế, pin dự phòng hoặc pin rời gửi một mình (không kèm theo thiết bị) thường KHÔNG gửi được qua dịch vụ gửi hàng cá nhân phổ thông.",
      },
      {
        type: "note",
        text: "Nguồn: trang hướng dẫn vận chuyển pin lithium của DHL Express (mydhl.express.dhl, mục khách hàng Việt Nam). Đây là quy định chung của ngành dựa trên tài liệu công khai, không phải khẳng định chắc chắn Falco Express nhận hay từ chối một lô hàng cụ thể — khả năng nhận gửi thực tế còn tuỳ loại pin, tình trạng pin và đối tác vận chuyển Falco sử dụng cho tuyến đó tại thời điểm gửi.",
      },
      {
        type: "h2",
        text: "Đóng gói laptop, điện thoại đúng cách để tránh bị từ chối nhận hàng",
      },
      {
        type: "list",
        items: [
          "Tắt hẳn máy, ngắt kết nối mọi thiết bị ngoại vi trước khi đóng gói",
          "Dùng hộp carton cứng, 2 lớp — ưu tiên hộp gốc của nhà sản xuất nếu còn giữ",
          "Đệm xốp hoặc vật liệu chống sốc quanh máy, đảm bảo máy không xê dịch trong hộp khi lắc nhẹ",
          "Dán kín hộp bằng băng keo chịu lực, dán nhãn \"hàng dễ vỡ\" ở mặt trên",
          "Khai báo rõ ràng có pin lithium trên vận đơn/tờ khai hải quan khi được yêu cầu — không nên bỏ qua bước này để tránh hàng bị giữ lại kiểm tra",
        ],
      },
      {
        type: "h2",
        text: "Falco Express hỗ trợ gửi laptop, điện thoại cho người thân, du học sinh ra sao",
      },
      {
        type: "p",
        text: "Vì đây là nhóm hàng có quy định riêng và có thể thay đổi tuỳ hãng vận chuyển, tuyến đi và thời điểm, khách có nhu cầu gửi laptop, điện thoại hoặc thiết bị có pin lithium nên nhắn Zalo hoặc gọi hotline Falco Express TRƯỚC khi đóng gói, để được xác nhận cụ thể thiết bị đó có nhận gửi được không, cần chuẩn bị giấy tờ/khai báo gì, và được tư vấn đóng gói đúng chuẩn trước khi gửi — tránh trường hợp đã đóng gói xong mới phát hiện không đủ điều kiện vận chuyển.",
      },
      {
        type: "note",
        text: "Thông tin trong bài dựa trên hướng dẫn công khai của DHL, mang tính tham khảo chung về quy định phổ biến của ngành — không phải cam kết Falco Express nhận gửi mọi laptop, điện thoại hay thiết bị có pin lithium trong mọi trường hợp. Liên hệ Falco Express để được xác nhận chính xác khả năng nhận gửi cho thiết bị cụ thể của bạn.",
      },
    ],
  },
  {
    slug: "eu-bo-mien-thue-150-euro-gui-qua-cho-nguoi-than-co-bi-anh-huong",
    title:
      "EU bỏ miễn thuế 150 EUR từ giữa 2026: gửi quà cho người thân ở Đức, Anh, Pháp... có bị đánh thuế theo luật mới không?",
    metaTitle:
      "EU bỏ miễn thuế 150 EUR: quà cho người thân có bị ảnh hưởng? | Falco Express",
    metaDescription:
      "EU bỏ miễn thuế nhập khẩu 150 EUR từ giữa 2026 chỉ áp dụng cho hàng mua bán online, không phải quà biếu cá nhân. Quà tặng người thân ở Đức, Pháp, Hà Lan, Séc, Ba Lan, Anh vẫn miễn thuế như cũ — xem cách khai báo đúng.",
    excerpt:
      "Nghe tin \"EU bỏ miễn thuế hàng dưới 150 euro\" nhiều người lo quà Tết gửi về cho người thân bị đánh thuế oan. Thực tế quy định này chỉ nhắm vào hàng mua bán online — quà biếu cá nhân vẫn được miễn thuế như trước, nếu khai đúng cách.",
    publishedAt: "2026-12-14",
    content: [
      {
        type: "p",
        text: "Nếu bạn đã nghe tin \"Liên minh châu Âu (EU) bỏ miễn thuế cho hàng hoá dưới 150 EUR\" và đang chuẩn bị gửi quà Tết, đồ dùng hay món quà nhỏ cho người thân đang sống ở Đức, Pháp, Hà Lan, Séc, Ba Lan hay Anh, có thể bạn đang tự hỏi: quà của mình có bị đánh thuế oan theo quy định mới này không? Câu trả lời ngắn gọn: với quà tặng cá nhân thông thường, hầu như KHÔNG — nhưng cần hiểu đúng vì sao, để khai báo chính xác và tránh rắc rối không đáng có khi hàng tới nơi.",
      },
      {
        type: "h2",
        text: "Luật mới của EU (từ giữa 2026) thực chất nhắm vào ai?",
      },
      {
        type: "p",
        text: "Quy định có hiệu lực từ giữa năm 2026 xoá bỏ mức miễn thuế nhập khẩu 150 EUR trước đây, nhưng đối tượng áp dụng là các lô hàng mang tính MUA BÁN — chủ yếu là hàng mua online từ người bán/sàn thương mại điện tử ở ngoài EU gửi cho người mua tại EU. Theo trang thông tin chính thức của Uỷ ban châu Âu (taxation-customs.ec.europa.eu), quy định mô tả phạm vi áp dụng là \"distance sales of imported goods\" (hàng nhập khẩu bán từ xa cho người mua, ví dụ mua hàng online từ nhà cung cấp ngoài EU) — và nghĩa vụ nộp một khoản phí hải quan cố định (áp dụng tạm thời đến 1/7/2028) chủ yếu thuộc về bên bán/đơn vị khai báo, người mua chỉ phải trả trong \"một số ít trường hợp đặc biệt\". Đây là lý do nhiều tin tức tiếng Việt rút gọn thành \"EU bỏ miễn thuế hàng giá trị thấp\", khiến dễ hiểu nhầm là áp dụng cho MỌI loại bưu kiện, kể cả quà biếu gia đình.",
      },
      {
        type: "h2",
        text: "Quà tặng cá nhân giữa người thân — vẫn miễn thuế như cũ, KHÔNG đổi",
      },
      {
        type: "p",
        text: "Quy định miễn thuế cho quà tặng cá nhân (không mang tính thương mại, người gửi không nhận lại tiền, gửi không thường xuyên giữa 2 cá nhân) là một cơ sở pháp lý riêng biệt, có từ lâu theo Quy định (EC) số 1186/2009 của EU — và đợt cải cách thuế hàng giá trị thấp giữa 2026 không thay đổi quy định này. Mức miễn thuế vẫn giữ nguyên: tối đa 45 EUR/lô hàng cho các nước EU trong tuyến Falco đang phục vụ (Đức, Pháp, Hà Lan, Séc, Ba Lan), và 39 GBP cho Anh (Vương quốc Anh không thuộc EU, áp dụng quy định hải quan riêng của mình).",
      },
      {
        type: "h2",
        text: "Cách khai báo đúng để quà tặng không bị tính thuế oan",
      },
      {
        type: "list",
        items: [
          "Khai đúng mục đích lô hàng là \"quà tặng cá nhân / gift, non-commercial\" trên tờ khai hải quan — không khai chung chung là \"hàng hoá\" hoặc để trống mục đích",
          "Giữ giá trị khai báo trong ngưỡng miễn thuế quà tặng (45 EUR với Đức/Pháp/Hà Lan/Séc/Ba Lan, 39 GBP với Anh) nếu muốn chắc chắn được miễn",
          "Khai đúng giá trị thật — không khai thấp hơn để \"lách\" ngưỡng, vì hải quan có quyền kiểm tra và định giá lại, khiến hàng bị giữ lâu hơn",
          "Tránh gửi quà quá thường xuyên, liên tục cho cùng một người trong thời gian ngắn — đây là một điều kiện của quy định miễn thuế quà tặng, dễ bị bỏ qua",
        ],
      },
      {
        type: "h2",
        text: "Còn Vương quốc Anh (UK) thì sao?",
      },
      {
        type: "p",
        text: "Anh đã rời EU và có quy định hải quan riêng, không nằm trong đợt cải cách 150 EUR của EU nói trên. Chính phủ Anh đang lên kế hoạch một cải cách riêng của mình — bỏ ưu đãi miễn thuế nhập khẩu cho hàng hoá giá trị thấp (ngưỡng 135 GBP, áp dụng cho hàng hoá thông thường mua bán, không phải quà tặng cá nhân) — dự kiến có hiệu lực chậm nhất vào tháng 10/2028. Theo công bố của Chính phủ Anh (gov.uk), đối tượng ảnh hưởng là người mua hàng giá trị thấp từ người bán ở nước ngoài; trang công bố không đề cập đến quà tặng cá nhân hay mức miễn thuế VAT 39 GBP hiện có cho quà biếu giữa cá nhân — mức này vẫn giữ nguyên tại thời điểm hiện tại.",
      },
      {
        type: "note",
        text: "Nguồn: taxation-customs.ec.europa.eu (thông báo chính thức về cải cách thuế hàng giá trị thấp của EU, cập nhật 2026), gov.uk (công bố cải cách hàng nhập khẩu giá trị thấp của Anh), dhl.com/vn-vi (tóm tắt cải cách EU bằng tiếng Việt). Quy định hải quan có thể thay đổi theo thời gian và từng trường hợp cụ thể — đây là thông tin tham khảo, không phải tư vấn pháp lý hay hải quan chính thức.",
      },
      {
        type: "h2",
        text: "Falco Express hỗ trợ gì để bạn gửi quà yên tâm, không lo phát sinh thuế bất ngờ",
      },
      {
        type: "p",
        text: "Ranh giới giữa \"quà tặng cá nhân\" và \"hàng mua bán\" đôi khi không rõ ràng với người gửi lần đầu — ví dụ gửi một món đồ mới mua từ shop online để tặng người thân. Falco Express luôn hỗ trợ khai báo hải quan đúng cách cho từng lô hàng, tư vấn miễn phí trước khi gửi nếu bạn không chắc lô hàng của mình thuộc diện nào, và báo trước nếu có khả năng phát sinh thuế — để bạn không bị bất ngờ khi hàng tới tay người nhận. Nhắn Zalo hoặc gọi hotline Falco Express trước khi gửi để được tư vấn cụ thể cho lô hàng của bạn.",
      },
    ],
  },
  {
    slug: "gui-qua-tet-2027-truoc-ngay-nao-de-kip-den-tay-nguoi-than-chau-au-anh",
    title:
      "Gửi quà Tết 2027 cho người thân ở Đức, Anh, Pháp...: nên gửi trước ngày nào để kịp đến tay trước Tết?",
    metaTitle:
      "Gửi quà Tết 2027 đi châu Âu, Anh trước ngày nào để kịp? | Falco Express",
    metaDescription:
      "Tết Nguyên Đán 2027 rơi vào thứ Bảy 6/2/2027. Mùa cao điểm cuối năm khiến hàng gửi đi Đức, Anh, Pháp, Hà Lan, Séc, Ba Lan dễ chậm hơn bình thường — xem vì sao nên gửi sớm và cần chuẩn bị gì trước khi gửi quà Tết cho người thân.",
    excerpt:
      "Tết Nguyên Đán 2027 là thứ Bảy 6/2/2027 — chưa đến 7 tuần nữa. Đây cũng là lúc nhiều tuyến vận chuyển quốc tế bước vào cao điểm cuối năm, dễ chậm hơn ngày thường. Gửi quà Tết cho người thân ở châu Âu, Anh thì nên bắt đầu chuẩn bị và gửi từ khi nào?",
    publishedAt: "2026-12-21",
    content: [
      {
        type: "p",
        text: "Tết Nguyên Đán 2027 (năm Đinh Mùi) rơi vào thứ Bảy, ngày 6/2/2027 — tính từ hôm nay chỉ còn chưa đầy 7 tuần. Nếu bạn đang định gửi quà Tết, bánh mứt, đặc sản hay đồ dùng cho người thân, du học sinh đang sống ở Đức, Pháp, Hà Lan, Séc, Ba Lan hay Anh, đây là thời điểm nên bắt đầu nghĩ đến việc gửi sớm — không phải vì Falco \"hối\" bạn đặt dịch vụ, mà vì khoảng thời gian cuối năm dương lịch trùng với Giáng sinh, Năm mới và Tết là giai đoạn các tuyến vận chuyển quốc tế thường xuyên quá tải nhất trong năm.",
      },
      {
        type: "h2",
        text: "Vì sao cuối năm là giai đoạn dễ chậm trễ hơn bình thường?",
      },
      {
        type: "p",
        text: "Đây không phải chuyện riêng của tuyến Việt Nam đi châu Âu. Theo hướng dẫn mùa cao điểm của DHL (dhl.com, cập nhật cho mùa lễ cuối năm), khối lượng bưu kiện tăng vọt vào giai đoạn Giáng sinh – Năm mới khiến khâu phân loại (sorting) tại các kho trung chuyển quốc tế chậm hơn, hải quan ở nhiều nước cũng tăng cường kiểm tra trong giai đoạn cao điểm — đặc biệt với các mặt hàng thường bị soi kỹ như điện tử, mỹ phẩm, hàng có giá trị cao. DHL khuyến nghị nên gửi hàng trước thời điểm cao điểm ít nhất 2 tuần, và với các tuyến có hải quan phức tạp hơn hoặc dễ gặp gián đoạn do thời tiết (trong đó có châu Âu), nên chủ động gửi sớm hơn nữa. Với tuyến Việt Nam đi châu Âu/Anh, giai đoạn này còn cộng dồn thêm nhu cầu gửi quà Tết của riêng cộng đồng người Việt — nên lượng hàng gửi đi thực tế càng dồn vào một khoảng thời gian ngắn hơn.",
      },
      {
        type: "h2",
        text: "Vậy nên gửi trước ngày nào?",
      },
      {
        type: "p",
        text: "Chúng tôi không đưa ra một mốc ngày cụ thể chung cho tất cả các trường hợp, vì thời gian vận chuyển thực tế phụ thuộc vào tuyến (Đức, Anh, Pháp, Hà Lan, Séc hay Ba Lan), loại hàng, và thời điểm thông quan tại từng thời gian — mỗi lô hàng một khác, nên để chính xác nhất, bạn nên liên hệ Falco Express qua Zalo hoặc hotline để được tư vấn mốc thời gian cụ thể cho tuyến và loại hàng của mình. Nguyên tắc chung mà bạn có thể áp dụng ngay: nếu muốn quà chắc chắn đến tay người thân trước Tết (6/2/2027), nên hoàn tất đóng gói và gửi hàng càng sớm càng tốt trong tháng 1/2027, thay vì đợi đến sát những tuần cuối trước Tết — đây cũng là giai đoạn nhiều dịch vụ vận chuyển (không riêng Falco) thường thông báo ngừng nhận đơn \"đảm bảo kịp Tết\" sớm hơn dự kiến của nhiều người do lượng đơn dồn về cùng lúc.",
      },
      {
        type: "h2",
        text: "Gửi quà Tết — nhớ lại 2 điều đã từng gây nhầm lẫn mùa Tết trước",
      },
      {
        type: "list",
        items: [
          "Quà biếu cá nhân cho người thân vẫn được miễn thuế như bình thường (45 EUR với Đức/Pháp/Hà Lan/Séc/Ba Lan, 39 GBP với Anh) — không bị ảnh hưởng bởi quy định EU bỏ miễn thuế 150 EUR (quy định đó chỉ áp dụng cho hàng mua bán online, không áp dụng quà tặng cá nhân)",
          "Không phải thực phẩm Tết nào cũng gửi được — thịt, sữa tươi, trứng hầu như không được phép gửi vào EU/Anh; bánh kẹo, trà, mứt khô đóng gói sẵn thường gửi được nhưng nên kiểm tra lại từng loại cụ thể trước khi đóng gói",
          "Khai đúng mục đích \"quà tặng cá nhân / gift, non-commercial\" trên tờ khai hải quan, khai đúng giá trị thật — tránh khai thấp hơn để né thuế, vì hải quan có quyền kiểm tra lại và điều này chỉ khiến hàng bị giữ lâu hơn đúng vào mùa cao điểm",
        ],
      },
      {
        type: "note",
        text: "Nguồn tham khảo: dhl.com (hướng dẫn mùa cao điểm cuối năm của DHL), và các bài viết trước của Falco Express về quy định miễn thuế quà tặng cá nhân và danh mục thực phẩm được/không được gửi. Thời gian vận chuyển thực tế theo từng tuyến có thể thay đổi theo mùa vụ và tình hình hải quan — đây là thông tin tham khảo chung, không phải cam kết thời gian giao hàng cụ thể.",
      },
      {
        type: "h2",
        text: "Falco Express đồng hành cùng bạn gửi quà Tết cho người thân",
      },
      {
        type: "p",
        text: "Nếu bạn đang phân vân không biết nên gửi quà Tết từ lúc nào để chắc chắn kịp đến tay người thân ở Đức, Anh, Pháp, Hà Lan, Séc hay Ba Lan, hãy nhắn Zalo hoặc gọi hotline Falco Express ngay từ bây giờ — chúng tôi sẽ tư vấn mốc thời gian phù hợp theo đúng tuyến và loại hàng bạn muốn gửi, để bạn chủ động chuẩn bị, không phải gửi gấp vào phút chót.",
      },
    ],
  },
];

export function getBlogPost(slug: string) {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
