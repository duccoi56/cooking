// Bếp 1 Nồi v15.3.9 — Culinary Knowledge Engine (Tips, Substitutions, Dietary, Combos, Rescue, Sensory, Aisle)
(function () {
  'use strict';
  // --- V7.1: DEEP CULINARY KNOWLEDGE ENGINE (PREP, PAIRING & REHEATING) ---
  function getRecipeDeepTips(recipe) {
    const ingText = ((recipe && recipe.ingredientGroups) || [])
      .flatMap(g => (g.items || []).map(i => i.name || ''))
      .join(' ')
      .toLowerCase();
    const titleLow = ((recipe && recipe.title) || '').toLowerCase();
    const rid = (recipe && recipe.id) || '';
    const allText = titleLow + ' ' + ingText;
    const cat = (recipe && recipe.category) || 'home';
    const SWEET_BF_IDS = new Set(['chao-yen-mach-sua-chuoi', 'banh-kech-yen-mach-chuoi', 'banh-mi-nuong-bo-sua-trung-kieu-phap']);
    const isSweetBreakfast = SWEET_BF_IDS.has(rid) || (
      cat === 'breakfast' &&
      /sữa chuối|bánh kếch|french toast|bơ sữa|mật ong|hạt chia/.test(allText) &&
      !/(?:^|\s)(thịt|tôm|cá|xúc xích|lạp xưởng|phô mai|rau củ|frittata|trứng chiên)(?:\s|$)/.test(allText)
    );

    // 0. Dedicated branch for Vietnamese Desserts & Sweet Soups (V15.3.1)
    if (cat === 'dessert') {
      let dPrep = 'Ngâm trước các loại đậu, hạt sen hoặc bột báng bằng nước ấm theo đúng thời gian để khi nấu trên bếp từ hạt nở mềm nhanh, không bị sượng và tiết kiệm điện.';
      if (/flan|caramel/i.test(allText)) {
        dPrep = 'Khuấy trứng sữa thật nhẹ tay theo một chiều để hạn chế bọt khí, lọc qua rây 2 lần và giữ bếp từ ở mức 2 (400W–500W) khi hấp để bánh mịn lì không rỗ.';
      } else if (/nha đam/i.test(allText)) {
        dPrep = 'Gọt sạch hoàn toàn phần vỏ xanh nha đam, bóp nhẹ với muối và nước cốt chanh rồi xả thật sạch nhớt để chè giòn mát và không bị đắng.';
      } else if (/tào phớ/i.test(allText)) {
        dPrep = 'Hòa tan bột rau câu dẻo vào sữa đậu nành nguội trước khi bật bếp và hớt sạch bọt khí lúc sôi lăn tăn để mặt tào phớ trắng mịn như lụa.';
      } else if (/chè bắp|ngô nếp/i.test(allText)) {
        dPrep = 'Bào mỏng hạt bắp nếp tươi và giữ lại cùi bắp luộc lấy nước ngọt tự nhiên; hòa tan bột năng bằng nước lạnh trước khi rót từ từ để chè sánh trong không vón cục.';
      } else if (/khoai dẻo/i.test(allText)) {
        dPrep = 'Hấp khoai chín bở rồi nghiền mịn khi còn nóng, nhồi bột năng từ từ từng chút đến khi dẻo mịn không dính tay; luộc viên khoai trong nước sôi đến khi nổi lên thì vớt ngay vào nước lạnh để giữ độ dai giòn.';
      } else if (/khoai môn/i.test(allText)) {
        dPrep = 'Đeo găng tay khi gọt khoai môn để tránh ngứa, cắt khối vuông đều 1,8cm rồi ngâm nhanh nước muối loãng và xả sạch bớt nhớt để nồi chè bở dẻo, không bị nát vụn.';
      } else if (/trôi nước/i.test(allText)) {
        dPrep = 'Nhồi bột nếp với nước ấm (khoảng 60–70°C) để vỏ bánh dẻo mềm không bị nứt khi luộc; luộc viên bánh đến khi nổi hẳn lên mặt nước thêm 1 phút rồi thả ngay vào nồi nước đường gừng ấm.';
      } else if (/dưỡng nhan|tuyết yến/i.test(allText)) {
        dPrep = 'Ngâm nở tuyết yến, nhựa đào và bồ mễ đủ thời gian rồi nhặt thật sạch tạp chất dưới rây; chỉ cho tuyết yến vào 5 phút cuối ở lửa nhỏ để giữ sợi trong mềm, không bị tan nước.';
      }
      const dPairing = /trôi nước|gừng/i.test(allText)
        ? 'Ngon nhất khi ăn nóng hổi ngày mát trời; rắc thêm mè trắng rang thơm và 1 muỗng canh nước cốt dừa béo mặn nhẹ.'
        : /flan/i.test(allText)
          ? 'Để ngăn mát tủ lạnh ít nhất 2 tiếng cho bánh định hình chắc mịn; khi ăn có thể thêm chút đá bào và 1–2 muỗng cà phê đen pha đậm.'
          : /tào phớ/i.test(allText)
            ? 'Ăn ấm dịu bụng hoặc để mát rưới nước đường gừng hoa nhài thơm thanh, thêm chút đá bào nếu thích.'
            : 'Ăn ấm dịu bụng hoặc để ngăn mát 2 tiếng, thêm chút đá bào và mè rang/đậu phộng giã dập khi thưởng thức.';
      const dStorage = /nước cốt dừa/i.test(allText)
        ? 'Để nguội hoàn toàn rồi đậy kín cất ngăn mát tủ lạnh dùng trong 2–3 ngày. Khi hâm ấm món có nước cốt dừa, chỉ để mức 2–3 khuấy đều, không đun sôi bùng kẻo cốt dừa bị tách dầu.'
        : 'Để nguội hoàn toàn rồi đậy kín cất ngăn mát tủ lạnh dùng trong 2–3 ngày (riêng bánh flan/tào phớ nên ăn lạnh, không đun lại).';
      return { prep: dPrep, pairing: dPairing, storage: dStorage };
    }

    // 1. Prep & Deodorize Tip based on actual main protein/ingredient (vegan-safe & full odor coverage)
    const cleanText = allText
      .replace(/nấm đùi gà/g, 'nam_dui_ga')
      .replace(/mắm tôm/g, 'mam_tom')
      .replace(/sa tế tôm/g, 'sa_te_tom')
      .replace(/đậu hũ trứng/g, 'dau_hu_trung');
    const hasVeggie = /cải |rau |bông cải|cà chua|cà rốt|bí đỏ|bí ngòi|khoai |ớt chuông|hành tây|cần tây|cần tàu|bầu|đậu que|măng |bắp cải|khổ qua|cà tím|củ cải|dưa leo|dứa|thơm|giá đỗ|củ sen/.test(allText);
    const hasSilkenTofu = /đậu hũ non|đậu hũ trứng|tàu hũ non/.test(allText);
    const isSteamedEgg = /trứng hấp|trứng chưng/.test(titleLow);
    const isQuickPorkStirFry = /xào|rang cháy cạnh/.test(titleLow) && /ba chỉ/.test(cleanText) && !/(?:^|\s)(kho|hầm|om|ninh)(?:\s|$)/.test(titleLow);

    let prep = hasVeggie
      ? 'Rửa rau củ để thật ráo nước và đong sẵn gia vị ra chén nhỏ trước khi bật bếp từ, vì bếp từ lên nhiệt rất nhanh.'
      : 'Chuẩn bị và đong sẵn toàn bộ nguyên liệu, gia vị ra chén nhỏ trước khi bật bếp từ, vì bếp từ lên nhiệt rất nhanh.';

    if (isSweetBreakfast) {
      if (rid === 'chao-yen-mach-sua-chuoi' || /cháo yến mạch/.test(titleLow)) {
        prep = 'Đong sẵn yến mạch cán dẹt, cắt lát chuối chín và ngâm nhanh hạt chia trước khi đun sữa tươi ở lửa nhỏ mức 3–4 để cháo sánh mịn, không trào hay khét đáy.';
      } else if (rid === 'banh-kech-yen-mach-chuoi' || /bánh kếch/.test(titleLow)) {
        prep = 'Dầm thật nhuyễn chuối chín rồi mới đánh đều cùng trứng gà và yến mạch, để bột nghỉ 2 phút cho nở nhẹ trước khi áp chảo lửa nhỏ mức 2–3 để mặt bánh vàng đều không khét.';
      } else {
        prep = 'Đánh tan đều trứng gà với sữa tươi và chút vani ra đĩa sâu lòng, nhúng lát bánh mì gối vừa thấm đều 2 mặt (không ngâm quá lâu kẻo nhũn) trước khi áp chảo bơ lửa nhỏ mức 3.';
      }
    } else if (cat === 'vegan') {
      if (hasSilkenTofu) {
        prep = 'Mở hộp đậu hũ non thật nhẹ tay, cắt trực tiếp trên đĩa sâu lòng và để ráo tự nhiên (không ngâm nước muối hay đảo mạnh) để đậu giữ nguyên khối mịn mượt.';
      } else if (/đậu hũ/.test(allText)) {
        prep = 'Ngâm đậu hũ trắng vào nước ấm pha chút muối khoảng 3 phút rồi thấm khô trước khi cắt giúp miếng đậu chắc mịn, khi áp chảo hay kho không bị vỡ nát.';
      } else if (/nấm đông cô|nấm hương|nấm rơm|nấm đùi gà|nấm kim châm|nấm bào ngư|nấm mỡ/.test(allText)) {
        prep = 'Không ngâm nấm tươi quá lâu trong nước kẻo sũng nước mất ngọt; chỉ rửa nhanh dưới vòi rồi thấm khô (hoặc vắt ráo nấm khô ngâm) trước khi áp chảo/xào.';
      }
    } else if (isSteamedEgg) {
      const hasMeatOrMix = /thịt|tôm|nấm|mắm tép/.test(cleanText);
      prep = hasMeatOrMix
        ? 'Đánh tan trứng nhẹ tay một chiều cùng nước ấm rồi lọc trứng qua rây trước, sau đó mới trộn nhẹ với thịt bằm/nấm/mắm tép; khi hấp giữ lửa nhỏ mức 2–3 và hé nhẹ nắp để mặt trứng mịn mượt, không rỗ.'
        : 'Đánh tan trứng nhẹ tay một chiều cùng nước ấm rồi lọc qua rây cho hết lợn cợn; khi hấp giữ lửa nhỏ mức 2–3 và hé nhẹ nắp (hoặc bọc màng chịu nhiệt chọc lỗ) để mặt trứng mịn như tàu hũ, không rỗ.';
    } else if (/thịt vịt|vịt om/.test(cleanText)) {
      prep = 'Chà kỹ thịt vịt với muối hạt, gừng đập dập và 1–2 muỗng canh rượu trắng (hoặc giấm/chanh) trong 3 phút rồi rửa sạch, thấm khô để khử sạch hoàn toàn mùi hôi vịt.';
    } else if (/cá hồi|cá basa|cá thu|cá lóc|cá nục|cá kho|phi lê cá/.test(cleanText) && /ba chỉ|thịt heo/.test(cleanText)) {
      prep = 'Rửa cá nhanh với nước muối loãng pha lát gừng, bỏ sạch màng đen bụng cá rồi thấm thật khô; thịt ba chỉ rửa nhanh nước muối loãng, thấm ráo cắt miếng vừa để khi kho cùng cá vừa thơm béo vừa không tanh.';
    } else if (/cá hồi/.test(cleanText)) {
      prep = 'Rửa nhanh phi lê cá hồi với nước muối loãng pha lát gừng (hoặc ngâm sữa tươi không đường 5 phút để khử mùi tanh), sau đó thấm thật khô bằng khăn giấy trước khi áp chảo/hấp để cá săn thơm và không bắn dầu.';
    } else if (/cá basa|cá thu|cá lóc|cá nục|cá kho|phi lê cá/.test(cleanText)) {
      prep = 'Rửa cá nhanh với nước muối loãng pha vài lát gừng đập dập, bỏ sạch màng đen bụng cá (nếu dùng cá cắt khúc/nguyên con) rồi thấm thật khô bằng khăn giấy để cá sạch tanh và không bắn dầu.';
    } else if (/cá ngừ|cá mặn/.test(cleanText)) {
      prep = /cá mặn/.test(cleanText)
        ? 'Rửa nhanh cá mặn với nước ấm, thấm thật khô rồi mới chiên xé nhỏ để cá thơm bùi, dịu bớt vị mặn gắt và không tanh.'
        : 'Chắt bỏ phần lớn nước/dầu ngâm cá ngừ hộp trước khi xào hoặc trộn, thêm chút tiêu xay và hành/chanh giúp cá thơm bùi, không bị ướt nhão hay tanh.';
    } else if (/nghêu|ngao|sò|hến/.test(cleanText)) {
      prep = 'Ngâm nghêu/ngao/sò trong nước vo gạo có vài lát ớt tươi 20–30 phút để nhả sạch cát, chà kỹ vỏ rồi rửa lại nhiều lần nước sạch trước khi hấp/xào.';
    } else if (/mực|bạch tuộc/.test(cleanText)) {
      prep = 'Bóp nhẹ mực/bạch tuộc với muối hạt và gừng đập dập (hoặc lát chanh) rồi xả sạch, để thật ráo nước trước khi thả vào chảo nóng giúp giòn ngọt, sạch tanh và không ra nước.';
    } else if (/thịt cua|cua gỡ|ghẹ|cua đồng|thanh cua/.test(cleanText)) {
      if (/thanh cua/.test(cleanText)) {
        prep = 'Rã đông thanh cua tự nhiên và thấm ráo nước trước khi xé sợi để khi chiên/xào không bị bở nát hay làm ướt chảo.';
      } else if (/giò heo|chân giò/.test(cleanText)) {
        prep = 'Chần sơ giò heo 2–3 phút với nước sôi có lát gừng rồi rửa sạch bọt trước khi ninh; thịt cua nhặt kỹ mảnh vỏ vụn, ướp nhẹ đầu hành tiêu (không rửa nước lã) để giữ vị ngọt.';
      } else if (/bắp bò|thịt bò/.test(cleanText)) {
        prep = 'Thịt cua nhặt kỹ vỏ vụn, không rửa lại nước lã; bắp bò thái thật mỏng ngang thớ, ướp vài lát gừng đập dập và 1/2 muỗng dầu ăn để khi nhúng lẩu vừa mềm ngọt vừa sạch mùi.';
      } else {
        prep = 'Nhặt kỹ mảnh vỏ vụn trong thịt cua/ghẹ, ướp nhẹ đầu hành băm và tiêu xay cho thơm ngọt; không rửa lại nước lã kẻo trôi vị ngọt tự nhiên.';
      }
    } else if (/tôm/.test(cleanText) && /thịt ba chỉ/.test(cleanText)) {
      prep = 'Tôm cắt râu, rút chỉ đen và thấm khô; thịt ba chỉ rửa nhanh nước muối loãng, thấm ráo rồi thái lát mỏng 0,5cm để áp chảo ra bớt mỡ và rim cùng tôm săn bóng, không tanh.';
    } else if (/tôm/.test(cleanText)) {
      prep = 'Bóc vỏ (hoặc cắt râu), rạch nhẹ sống lưng rút chỉ đen rồi rửa qua nước muối loãng và thấm khô — tôm khi áp chảo hay rim sẽ săn giòn, đỏ đẹp và thơm ngọt.';
    } else if (isQuickPorkStirFry) {
      prep = 'Rửa nhanh thịt ba chỉ với nước muối loãng, thấm thật khô bằng khăn giấy rồi thái lát mỏng 3–4mm (không cần luộc trước) để khi áp chảo nhanh xém cạnh, ra mỡ thơm mà không bắn dầu.';
    } else if (/thịt ba chỉ|sườn non|chân giò|giò heo/.test(cleanText)) {
      prep = 'Chần sơ thịt/sườn/chân giò 2–3 phút trong nước sôi có vài lát gừng và chút muối, vớt ra rửa sạch bọt trước khi kho/rim/ninh để nước trong veo và thịt thơm béo không bị hôi.';
    } else if (/thịt bò|bò mỹ|bò bằm|nạm bò|bắp bò|dẻ sườn|thăn bò|vai bò/.test(cleanText)) {
      prep = /nạm bò|bắp bò|dẻ sườn|bò kho|bò hầm|sốt vang/.test(cleanText)
        ? 'Chần sơ nạm/bắp bò 2 phút với nước sôi có vài lát gừng sả đập dập rồi rửa sạch bọt, thấm khô trước khi ướp để thịt thơm mềm và nước hầm trong ngọt.'
        : 'Thái thịt bò mỏng ngang thớ (hoặc dùng bò bằm tơi) và trộn trước 1 muỗng cà phê dầu ăn (chưa cho muối vội) để thịt mềm mọng, xào nhanh không bị dai hay ra nước.';
    } else if (/thịt heo bằm|thịt bằm|bằm nhuyễn|gà bằm/.test(cleanText)) {
      prep = 'Không rửa thịt bằm trực tiếp dưới nước; ướp trước với 1/2 muỗng cà phê dầu ăn, chút tiêu và đầu hành băm giúp thịt tơi mềm, thơm ngọt và không bị vón cục khi xào hay nấu canh.';
    } else if (/ức gà thái sợi|gà xé/.test(cleanText) && !/đùi gà|cánh gà|má đùi|chặt miếng/.test(cleanText)) {
      prep = 'Rửa nhanh thịt gà với nước muối loãng, thấm thật khô trước khi thái sợi mảnh đều tay (hoặc xé sợi sau khi luộc) và trộn chút dầu ăn/gia vị nhẹ để thịt mềm mọng, không bị khô xơ.';
    } else if (/ức gà|đùi gà|cánh gà|má đùi|gà ta|thịt gà/.test(cleanText)) {
      prep = 'Chà nhẹ thịt gà với chút muối hạt hoặc lát chanh rồi rửa sạch, thấm khô; khứa nhẹ vài đường ở phần thịt dày để gà khử sạch mùi, chín đều nhanh và thấm gia vị.';
    } else if (/thịt heo|thịt nạc/.test(cleanText)) {
      prep = 'Rửa nhanh thịt heo qua nước muối loãng, thấm thật khô trước khi ướp và áp chảo/xào để thịt thơm mềm, không hôi và không ra nước.';
    } else if (hasSilkenTofu) {
      prep = 'Mở hộp đậu hũ non/đậu hũ trứng thật nhẹ tay, cắt trực tiếp và thả nhẹ vào chảo/đĩa (không ngâm nước muối hay đảo mạnh) để miếng đậu mềm mịn không bị nát.';
    } else if (/đậu hũ/.test(allText)) {
      prep = 'Ngâm đậu hũ trắng vào nước ấm pha chút muối khoảng 3 phút rồi thấm khô trước khi cắt giúp miếng đậu chắc mịn hơn, khi kho hoặc đảo nhẹ tay không bị vỡ nát.';
    } else if (/nấm đông cô|nấm hương|nấm rơm|nấm đùi gà|nấm kim châm|nấm bào ngư|nấm mỡ/.test(allText)) {
      prep = 'Không ngâm nấm tươi quá lâu trong nước kẻo sũng nước mất ngọt; chỉ rửa nhanh dưới vòi rồi thấm khô (hoặc vắt ráo nấm đông cô ngâm) trước khi xào.';
    } else if (/kim chi/.test(allText)) {
      prep = 'Cắt kim chi thành miếng vừa ăn và vắt nhẹ (giữ lại 1–2 muỗng nước kim chi để tạo vị) giúp cơm/món chiên không bị ướt nhão mà vẫn đậm vị chua cay.';
    } else if (/cơm nguội/.test(allText)) {
      prep = 'Dùng cơm nguội để mát qua đêm, bóp tơi hạt trước khi chiên (có thể trộn sẵn 1/2 muỗng dầu ăn hoặc lòng đỏ trứng) để hạt cơm tơi bóng, không vón cục trên bếp từ.';
    } else if (/lạp xưởng/.test(allText)) {
      prep = 'Áp chảo lạp xưởng với 2 muỗng canh nước lọc trước cho chín mềm bên trong và ra bớt dầu, khi nước cạn lạp xưởng sẽ tự xém thơm bóng đẹp mà không bị cháy khét.';
    } else if (/tóp mỡ/.test(allText) && !/xúc xích/.test(allText)) {
      prep = 'Chuẩn bị sẵn tóp mỡ giòn (hoặc thắng nhanh mỡ heo lửa vừa mức 5 cho vàng giòn), phi thơm tỏi và pha sẵn chén sốt trộn trong tô trước khi trụng mì và chần trứng lòng đào.';
    } else if (/xúc xích/.test(allText)) {
      prep = 'Thái xúc xích lát xéo đều tay (hoặc khứa nhẹ), đập sẵn trứng ra chén nhỏ và đong sẵn gia vị trước khi bật bếp từ để thao tác nhanh gọn, không bị cháy sốt.';
    } else if (/bơ đậu phộng/.test(allText)) {
      prep = 'Khuấy tan bơ đậu phộng với 2 muỗng canh nước ấm (không dùng nước lạnh) cùng gia vị trong tô trước khi trụng mì để sốt mịn mượt, không bị vón cục.';
    } else if (/trứng gà|trứng vịt|trứng cút/.test(allText)) {
      prep = 'Đập sẵn trứng ra chén nhỏ trước khi nấu (hoặc đánh nhẹ tay cùng 1 muỗng nước lọc/sữa cho món trứng bác, chiên cuộn) giúp trứng bông mềm, không bị tanh hay vỡ lòng đỏ.';
    }

    // 2. Meal Pairing Tip
    const isCongee = /(?:^|\s)cháo(?:\s|$)/.test(titleLow);
    const ingNoFakeEgg = ingText.replace(/mì trứng|đậu hũ trứng|không trứng/g, '');
    const hasEggAlready = /trứng|ốp la|lòng đào|shakshuka|frittata/.test(titleLow) || /trứng/.test(ingNoFakeEgg);
    const isBanhMiChao = /bánh mì chảo/.test(titleLow);
    const isXoi = /(?:^|\s)xôi(?:\s|$)/.test(titleLow);
    const isBraiseLike = /(?:^|\s)(kho|rim|om|hầm)(?:\s|$)/.test(titleLow) || (cat === 'braise' && !/chiên/.test(titleLow));

    let pairing = 'Dùng nóng ngay sau khi tắt bếp; thêm chút tiêu xay và hành lá tươi để món ăn dậy mùi thơm tròn vị.';
    if (isSweetBreakfast) {
      pairing = 'Thưởng thức ấm nóng ngay khi vừa chín; có thể thêm vài lát trái cây tươi, rắc hạt chia/hạnh nhân hoặc rưới thêm chút mật ong và dùng kèm ly sữa ấm hoặc trà nóng.';
    } else if (isCongee) {
      pairing = 'Ăn nóng hổi ngay khi múc ra tô; rắc thêm hành lá, tiêu xay, chút dầu mè (hoặc quẩy giòn/gừng sợi) để ấm bụng và dễ tiêu.';
    } else if (isBanhMiChao) {
      pairing = 'Chấm cùng bánh mì nóng giòn, ăn kèm dưa leo cắt lát, đồ chua (cà rốt củ cải ngâm) và chút tương ớt để cân bằng vị béo ngậy.';
    } else if (isXoi) {
      pairing = 'Ăn nóng kèm dưa leo cắt lát hoặc đồ chua và rưới thêm chút nước tương ớt/mỡ hành để xôi dẻo thơm, ăn không bị ngán.';
    } else if (cat === 'braise' || cat === 'home') {
      pairing = isBraiseLike
        ? 'Cực kỳ đưa cơm trắng nóng; ăn kèm dưa leo cắt lát, dưa cải chua hoặc rau luộc chấm nước kho/sốt giúp cân bằng vị mặn ngọt, ăn hoài không ngấy.'
        : 'Rất đưa cơm trắng nóng; ăn kèm chén canh rau thanh mát cùng dưa leo hoặc đồ chua giúp bữa cơm hài hòa, đỡ ngấy.';
    } else if (cat === 'soup') {
      if (/súp kem|súp bí đỏ/.test(titleLow)) {
        pairing = 'Rất hợp chấm cùng bánh mì nướng giòn áp chảo bơ tỏi; rắc thêm chút tiêu xay và vài giọt kem tươi/dầu ô liu lên mặt bát súp.';
      } else if (/^súp(?:\s|$)/.test(titleLow)) {
        pairing = 'Ăn nóng kèm chút tiêu xay, ngò rí cắt nhỏ và vài giọt dầu mè (hoặc giấm ớt tỏi nếu thích vị chua cay nhẹ) — đã đủ đầy cho một bữa nhẹ ấm bụng.';
      } else if (/lẩu|nhúng giấm/.test(titleLow)) {
        pairing = 'Ăn nóng cùng bún tươi hoặc mì gói, nhúng kèm rau xanh/nấm tươi và chuẩn bị chén muối tiêu chanh hoặc nước mắm ớt để chấm thịt, hải sản.';
      } else {
        pairing = 'Ăn nóng cùng cơm trắng hoặc bún tươi; chuẩn bị thêm chén nước mắm mặn dầm vài lát ớt tươi để chấm thịt/cá cho đậm vị.';
      }
    } else if (cat === 'pasta' || cat === 'fusion') {
      pairing = 'Rắc thêm chút tiêu đen mới xay và ăn kèm ít cà chua bi hoặc xà lách trộn dầu giấm nhẹ để cắt độ béo ngậy của sốt.';
    } else if (cat === 'rice') {
      pairing = 'Ăn kèm chút kim chi, dưa góp chua ngọt hoặc chén canh rau thanh mát giúp bữa cơm tròn vị và đỡ khô miệng.';
    } else if (cat === 'vegan' || cat === 'eatclean') {
      pairing = 'Thêm chén nước tương dầm tỏi ớt hoặc vài hạt mè rang/lát bơ tươi giúp tăng hương vị bùi thơm mà vẫn giữ trọn độ thanh đạm.';
    } else if (cat === 'breakfast' || cat === 'express' || cat === 'noodle') {
      if (/phở|bún bò|bún riêu|bún mọc|hủ tiếu|bánh canh|miến|mì quảng|hoành thánh/.test(titleLow)) {
        pairing = 'Ăn nóng hổi ngay khi vừa múc ra tô; dọn kèm rau sống/giá trụng, lát chanh tươi, ớt cắt lát và chút tương ớt hoặc tương đen để nước dùng tròn vị chuẩn tiệm.';
      } else if (/nghêu|ngao|sò|ốc/.test(titleLow)) {
        pairing = 'Thưởng thức nóng ngay khi nghêu vừa mở miệng; chấm kèm muối tiêu chanh hoặc muối ớt xanh sẽ làm nổi bật vị ngọt thanh tự nhiên của hải sản.';
      } else if (/bò hầm|sốt vang/.test(titleLow)) {
        pairing = 'Cực kỳ hợp chấm cùng bánh mì nóng giòn, ăn kèm cơm trắng hoặc mì Ý luộc và ít dưa leo/xà lách trộn nhẹ để cân bằng vị đậm đà.';
      } else {
        pairing = hasEggAlready
          ? 'Ăn nóng ngay khi vừa chín; có thể kèm vài lát dưa leo, cà chua bi hoặc ít rau cải luộc/chần nhanh để bữa ăn thêm thanh mát và đủ chất xơ.'
          : 'Có thể ăn kèm 1 quả trứng ốp la hoặc ít rau cải chần chung nồi ở phút cuối để bữa ăn đủ chất mà vẫn gọn nhẹ.';
      }
    }

    // 3. Storage & Induction Reheating Tip (Seafood & Congee/Soup checked BEFORE Braise; word-bounded "kho")
    const hasSeafood = /(?:^|\s)(tôm|cá|mực|bạch tuộc|nghêu|ngao|cua|ghẹ)(?:\s|$)/.test(cleanText);
    const isBraisedFish = /cá.*(?:^|\s)kho(?:\s|$)/.test(titleLow);
    const isTrueBraiseOrStew = (
      (/(?:^|\s)(kho|hầm|cà ri|om|sốt vang)(?:\s|$)/.test(titleLow) || (cat === 'braise' && !/chiên|xào|hấp|đậu hũ/.test(titleLow))) &&
      !hasSeafood &&
      !/xào|hấp|chiên|trứng|cơm chiên|đậu hũ/.test(titleLow)
    );

    let storage = 'Cất hộp kín trong ngăn mát tối đa 2 ngày. Khi hâm lại trên bếp từ, thêm 2 muỗng canh nước nóng, đậy nắp bật lửa nhỏ (mức 2–3) khoảng 3 phút.';
    if (/salad/.test(titleLow)) {
      storage = 'Nên ăn ngay khi phần ức gà/trứng còn ấm để rau salad giữ độ giòn tươi. Nếu chuẩn bị trước, để riêng phần gà/trứng và rau/sốt trong ngăn mát tối đa 1 ngày; khi ăn chỉ hâm ấm phần gà rồi mới trộn cùng rau và sốt.';
    } else if (isSweetBreakfast) {
      storage = 'Ngon nhất khi ăn ấm nóng ngay; nếu còn dư cất hộp kín ngăn mát tối đa 1 ngày. Khi hâm lại thêm 1–2 muỗng canh sữa tươi hoặc nước ấm, làm nóng nhẹ ở mức 2 trong 1–2 phút.';
    } else if (/kem tươi|phô mai|sữa tươi|carbonara|rose|tuscan|bí đỏ/.test(allText) && (cat === 'pasta' || cat === 'fusion' || /súp kem|súp bí đỏ/.test(titleLow))) {
      storage = 'Ngon nhất khi ăn nóng ngay; nếu còn dư cất hộp kín tủ mát tối đa 1 ngày. Khi hâm lại thêm 2 muỗng canh sữa tươi hoặc nước nóng, để lửa nhỏ mức 2–3 đảo đều tay để sốt mượt không tách dầu.';
    } else if (isCongee || /^súp(?:\s|$)/.test(titleLow)) {
      storage = 'Cất hộp kín ngăn mát tối đa 1–2 ngày (cháo/súp có hải sản chỉ nên dùng trong 24 giờ). Khi hâm lại thêm 3–4 muỗng canh nước sôi, đun lửa nhỏ mức 2–3 và khuấy đều đáy nồi để không bị khét.';
    } else if (isBraisedFish) {
      storage = 'Cá kho để nguội cất hộp kín ngăn mát dùng ngon trong 1–2 ngày (càng kho lại càng săn chắc). Khi hâm thêm 2 muỗng canh nước nóng, đậy nắp mức 2–3 khoảng 3–4 phút, hạn chế đảo mạnh làm nát cá.';
    } else if (hasSeafood) {
      storage = 'Món hải sản/cá ngon nhất khi ăn trong ngày; nếu cần cất tủ mát chỉ nên giữ tối đa 24 giờ và hâm nhanh ở lửa vừa mức 4 một lần duy nhất để thịt cá/tôm/mực không bị khô dai.';
    } else if (cat === 'pasta' || cat === 'noodle' || /pad thái|bún xào|miến xào/.test(allText)) {
      storage = 'Nên ăn trong ngày (cất tủ mát tối đa 1 ngày để sợi không bị nở mềm). Khi hâm lại rưới 2 muỗng canh nước nóng quanh thành nồi, đảo nhẹ lửa nhỏ mức 3 trong 2 phút.';
    } else if (isTrueBraiseOrStew) {
      storage = 'Càng để qua đêm càng thấm vị — bảo quản hộp kín ngăn mát được 2–3 ngày (rất hợp nấu trước cho ngày bận). Khi hâm lại thêm 2–3 muỗng canh nước sôi, đậy nắp lửa nhỏ mức 3 trong 3–4 phút.';
    } else if (cat === 'soup') {
      storage = 'Vớt riêng phần rau xanh (nếu còn) trước khi cất tủ mát để rau không bị úa (giữ được 1–2 ngày). Khi hâm lại đun sôi lăn tăn mức 4 rồi thả rau vào sau cùng.';
    }

    return { prep, pairing, storage };
  }

  // --- V5.4: SMART VIETNAMESE INGREDIENT SUBSTITUTIONS ---
  const SMART_SUB_RULES = [
    { re: /kem tươi|whipping|heavy cream/, tip: 'Không có <strong>kem tươi</strong>: thay bằng sữa tươi không đường + 1 muỗng cà phê bơ lạt (hoặc 1 miếng phô mai con bò cười).' },
    { re: /bơ lạt|bơ thực vật/, tip: 'Không có <strong>bơ lạt</strong>: thay bằng dầu ăn thường hoặc dầu ô liu với lượng tương đương.' },
    { re: /phô mai|parmesan|mozzarella|cheddar/, tip: 'Không có <strong>phô mai</strong>: thay bằng 1 miếng phô mai tam giác nghiền mịn hoặc 1 lòng đỏ trứng gà trộn lúc tắt bếp để tạo độ béo.' },
    { re: /rượu nấu ăn|mirin|rượu trắng/, tip: 'Không có <strong>rượu nấu ăn / mirin</strong>: thay bằng 1 muỗng cà phê gừng băm + 1/2 muỗng cà phê đường để khử mùi tanh và dịu vị.' },
    { re: /nước cốt dừa/, tip: 'Không có <strong>nước cốt dừa</strong>: thay bằng sữa tươi không đường (giảm nhẹ nước lọc đi 1 chút để vẫn sánh béo).' },
    { re: /dầu hào/, tip: 'Không có <strong>dầu hào</strong>: pha 1 muỗng canh nước tương + 1/2 muỗng cà phê đường + vài giọt dầu mè.' },
    { re: /nấm đông cô|nấm hương|nấm đùi gà|nấm kim châm|nấm rơm/, tip: 'Không có đúng loại <strong>nấm</strong>: đổi linh hoạt sang nấm rơm, nấm đùi gà, nấm bào ngư hoặc nấm kim châm đều hợp.' },
    { re: /tương ớt hàn|gochujang|sa tế/, tip: 'Không có <strong>sốt cay/sa tế</strong>: thay bằng tương ớt thường + 1/2 muỗng cà phê nước tương + 1/4 muỗng cà phê đường (hoặc bỏ qua nếu nấu cho bé).' },
    { re: /bột năng|bột bắp/, tip: 'Không có <strong>bột năng / bột bắp</strong>: thay bằng 1 muỗng cà phê bột mì hòa nước lạnh, hoặc mở nắp đun thêm 1–2 phút cho sốt tự sánh.' },
    { re: /thì là|húng quế|ngò gai|rau mùi|hành boa-rô/, tip: 'Không có <strong>rau thơm đúng loại</strong>: thay bằng hành lá cắt nhỏ + chút tiêu xay rắc lúc tắt bếp vẫn rất thơm.' },
    { re: /nước mắm/, tip: 'Ăn chay hoặc hết <strong>nước mắm</strong>: thay bằng nước tương ngon + 1 nhúm muối nhỏ để giữ độ đậm đà.' },
    { re: /cá hồi|cá thu|cá basa/, tip: 'Đổi loại <strong>cá</strong>: có thể thay linh hoạt bằng phi lê cá basa, cá diêu hồng hoặc ức gà cắt miếng vừa ăn.' },
    { re: /thịt ba chỉ|sườn non/, tip: 'Muốn ăn ít mỡ hơn <strong>thịt ba chỉ</strong>: thay bằng thịt nạc vai hoặc đùi gà lọc xương, rút ngắn thời gian om 2–3 phút.' },
    { re: /đậu hũ non/, tip: 'Không có <strong>đậu hũ non</strong>: dùng đậu hũ trắng thường cắt vuông nhỏ, thả vào nồi nhẹ tay ở bước cuối.' }
  ];

  function getSmartSubstitutions(recipe) {
    if (recipe && Array.isArray(recipe.substitutions) && recipe.substitutions.length >= 2) {
      return recipe.substitutions;
    }
    const ingText = ((recipe && recipe.ingredientGroups) || [])
      .flatMap(g => (g.items || []).map(i => i.name || ''))
      .join(' ')
      .toLowerCase();
    const matched = [];
    for (const rule of SMART_SUB_RULES) {
      if (rule.re.test(ingText)) {
        matched.push(rule.tip);
        if (matched.length >= 4) break;
      }
    }
    if (matched.length === 0) {
      matched.push(
        'Không có <strong>hành tím / tỏi tươi</strong>: thay bằng đầu hành lá băm nhỏ phi thơm.',
        'Không có <strong>nước dùng</strong>: dùng nước lọc nóng + 1/2 muỗng cà phê hạt nêm hoặc nước tương ngon.',
        'Muốn giảm mặn cho bé: nêm một nửa lượng gia vị trước, múc phần của bé ra rồi mới nêm đậm cho người lớn.'
      );
    }
    return matched;
  }

  // --- V5.2: FRIENDLY HEAT LABELS & QUICK INGREDIENTS DRAWER ---
  function getFriendlyHeatLabel(calHeat) {
    if (!calHeat || calHeat.isOffHighlight || (calHeat.ledCount || 0) === 0) return 'Tắt bếp (nhiệt dư)';
    if (calHeat.ledCount <= 3) return 'Lửa nhỏ';
    if (calHeat.ledCount <= 6) return 'Lửa vừa';
    return 'Lửa lớn';
  }


  // --- V4.4: DIETARY / PREP TAGS & SMART 3-DISH INGREDIENT CHAINING COMBOS ---
  const DIETARY_TAG_META = {
    vegan: { label: 'Thuần chay', cls: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]' },
    dairyFree: { label: 'Không sữa / Phô mai', cls: 'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]' },
    kidFriendly: { label: 'Ít cay / Cho bé', cls: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]' },
    mealPrep: { label: 'Hợp Meal Prep', cls: 'bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]' }
  };

  const MEAL_PREP_IDS = new Set([
    'thit-kho-trung-cut', 'ga-rim-mam-toi', 'tom-rim-thit-ba-chi', 'dau-hu-sot-ca-chua',
    'uc-ga-ap-chao-bong-cai', 'ca-thu-sot-ca-chua', 'suon-non-rim-chua-ngot', 'thit-rang-chay-canh',
    'dau-hu-kho-nam-rom-tieu-xanh', 'ca-ri-rau-cu-cot-dua-chay', 'com-ca-ri-ga-nhat',
    'com-bo-gyudon-hanh-tay', 'ga-sot-kem-nam-tuscan', 'pad-kra-pao-thit-bam',
    'uc-ga-sot-teriyaki-meal-prep', 'bo-ham-rau-cu-kieu-au', 'chicken-soy-rice', 'bolognese'
  ]);

  function getRecipeDietaryTags(recipe) {
    if (!recipe) return { vegan: false, dairyFree: false, kidFriendly: false, mealPrep: false };
    const ingText = (recipe.ingredientGroups || [])
      .flatMap(g => (g.items || []).map(i => (i.name || '')))
      .join(' ')
      .toLowerCase();
    const titleLow = ((recipe.title || '') + ' ' + (recipe.flavor || '') + ' ' + (recipe.tagline || '')).toLowerCase();
    const allText = titleLow + ' ' + ingText;

    const cleanDietaryText = allText
      .replace(/nấm đùi gà/g, 'nam_dui_ga')
      .replace(/thịt nha đam/g, 'nha_dam')
      .replace(/đường cát/g, 'duong_cat')
      .replace(/hoặc\s+[\d.,]*\s*lá\s+gelatin/g, 'tuy_chon_dong');
    const hasAnimal = /thịt|ba chỉ|sườn|bò|gà|xúc xích|tôm|(?:^|[^a-zà-ỹ])cá(?=$|[^a-zà-ỹ])|mực|bạch tuộc|cua|ghẹ|vịt|chân giò|trứng|mắm(?!\s*chay)|hàu|dầu hào(?!\s*chay)|tép|tóp mỡ|hoành thánh|gelatin|pate|lạp xưởng|chả lụa|nghêu|ngao|sò|hến/.test(cleanDietaryText);
    const hasDairy = /phô mai|sữa tươi|kem tươi|whipping|bơ lạt|sữa đặc|mozzarella|parmesan|cheddar|bơ tỏi/.test(cleanDietaryText);
    const isVegan = recipe.category === 'vegan' || (!hasAnimal && !hasDairy);
    const isDairyFree = !hasDairy;
    const isSpicy = /cay|ớt|sa tế|kim chi|tomyum|tiêu xanh|gochujang|tương ớt|pad kra pao|mù tạt/.test(allText);
    const hasAlcohol = /rượu vang/i.test(allText);
    const isKidFriendly = !isSpicy && !recipe.hasSpiceControl && !hasAlcohol && recipe.category !== 'dessert';
    const isMealPrep = Boolean(recipe.mealPrep) || MEAL_PREP_IDS.has(recipe.id) || /meal prep|đóng hộp/.test(titleLow) || recipe.category === 'braise';

    return {
      vegan: isVegan,
      dairyFree: isDairyFree,
      kidFriendly: isKidFriendly,
      mealPrep: isMealPrep
    };
  }

  const SMART_COMBOS_3DISH = [
    {
      id: 'combo-pork-home',
      title: 'Combo Cơm Nhà Thịt Ba Chỉ',
      badge: 'Tiết kiệm · Đậm vị Việt',
      shared: 'Thịt ba chỉ · Hành lá · Tiêu xay · Gia vị cơm nhà',
      recipeIds: ['thit-kho-trung-cut', 'thit-rang-chay-canh', 'kimchi-soup']
    },
    {
      id: 'combo-chicken-prep',
      title: 'Combo Ức Gà & Bông Cải Eat Clean',
      badge: 'Giàu đạm · Hợp Meal Prep',
      shared: 'Ức gà phi lê · Tỏi băm · Mè trắng (2 món) · Gia vị Eat Clean',
      recipeIds: ['uc-ga-ap-chao-bong-cai', 'uc-ga-sot-teriyaki-meal-prep', 'mien-tron-uc-ga-nam']
    },
    {
      id: 'combo-minced-budget',
      title: 'Combo Thịt Bằm & Cà Chua Sinh Viên',
      badge: 'Siêu tiết kiệm · Nấu nhanh',
      shared: 'Thịt heo bằm (2 món) · Cà chua (2 món) · Trứng gà (2 món) · Nước mắm',
      recipeIds: ['dau-hu-sot-ca-chua', 'trung-bac-ca-chua-kieu-hoa', 'pad-kra-pao-thit-bam']
    },
    {
      id: 'combo-shrimp-asian',
      title: 'Combo Tôm Tươi Kiểu Á 15 Phút',
      badge: 'Không sữa · Ít ngấy',
      shared: 'Tôm tươi · Đậu hũ (2 món) · Trứng gà (2 món) · Tỏi & rau thơm',
      recipeIds: ['canh-rong-bien-dau-hu-tom', 'pad-thai-tom-trung-1-chao', 'mien-xao-tom-kieu-hoa']
    },
    {
      id: 'combo-vegan-mushroom',
      title: 'Combo Thuần Chay Nấm & Đậu Hũ',
      badge: '100% Thuần chay · Thanh đạm',
      shared: 'Đậu hũ · Nấm tươi · Nước tương/Dầu hào chay (2 món) · Gia vị thuần chay',
      recipeIds: ['dau-hu-kho-nam-rom-tieu-xanh', 'canh-nam-rong-bien-dau-hu-chay', 'bun-xao-nghe-nam-chay']
    },
    {
      id: 'combo-kids-soft',
      title: 'Combo Món Mềm Cho Bé & Dễ Tiêu',
      badge: 'Ít cay · Dịu bụng cả nhà',
      shared: 'Thịt bằm (2 món) · Trứng (2 món) · Hành lá · Hạt nêm/Nước mắm dịu',
      recipeIds: ['chao-thit-bam-bi-do', 'sup-ga-ngo-non-trung-cut', 'trung-hap-thit-bam-nam-meo']
    },
    {
      id: 'combo-recovery-warm',
      title: 'Combo Bồi Bổ Giải Cảm Ấm Bụng',
      badge: 'Thanh ngọt · Dễ tiêu',
      shared: 'Gừng tươi (2 món) · Hạt sen (2 món) · Hành lá · Nấu 1 nồi thanh nhẹ',
      recipeIds: ['chao-ga-hat-sen-nam-huong', 'ca-loc-hap-bau-gung-hanh', 'che-hat-sen-long-nhan-1-noi']
    },
    {
      id: 'combo-weekend-viet',
      title: 'Combo Đặc Sản 3 Miền Cuối Tuần',
      badge: 'Đổi gió cả nhà · Nấu gọn 1 nồi',
      shared: 'Thịt gà (2 món) · Hành tây/tím (2 món) · Nước mắm ngon & chanh ớt',
      recipeIds: ['bun-bo-hue-1-noi', 'pho-ga-ta-1-noi', 'mi-quang-ga-1-noi']
    },
    {
      id: 'combo-feast-guests',
      title: 'Combo Đãi Khách Sang Xịn Mà Nhàn',
      badge: 'Tiệc tại gia · 1 nồi không rửa',
      shared: 'Bơ lạt · Tỏi băm · Đường/Mật ong · Nấu gọn 1 nồi',
      recipeIds: ['canh-ga-chien-nuoc-mam-1-noi', 'ca-hoi-sot-cam-bo-toi-1-noi', 'tom-sot-bo-toi-trung-muoi-1-noi']
    },
    {
      id: 'combo-hotpot-rainy',
      title: 'Combo Lẩu & Hầm Nóng Ngày Mưa',
      badge: 'Ấm áp quây quần · Nóng hổi',
      shared: 'Thịt bò (2 món) · Sả đập dập (2 món) · Nước dùng nóng · Rau nhúng/bánh mì',
      recipeIds: ['lau-ga-la-e-1-noi', 'bo-kho-banh-mi-1-noi', 'lau-rieu-cua-bap-bo-1-noi']
    },
    {
      id: 'combo-seafood-light',
      title: 'Combo Hải Sản Thanh Mát & Cháo Tôm',
      badge: 'Giàu canxi · Ít ngấy',
      shared: 'Tôm tươi · Hành/Ngò (2 món) · Tiêu xay (2 món) · Nước mắm/Nước tương',
      recipeIds: ['chao-tom-rau-ngot', 'dau-hu-non-hap-tom-thit', 'banh-canh-cua-gio-heo-1-noi']
    },
    {
      id: 'combo-sweet-cooling',
      title: 'Combo Chè Thanh Mát Giải Nhiệt',
      badge: 'Tráng miệng 1 nồi · Ngọt thanh',
      shared: 'Lá dứa · Đường phèn (2 món) · Nước lọc · Nấu ngọt thanh 1 nồi',
      recipeIds: ['che-dau-xanh-nha-dam-1-noi', 'che-duong-nhan-tuyet-yen-1-noi', 'che-chuoi-chung-bot-bang-1-noi']
    }
  ];

  // --- V4.3: SENSORY CUES, PER-STEP COOKWARE TIPS & CATEGORY RESCUE CARDS ---
  const CATEGORY_RESCUE_LABELS = {
    pasta: 'Mì Ý & Sốt béo 1 nồi',
    braise: 'Món Kho – Rim đậm vị',
    home: 'Cơm nhà Việt',
    soup: 'Canh & Lẩu mini 1 nồi',
    rice: 'Cơm, Cháo & Risotto',
    noodle: 'Mì trộn & Mì nước',
    fusion: 'Món Á – Âu hiện đại',
    vegan: 'Món Chay thanh đạm',
    eatclean: 'Eat Clean & Ít dầu',
    breakfast: 'Bữa sáng nhanh 10 phút',
    express: 'Cứu đói siêu tốc & Meal Prep',
    dessert: 'Chè & Tráng miệng 1 nồi'
  };

  const CATEGORY_RESCUE_MAP = {
    dessert: [
      {
        id: 'dessert-sweet', label: 'Chè bị quá ngọt gắt cổ', icon: 'sparkles',
        cause: 'Cho đường cát quá tay hoặc nấu cạn nước quá mức.',
        fixes: ['Châm thêm 80–100ml nước sôi nóng (hoặc thêm đá bào khi ăn) cùng <strong>1 nhúm thật nhỏ muối tinh</strong> để làm dịu vị ngọt gắt ngay lập tức.'],
        dont: 'Không đổ nước lạnh trực tiếp vào nồi chè đang sôi làm chè dễ bị tách lớp hoặc nhanh thiu.'
      },
      {
        id: 'dessert-curdle', label: 'Nước cốt dừa bị tách dầu lợn cợn', icon: 'droplets',
        cause: 'Đun sôi quá mạnh sau khi rót cốt dừa vào nồi.',
        fixes: ['Tắt bếp ngay (0W), hòa 1/2 thìa cà phê bột năng với 2 thìa nước lạnh rót vào khuấy đều tay trên nhiệt dư để cốt dừa mịn mượt lại.'],
        dont: 'Không đun sôi bùng trên Mức 5 sau khi đã đổ nước cốt dừa.'
      },
      {
        id: 'dessert-bean', label: 'Đậu / Hạt sen bị sượng chưa mềm', icon: 'flame',
        cause: 'Cho đường vào quá sớm trước khi hạt chín bở hoặc chưa ngâm đủ thời gian.',
        fixes: ['Thêm nước nóng ngập mặt đậu, đậy kín nắp ninh lửa nhỏ <strong>Mức 3 (600W)</strong> thêm 10–12 phút (không mở nắp liên tục) để hạt nở mềm từ từ.'],
        dont: 'Không dùng lửa lớn ép sôi mạnh vì đậu dễ bị nát vỏ mà lõi vẫn cứng.'
      },
      {
        id: 'dessert-flan', label: 'Bánh Flan bị rỗ mặt hoặc caramel đắng', icon: 'flame',
        cause: 'Nước hấp sôi quá mạnh (>95°C) làm trứng sôi bọt khí, hoặc thắng đường quá sậm màu.',
        fixes: [
          '<strong>Giảm rỗ ngay khi đang hấp:</strong> Hạ ngay xuống Mức 1–2 (300–450W), lót khăn sạch dưới nắp nồi để nước không nhỏ giọt xuống mặt bánh.',
          '<strong>Nếu caramel hơi đắng:</strong> Khi ăn rưới thêm 1 thìa cà phê sữa đặc hoặc cà phê sữa đá để cân bằng vị đắng nhẹ.'
        ],
        dont: 'Không đun sôi bùng khi hấp flan và không khuấy đường bằng muỗng khi đang thắng caramel.'
      },
      {
        id: 'dessert-taopho', label: 'Tào phớ không đông hoặc bị tách nước', icon: 'droplets',
        cause: 'Bột rau câu chưa tan kỹ trước khi đun hoặc khuấy mạnh sau khi sữa đã bắt đầu nguội.',
        fixes: [
          '<strong>Cứu tào phớ bị lỏng:</strong> Đổ lại vào nồi, hòa thêm 1g bột rau câu dẻo với 2 thìa nước lạnh rồi khuấy đều ở Mức 3 (600W) đến khi sôi lăn tăn, hớt bọt và đổ khuôn lại.'
        ],
        dont: 'Không di chuyển hay khuấy tô tào phớ khi đang để nguội chờ đông.'
      }
    ],
    breakfast: [
      {
        id: 'bf-egg', label: 'Trứng bị chín quá hoặc vỡ lòng đào', icon: 'flame',
        cause: 'Đáy nồi/chảo quá nóng (>160°C) trước khi đập trứng hoặc đậy nắp quá lâu.',
        fixes: [
          '<strong>Làm mềm lại vị béo:</strong> Tắt bếp ngay, rưới 1/2 thìa bơ lạt hoặc 1 thìa nước tương dầu hành hoặc tương ớt lên mặt trứng để ăn kèm bánh mì hoặc mì không bị khô.'
        ],
        dont: 'Không đập trứng thẳng vào dầu đang bốc khói ở Mức 7–9.'
      },
      {
        id: 'bf-burn', label: 'Bánh mì chảo / pate bị cháy xém đáy', icon: 'alert-triangle',
        cause: 'Pate và sốt cà chứa nhiều đường/bột dễ bám đáy bếp từ khi đun trên Mức 5.',
        fixes: [
          'Tắt bếp, thêm ngay 2–3 muỗng canh nước nóng vào rìa chảo để làm mềm phần sốt bám, đảo nhẹ phần ngon ở trên và rắc thêm tiêu.'
        ],
        dont: 'Không cạo lớp cháy đen ở đáy trộn ngược vào sốt.'
      },
      {
        id: 'bf-oats', label: 'Cháo yến mạch quá đặc hoặc loãng', icon: 'droplets',
        cause: 'Yến mạch hút nước rất nhanh sau khi tắt bếp.',
        fixes: [
          '<strong>Nếu quá đặc:</strong> Châm từng 30–50ml nước nóng hoặc sữa tươi không đường, khuấy nhẹ ở Mức 2 (450W) 30 giây.',
          '<strong>Nếu quá loãng:</strong> Mở nắp đun Mức 3 thêm 1–2 phút và khuấy liên tục cho yến mạch nở sánh.'
        ],
        dont: 'Không đậy nắp kín đun lửa lớn kẻo cháo yến mạch trào bọt rất nhanh.'
      },
      {
        id: 'bf-noodle', label: 'Mì trứng trộn bị dính bết / nhạt', icon: 'wind',
        cause: 'Luộc mì quá mềm hoặc không xả/áo dầu ngay sau khi vớt.',
        fixes: [
          'Rưới 1 thìa dầu hành nóng + 1/2 thìa nước tương đen và 1 thìa nước ấm vào mì, dùng đũa tơi nhẹ sợi mì ra.'
        ],
        dont: 'Không để mì ráo quá lâu trong rổ trước khi trộn sốt.'
      }
    ],
    eatclean: [
      {
        id: 'ec-dry', label: 'Ức gà / cá áp chảo bị khô xơ', icon: 'wind',
        cause: 'Áp chảo quá lâu hoặc dùng nhiệt quá cao làm thịt mất hết nước ngọt bên trong.',
        fixes: [
          '<strong>Cứu ẩm tức thì:</strong> Cắt lát mỏng ngang thớ, rưới 1 thìa nước dùng/nước ấm pha chút chanh + tiêu + 1/2 thìa dầu ô liu (hoặc bơ lạt) rồi đậy nắp ủ 1 phút trên bếp đã tắt.'
        ],
        dont: 'Không áp chảo tiếp trên bếp nóng vì thịt sẽ càng xác khô.'
      },
      {
        id: 'ec-stick', label: 'Da cá hồi / thịt dính đáy, dễ nát', icon: 'flame',
        cause: 'Lật cá khi chảo chưa đủ nóng hoặc bề mặt cá còn ướt nước.',
        fixes: [
          'Tắt bếp chờ 20 giây cho đáy chảo hạ nhiệt nhẹ, nghiêng chảo lách nhẹ sạn mỏng dọc đáy để tách phần da tự nhả ra.'
        ],
        dont: 'Không dùng đũa cậy mạnh khi cá đang dính chặt làm nát thớ cá.'
      },
      {
        id: 'ec-bland', label: 'Món hấp / Eat Clean hơi nhạt hoặc tanh', icon: 'sparkles',
        cause: 'Ít gia vị mặn hoặc thiếu chất thơm khử mùi cá/gà.',
        fixes: [
          'Thêm vài lát gừng sợi, hành lá, rắc tiêu đen xay mới và chấm kèm chén <strong>nước tương tỏi ớt chanh</strong> để bùng vị mà vẫn ít calo.'
        ],
        dont: 'Không đổ nhiều muối trực tiếp vào nồi canh/hấp đã chín.'
      },
      {
        id: 'ec-veg', label: 'Rau củ luộc/xào ít dầu bị sượng hoặc nhũn', icon: 'droplets',
        cause: 'Cho rau cứng (cà rốt, bông cải) và rau mềm vào cùng lúc.',
        fixes: [
          'Nếu rau còn sượng: thêm 2 thìa nước nóng, đậy nắp hấp nhanh 1 phút ở Mức 5 rồi mở nắp ngay để giữ màu xanh.'
        ],
        dont: 'Không đậy nắp đun quá 3 phút với rau xanh lá kẻo bị úa vàng.'
      }
    ],
    express: [
      {
        id: 'ex-clump', label: 'Sốt bơ đậu phộng / Teriyaki bị vón đặc', icon: 'wind',
        cause: 'Bơ đậu phộng gặp nước lạnh hoặc sốt Teriyaki đun quá lửa làm đường keo cứng.',
        fixes: [
          'Tắt bếp, thêm từng 1–2 thìa <strong>nước nóng</strong> khuấy tròn đều tay cho sốt tan mượt trở lại rồi mới trộn mì/thịt.'
        ],
        dont: 'Không đổ nước lạnh vào bơ đậu phộng vì sẽ càng vón cục.'
      },
      {
        id: 'ex-wet', label: 'Món xào siêu tốc / cơm trộn bị ướt nhạt', icon: 'droplets',
        cause: 'Chảo chưa đủ nóng khiến thịt/rau tiết nước hoặc cơm quá mềm.',
        fixes: [
          'Đẩy nguyên liệu sang một bên, tăng Mức 7–8 (1400–1600W) đảo mở nắp 45 giây cho bay hơi bớt nước, nêm thêm 1/2 thìa dầu hào/nước tương.'
        ],
        dont: 'Không đậy nắp khi đang xào nhanh.'
      },
      {
        id: 'ex-tough', label: 'Thịt hầm nhanh / thịt bằm hơi dai', icon: 'flame',
        cause: 'Thời gian ninh chưa đủ với miếng thịt cắt dày.',
        fixes: [
          'Châm thêm 80–100ml nước nóng, đậy nắp hạ Mức 3 (600W) ninh thêm 10–15 phút cho thớ thịt mềm tơi.'
        ],
        dont: 'Không bật lửa to đun cạn nước khi thịt chưa mềm.'
      },
      {
        id: 'ex-rich', label: 'Cơm trộn mayo / trứng bác hơi ngấy', icon: 'sparkles',
        cause: 'Lượng sốt mayo hoặc dầu ăn hơi nhiều so với khẩu phần.',
        fixes: [
          'Thêm ít rong biển vụn, hành lá cắt nhỏ, dưa leo hoặc vài giọt tương ớt/chanh tươi để cân bằng độ béo ngay lập tức.'
        ],
        dont: 'Không thêm đường hay thêm dầu mè.'
      }
    ],
    braise: [
      {
        id: 'braise-salty', label: 'Kho/rim bị quá mặn', icon: 'droplets',
        cause: 'Nước kho rút cạn nhanh ở mức nhiệt cao làm muối và nước mắm cô đặc hơn dự kiến.',
        fixes: [
          '<strong>Hạ mặn ngay trong 30 giây:</strong> Rót thêm 40–60ml nước nóng (hoặc nước dừa tươi), thả 2–3 lát khoai tây/cà rốt hoặc 1/2 muỗng cà phê đường phèn rồi đun liu riu 2 phút.',
          'Nếu là món rim mặn ngọt, vắt thêm 1/2 muỗng cà phê nước cốt chanh hoặc giấm táo giúp vị mặn dịu xuống rõ rệt.'
        ],
        dont: 'Không đổ nước lạnh trực tiếp vào nồi thịt đang nóng vì làm thịt co cứng, tách mỡ.'
      },
      {
        id: 'braise-tough', label: 'Thịt/cá còn dai, chưa mềm', icon: 'flame',
        cause: 'Đun lửa quá lớn khiến nước bay hơi hết trước khi thớ thịt kịp chín mềm.',
        fixes: [
          '<strong>Hấp hơi trong 1 nồi:</strong> Thêm 60ml nước sôi xăm xắp mặt thịt, hạ bếp từ xuống mức 2–3 (400–600W), đậy kín nắp om thêm 5–7 phút.',
          'Trở mặt nhẹ tay 1 lần ở giữa chừng để miếng thịt thấm sốt đều hai mặt.'
        ],
        dont: 'Không tăng lên mức 7–9 để ép nhanh mềm vì chỉ làm cháy đáy nồi mà bên trong vẫn dai.'
      },
      {
        id: 'braise-scorch', label: 'Đáy nồi bị bén cháy nhẹ', icon: 'alert-triangle',
        cause: 'Đường/nước màu lắng đáy gặp nhiệt cao ở bếp từ khi nước kho vừa rút cạn.',
        fixes: [
          '<strong>Cứu hương khét tức thì:</strong> Tắt bếp ngay, gắp phần thịt phía trên ra đĩa (tuyệt đối không cạo lớp cháy đáy), lau nhanh đáy nồi bằng khăn giấy ẩm.',
          'Cho lại thịt vào cùng 50ml nước nóng + 1 thìa nước tương/tiêu xay, đảo mức 3 trong 1 phút.'
        ],
        dont: 'Không khuấy mạnh tay kéo lớp cháy đen hòa vào nước sốt vì sẽ làm đắng cả nồi.'
      },
      {
        id: 'braise-pale', label: 'Nước sốt loãng, màu nhạt', icon: 'sparkles',
        cause: 'Cho hơi nhiều nước ở bước đầu hoặc đậy nắp kín suốt quá trình kho.',
        fixes: [
          '<strong>Tạo độ sánh bóng:</strong> Mở nắp, tăng nhẹ lên mức 5–6 (1000–1200W) trong 2 phút, thêm 1/2 muỗng cà phê nước tương đậm đặc hoặc dầu hào.',
          'Tắt bếp và thả 1/2 muỗng cà phê dầu ăn/dầu mè đảo nhẹ để bề mặt món kho lên màu bóng đẹp.'
        ],
        dont: 'Không cho quá nhiều bột năng vào món kho truyền thống vì dễ làm sốt đục, lợn cợn.'
      }
    ],
    soup: [
      {
        id: 'soup-salty', label: 'Canh/lẩu bị quá mặn', icon: 'droplets',
        cause: 'Nêm gia vị trước khi nước dùng rút bớt hoặc dùng gói gia vị/kim chi đã có sẵn độ mặn.',
        fixes: [
          '<strong>Pha loãng chuẩn vị:</strong> Châm thêm 80–120ml nước sôi, thả thêm vài miếng đậu hũ non, nấm hoặc cà chua cắt múi cau đun sôi lăn tăn 2 phút để hút bớt mặn.',
          'Cân lại vị bằng 1/2 muỗng cà phê đường hoặc vài giọt nước cốt chanh/tắc (với canh chua/lẩu Thái).'
        ],
        dont: 'Không đổ thêm nước lạnh khi rau đã cho vào vì làm rau bị thâm và nhũn.'
      },
      {
        id: 'soup-sour', label: 'Vị quá chua hoặc quá cay', icon: 'flame',
        cause: 'Kim chi lên men sâu, me/cà chua đậm vị hoặc ớt sa tế nở cay mạnh khi đun nóng.',
        fixes: [
          '<strong>Dịu chua – hạ cay nhanh:</strong> Thêm 1/2–1 muỗng cà phê đường + 1 thìa sữa tươi không đường (với lẩu Thái/kim chi) hoặc thả thêm 1 quả trứng gà đánh tan tạo vân.',
          'Vớt bớt lớp váng dầu ớt nổi trên mặt nồi bằng muôi thủng hoặc khăn giấy thấm.'
        ],
        dont: 'Không cho thêm muối để át vị chua vì sẽ khiến canh vừa chua gắt vừa mặn chát.'
      },
      {
        id: 'soup-cloudy', label: 'Nước dùng bị đục, nhiều bọt', icon: 'waves',
        cause: 'Đun sôi bùng ở mức 8–9 quá lâu làm protein thịt/xương vỡ vụn hòa vào nước.',
        fixes: [
          '<strong>Làm trong nước ngay:</strong> Hạ bếp từ xuống mức 3–4 (600–800W), dùng thìa hớt sạch lớp bọt nâu nổi quanh mép nồi.',
          'Đổ nhẹ 2 muỗng canh nước lạnh vào giữa nồi để cặn lắng xuống, rồi tiếp tục đun sôi lăn tăn nhẹ.'
        ],
        dont: 'Không khuấy đảo mạnh đáy nồi khi nước đang sôi bùng.'
      },
      {
        id: 'soup-bland', label: 'Canh nhạt, thiếu vị ngọt sâu', icon: 'sparkles',
        cause: 'Thời gian nấu ngắn 1 nồi chưa kịp tiết hết vị umami từ nguyên liệu.',
        fixes: [
          '<strong>Tăng độ ngọt tự nhiên:</strong> Nêm thêm 1/2 muỗng cà phê nước mắm ngon (hoặc nước tương/tương miso) ngay lúc tắt bếp để dậy hương.',
          'Thêm ít hành lá, ngò gai, tiêu xay hoặc vài giọt dầu mè rang để mùi thơm kéo vị giác lên ngay.'
        ],
        dont: 'Không đổ quá nhiều hạt nêm một lúc mà nên nếm từng nửa muỗng cà phê.'
      }
    ],
    rice: [
      {
        id: 'rice-mushy', label: 'Cơm bị nhão, ướt mặt', icon: 'droplets',
        cause: 'Tỷ lệ nước cao hơn chuẩn gạo hoặc mở lửa quá nhỏ lúc đầu khiến hạt gạo ngậm nước lâu.',
        fixes: [
          '<strong>Hong khô trong 60 giây:</strong> Mở nắp, bật bếp từ mức 3 (500–600W) trong 1–2 phút cho hơi ẩm bay nhanh, xới tơi nhẹ bằng muôi gỗ.',
          'Đặt 1 tờ khăn giấy sạch hoặc miếng bánh mì lên mặt cơm rồi đậy nắp 2 phút để hút ẩm thừa.'
        ],
        dont: 'Không đảo mạnh tay khi cơm còn ướt vì sẽ làm nát hạt thành cháo.'
      },
      {
        id: 'rice-hard', label: 'Cơm khô hoặc còn sượng lõi', icon: 'flame',
        cause: 'Nước cạn quá sớm do lửa lớn hoặc nắp nồi không kín hơi.',
        fixes: [
          '<strong>Hấp bù hơi chuẩn:</strong> Rưới đều 2–3 muỗng canh nước sôi lên mặt cơm, dùng đũa xăm 4–5 lỗ nhỏ xuống đáy, đậy kín nắp bật mức 2 (300–400W) trong 4 phút rồi ủ thêm 3 phút.',
          'Nếu là cơm chiên, rưới 1 muỗng canh nước lọc quanh mép nồi nóng để hơi nước làm mềm hạt ngay.'
        ],
        dont: 'Không đổ nước trực tiếp quá nhiều một chỗ làm chỗ nhão chỗ sống.'
      },
      {
        id: 'rice-burn', label: 'Đáy nồi bị cháy xém', icon: 'alert-triangle',
        cause: 'Giữ mức nhiệt trung bình quá lâu sau khi cơm đã rút cạn nước (nhất là nồi inox).',
        fixes: [
          '<strong>Khử mùi khét nhanh:</strong> Tắt bếp và nhấc nồi ra khỏi vùng nấu ngay; xới phần cơm trắng phía trên sang tô, tránh chạm lớp cháy đáy.',
          'Đặt 1 khúc hành lá tươi (hoặc vỏ bánh mì) lên mặt cơm đậy nắp 2 phút để hút sạch mùi khét.'
        ],
        dont: 'Không để nồi tiếp tục nằm trên mặt kính bếp từ còn nóng dư.'
      },
      {
        id: 'rice-clump', label: 'Cơm chiên/trộn vón cục', icon: 'sparkles',
        cause: 'Dùng cơm mới nấu còn nóng ẩm hoặc cho quá nhiều nước sốt lỏng cùng lúc.',
        fixes: [
          '<strong>Tách hạt tơi bóng:</strong> Đập 1 lòng đỏ trứng (hoặc 1 thìa dầu điều/dầu ăn) rưới đều lên khối cơm, hạ mức 4 rồi dùng lưng muôi ép nhẹ cho hạt tơi ra.',
          'Tăng lên mức 6 đảo nhanh tay 30 giây cuối cho hạt cơm săn ráo mặt.'
        ],
        dont: 'Không rưới thêm nước tương trực tiếp lên cục cơm vón; hãy rưới quanh thành nồi nóng.'
      }
    ],
    fusion: [
      {
        id: 'fusion-split', label: 'Sốt kem/bơ bị tách dầu', icon: 'droplets',
        cause: 'Đun kem tươi, sữa hoặc phô mai ở mức nhiệt quá cao (>800W) khiến chất béo tách khỏi nước.',
        fixes: [
          '<strong>Nhũ hóa lại trong 30 giây:</strong> Tắt bếp ngay, thêm 1–2 muỗng canh nước nóng (hoặc sữa tươi lạnh) rồi khuấy vòng tròn nhanh tay cho sốt mượt lại.',
          'Nếu vẫn lợn cợn, thả thêm 1/2 muỗng cà phê bơ lạnh và khuấy liên tục bằng nhiệt dư.'
        ],
        dont: 'Không bật lửa lớn đun sôi lại hỗn hợp đã tách dầu vì càng đun càng vón cục.'
      },
      {
        id: 'fusion-soggy', label: 'Mì/bún hút cạn nước, trương mềm', icon: 'timer',
        cause: 'Để mì ngâm trong nước sốt nóng quá lâu sau khi tắt bếp.',
        fixes: [
          '<strong>Cứu độ mượt tức thì:</strong> Rưới thêm 30–50ml nước sôi + 1/2 thìa dầu mè/dầu ô liu, đảo nhẹ ở mức 3 trong 20 giây cho sợi tơi bóng lại.',
          'Cho ngay ra đĩa/tô rộng để sợi nguội nhẹ và dừng quá trình hút nước.'
        ],
        dont: 'Không đun sôi mạnh lại vì sợi mì sẽ đứt gãy.'
      },
      {
        id: 'fusion-sear', label: 'Ngoài xém nhanh mà trong chưa chín', icon: 'flame',
        cause: 'Mức nhiệt bếp từ quá cao (mức 8–9) trong khi miếng thịt/cá cắt hơi dày.',
        fixes: [
          '<strong>Chín đều bằng hơi nước:</strong> Hạ ngay xuống mức 3 (500–600W), rót 2 muỗng canh nước lọc vào mép nồi rồi đậy nắp om hơi 2–3 phút.',
          'Mở nắp hong 20 giây cuối để bề mặt ráo lại.'
        ],
        dont: 'Không ép chặt miếng thịt xuống đáy chảo vì làm mất hết nước ngọt bên trong.'
      },
      {
        id: 'fusion-rich', label: 'Món bị ngấy béo hoặc hơi mặn', icon: 'sparkles',
        cause: 'Kết hợp nhiều bơ, phô mai, kem béo hoặc sốt đậm đặc trong cùng 1 nồi.',
        fixes: [
          '<strong>Cân vị thanh ngay:</strong> Vắt 1/2 muỗng cà phê nước cốt chanh vàng/chanh ta hoặc rắc thêm tiêu đen xay, hành lá, rau mùi tươi.',
          'Trộn thêm ít rau xà lách, cà chua bi hoặc dưa leo cắt lát ăn kèm để cắt ngấy.'
        ],
        dont: 'Không thêm đường để chữa ngấy vì vị ngọt kết hợp béo càng dễ gây ngán.'
      }
    ],
    vegan: [
      {
        id: 'vegan-stick', label: 'Đậu hũ dính đáy hoặc dễ nát', icon: 'alert-triangle',
        cause: 'Lật đảo quá sớm khi bề mặt chưa se vàng hoặc mặt nồi chưa đủ nóng trước khi cho dầu.',
        fixes: [
          '<strong>Tách nhẹ không nát:</strong> Tắt bếp 15 giây để đáy nồi hạ nhiệt nhẹ — lớp vỏ sẽ tự co và tách ra dễ dàng hơn khi lùa thìa dẹt sát đáy.',
          'Nếu miếng đậu đã vỡ nhẹ, chuyển sang kiểu sốt sệt chan cơm nóng và rắc tiêu xay, mè rang lên trên vẫn rất ngon.'
        ],
        dont: 'Không cố dùng đũa gắp mạnh khi miếng đậu hũ còn bám chặt đáy nồi.'
      },
      {
        id: 'vegan-watery', label: 'Rau củ/nấm ra nhiều nước, mềm nhũn', icon: 'droplets',
        cause: 'Đậy nắp khi xào hoặc nêm muối quá sớm làm rau nấm bị tiết nước.',
        fixes: [
          '<strong>Rút nước nhanh giữ giòn:</strong> Mở nắp, tăng bếp từ lên mức 7 (1400W) đảo nhanh 30–45 giây cho nước bay hơi, hoặc hòa 1/2 muỗng cà phê bột bắp với 1 thìa nước rưới vào làm sốt sánh ôm rau.',
          'Chắt nhanh phần nước dư ra chén (dùng làm nước canh) rồi đảo thêm 1 thìa dầu mè.'
        ],
        dont: 'Không tiếp tục đậy nắp om lâu khiến rau chuyển màu úa vàng.'
      },
      {
        id: 'vegan-bland', label: 'Món chay bị nhạt, thiếu vị đậm đà', icon: 'sparkles',
        cause: 'Ít dầu mỡ và không dùng nước mắm/xương thịt nên vị umami lên chậm.',
        fixes: [
          '<strong>Bơm vị umami trong 10 giây:</strong> Rưới 1/2 muỗng canh nước tương ngon + vài giọt dầu mè rang + 1 nhúm tiêu xay hoặc mè rang lên mặt món ngay lúc tắt bếp.',
          'Thêm 1/2 muỗng cà phê tương ớt/sa tế chay hoặc vắt vài giọt tắc để món bùng vị ngay.'
        ],
        dont: 'Không rắc nhiều muối tinh trực tiếp vì chỉ làm mặn gắt chứ không thơm.'
      },
      {
        id: 'vegan-overcook', label: 'Đậu hũ / nấm bị khô hoặc dai quá tay', icon: 'flame',
        cause: 'Áp chảo lửa quá lớn hoặc để nhiệt dư đáy nồi làm rút hết độ ẩm của đậu và nấm.',
        fixes: [
          '<strong>Bù ẩm tức thì:</strong> Rưới 1–2 muỗng canh nước sốt nóng, dầu ô liu hoặc sốt mè rang chay lên mặt món trước khi ăn.',
          'Lần sau tắt bếp sớm hơn 30 giây và nhấc nồi ra khỏi vùng nấu ngay.'
        ],
        dont: 'Không hâm lại ở mức nhiệt cao làm bề mặt đậu hũ và nấm càng khô cứng hơn.'
      }
    ]
  };

  function getRecipeRescueCategory(recipe) {
    const cat = (recipe && recipe.category) || 'pasta';
    if (cat === 'pasta') return 'pasta';
    if (cat === 'braise' || cat === 'home') return 'braise';
    if (cat === 'soup') return 'soup';
    if (cat === 'rice') return 'rice';
    if (cat === 'noodle' || cat === 'fusion') return 'fusion';
    if (cat === 'dessert') return 'dessert';
    if (cat === 'breakfast') return 'breakfast';
    if (cat === 'eatclean') return 'eatclean';
    if (cat === 'express') return 'express';
    return 'vegan';
  }

  function isRescueCardRelevant(card, recipe) {
    if (!card || !recipe) return true;
    const titleLow = (recipe.title || '').toLowerCase();
    const ingOnly = (recipe.ingredientGroups || []).flatMap(g => (g.items || []).map(i => i.name || '')).join(' ').toLowerCase();
    const ingText = ingOnly + ' ' + titleLow;
    const id = card.id || '';
    if (id === 'dessert-flan') return /flan/i.test(ingText);
    if (id === 'dessert-taopho') return /tào phớ/i.test(ingText);
    if (id === 'dessert-curdle') return /nước cốt dừa|cốt dừa/i.test(ingText);
    if (id === 'dessert-bean') return /đậu xanh|đậu đen|đậu đỏ|hạt sen|bột báng/i.test(ingText);
    if (id === 'bf-burn') return /bánh mì|pate/i.test(ingText);
    if (id === 'bf-oats') return /yến mạch/i.test(ingText);
    if (id === 'bf-noodle') return /mì /i.test(ingText);
    if (id === 'bf-egg') return /trứng/i.test(ingText.replace(/mì trứng|đậu hũ trứng/g, ''));
    if (id === 'soup-sour') return /chua|kim chi|me|tomyum|sấu|cà chua|cay|ớt|sa tế/i.test(ingText);
    if (id === 'fusion-split') return /kem tươi|whipping|bơ lạt|phô mai|sữa tươi/i.test(ingText);
    if (id === 'fusion-soggy') return /mì|bún|miến|hủ tiếu|phở|nui/i.test(ingText);
    if (id === 'ex-clump') return /bơ đậu phộng|teriyaki/i.test(ingText);
    if (id === 'ex-rich') return /mayo|trứng/i.test(ingText.replace(/mì trứng|đậu hũ trứng/g, ''));
    if (id === 'ex-tough') return /hầm|ninh|thịt bò|sườn|ba chỉ|thịt heo|thịt gà/i.test(ingText);
    if (id === 'braise-tough') return /thịt|sườn|bò|gà|vịt|chân giò/i.test(ingText) && !/cá|mực|bạch tuộc|tôm/i.test(titleLow);
    if (id === 'ec-dry') return /áp chảo|chiên/i.test(titleLow) && /ức gà|gà|cá/i.test(ingText);
    if (id === 'ec-stick') return /áp chảo|chiên/i.test(titleLow) && /cá|thịt|gà/i.test(ingText);
    if (id === 'rice-mushy' || id === 'rice-hard') return !/(?:^|\s)cháo(?:\s|$)|cơm chiên/i.test(titleLow);
    if (id === 'rice-clump') return /cơm chiên|cơm trộn|bibimbap/i.test(titleLow);
    if (id === 'vegan-stick') return /đậu hũ|tàu hũ/i.test(ingText);
    return true;
  }

  function getRecipeRescueCases(recipe) {
    const key = getRecipeRescueCategory(recipe);
    const rawPool = key === 'pasta' ? ((window.BEP_DATA && window.BEP_DATA.COMMON_PASTA_RESCUE) || []) : (CATEGORY_RESCUE_MAP[key] || ((window.BEP_DATA && window.BEP_DATA.COMMON_PASTA_RESCUE) || []));
    const fallbackPool = rawPool.filter(c => isRescueCardRelevant(c, recipe));
    const raw = recipe && Array.isArray(recipe.rescueCases) ? recipe.rescueCases : null;
    if (!raw || raw === ((window.BEP_DATA && window.BEP_DATA.COMMON_PASTA_RESCUE) || [])) {
      return fallbackPool.length ? fallbackPool : rawPool;
    }
    if (raw.length >= 3) return raw;
    // Top up recipes that only had 1-2 bespoke rescue cards with ingredient-relevant category cards up to 4
    const usedIds = new Set(raw.map(c => c.id));
    const merged = [...raw];
    for (const item of fallbackPool) {
      if (merged.length >= 4) break;
      if (!usedIds.has(item.id)) {
        merged.push(item);
        usedIds.add(item.id);
      }
    }
    return merged;
  }

  function getStepSensoryCue(step, recipe) {
    if (step && step.sensoryCue) return step.sensoryCue;
    const rawInstr = (step.instructions || step.bullets || []).join(' ').replace(/<[^>]+>/g, ' ');
    const text = ((step.title || '') + ' ' + (step.shortName || '') + ' ' + rawInstr).toLowerCase();
    const cat = (recipe && recipe.category) || '';

    if (cat === 'dessert') {
      if (/caramel|thắng đường/.test(text)) {
        return 'Đường tan chảy sủi bọt nhỏ chuyển sang màu hổ phách cánh gián thơm nhẹ — tắt bếp ngay, không chờ sẫm đen kẻo đắng.';
      }
      if (/hấp cách thủy|flan/.test(text)) {
        return 'Mặt bánh se mịn, nghiêng nhẹ khuôn thấy phần giữa chỉ rung nhẹ như thạch và không còn sóng nước lỏng.';
      }
      if (/bột báng|trân châu|viên bánh|viên khoai|nổi/.test(text)) {
        return 'Viên bánh/hạt bột nổi lên mặt nước, phần vỏ chuyển trong veo không còn lõi trắng đục ở giữa.';
      }
      if (/nước cốt dừa|sữa tươi|sữa đậu nành/.test(text)) {
        return 'Mặt nồi chỉ sủi tăm lăn tăn quanh mép, dậy mùi thơm béo dịu — không đun sôi bùng để tránh tách dầu hoặc vón cặn.';
      }
      const recIngsLow = ((recipe && recipe.ingredientGroups) || []).flatMap(g => (g.items || []).map(i => i.name || '')).join(' ').toLowerCase();
      const hasPandan = /lá dứa/i.test(recIngsLow);
      if (/đậu xanh|đậu đen|hạt sen|khoai|ninh|nấu mềm/.test(text)) {
        return hasPandan
          ? 'Dùng thìa miết nhẹ thấy hạt đậu/sen/khoai bở mềm tơi mịn, nước chè trong và thơm thoang thoảng lá dứa.'
          : 'Dùng thìa miết nhẹ thấy hạt đậu/sen/khoai bở mềm tơi mịn, nước chè trong thơm tự nhiên, không bị nát vụn.';
      }
      return hasPandan
        ? 'Đường tan hoàn toàn, nước chè trong mượt dậy hương lá dứa dịu ngọt, không bị khét đáy nồi.'
        : 'Đường tan hoàn toàn, nước chè/nước đường trong mượt dậy mùi thơm dịu nhẹ, không bị khét đáy nồi.';
    }

    if (/phi thơm|tỏi|hành tím|hành tây|sả|gừng/.test(text) && /phi|xào|đảo/.test(text) && !/luộc|ninh/.test(text)) {
      return 'Tỏi/hành vừa chuyển vàng nhạt viền, dậy mùi thơm nồng — chuyển bước ngay, không chờ sậm màu kẻo đắng.';
    }
    if (/thắng nước màu|nước màu|caramel|rim|kho|keo lại|sánh bóng/.test(text)) {
      return 'Nước sốt sôi lăn tăn bọt nhỏ li ti, chuyển màu hổ phách sánh bóng bám đều quanh miếng nguyên liệu.';
    }
    if (/phô mai|kem tươi|sữa tươi|bơ lạt|nhũ hóa|lòng đỏ/.test(text) && (/tắt bếp|trộn|nhũ|khuấy|hòa/.test(text) || step.heatColor === 'neutral')) {
      return 'Sốt hòa quyện mịn bóng như nhung, kéo đũa thấy tạo vệt nhẹ ở đáy nồi và không bị tách váng dầu.';
    }
    if (/luộc mì|luộc nui|chần mì|trụng bún|mì ý|mì gói/.test(text)) {
      const isItalianPasta = /mì ý|spaghetti|nui|macaroni/i.test(((recipe && recipe.title) || '') + ' ' + text);
      return isItalianPasta
        ? 'Cắn thử hoặc bẻ đôi sợi thấy lõi trắng bên trong còn mỏng như sợi chỉ (al dente), nước luộc hơi đục tinh bột.'
        : 'Sợi mì/bún vừa tơi mềm nhưng vẫn còn độ dai nhẹ (không bở nát), vớt ra ráo nước ngay.';
    }
    if (/(?:^|\s)cháo(?:\s|$)|nấu bung|ninh cháo/.test(text) || /(?:^|\s)cháo(?:\s|$)/.test(((recipe && recipe.title) || '').toLowerCase())) {
      return 'Hạt gạo nở bung sánh mịn, mặt nồi sủi tăm nhẹ đều, khuấy sát đáy không bị bén khét và dậy mùi thơm dịu.';
    }
    if (/nấu cơm|risotto|ủ hơi/.test(text) || (/gạo/.test(text) && !/áp chảo|chiên|xào/.test((step.title || '').toLowerCase()))) {
      return 'Mặt nồi rút cạn nước xuất hiện lỗ hơi nhỏ; hạt gạo nở trong viền, ăn thử dẻo mềm không còn nhân cứng.';
    }
    if (/áp chảo|chiên|rán|ốp la|xém cạnh|xào thịt|xào gà|xào bò|xào tôm|xào xúc xích/.test(text)) {
      return 'Mặt tiếp xúc đáy chuyển nâu vàng xém cạnh, miếng nguyên liệu tự tróc nhẹ khi đẩy nhẹ bằng đũa/muôi.';
    }
    if (/canh|lẩu|ninh|nước dùng|đun sôi/.test(text) || cat === 'soup') {
      return 'Mặt nước sủi tăm đều quanh mép nồi (không sôi bùng đục nước), hương thơm nguyên liệu tỏa lên rõ rệt.';
    }
    if (/xào rau|nấm|cải|bông cải|rau củ/.test(text)) {
      return 'Rau chuyển màu xanh đậm bóng dầu, vẫn giữ độ giòn sần sật, đáy nồi chưa bị tiết nhiều nước.';
    }
    if (step.heatColor === 'neutral' || /tắt bếp|trình bày|hoàn thiện|dọn ra/.test(text)) {
      return 'Món áo đều lớp sốt bóng mượt, dậy mùi thơm hành/tiêu và giữ độ ẩm vừa tới không bị khô.';
    }
    if (step.heatColor === 'red') {
      return 'Nghe tiếng xèo rõ hoặc nước sôi mạnh đều mặt nồi, hương thơm nguyên liệu bốc lên rõ rệt.';
    }
    return 'Nguyên liệu chín đều, bề mặt sôi lăn tăn ổn định và nước sốt bắt đầu sánh nhẹ ôm quanh món.';
  }

  function getStepPotTip(step, potType, recipe) {
    const rawInstr = (step.instructions || step.bullets || []).join(' ').replace(/<[^>]+>/g, ' ');
    const text = ((step.title || '') + ' ' + (step.shortName || '') + ' ' + rawInstr).toLowerCase();
    const isStainless = potType === 'stainless';
    const isOff = step.heatColor === 'neutral' || /tắt bếp|ủ|trộn nhiệt dư/.test(text);
    const isSear = /áp chảo|chiên|rán|ốp la|trứng|đậu hũ|xào thịt|xào gà|xào bò|xào tôm|xém/.test(text);
    const isSauce = /sốt|phô mai|kem|sữa|rim|kho|cơm|cháo|risotto|bơ/.test(text);
    const isBoil = /luộc|đun sôi|canh|lẩu|ninh|chần/.test(text);

    if (isStainless) {
      if (isOff) return 'Inox 3 đáy giữ nhiệt rất lâu: nhấc lệch khỏi vùng nấu nếu có trứng/phô mai để tránh vón cục.';
      if (isSear) return 'Inox 3 đáy: Làm nóng nồi 40 giây (giọt nước lăn tròn như hạt thủy ngân) rồi mới cho dầu; chờ thịt tự tróc mới lật.';
      if (isSauce) return 'Inox 3 đáy tích nhiệt mạnh: hạ xuống mức 2–3 sớm hơn 15 giây và đảo sát đáy để sốt/cơm không bén cháy.';
      if (isBoil) return 'Inox 3 đáy đun sôi cực nhanh: khi nước vừa sôi mạnh hãy giảm ngay xuống mức 3–4 để giữ sôi êm, tiết kiệm điện.';
      return 'Inox 3 đáy truyền nhiệt đều: làm nóng nồi vừa đủ rồi mới đổ dầu, đảo nhẹ tay tránh để gia vị lắng khét đáy.';
    } else {
      if (isOff) return 'Chống dính hạ nhiệt nhanh sau khi tắt bếp: tận dụng ngay 15–20 giây đầu để trộn bơ/phô mai tan mịn.';
      if (isSear) return 'Chống dính: Chỉ làm nóng nhẹ 20–30 giây ở mức 5–6 rồi cho dầu ngay; dùng muôi gỗ/silicon để bảo vệ mặt chảo.';
      if (isSauce) return 'Chống dính: Giữ mức 3–4 và vét nhẹ sốt quanh thành nồi bằng muôi silicon, không lo bén đáy.';
      if (isBoil) return 'Chống dính: Không đổ nước lạnh ào ạt vào nồi đang nóng gắt để tránh sốc nhiệt lớp phủ; hạn chế gõ vá inox.';
      return 'Chống dính: Tránh để nồi rỗng trên lửa lớn quá 30 giây; đảo nhẹ bằng muôi gỗ/silicon để bền lớp chống dính.';
    }
  }

  // --- V2.3: PARALLEL PREP HINTS & SUPERMARKET AISLE GROUPING ---
  function getParallelPrepHint(recipe, step) {
    const titleLow = ((step.title || '') + ' ' + (step.shortName || '')).toLowerCase();
    const maxTimer = (step.timers || []).reduce((m, t) => Math.max(m, t.seconds || 0), 0);
    const isWaiting = maxTimer >= 120 || /luộc|ninh|ngâm|nấu cơm|đun sôi|chần|ủ hơi/.test(titleLow);
    if (!isWaiting) return '';

    const allIngs = (recipe.ingredientGroups || []).flatMap(g => g.items || []).map(i => (i.name || '').toLowerCase()).join(' ');
    const cleanIngs = allIngs.replace(/nấm đùi gà/g, 'nam_dui_ga').replace(/thịt nha đam/g, 'nha_dam').replace(/trứng gà/g, 'trung_ga');
    const cat = (recipe && recipe.category) || '';
    const tasks = [];

    if (cat === 'dessert') {
      if (step.id <= 2) {
        if (/đường|nước cốt dừa/.test(allIngs)) tasks.push('đong sẵn đường và nước cốt dừa ra chén');
        if (/gừng|lá dứa|chuối|khoai|nha đam/.test(allIngs)) tasks.push('rửa lá dứa hoặc cắt sẵn topping trái cây/gừng');
        if (/trứng/.test(allIngs)) tasks.push('đập trứng ra tô và chuẩn bị rây lọc mịn');
      } else {
        tasks.push('rửa nhanh dụng cụ đã dùng');
        tasks.push('chuẩn bị chén/ly, mè rang hoặc đá viên ăn kèm');
      }
    } else if (step.id <= 2) {
      if (cat === 'vegan') {
        if (/đậu hũ|nấm/.test(allIngs)) tasks.push('cắt sẵn đậu hũ/nấm cho ráo nước');
      } else if (/xúc xích|thịt|bò|gà|ba chỉ|tôm|mực|cá|vịt|sườn/.test(cleanIngs)) {
        tasks.push('thái sẵn thịt/hải sản và thấm khô');
      }
      const rawEggIngs = allIngs.replace(/mì trứng|đậu hũ trứng|trứng cút luộc|trứng cút đã luộc|trứng muối|trứng bắc thảo|trứng bách thảo|không trứng/g, '');
      if (/trứng/.test(rawEggIngs)) tasks.push('đập trứng ra chén sẵn');
      if (/tỏi|hành|gừng|ớt chuông|nấm|bí đỏ/.test(allIngs)) tasks.push('băm tỏi hành & cắt rau củ');
      if (/sốt|nước tương|dầu hào|tương cà|tương ớt/.test(allIngs)) tasks.push('pha sẵn chén sốt để khỏi lúng túng');
    } else {
      const isSweetBf = ['chao-yen-mach-sua-chuoi', 'banh-kech-yen-mach-chuoi', 'banh-mi-nuong-bo-sua-trung-kieu-phap'].includes(recipe && recipe.id);
      tasks.push('rửa nhanh dao thớt đã dùng');
      tasks.push(
        isSweetBf
          ? 'chuẩn bị đĩa, mật ong/sữa đặc hoặc trái cây tươi ăn kèm'
          : (cat === 'vegan' ? 'chuẩn bị tô nóng, đũa muỗng và mè rang/tiêu rắc mặt' : 'chuẩn bị tô nóng, đũa muỗng và hành lá/tiêu rắc mặt')
      );
    }
    if (tasks.length === 0) return '';
    return 'Tận dụng lúc chờ: ' + tasks.slice(0, 3).join(', ') + '.';
  }

  function classifyAisle(item) {
    const nm = (item.name || '').toLowerCase();
    const coreNm = nm.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
    const cleanCore = coreNm
      .replace(/nấm đùi gà/g, 'nam_dui_ga')
      .replace(/đậu hũ trứng/g, 'dau_hu_trung')
      .replace(/mắm tôm/g, 'mam_tom')
      .replace(/sa tế tôm/g, 'sa_te_tom')
      .replace(/dầu hào/g, 'dau_hao')
      .replace(/thịt nha đam/g, 'nha_dam')
      .replace(/sốt bò kho|gia vị bò kho/g, 'gia_vi_bo_kho')
      .replace(/bột phô mai/g, 'bot_pho_mai');

    // 1. Seasoning packets, sauces, oils, spices & thickeners explicitly marked or starting with spice/sauce words
    if (/^(gói gia vị|dầu ăn|dầu ô liu|dầu mè|dầu phộng|dầu điều|dầu màu điều|dầu nóng|nước tương|xì dầu|dầu hào|nước mắm|mắm tôm|mắm ruốc|mắm tép|giấm|dấm|muối|đường|mật ong|tiêu|tương ớt|tương cà|tương đen|tương hột|tương đậu|sốt |sa tế|hạt nêm|ớt bột|ớt khô|gochujang|bột phô mai|bột bắp|bột năng|bột cà ri|bột nghệ|ngũ vị hương|mù tạt|pesto|quế|hoa hồi|thảo quả|tinh chất vani|vani|rượu )/.test(coreNm)) {
      return 'spices';
    }

    // 2. Dairy, milk, cream, butter, cheese, breads, noodles, rice & dry pantry staples (checked before spices so "Sữa tươi không đường" != spices)
    if (/^(sữa tươi|sữa đặc|sữa đậu nành|sữa hạt|kem tươi|whipping|phô mai|bơ lạt|bơ thực vật|bơ đậu phộng|bánh mì|bánh tráng|bún |phở |bánh phở|hủ tiếu|miến |mì |nui |gạo |cơm |yến mạch|xôi |nước lọc|nước dùng|nước dừa|nước cốt dừa|trân châu|bột báng|bột rau câu|tuyết yến|nhựa đào|bồ mễ|long nhãn|táo đỏ|kỷ tử|hạt chia|hạt điều|đậu phộng|hạt sen|đậu xanh|đậu đen|dừa nạo)/.test(coreNm)) {
      return 'pantry';
    }

    // 3. Clear produce, herbs, mushrooms & tofu before protein (e.g. nấm đùi gà, đậu hũ trứng, cải thìa)
    if (/^(nấm|đậu hũ|tàu hũ|cải |cọng cải|rau |bông cải|cà chua|cà rốt|cà tím|bí đỏ|bí ngòi|khoai |hành |tỏi |gừng |nghệ tươi|sả |ớt tươi|ớt đỏ|ớt xiêm|ớt hiểm|ớt sừng|ớt chỉ|ớt cắt|ớt chuông|ớt lát|ớt thái|lá é|lá hẹ|lá chanh|lá dứa|lá húng|lá xạ hương|lá hương thảo|lá cà ri|xạ hương|hương thảo|ngò |húng |thì là|cần tây|cần tàu|giá đỗ|dưa leo|dứa|thơm|măng |bầu|khổ qua|đậu que|đậu hà lan|đậu cô ve|đậu bắp|củ cải|bắp cải|bắp (?!bò)|ngô |chanh |tắc|quả sấu|sấu|chuối|nha đam|kim chi|rong biển|mộc nhĩ|nấm mèo)/.test(coreNm)) {
      return 'produce';
    }

    // 4. Clear proteins (checked before generic spices regex so "Phi lê cá hồi", "Má đùi gà", "Lòng đỏ trứng muối", "Nghêu tươi", "Giò sống" -> protein)
    if (/^(thịt|ba chỉ|sườn|chân giò|giò heo|giò sống|bò|nạm bò|bắp bò|dẻ sườn|thăn bò|gà|ức gà|đùi gà|má đùi|cánh gà|vịt|tôm|cá|phi lê cá|mực|bạch tuộc|cua|ghẹ|thanh cua|nghêu|ngao|sò|hến|xúc xích|lạp xưởng|chả lụa|giò lụa|pate|pa-tê|trứng|lòng đỏ trứng|tóp mỡ|hoành thánh|chà bông)/.test(cleanCore)) {
      return 'protein';
    }

    // 5. Secondary spices/sauces/oils check
    if (item.isSpiceOrOil || /dầu ăn|dầu ô liu|dầu mè|nước tương|xì dầu|dầu hào|nước mắm|mắm tôm|mắm ruốc|mắm tép|giấm|dấm|muối|đường|mật ong|tiêu|tương ớt|tương cà|tương đen|tương hột|sốt |sa tế|hạt nêm|ớt bột|gochujang|bot_pho_mai|bột bắp|bột năng|bột cà ri|bột nghệ|ngũ vị hương|mù tạt|pesto|quế|hồi|vani/.test(cleanCore)) {
      return 'spices';
    }

    // 6. Secondary protein match
    if (/thịt|bò|gà|heo|ba chỉ|sườn|chân giò|giò heo|giò sống|vịt|tôm|cá|mực|bạch tuộc|cua|ghẹ|thanh cua|nghêu|ngao|sò|hến|xúc xích|lạp xưởng|chả lụa|pate|trứng|tóp mỡ|hoành thánh/.test(cleanCore)) {
      return 'protein';
    }

    // 7. Secondary produce, mushrooms & tofu
    if (/hành|tỏi|gừng|sả|nấm|bí đỏ|bí ngòi|kim chi|đậu hũ|tàu hũ|ớt chuông|ớt tươi|mộc nhĩ|cà rốt|cà chua|cà tím|củ cải|dưa leo|dứa|rau|cải|húng|ngò|chanh|tắc|lá dứa|lá é|lá hẹ|lá chanh|xạ hương|chuối|nha đam|bầu|khổ qua|đậu que|đậu hà lan|đậu bắp|măng|bắp cải|giá đỗ|cần tây|cần tàu|sấu|rong biển/.test(coreNm)) {
      return 'produce';
    }

    return 'pantry';
  }

  const AISLE_META = [
    { id: 'protein', title: 'Quầy Thịt, Hải sản & Trứng' },
    { id: 'produce', title: 'Quầy Rau củ, Nấm & Đậu hũ' },
    { id: 'pantry', title: 'Quầy Đồ khô, Mì, Gạo & Sữa/Bơ' },
    { id: 'spices', title: 'Quầy Gia vị, Nước sốt & Dầu ăn' }
  ];


  const ING_TO_PANTRY = {
    pasta: 'pasta',
    tomato_sauce: 'tomato',
    cheese_powder: 'cheese',
    egg: 'egg',
    sausage: 'sausage',
    meat: 'meat',
    milk: 'milk',
    rice: 'rice',
    onion: 'veggies',
    bellpepper: 'veggies',
    noodle: 'noodle',
    butter: 'butter'
  };

  // V8.2: Smart Vietnamese Ingredient -> Pantry ID Matcher (covers all 100 recipes + extra market items)
  const PANTRY_TEXT_RULES = [
    { id: 'salmon', rx: /cá hồi/i },
    { id: 'tuna', rx: /cá ngừ/i },
    { id: 'fish', rx: /cá lóc|cá basa|cá thu|cá nục|cá mặn|cá hú|cá quả|phi lê cá|cá tươi/i },
    { id: 'squid', rx: /mực|bạch tuộc/i },
    { id: 'shrimp', rx: /tôm tươi|tôm sú|tôm bóc/i },
    { id: 'ribs', rx: /sườn non|sườn heo/i },
    { id: 'pork', rx: /ba chỉ|nạc vai|chân giò|thịt heo|nạc thăn/i },
    { id: 'meat', rx: /thịt bò|bắp bò|nạm bò|dẻ sườn|thăn bò|thịt bằm|thịt vịt/i },
    { id: 'chicken', rx: /thịt gà|ức gà|đùi gà|má đùi|cánh gà/i },
    { id: 'sausage', rx: /xúc xích|lạp xưởng|chả lụa|giò lụa/i },
    { id: 'egg', rx: /trứng gà|trứng cút|trứng muối|trứng vịt/i },
    { id: 'tofu', rx: /đậu hũ|tàu hũ/i },
    { id: 'cheese', rx: /phô mai/i },
    { id: 'butter', rx: /bơ lạt/i },
    { id: 'milk', rx: /sữa tươi|sữa đậu nành|nước cốt dừa|kem tươi/i },
    { id: 'kimchi', rx: /kim chi/i },
    { id: 'tomato', rx: /cà chua/i },
    { id: 'broccoli', rx: /bông cải|măng tây/i },
    { id: 'pumpkin', rx: /bí đỏ/i },
    { id: 'cabbage', rx: /cải thảo|cải bó xôi|cải thìa|cải ngọt|bắp cải|rau cải/i },
    { id: 'mushroom', rx: /nấm /i },
    { id: 'veggies', rx: /hành tây|ớt chuông|cà rốt|khoai tây|khoai môn|khoai lang|cà tím|đậu que|bí ngòi|khổ qua|bầu non|rau ngót|cần tây/i },
    { id: 'pasta', rx: /mì ý|spaghetti|nui/i },
    { id: 'noodle', rx: /bún|bánh phở|hủ tiếu|bánh canh|miến|mì quảng|mì gói|mì udon|mì trứng/i },
    { id: 'rice', rx: /gạo tẻ|gạo nếp|gạo lứt|cơm nguội/i },
    { id: 'oats', rx: /yến mạch/i },
    { id: 'seaweed', rx: /rong biển/i }
  ];

  function inferPantryIdsFromText(text, itemId) {
    const ids = new Set();
    if (itemId && ING_TO_PANTRY[itemId]) ids.add(ING_TO_PANTRY[itemId]);
    const t = String(text || '');
    PANTRY_TEXT_RULES.forEach(rule => {
      if (rule.rx.test(t)) ids.add(rule.id);
    });
    return Array.from(ids);
  }


  window.BepCulinary = {
    getRecipeDeepTips,
    SMART_SUB_RULES,
    getSmartSubstitutions,
    getFriendlyHeatLabel,
    DIETARY_TAG_META,
    MEAL_PREP_IDS,
    getRecipeDietaryTags,
    SMART_COMBOS_3DISH,
    CATEGORY_RESCUE_LABELS,
    CATEGORY_RESCUE_MAP,
    getRecipeRescueCategory,
    getRecipeRescueCases,
    getStepSensoryCue,
    getStepPotTip,
    getParallelPrepHint,
    classifyAisle,
    AISLE_META,
    ING_TO_PANTRY,
    PANTRY_TEXT_RULES,
    inferPantryIdsFromText
  };
})();
