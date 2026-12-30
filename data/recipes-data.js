// Bếp 1 Nồi v12.0.0 — Modular Recipe & Nutrition Data Layer
(function (root) {
  'use strict';
      const PANTRY_GROUPS = [
        { id: 'meat', label: 'Ngăn thịt & hải sản' },
        { id: 'chilled', label: 'Trứng, đậu & đồ mát' },
        { id: 'produce', label: 'Ngăn rau củ & nấm' },
        { id: 'dry', label: 'Tủ khô & tinh bột' }
      ];

      const PANTRY_PRESETS = {
        basic: { label: 'Cơ bản nhà Việt', items: ['egg', 'pork', 'rice', 'veggies', 'tomato', 'tofu'] },
        eatclean: { label: 'Tủ Eat Clean', items: ['chicken', 'egg', 'tofu', 'broccoli', 'mushroom', 'oats', 'salmon'] },
        weekend: { label: 'Tủ cuối tuần', items: ['meat', 'shrimp', 'chicken', 'noodle', 'mushroom', 'veggies', 'ribs'] },
        kids: { label: 'Món mềm cho bé', items: ['rice', 'egg', 'pork', 'chicken', 'pumpkin', 'shrimp', 'milk'] }
      };

      const PANTRY_ITEMS = [
        // Ngăn thịt & hải sản
        { id: 'pork', label: 'Thịt heo / Ba chỉ', group: 'meat' },
        { id: 'meat', label: 'Thịt bò / Thịt bằm', group: 'meat' },
        { id: 'chicken', label: 'Thịt gà / Ức gà', group: 'meat' },
        { id: 'ribs', label: 'Sườn non', group: 'meat' },
        { id: 'shrimp', label: 'Tôm tươi', group: 'meat' },
        { id: 'fish', label: 'Cá tươi / Phi lê', group: 'meat' },
        { id: 'salmon', label: 'Cá hồi', group: 'meat' },
        { id: 'squid', label: 'Mực / Bạch tuộc', group: 'meat' },
        { id: 'sausage', label: 'Xúc xích / Chả', group: 'meat' },
        { id: 'tuna', label: 'Cá ngừ hộp', group: 'meat' },
        // Trứng, đậu & đồ mát
        { id: 'egg', label: 'Trứng gà / Cút', group: 'chilled' },
        { id: 'tofu', label: 'Đậu hũ', group: 'chilled' },
        { id: 'milk', label: 'Sữa tươi / Cốt dừa', group: 'chilled' },
        { id: 'cheese', label: 'Phô mai', group: 'chilled' },
        { id: 'butter', label: 'Bơ lạt', group: 'chilled' },
        { id: 'kimchi', label: 'Kim chi', group: 'chilled' },
        // Ngăn rau củ & nấm
        { id: 'tomato', label: 'Cà chua / Sốt cà', group: 'produce' },
        { id: 'veggies', label: 'Hành tây / Rau củ', group: 'produce' },
        { id: 'cabbage', label: 'Cải thảo / Rau canh', group: 'produce' },
        { id: 'broccoli', label: 'Bông cải / Măng tây', group: 'produce' },
        { id: 'pumpkin', label: 'Bí đỏ', group: 'produce' },
        { id: 'mushroom', label: 'Nấm tươi / Đông cô', group: 'produce' },
        // Tủ khô & tinh bột
        { id: 'rice', label: 'Gạo / Cơm nguội', group: 'dry' },
        { id: 'noodle', label: 'Bún / Phở / Miến', group: 'dry' },
        { id: 'pasta', label: 'Mì Ý / Nui', group: 'dry' },
        { id: 'oats', label: 'Yến mạch', group: 'dry' },
        { id: 'seaweed', label: 'Rong biển khô', group: 'dry' }
      ];

      // --- HELPERS ---
      function escapeHtml(str) {
        return String(str == null ? '' : str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function formatVnd(amount) {
        const num = Math.round(Number(amount) || 0);
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
      }

      function formatK(amount) {
        const k = Math.round((Number(amount) || 0) / 1000);
        return '~' + k + 'k';
      }

      const RECIPE_MACROS = {
        'spicy-combo': { p: 26, c: 76, f: 28 },
        'rose-korean': { p: 22, c: 74, f: 26 },
        'napolitan': { p: 20, c: 72, f: 20 },
        'bolognese': { p: 32, c: 68, f: 24 },
        'pomodoro': { p: 14, c: 68, f: 15 },
        'fried-rice': { p: 22, c: 74, f: 22 },
        'aglio-olio': { p: 15, c: 68, f: 22 },
        'carbonara': { p: 28, c: 66, f: 30 },
        'korean-ramen': { p: 20, c: 68, f: 24 },
        'bibimbap': { p: 30, c: 72, f: 21 },
        'chicken-soy-rice': { p: 34, c: 68, f: 18 },
        'century-egg-congee': { p: 22, c: 54, f: 12 },
        'black-pepper-beef-rice': { p: 36, c: 68, f: 24 },
        'glass-noodle-shrimp': { p: 28, c: 62, f: 14 },
        'nui-xao-bo': { p: 32, c: 68, f: 20 },
        'mi-tron-top-mo': { p: 18, c: 64, f: 24 },
        'kimchi-soup': { p: 26, c: 32, f: 24 },
        'pumpkin-cream-soup': { p: 10, c: 46, f: 16 },
        'thit-kho-trung-cut': { p: 34, c: 18, f: 46 },
        'ga-rim-mam-toi': { p: 38, c: 22, f: 32 },
        'tom-rim-thit-ba-chi': { p: 36, c: 16, f: 40 },
        'dau-hu-sot-ca-chua': { p: 28, c: 26, f: 24 },
        'trung-chan-shakshuka': { p: 20, c: 28, f: 20 },
        'chao-yen-mach-trung-nam': { p: 18, c: 44, f: 11 },
        'mi-trung-dau-hanh': { p: 18, c: 62, f: 17 },
        'banh-mi-chao-trung-xuc-xich': { p: 24, c: 46, f: 26 },
        'uc-ga-ap-chao-bong-cai': { p: 44, c: 16, f: 12 },
        'canh-rong-bien-dau-hu-tom': { p: 30, c: 18, f: 10 },
        'mien-tron-uc-ga-nam': { p: 34, c: 48, f: 7 },
        'ca-hoi-sot-bo-chanh': { p: 36, c: 8, f: 28 },
        'canh-chua-ca-basa': { p: 32, c: 24, f: 16 },
        'canh-bi-do-thit-bam': { p: 22, c: 34, f: 12 },
        'lau-thai-tomyum-mini': { p: 32, c: 38, f: 20 },
        'lau-nam-bo-my-mini': { p: 36, c: 34, f: 24 },
        'canh-cai-thao-thit-bam': { p: 26, c: 20, f: 14 },
        'sup-hoanh-thanh-tom-thit': { p: 26, c: 48, f: 14 },
        'ca-thu-sot-ca-chua': { p: 36, c: 18, f: 26 },
        'bo-xao-hanh-can': { p: 34, c: 20, f: 24 },
        'trung-chung-thit-mam-tep': { p: 30, c: 12, f: 34 },
        'suon-non-rim-chua-ngot': { p: 34, c: 28, f: 40 },
        'muc-xao-sa-te-hanh-tay': { p: 34, c: 16, f: 18 },
        'thit-rang-chay-canh': { p: 26, c: 12, f: 46 },
        'dau-hu-kho-nam-rom-tieu-xanh': { p: 20, c: 26, f: 18 },
        'ca-ri-rau-cu-cot-dua-chay': { p: 14, c: 54, f: 22 },
        'com-chien-dua-hat-dieu-chay': { p: 14, c: 72, f: 18 },
        'bun-xao-nghe-nam-chay': { p: 14, c: 66, f: 11 },
        'canh-nam-rong-bien-dau-hu-chay': { p: 16, c: 20, f: 10 },
        'dau-hu-non-hap-tuong-gung': { p: 18, c: 14, f: 14 },
        'com-ca-ri-ga-nhat': { p: 34, c: 74, f: 22 },
        'pad-thai-tom-trung-1-chao': { p: 30, c: 68, f: 18 },
        'com-bo-gyudon-hanh-tay': { p: 34, c: 68, f: 22 },
        'ga-sot-kem-nam-tuscan': { p: 40, c: 18, f: 32 },
        'mien-xao-tom-kieu-hoa': { p: 28, c: 60, f: 15 },
        'com-chien-kim-chi-pho-mai': { p: 24, c: 72, f: 26 },
        'trung-bac-ca-chua-kieu-hoa': { p: 18, c: 16, f: 20 },
        'com-tron-ca-ngu-mayo-rong-bien': { p: 28, c: 58, f: 19 },
        'mi-tron-bo-dau-phong-cay': { p: 18, c: 66, f: 22 },
        'pad-kra-pao-thit-bam': { p: 34, c: 24, f: 30 },
        'uc-ga-sot-teriyaki-meal-prep': { p: 42, c: 36, f: 13 },
        'bo-ham-rau-cu-kieu-au': { p: 38, c: 38, f: 26 },
        // V7.3 & V7.4 & V8.3 Macros (40 dishes)
        'chao-thit-bam-bi-do': { p: 20, c: 48, f: 10 },
        'chao-ca-hoi-cai-bo-xoi': { p: 24, c: 44, f: 12 },
        'chao-ga-hat-sen-nam-huong': { p: 26, c: 54, f: 9 },
        'chao-tom-rau-ngot': { p: 22, c: 46, f: 6 },
        'sup-ga-ngo-non-trung-cut': { p: 22, c: 34, f: 9 },
        'sup-cua-nam-tuyet': { p: 24, c: 30, f: 8 },
        'sup-bi-do-kem-tuoi': { p: 8, c: 38, f: 12 },
        'trung-hap-thit-bam-nam-meo': { p: 24, c: 8, f: 21 },
        'dau-hu-non-hap-tom-thit': { p: 26, c: 12, f: 14 },
        'ca-loc-hap-bau-gung-hanh': { p: 32, c: 14, f: 11 },
        'bun-bo-hue-1-noi': { p: 36, c: 72, f: 22 },
        'bun-rieu-cua-1-noi': { p: 30, c: 64, f: 18 },
        'mi-quang-ga-1-noi': { p: 34, c: 68, f: 20 },
        'bo-kho-banh-mi-1-noi': { p: 38, c: 58, f: 26 },
        'pho-ga-ta-1-noi': { p: 32, c: 66, f: 12 },
        'lau-ga-la-e-1-noi': { p: 36, c: 42, f: 19 },
        'vit-om-sau-khoai-mon-1-noi': { p: 34, c: 56, f: 28 },
        'ca-kho-to-ba-chi-1-noi': { p: 36, c: 22, f: 34 },
        'hu-tieu-nam-vang-1-noi': { p: 32, c: 68, f: 16 },
        'banh-canh-cua-gio-heo-1-noi': { p: 34, c: 72, f: 17 },
        'canh-ga-chien-nuoc-mam-1-noi': { p: 38, c: 28, f: 36 },
        'bo-sot-vang-ruou-do-1-noi': { p: 38, c: 54, f: 28 },
        'ca-hoi-sot-cam-bo-toi-1-noi': { p: 36, c: 24, f: 30 },
        'tom-sot-bo-toi-trung-muoi-1-noi': { p: 34, c: 18, f: 36 },
        'ga-nau-tieu-xanh-banh-mi-1-noi': { p: 36, c: 52, f: 25 },
        'chan-gio-ham-nam-dong-co-1-noi': { p: 38, c: 28, f: 44 },
        'lau-rieu-cua-bap-bo-1-noi': { p: 38, c: 44, f: 22 },
        'bo-nhung-giam-nuoc-dua-1-noi': { p: 36, c: 46, f: 20 },
        'bach-tuoc-xao-sa-te-1-noi': { p: 34, c: 22, f: 18 },
        'com-chien-hai-san-trai-thom-1-noi': { p: 30, c: 76, f: 20 },
        'com-ga-hai-nam-1-noi': { p: 34, c: 68, f: 18 },
        'che-dau-xanh-nha-dam-1-noi': { p: 7, c: 48, f: 2 },
        'che-hat-sen-long-nhan-1-noi': { p: 6, c: 49, f: 1 },
        'che-chuoi-chung-bot-bang-1-noi': { p: 4, c: 54, f: 12 },
        'che-duong-nhan-tuyet-yen-1-noi': { p: 4, c: 42, f: 1 },
        'che-troi-nuoc-gung-nong-1-noi': { p: 6, c: 68, f: 7 },
        'che-bap-nuoc-cot-dua-1-noi': { p: 5, c: 50, f: 8 },
        'che-dau-den-nuoc-cot-dua-1-noi': { p: 8, c: 52, f: 8 },
        'tao-pho-duong-hoa-nhai-1-noi': { p: 7, c: 32, f: 3 },
        'banh-flan-caramel-hap-1-noi': { p: 9, c: 36, f: 10 },
        'che-khoai-deo-cot-dua-1-noi': { p: 5, c: 56, f: 10 }
      };

      function getRecipeMacros(recipe) {
        if (!recipe) return { p: 20, c: 55, f: 18 };
        if (recipe.macros && typeof recipe.macros.p === 'number') return recipe.macros;
        if (RECIPE_MACROS[recipe.id]) return RECIPE_MACROS[recipe.id];
        const kcal = recipe.kcal || 520;
        const ratios = recipe.category === 'eatclean' ? [0.38, 0.34, 0.28]
          : (recipe.category === 'braise' ? [0.28, 0.18, 0.54]
          : (recipe.category === 'dessert' ? [0.08, 0.72, 0.20] : (recipe.category === 'soup' ? [0.24, 0.44, 0.32] : [0.20, 0.52, 0.28])));
        return {
          p: Math.round((kcal * ratios[0]) / 4),
          c: Math.round((kcal * ratios[1]) / 4),
          f: Math.round((kcal * ratios[2]) / 9)
        };
      }


      function formatIngredientAmount(rawVal, unit, itemName) {
        const baseStr = formatQty(rawVal) + ' ' + unit;
        const curMeasure = (typeof window !== 'undefined' && window.__bepState && window.__bepState.measureUnit) || 'metric';
        if (curMeasure !== 'spoon') return baseStr;
        const u = (unit || '').toLowerCase().trim();
        const nm = (itemName || '').toLowerCase();
        if (u === 'g') {
          if (nm.includes('mì ý') || nm.includes('spaghetti')) {
            return `~${formatQty(rawVal / 100)} nắm tay (${baseStr})`;
          }
          if (nm.includes('cơm')) {
            return `~${formatQty(rawVal / 200)} chén đầy (${baseStr})`;
          }
          if (rawVal >= 150) {
            return `~${formatQty(rawVal / 150)} chén (${baseStr})`;
          }
          if (rawVal >= 12) {
            return `~${formatQty(rawVal / 15)} muỗng canh (${baseStr})`;
          }
          return `~${formatQty(rawVal / 5)} muỗng cà phê (${baseStr})`;
        }
        if (u === 'ml') {
          if (rawVal >= 180) {
            return `~${formatQty(rawVal / 200)} chén/ly (${baseStr})`;
          }
          if (rawVal >= 12) {
            return `~${formatQty(rawVal / 15)} muỗng canh (${baseStr})`;
          }
          return `~${formatQty(rawVal / 5)} muỗng cà phê (${baseStr})`;
        }
        if (u === 'lít') {
          return `~${formatQty(rawVal * 4)} chén nước (${baseStr})`;
        }
        return baseStr;
      }

      function formatQty(val) {
        const rounded = Math.round(val * 4) / 4;
        if (rounded === 0.25) return '1/4';
        if (rounded === 0.5) return '1/2';
        if (rounded === 0.75) return '3/4';
        if (Number.isInteger(rounded)) return String(rounded);
        return String(rounded).replace('.', ',');
      }

      function getBoilingWaterLiters(n) {
        return 0.5 + 0.5 * n;
      }

      function getSpiceMultiplier(spice) {
        if (spice === 'mild') return 0.5;
        if (spice === 'hot') return 1.5;
        return 1;
      }

      function getSpiceLabel(spice) {
        if (spice === 'mild') return 'Cay nhẹ';
        if (spice === 'hot') return 'Cay nồng';
        return 'Cay vừa';
      }

      // --- SHARED RESCUE CASES ---
      const COMMON_PASTA_RESCUE = [
        {
          id: 'salty', label: 'Mì bị quá mặn', icon: 'droplets',
          cause: 'Cộng dồn vị mặn từ xúc xích/thịt, nước luộc mì, sốt cà chua và bột phô mai lắc.',
          fixes: [
            '<strong>Bọc mặn bằng chất béo:</strong> Rưới 2–3 muỗng canh sữa tươi không đường (hoặc trộn lòng đỏ trứng ốp la) vào nồi tắt bếp đảo nhanh.',
            'Có thể xào thêm ít hành tây hoặc cà chua tươi cắt nhỏ để chia bớt lượng muối.'
          ],
          dont: 'Không đổ thêm nhiều nước lọc vì sẽ làm loãng sốt và trôi mất mùi thơm.'
        },
        {
          id: 'sour', label: 'Sốt quá chua', icon: 'citrus',
          cause: 'Sốt cà chua đóng chai có độ axit cao, vị chua gắt.',
          fixes: [
            '<strong>Trung hòa bằng bơ/sữa (ngon nhất):</strong> Thêm 1/2 muỗng canh bơ lạt hoặc 2–3 muỗng canh sữa tươi không đường, đảo ở mức nhỏ (500W).',
            '<strong>Nếu không có bơ/sữa:</strong> Cho 1 nhúm thật nhỏ baking soda (cỡ đầu tăm) vào sốt nóng, đảo 10 giây sẽ hết chua gắt.'
          ],
          dont: 'Hạn chế thêm nhiều đường vì bột phô mai lắc vốn đã có vị ngọt.'
        },
        {
          id: 'dry', label: 'Khô / vón bột', icon: 'wind',
          cause: 'Mì hút hết sốt hoặc trộn bột phô mai lắc khi nồi còn quá nóng.',
          fixes: [
            '<strong>Cứu bằng nước nóng + bơ:</strong> Bật mức 1–2 (200–400W), thêm từng 1–2 muỗng nước luộc mì nóng + 1/2 muỗng bơ lạt, đảo nhanh và miết nhẹ chỗ bột vón vào thành nồi.'
          ],
          dont: 'Không bật lửa lớn khi cứu mì khô kẻo đường trong bột phô mai cháy khét đáy nồi.'
        },
        {
          id: 'sweet', label: 'Ngọt lợ / ngấy', icon: 'sparkles',
          cause: 'Lỡ tay cho nhiều bột phô mai lắc (chứa đường và bột sữa).',
          fixes: [
            '<strong>Cắt ngấy bằng cay &amp; chua tươi:</strong> Thêm 1/2 muỗng tương ớt, rắc nhiều tiêu đen xay và vắt đúng 3–5 giọt nước cốt chanh trộn đều.'
          ],
          dont: 'Không vắt quá nhiều chanh (trên 1/2 muỗng cà phê) sẽ át mùi thơm béo của phô mai.'
        }
      ];

      // --- 6 COMPLETE 1-POT RECIPES ---
      const RECIPES = [
        {
          id: 'spicy-combo',
          kcal: 680,
          costVnd: 42000,
          title: 'Mì Ý Sốt Cà Chua Cay Thịt, Xúc Xích & Trứng Lòng Đào',
          shortTitle: 'Mì Ý Cay Thập Cẩm',
          category: 'pasta',
          timeMin: 25,
          difficulty: 'Dễ',
          flavor: 'Cay béo đậm đà',
          hasSpiceControl: true,
          image: './images/spicy-combo.webp',
          requiredPantry: ['pasta', 'tomato', 'cheese', 'meat', 'sausage', 'egg'],
          optionalPantry: ['butter'],
          heroDesc: 'Sợi mì dai bóng al dente, thịt xào xém thơm, xúc xích áp chảo, sốt cay nhũ hóa bột phô mai lắc và trứng lòng đào viền giòn.',
          onePotLogic: '<strong>Luộc mì trước</strong> (nồi sạch, lau khô) → <strong>Chiên trứng lòng đào</strong> (không dính sốt đỏ) → <strong>Dùng luôn dầu đó áp chảo xúc xích &amp; xào thịt</strong> → <strong>Nấu sốt &amp; tắt bếp trộn bột phô mai</strong>.',
          goldenTip: 'Không ướp muối vào thịt, nêm sốt hơi nhạt, và luôn tắt bếp từ (0W) chờ 15 giây trước khi trộn bột phô mai lắc để sốt bóng mượt không vón cục.',
          ingredientGroups: [
            {
              group: 'Nguyên liệu nền', icon: 'utensils',
              items: [
                { id: 'pasta', name: 'Mì Ý (Spaghetti)', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: '100g cỡ vòng đồng xu 5.000đ khi túm sợi.' },
                { id: 'tomato_sauce', name: 'Sốt cà chua', baseQty: 3, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Nếm thử độ chua trước khi nấu.' },
                { id: 'cheese_powder', name: 'Bột phô mai lắc', baseQty: 2, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: 'Chia 2 chén: 3/4 trộn sốt khi tắt bếp, 1/4 rắc mặt.' }
              ]
            },
            {
              group: 'Topping thập cẩm', icon: 'beef',
              items: [
                { id: 'meat', name: 'Thịt bò hoặc heo bằm / thái mỏng', baseQty: 80, unit: 'g', badge: 'Bắt buộc', note: 'Ướp tỏi, tiêu, dầu ăn 10 phút. KHÔNG ướp muối.' },
                { id: 'sausage', name: 'Xúc xích', baseQty: 1, unit: 'cây lớn', badge: 'Bắt buộc', note: 'Loại nhỏ lấy gấp đôi. Thái lát xéo 0,5cm.' },
                { id: 'egg', name: 'Trứng gà', baseQty: 1, unit: 'quả', badge: 'Bắt buộc', note: 'Đập sẵn ra chén nhỏ để không vỡ lòng đỏ.' }
              ]
            },
            {
              group: 'Gia vị bếp & Dầu ăn', icon: 'flame',
              items: [
                { id: 'chili', name: 'Tương ớt (hoặc ớt bột)', baseQty: 1, unit: 'muỗng canh', isSpice: true, badge: 'Bắt buộc', note: 'Vị cay cắt độ ngọt của bột phô mai lắc rất tốt.' },
                { id: 'oil', name: 'Dầu ăn', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Ướp thịt, xóc chống dính mì và chiên trứng.' },
                { id: 'garlic', name: 'Tỏi tươi băm vừa', baseQty: 2, unit: 'tép', badge: 'Nên có', note: 'Đập dập băm vừa để tránh cháy đắng.' },
                { id: 'butter', name: 'Bơ lạt', baseQty: 1, unit: 'muỗng canh', badge: 'Nên có', note: '1/2 phi tỏi, 1/2 trộn cùng bột phô mai lắc.' },
                { id: 'salt', name: 'Muối (chỉ luộc mì)', isWaterMatched: true, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: 'Tỉ lệ chuẩn 1 muỗng cà phê / 1 lít nước.' },
                { id: 'pepper', name: 'Tiêu đen xay', baseQty: 0.5, unit: 'muỗng cà phê', badge: 'Nên có', note: 'Ướp thịt và rắc lên mặt trứng ốp la.' }
              ]
            }
          ],
          buildSteps: (n, spice) => {
            const w = getBoilingWaterLiters(n);
            return [
              {
                id: 1, shortName: 'Sơ chế', title: 'Sơ chế, ướp thịt & xếp sẵn 2 đĩa', durationLabel: '5 phút',
                heat: { level: 'Chưa bật bếp', watt: '0W (Chưa bật)', temp: 'Nhiệt phòng', ledCount: 0, color: '#64748B', tag: 'Chuẩn bị' },
                timers: [],
                instructions: [
                  `Ướp <strong>${formatQty(80 * n)}g thịt</strong> với <strong>${formatQty(0.5 * n)} muỗng cà phê tỏi băm + chút tiêu + ${formatQty(n)} muỗng cà phê dầu ăn</strong> (không muối).`,
                  `Thái xúc xích lát xéo 0,5cm. Đập sẵn <strong>${n} quả trứng</strong> ra chén nhỏ.`,
                  `Chia bột phô mai lắc ra 2 chén: <strong>${formatQty(1.5 * n)} muỗng cà phê</strong> trộn sốt và <strong>${formatQty(0.5 * n)} muỗng cà phê</strong> rắc mặt. Xếp sẵn 1 đĩa sâu lòng và 1 đĩa nhỏ.`
                ],
                warning: 'Chuẩn bị xong hết mới bật bếp để chuyển bước mượt mà trên 1 nồi duy nhất.'
              },
              {
                id: 2, shortName: 'Luộc mì', title: 'Luộc mì Ý trước, xóc dầu chống dính & lau khô nồi', durationLabel: '8 phút',
                heat: { level: 'Đun sôi: Mức 9 → Luộc: Mức 6–7', watt: 'Đun sôi: 1800–2000W → Luộc: 1200–1400W', temp: 'Đun sôi: 220–240°C → Luộc: 160–180°C', ledCount: 7, color: '#EA580C', tag: 'Cao → Vừa cao' },
                timers: [{ id: 'sc-pasta', label: 'Luộc mì al dente (7p30)', seconds: 450 }],
                instructions: [
                  `Đun sôi <strong>${formatQty(w)} lít nước</strong> với <strong>${formatQty(w)} muỗng cà phê muối</strong>. Thả <strong>${formatQty(100 * n)}g mì</strong> luộc ít hơn bao bì 1,5–2 phút.`,
                  `Múc giữ lại <strong>${formatQty(100 * n)}ml nước luộc mì</strong>. Vớt mì ra đĩa sâu lòng, xóc ngay <strong>${formatQty(0.5 * n)} muỗng cà phê dầu ăn</strong> cho sợi mì tơi.`,
                  `Đổ bỏ nước thừa, dùng khăn giấy <strong>lau khô lòng nồi</strong>.`
                ],
                warning: 'Không xả nước lạnh qua mì; xóc chút dầu giúp mì không dính tảng trong lúc chờ xào sốt.'
              },
              {
                id: 3, shortName: 'Ốp la trứng', title: 'Chiên trứng lòng đào khi nồi còn sạch', durationLabel: '2 phút',
                heat: { level: 'Viền giòn: Mức 5 → Hấp: Mức 1–2', watt: 'Viền giòn: 800–1000W → Hấp: 200–400W', temp: 'Viền giòn: 140–160°C → Hấp: 60–80°C', ledCount: 5, color: '#E8961E', tag: 'Vừa → Rất nhỏ' },
                timers: [
                  { id: 'sc-egg1', label: 'Chiên viền giòn (40 giây)', seconds: 40 },
                  { id: 'sc-egg2', label: 'Đậy nắp hấp (50 giây)', seconds: 50 }
                ],
                instructions: [
                  `Làm nóng nồi với <strong>1 muỗng canh dầu ăn</strong> ở mức vừa, đổ trứng vào chiên 30–45 giây cho viền xém giòn.`,
                  `Hạ mức nhỏ nhất, nhỏ <strong>1 muỗng cà phê nước</strong> vào mép nồi rồi đậy nắp 45–50 giây. Xúc nhẹ trứng ra đĩa nhỏ, <strong>giữ lại dầu trong nồi</strong>.`
                ],
                warning: 'Chiên trứng trước giúp lòng trắng sạch đẹp, không dính cặn sốt cà chua cháy.'
              },
              {
                id: 4, shortName: 'Xúc xích & Thịt', title: 'Áp chảo xúc xích & xào thịt xém thơm', durationLabel: '4 phút',
                heat: { level: 'Xúc xích: Mức 5 → Thịt: Mức 7–8', watt: 'Xúc xích: 800–1000W → Thịt: 1400–1600W', temp: 'Xúc xích: 140–160°C → Thịt: 180–200°C', ledCount: 8, color: '#DC2626', tag: 'Vừa → Cao' },
                timers: [
                  { id: 'sc-saus', label: 'Áp chảo xúc xích (2 phút)', seconds: 120 },
                  { id: 'sc-meat', label: 'Dàn thịt xém đáy (30 giây)', seconds: 30 }
                ],
                instructions: [
                  `Dùng luôn dầu chiên trứng áp chảo xúc xích 2 phút cho xém cạnh rồi gắp ra đĩa nhỏ.`,
                  `Tăng nhiệt cao, trút <strong>${formatQty(80 * n)}g thịt</strong> vào <strong>dàn mỏng 30 giây</strong> không đảo để xém thơm, rồi đảo tơi 1–2 phút và gạt sang một bên.`
                ],
                warning: 'Không đun nồi không quá 30 giây ở mức trên 1400W.'
              },
              {
                id: 5, shortName: 'Nấu sốt', title: 'Phi tỏi bơ & nấu sốt cà chua cay', durationLabel: '3 phút',
                heat: { level: 'Mức 3–4', watt: '500–800W', temp: '100–120°C', ledCount: 4, color: '#D97706', tag: 'Nhiệt nhỏ vừa' },
                timers: [{ id: 'sc-sauce', label: 'Đun liu riu sốt (2 phút)', seconds: 120 }],
                instructions: [
                  `<strong>Nhấc nồi khỏi bếp 10 giây</strong>, hạ mức nhỏ vừa. Phi <strong>${formatQty(0.5 * n)} muỗng canh bơ lạt</strong> + tỏi băm 15 giây.`,
                  `Cho <strong>${formatQty(3 * n)} muỗng canh sốt cà chua</strong> + <strong>${formatQty(n * getSpiceMultiplier(spice))} muỗng canh tương ớt</strong> (${getSpiceLabel(spice).toLowerCase()}) đảo 1 phút.`,
                  `Chế <strong>${formatQty(60 * n)}ml nước luộc mì</strong> đun liu riu 2 phút đến khi sốt sánh nhẹ.`
                ],
                warning: 'Hạ nhiệt trước khi cho bơ tỏi kẻo cháy đen trên bếp từ.'
              },
              {
                id: 6, shortName: 'Trộn & Ăn', title: 'Đảo mì, tắt bếp nhũ hóa bột phô mai & đặt trứng', durationLabel: '2 phút',
                heat: { level: 'Đảo mì: Mức 4–5 → Trộn bột: TẮT (0)', watt: 'Đảo mì: 800–1000W → Trộn bột: 0W', temp: 'Đảo mì: 120–140°C → Trộn bột: Nhiệt dư', ledCount: 0, isOffHighlight: true, color: '#16A34A', tag: 'Vừa → Tắt bếp' },
                timers: [
                  { id: 'sc-toss', label: 'Đảo mì thấm sốt (1 phút)', seconds: 60 },
                  { id: 'sc-cool', label: 'Chờ hạ nhiệt (15 giây)', seconds: 15 }
                ],
                instructions: [
                  `Trút <strong>${formatQty(100 * n)}g mì</strong> và xúc xích vào nồi sốt đảo 1 phút cho nóng hổi.`,
                  `<strong>Tắt bếp (0W), chờ 15 giây</strong>. Thêm <strong>${formatQty(0.5 * n)} muỗng canh bơ</strong> + <strong>${formatQty(1.5 * n)} muỗng cà phê bột phô mai lắc</strong> + phần nước luộc mì còn lại đảo mượt.`,
                  `Trút ra đĩa, rắc nốt <strong>${formatQty(0.5 * n)} muỗng cà phê bột phô mai</strong>, trượt trứng lòng đào lên trên, rắc tiêu đen và ăn ngay!`
                ],
                warning: 'Tuyệt đối tắt bếp (0W) trước khi trộn bột phô mai lắc.'
              }
            ];
          },
          inductionRows: [
            { stage: '1. Đun sôi nước luộc mì', intensity: 100, color: '#DC2626', level: '9 (Booster)', watt: '1800–2000W', temp: '220–240°C', tip: 'Đậy nắp cho sôi nhanh' },
            { stage: '2. Luộc mì (đã thả mì)', intensity: 72, color: '#EA580C', level: '6–7', watt: '1200–1400W', temp: '160–180°C', tip: 'Sôi đều, tránh trào bọt' },
            { stage: '3. Ốp la trứng (viền giòn)', intensity: 52, color: '#D97706', level: '5', watt: '800–1000W', temp: '140–160°C', tip: 'Lau khô nồi, chiên 40 giây' },
            { stage: '4. Ốp la trứng (hấp nắp)', intensity: 18, color: '#0284C7', level: '1–2', watt: '200–400W', temp: '60–80°C', tip: 'Nhỏ 1 thìa nước, đậy nắp 50 giây' },
            { stage: '5. Áp chảo xúc xích', intensity: 52, color: '#D97706', level: '5', watt: '800–1000W', temp: '140–160°C', tip: 'Dùng luôn dầu chiên trứng' },
            { stage: '6. Xào thịt xém thơm', intensity: 82, color: '#DC2626', level: '7–8', watt: '1400–1600W', temp: '180–200°C', tip: 'Dàn mỏng 30 giây rồi đảo tơi' },
            { stage: '7. Phi tỏi + bơ, nấu sốt', intensity: 36, color: '#E8961E', level: '3–4', watt: '500–800W', temp: '100–120°C', tip: 'Nhấc nồi 10 giây hạ nhiệt trước' },
            { stage: '8. Đảo mì thấm sốt', intensity: 48, color: '#D97706', level: '4–5', watt: '800–1000W', temp: '120–140°C', tip: 'Đảo liên tục 1 phút' },
            { stage: '9. Trộn bột phô mai lắc', intensity: 0, color: '#16A34A', level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', tip: 'Chờ 15 giây rồi trộn nhiệt dư' }
          ],
          rescueCases: COMMON_PASTA_RESCUE
        },

        // --- RECIPE 2: KOREAN ROSE ---
        {
          id: 'rose-korean',
          kcal: 640,
          costVnd: 38000,
          title: 'Mì Ý Sốt Kem Rosé Kiểu Hàn (Bột Phô Mai Lắc)',
          shortTitle: 'Mì Ý Sốt Rosé Hàn',
          category: 'pasta',
          timeMin: 20,
          difficulty: 'Rất dễ',
          flavor: 'Béo mịn, cay dịu',
          hasSpiceControl: true,
          image: './images/rose-korean.webp',
          requiredPantry: ['pasta', 'tomato', 'cheese', 'milk'],
          optionalPantry: ['sausage', 'butter'],
          heroDesc: 'Sốt màu hồng cam mịn mượt y hệt quán Hàn: sữa tươi không đường hòa quyện sốt cà chua, bơ lạt và bột phô mai lắc thơm nức.',
          onePotLogic: '<strong>Luộc mì trước</strong> → <strong>Lau khô nồi</strong> → <strong>Áp chảo nhanh xúc xích (nếu có) &amp; phi tỏi bơ</strong> → <strong>Đun nhỏ lửa sữa + sốt cà chua</strong> → <strong>Tắt bếp nhũ hóa bột phô mai lắc</strong>.',
          goldenTip: 'Sữa tươi rất dễ bị tách nước khi sôi bùng ở công suất cao: luôn giữ mức 2–3 (400–600W) lúc đun sốt Rosé và tắt bếp hẳn mới cho bột phô mai lắc.',
          ingredientGroups: [
            {
              group: 'Nguyên liệu chính tạo sốt Rosé', icon: 'utensils',
              items: [
                { id: 'pasta', name: 'Mì Ý (Spaghetti)', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Luộc ít hơn bao bì 1,5 phút.' },
                { id: 'milk', name: 'Sữa tươi không đường', baseQty: 120, unit: 'ml', badge: 'Bắt buộc', note: 'Khoảng nửa hộp nhỏ; dùng không đường để không bị ngọt gắt.' },
                { id: 'tomato_sauce', name: 'Sốt cà chua', baseQty: 2.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Kết hợp sữa tạo màu hồng cam Rosé cực đẹp.' },
                { id: 'cheese_powder', name: 'Bột phô mai lắc', baseQty: 2.5, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: 'Chia 2 muỗng trộn sốt, 0,5 muỗng rắc mặt.' }
              ]
            },
            {
              group: 'Topping & Gia vị', icon: 'flame',
              items: [
                { id: 'sausage', name: 'Xúc xích (hoặc thịt xông khói)', baseQty: 1, unit: 'cây lớn', badge: 'Nên có', note: 'Thái lát xéo áp chảo cho thơm béo.' },
                { id: 'butter', name: 'Bơ lạt', baseQty: 1, unit: 'muỗng canh', badge: 'Nên có', note: 'Giúp sốt Rosé sánh mịn và bóng đẹp.' },
                { id: 'chili', name: 'Tương ớt (hoặc ớt bột Hàn)', baseQty: 0.5, unit: 'muỗng canh', isSpice: true, badge: 'Nên có', note: 'Tạo độ cay nhẹ giúp ăn không bị ngấy.' },
                { id: 'garlic', name: 'Tỏi băm vừa', baseQty: 2, unit: 'tép', badge: 'Nên có', note: 'Phi thơm nhẹ trong bơ.' },
                { id: 'salt', name: 'Muối (chỉ luộc mì)', isWaterMatched: true, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: '1 muỗng cà phê / 1 lít nước luộc mì.' },
                { id: 'pepper', name: 'Tiêu đen xay & dầu ăn', baseQty: 0.5, unit: 'muỗng cà phê tiêu', badge: 'Nên có', note: 'Thêm 1/2 muỗng cà phê dầu để xóc mì chống dính.' }
              ]
            }
          ],
          buildSteps: (n, spice) => {
            const w = getBoilingWaterLiters(n);
            return [
              {
                id: 1, shortName: 'Luộc mì', title: 'Luộc mì Ý & giữ lại ít nước luộc', durationLabel: '8 phút',
                heat: { level: 'Đun sôi: Mức 9 → Luộc: Mức 6–7', watt: 'Đun sôi: 1800–2000W → Luộc: 1200–1400W', temp: 'Đun sôi: 220–240°C → Luộc: 160–180°C', ledCount: 7, color: '#EA580C', tag: 'Cao → Vừa cao' },
                timers: [{ id: 'rs-pasta', label: 'Luộc mì al dente (7p30)', seconds: 450 }],
                instructions: [
                  `Đun sôi <strong>${formatQty(w)} lít nước</strong> + <strong>${formatQty(w)} muỗng cà phê muối</strong>, luộc <strong>${formatQty(100 * n)}g mì Ý</strong> ít hơn bao bì 1,5 phút.`,
                  `Múc giữ <strong>${formatQty(50 * n)}ml nước luộc mì</strong>. Vớt mì ra đĩa, xóc <strong>${formatQty(0.5 * n)} muỗng cà phê dầu ăn</strong> cho tơi, rồi lau khô nồi.`
                ],
                warning: 'Lau khô lòng nồi trước khi cho bơ để không bị bắn.'
              },
              {
                id: 2, shortName: 'Xúc xích & Tỏi', title: 'Áp chảo xúc xích & phi thơm tỏi bơ', durationLabel: '3 phút',
                heat: { level: 'Xúc xích: Mức 5 → Tỏi bơ: Mức 3', watt: 'Xúc xích: 800–1000W → Tỏi bơ: 400–600W', temp: 'Xúc xích: 140–160°C → Tỏi bơ: 90–110°C', ledCount: 4, color: '#D97706', tag: 'Vừa → Nhỏ' },
                timers: [{ id: 'rs-saus', label: 'Áp chảo xúc xích (2 phút)', seconds: 120 }],
                instructions: [
                  `Áp chảo <strong>${n} cây xúc xích</strong> thái lát với chút dầu 2 phút cho cạnh xém vàng (nếu không dùng xúc xích, bỏ qua bước này).`,
                  `Hạ mức nhỏ, cho <strong>${formatQty(n)} muỗng canh bơ lạt</strong> và <strong>${formatQty(2 * n)} tép tỏi băm</strong> đảo 15 giây đến khi dậy mùi thơm.`
                ],
                warning: 'Không để bơ chuyển màu nâu đen vì sẽ làm hỏng màu hồng cam đẹp của sốt Rosé.'
              },
              {
                id: 3, shortName: 'Nấu sốt Rosé', title: 'Đun nhỏ lửa sữa tươi + sốt cà chua', durationLabel: '4 phút',
                heat: { level: 'Mức 2–3', watt: '400–600W', temp: '80–100°C', ledCount: 3, color: '#E8961E', tag: 'Nhiệt nhỏ' },
                timers: [{ id: 'rs-simmer', label: 'Đun liu riu sốt Rosé (3 phút)', seconds: 180 }],
                instructions: [
                  `Cho <strong>${formatQty(2.5 * n)} muỗng canh sốt cà chua</strong> + <strong>${formatQty(0.5 * n * getSpiceMultiplier(spice))} muỗng canh tương ớt</strong> (${getSpiceLabel(spice).toLowerCase()}) vào đảo đều 30 giây.`,
                  `Rót từ từ <strong>${formatQty(120 * n)}ml sữa tươi không đường</strong> vào khuấy nhẹ tay, đun liu riu 2–3 phút cho sốt hơi sánh lại thành màu hồng cam mịn.`
                ],
                warning: 'Tuyệt đối không bật quá 600W khi đã đổ sữa kẻo sữa sôi trào hoặc tách vón lợn cợn.'
              },
              {
                id: 4, shortName: 'Trộn bột phô mai', title: 'Đảo mì & tắt bếp nhũ hóa bột phô mai lắc', durationLabel: '2 phút',
                heat: { level: 'Đảo mì: Mức 3 → Trộn bột: TẮT (0)', watt: 'Đảo mì: 500W → Trộn bột: 0W', temp: 'Đảo mì: 100°C → Trộn bột: Nhiệt dư', ledCount: 0, isOffHighlight: true, color: '#16A34A', tag: 'Nhỏ → Tắt bếp' },
                timers: [{ id: 'rs-toss', label: 'Đảo mì thấm kem (1 phút)', seconds: 60 }],
                instructions: [
                  `Cho <strong>${formatQty(100 * n)}g mì</strong> vào nồi sốt Rosé, đảo đều 1 phút ở mức nhỏ cho sợi mì áo đều kem (thêm 1–2 muỗng nước luộc mì nếu quá đặc).`,
                  `<strong>Tắt bếp hoàn toàn (0W)</strong>, cho <strong>${formatQty(2 * n)} muỗng cà phê bột phô mai lắc</strong> vào đảo nhanh tay đến khi tan mịn mượt.`,
                  `Trút ra đĩa, rắc nốt <strong>${formatQty(0.5 * n)} muỗng cà phê bột phô mai</strong> và nhiều tiêu đen xay lên trên.`
                ],
                warning: 'Sốt Rosé sẽ hơi đặc lại khi nguội, nên lúc tắt bếp hãy để sốt còn hơi lỏng mượt một chút là vừa đẹp.'
              }
            ];
          },
          inductionRows: [
            { stage: '1. Đun sôi nước luộc mì', intensity: 100, color: '#DC2626', level: '9 (Booster)', watt: '1800–2000W', temp: '220–240°C', tip: 'Đậy nắp cho sôi nhanh' },
            { stage: '2. Luộc mì (đã thả mì)', intensity: 72, color: '#EA580C', level: '6–7', watt: '1200–1400W', temp: '160–180°C', tip: 'Giữ sôi đều 7,5 phút' },
            { stage: '3. Áp chảo xúc xích', intensity: 52, color: '#D97706', level: '5', watt: '800–1000W', temp: '140–160°C', tip: 'Chiên xém 2 phút cho thơm' },
            { stage: '4. Phi bơ tỏi & đun sữa Rosé', intensity: 28, color: '#E8961E', level: '2–3', watt: '400–600W', temp: '80–100°C', tip: 'Sôi lăn tăn nhẹ, tránh tách sữa' },
            { stage: '5. Trộn bột phô mai lắc', intensity: 0, color: '#16A34A', level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', tip: 'Đảo nhanh bằng nhiệt dư cho mịn' }
          ],
          rescueCases: [
            {
              id: 'split', label: 'Sốt bị tách dầu/lợn cợn', icon: 'droplets',
              cause: 'Đun sữa tươi ở mức nhiệt quá cao (>800W) khiến protein sữa kết tủa nhẹ.',
              fixes: [
                '<strong>Tắt bếp ngay</strong>, thêm 2 muỗng canh nước luộc mì ấm (hoặc sữa lạnh) và khuấy tròn thật nhanh tay để nhũ hóa mịn trở lại.'
              ],
              dont: 'Không tiếp tục đun sôi mạnh vì sốt sẽ càng tách dầu nặng hơn.'
            },
            ...COMMON_PASTA_RESCUE.slice(0, 3)
          ]
        },

        // --- RECIPE 3: JAPANESE NAPOLITAN ---
        {
          id: 'napolitan',
          kcal: 560,
          costVnd: 32000,
          title: 'Mì Ý Xúc Xích Kiểu Nhật (Spaghetti Napolitan)',
          shortTitle: 'Mì Ý Napolitan Nhật',
          category: 'pasta',
          timeMin: 20,
          difficulty: 'Rất dễ',
          flavor: 'Đậm ngọt, thơm bơ',
          hasSpiceControl: false,
          image: './images/napolitan.webp',
          requiredPantry: ['pasta', 'tomato', 'cheese', 'sausage'],
          optionalPantry: ['veggies', 'butter'],
          heroDesc: 'Sợi mì xào săn thơm lừng mùi bơ và sốt cà chua áp chảo kiểu quán cà phê Nhật Bản, cực hợp vị mặn ngọt của bột phô mai lắc.',
          onePotLogic: '<strong>Luộc mì trước</strong> → <strong>Lau khô nồi</strong> → <strong>Xào xúc xích + hành tây + ớt chuông</strong> → <strong>Xào cháy cạnh sốt cà chua cho thơm</strong> → <strong>Đảo mì + tắt bếp rắc bột phô mai</strong>.',
          goldenTip: 'Bí quyết chuẩn Nhật là xào riêng sốt cà chua ở khoảng trống đáy nồi 40 giây cho bay bớt mùi chua gắt, sau đó mới đảo mì vào xào săn.',
          ingredientGroups: [
            {
              group: 'Nguyên liệu chính', icon: 'utensils',
              items: [
                { id: 'pasta', name: 'Mì Ý (Spaghetti)', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Kiểu Nhật thích sợi hơi mềm dẻo hơn kiểu Ý một chút.' },
                { id: 'sausage', name: 'Xúc xích', baseQty: 1.5, unit: 'cây lớn', badge: 'Bắt buộc', note: 'Thái lát xéo dày 0,5cm.' },
                { id: 'tomato_sauce', name: 'Sốt cà chua (hoặc pha tương cà)', baseQty: 3.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Sốt đậm giúp sợi mì lên màu cam đỏ bóng đẹp.' },
                { id: 'cheese_powder', name: 'Bột phô mai lắc', baseQty: 2, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: 'Rắc sau khi tắt bếp để giữ trọn mùi thơm.' }
              ]
            },
            {
              group: 'Rau củ & Gia vị tạo hương Nhật', icon: 'flame',
              items: [
                { id: 'onion', name: 'Hành tây thái múi cau mỏng', baseQty: 0.25, unit: 'củ', badge: 'Nên có', note: 'Xào thơm tạo vị ngọt thanh tự nhiên.' },
                { id: 'bellpepper', name: 'Ớt chuông xanh / đỏ thái sợi', baseQty: 0.25, unit: 'quả', badge: 'Nên có', note: 'Tạo độ giòn và màu sắc bắt mắt chuẩn Napolitan.' },
                { id: 'butter', name: 'Bơ lạt', baseQty: 1, unit: 'muỗng canh', badge: 'Nên có', note: 'Tạo mùi thơm đặc trưng của quán ăn Nhật.' },
                { id: 'oil', name: 'Dầu ăn', baseQty: 1, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Xào rau củ và xóc chống dính mì.' },
                { id: 'salt', name: 'Muối (chỉ luộc mì)', isWaterMatched: true, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: '1 muỗng cà phê / 1 lít nước.' },
                { id: 'pepper', name: 'Tiêu đen xay', baseQty: 0.5, unit: 'muỗng cà phê', badge: 'Nên có', note: 'Rắc lúc hoàn thiện.' }
              ]
            }
          ],
          buildSteps: (n) => {
            const w = getBoilingWaterLiters(n);
            return [
              {
                id: 1, shortName: 'Luộc mì', title: 'Luộc mì Ý mềm dẻo & lau khô nồi', durationLabel: '9 phút',
                heat: { level: 'Đun sôi: Mức 9 → Luộc: Mức 6–7', watt: 'Đun sôi: 1800–2000W → Luộc: 1200–1400W', temp: 'Đun sôi: 220–240°C → Luộc: 160–180°C', ledCount: 7, color: '#EA580C', tag: 'Cao → Vừa cao' },
                timers: [{ id: 'np-pasta', label: 'Luộc mì (8 phút 30 giây)', seconds: 510 }],
                instructions: [
                  `Luộc <strong>${formatQty(100 * n)}g mì</strong> trong <strong>${formatQty(w)} lít nước</strong> + <strong>${formatQty(w)} muỗng cà phê muối</strong> đúng thời gian trên bao bì để sợi mì mềm dẻo chuẩn Nhật.`,
                  `Giữ lại <strong>${formatQty(60 * n)}ml nước luộc mì</strong>. Vớt mì ra đĩa, xóc <strong>${formatQty(0.5 * n)} muỗng cà phê dầu ăn</strong> và lau khô nồi.`
                ],
                warning: 'Mì Napolitan không cần quá cứng lõi như kiểu Ý — sợi hơi mềm sẽ thấm sốt xào ngon hơn.'
              },
              {
                id: 2, shortName: 'Xào topping', title: 'Áp chảo xúc xích, hành tây & ớt chuông', durationLabel: '3 phút',
                heat: { level: 'Mức 5–6', watt: '1000–1200W', temp: '150–170°C', ledCount: 6, color: '#EA580C', tag: 'Nhiệt vừa cao' },
                timers: [{ id: 'np-veg', label: 'Xào xúc xích & rau củ (2 phút 30)', seconds: 150 }],
                instructions: [
                  `Cho chút dầu ăn vào nồi, xào <strong>${formatQty(1.5 * n)} cây xúc xích</strong> + hành tây thái mỏng 1,5 phút cho xúc xích xém cạnh và hành trong lại.`,
                  `Thêm ớt chuông thái sợi đảo nhanh 30 giây (giữ độ giòn), rồi gạt toàn bộ sang một bên đáy nồi.`
                ],
                warning: 'Không xào ớt chuông quá lâu kẻo bị mềm nhũn và mất màu xanh đẹp.'
              },
              {
                id: 3, shortName: 'Xào sốt cháy cạnh', title: 'Đun thơm sốt cà chua chuẩn Nhật', durationLabel: '2 phút',
                heat: { level: 'Mức 4', watt: '700–800W', temp: '120–130°C', ledCount: 4, color: '#D97706', tag: 'Nhiệt vừa' },
                timers: [{ id: 'np-sauce', label: 'Xào thơm sốt cà chua (45 giây)', seconds: 45 }],
                instructions: [
                  `Đổ <strong>${formatQty(3.5 * n)} muỗng canh sốt cà chua</strong> vào khoảng trống đáy nồi, để yên sôi sủi bọt khoảng <strong>40 giây</strong> cho bay hơi vị chua gắt và dậy mùi thơm ngọt.`,
                  `Thêm <strong>${formatQty(45 * n)}ml nước luộc mì</strong> và <strong>${formatQty(n)} muỗng canh bơ lạt</strong> đảo đều cùng xúc xích và rau củ.`
                ],
                warning: 'Đây là bước tạo mùi đặc trưng của Napolitan — đừng đổ mì vào trước khi sốt sôi thơm.'
              },
              {
                id: 4, shortName: 'Xào mì & Phô mai', title: 'Xào săn sợi mì & tắt bếp rắc bột phô mai', durationLabel: '2 phút',
                heat: { level: 'Xào mì: Mức 5 → Phô mai: TẮT (0)', watt: 'Xào mì: 900–1000W → Phô mai: 0W', temp: 'Xào mì: 140°C → Phô mai: Tắt bếp', ledCount: 0, isOffHighlight: true, color: '#16A34A', tag: 'Vừa → Tắt bếp' },
                timers: [{ id: 'np-toss', label: 'Xào săn sợi mì (1 phút 30)', seconds: 90 }],
                instructions: [
                  `Trút <strong>${formatQty(100 * n)}g mì</strong> vào nồi, đảo đều tay 1,5 phút cho sốt bám dày và sợi mì hơi săn bóng.`,
                  `<strong>Tắt bếp hoàn toàn (0W)</strong>, rắc <strong>${formatQty(1.5 * n)} muỗng cà phê bột phô mai lắc</strong> đảo nhanh, trút ra đĩa rồi rắc nốt <strong>${formatQty(0.5 * n)} muỗng cà phê</strong> lên mặt cùng tiêu đen.`
                ],
                warning: 'Tắt bếp trước khi cho bột phô mai để giữ màu cam tươi và không cháy dính đáy nồi.'
              }
            ];
          },
          inductionRows: [
            { stage: '1. Đun sôi nước luộc mì', intensity: 100, color: '#DC2626', level: '9 (Booster)', watt: '1800–2000W', temp: '220–240°C', tip: 'Đậy nắp cho sôi nhanh' },
            { stage: '2. Luộc mì (đã thả mì)', intensity: 72, color: '#EA580C', level: '6–7', watt: '1200–1400W', temp: '160–180°C', tip: 'Luộc mềm dẻo 8,5 phút' },
            { stage: '3. Xào xúc xích & rau củ', intensity: 60, color: '#EA580C', level: '5–6', watt: '1000–1200W', temp: '150–170°C', tip: 'Đảo nhanh giữ ớt chuông giòn' },
            { stage: '4. Xào thơm sốt cà chua + bơ', intensity: 40, color: '#D97706', level: '4', watt: '700–800W', temp: '120–130°C', tip: 'Để sốt sôi 40 giây cho hết hăng' },
            { stage: '5. Xào săn mì', intensity: 52, color: '#D97706', level: '5', watt: '900–1000W', temp: '140°C', tip: 'Đảo đều 1,5 phút' },
            { stage: '6. Trộn bột phô mai lắc', intensity: 0, color: '#16A34A', level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', tip: 'Trộn bằng nhiệt dư' }
          ],
          rescueCases: COMMON_PASTA_RESCUE
        },

        // --- RECIPE 4: BOLOGNESE ---
        {
          id: 'bolognese',
          kcal: 620,
          costVnd: 45000,
          title: 'Mì Ý Sốt Bò Bằm Bolognese 1 Nồi',
          shortTitle: 'Mì Ý Bò Bằm',
          category: 'pasta',
          timeMin: 28,
          difficulty: 'Trung bình',
          flavor: 'Đậm đà, thơm thịt',
          hasSpiceControl: false,
          image: './images/bolognese.webp',
          requiredPantry: ['pasta', 'tomato', 'cheese', 'meat'],
          optionalPantry: ['veggies', 'butter'],
          heroDesc: 'Sốt thịt bò bằm sánh đặc, ngọt tự nhiên từ hành tây và đậm vị cà chua, hoàn thiện bằng lớp bột phô mai lắc rắc mặt lúc nóng.',
          onePotLogic: '<strong>Luộc mì trước</strong> → <strong>Lau khô nồi</strong> → <strong>Xào xém thịt bò bằm</strong> → <strong>Xào hành tây tỏi &amp; hầm liu riu sốt cà chua 10 phút</strong> → <strong>Rưới sốt lên đĩa mì &amp; rắc bột phô mai lắc</strong>.',
          goldenTip: 'Với Bolognese, hãy nêm sốt thịt nhạt hơn bình thường một chút và CHỈ rắc bột phô mai lắc lên trên đĩa mì lúc ăn (không hầm chung trong nồi sốt) để giữ trọn mùi bò bằm.',
          ingredientGroups: [
            {
              group: 'Nguyên liệu chính', icon: 'utensils',
              items: [
                { id: 'pasta', name: 'Mì Ý (Spaghetti)', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Luộc al dente ít hơn bao bì 1 phút.' },
                { id: 'meat', name: 'Thịt bò bằm (hoặc pha bò-heo)', baseQty: 120, unit: 'g', badge: 'Bắt buộc', note: 'Ướp chút tiêu và dầu ăn, KHÔNG ướp muối.' },
                { id: 'tomato_sauce', name: 'Sốt cà chua', baseQty: 4, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Lượng sốt nhiều để hầm đặc sánh.' },
                { id: 'cheese_powder', name: 'Bột phô mai lắc', baseQty: 1.5, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: 'Chỉ rắc lên mặt đĩa mì nóng khi ăn.' }
              ]
            },
            {
              group: 'Rau thơm & Gia vị', icon: 'flame',
              items: [
                { id: 'onion', name: 'Hành tây thái hạt lựu nhỏ', baseQty: 0.25, unit: 'củ', badge: 'Nên có', note: 'Bí quyết tạo vị ngọt sâu cho sốt Bolognese.' },
                { id: 'garlic', name: 'Tỏi băm vừa', baseQty: 2, unit: 'tép', badge: 'Nên có', note: 'Phi thơm cùng hành tây.' },
                { id: 'oil', name: 'Dầu ăn', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Xào thịt và xóc mì chống dính.' },
                { id: 'butter', name: 'Bơ lạt', baseQty: 0.5, unit: 'muỗng canh', badge: 'Nên có', note: 'Đảo cuối cùng giúp sốt bóng mượt.' },
                { id: 'salt', name: 'Muối (chỉ luộc mì)', isWaterMatched: true, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: '1 muỗng cà phê / 1 lít nước.' },
                { id: 'pepper', name: 'Tiêu đen xay', baseQty: 0.5, unit: 'muỗng cà phê', badge: 'Nên có', note: 'Tăng hương thơm cho thịt bò.' }
              ]
            }
          ],
          buildSteps: (n) => {
            const w = getBoilingWaterLiters(n);
            return [
              {
                id: 1, shortName: 'Luộc mì', title: 'Luộc mì Ý, giữ nước luộc & lau khô nồi', durationLabel: '8 phút',
                heat: { level: 'Đun sôi: Mức 9 → Luộc: Mức 6–7', watt: 'Đun sôi: 1800–2000W → Luộc: 1200–1400W', temp: 'Đun sôi: 220–240°C → Luộc: 160–180°C', ledCount: 7, color: '#EA580C', tag: 'Cao → Vừa cao' },
                timers: [{ id: 'bg-pasta', label: 'Luộc mì (8 phút)', seconds: 480 }],
                instructions: [
                  `Luộc <strong>${formatQty(100 * n)}g mì</strong> trong <strong>${formatQty(w)} lít nước</strong> + <strong>${formatQty(w)} muỗng cà phê muối</strong> ít hơn bao bì 1 phút.`,
                  `Múc giữ <strong>${formatQty(100 * n)}ml nước luộc mì</strong>. Vớt mì ra đĩa sâu lòng, xóc <strong>${formatQty(0.5 * n)} muỗng cà phê dầu ăn</strong> và lau khô lòng nồi.`
                ],
                warning: 'Đậy hờ đĩa mì bằng tô/nắp để giữ ấm trong lúc hầm sốt bò.'
              },
              {
                id: 2, shortName: 'Xào bò xém', title: 'Xào xém thịt bò bằm không ra nước', durationLabel: '4 phút',
                heat: { level: 'Mức 7–8', watt: '1400–1600W', temp: '180–200°C', ledCount: 8, color: '#DC2626', tag: 'Nhiệt cao' },
                timers: [{ id: 'bg-sear', label: 'Dàn thịt xém đáy (45 giây)', seconds: 45 }],
                instructions: [
                  `Làm nóng nồi với 1 muỗng canh dầu ăn 25 giây, trút <strong>${formatQty(120 * n)}g thịt bò bằm</strong> dàn mỏng đáy nồi, <strong>để yên 45 giây</strong> cho mặt dưới xém thơm.`,
                  `Đảo tơi nhanh tay 2 phút đến khi thịt săn vàng đều.`
                ],
                warning: 'Không đảo ngay khi mới cho thịt vào kẻo thịt tiết nước, ăn sẽ bị khô bã.'
              },
              {
                id: 3, shortName: 'Hầm sốt bò', title: 'Xào hành tỏi & hầm liu riu sốt Bolognese', durationLabel: '10 phút',
                heat: { level: 'Xào hành: Mức 4 → Hầm: Mức 2–3', watt: 'Xào hành: 700W → Hầm: 400–500W', temp: 'Xào hành: 120°C → Hầm: 90–100°C', ledCount: 3, color: '#D97706', tag: 'Vừa → Liu riu' },
                timers: [{ id: 'bg-simmer', label: 'Hầm sốt liu riu (8 phút)', seconds: 480 }],
                instructions: [
                  `Hạ mức vừa, thêm hành tây hạt lựu và tỏi băm đảo cùng thịt 2 phút cho hành mềm ngọt.`,
                  `Cho <strong>${formatQty(4 * n)} muỗng canh sốt cà chua</strong> + <strong>${formatQty(80 * n)}ml nước luộc mì</strong>, hạ nhỏ lửa (400–500W) <strong>đậy nắp hé hầm liu riu 8 phút</strong> (thỉnh thoảng khuấy) đến khi sốt sánh đặc.`
                ],
                warning: 'Đậy nắp hé khi hầm để sốt không bắn bẩn mặt bếp từ và không cạn quá nhanh.'
              },
              {
                id: 4, shortName: 'Hoàn thiện', title: 'Đảo bơ bóng sốt, rưới lên mì & rắc phô mai', durationLabel: '2 phút',
                heat: { level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Nhiệt dư', ledCount: 0, isOffHighlight: true, color: '#16A34A', tag: 'Tắt bếp' },
                timers: [],
                instructions: [
                  `<strong>Tắt bếp (0W)</strong>, cho <strong>${formatQty(0.5 * n)} muỗng canh bơ lạt</strong> vào nồi sốt đảo tan cho mặt sốt bóng đẹp, rắc tiêu đen.`,
                  `Múc sốt bò bằm rưới đầy lên đĩa mì nóng, cuối cùng rắc <strong>${formatQty(1.5 * n)} muỗng cà phê bột phô mai lắc</strong> lên trên cùng rồi thưởng thức.`
                ],
                warning: 'Không nấu bột phô mai lắc chung lúc hầm bò — chỉ rắc trên mặt để giữ rõ hai tầng vị bò bằm và phô mai.'
              }
            ];
          },
          inductionRows: [
            { stage: '1. Đun sôi nước luộc mì', intensity: 100, color: '#DC2626', level: '9 (Booster)', watt: '1800–2000W', temp: '220–240°C', tip: 'Đậy nắp cho sôi nhanh' },
            { stage: '2. Luộc mì (đã thả mì)', intensity: 72, color: '#EA580C', level: '6–7', watt: '1200–1400W', temp: '160–180°C', tip: 'Luộc 8 phút' },
            { stage: '3. Xào xém thịt bò bằm', intensity: 82, color: '#DC2626', level: '7–8', watt: '1400–1600W', temp: '180–200°C', tip: 'Dàn mỏng 45 giây không đảo' },
            { stage: '4. Xào hành tây & tỏi', intensity: 42, color: '#D97706', level: '4', watt: '700–800W', temp: '120°C', tip: 'Xào thơm 2 phút' },
            { stage: '5. Hầm liu riu sốt Bolognese', intensity: 26, color: '#E8961E', level: '2–3', watt: '400–500W', temp: '90–100°C', tip: 'Đậy nắp hé hầm 8 phút' },
            { stage: '6. Đảo bơ & rắc phô mai', intensity: 0, color: '#16A34A', level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', tip: 'Rắc phô mai lắc lên mặt đĩa' }
          ],
          rescueCases: COMMON_PASTA_RESCUE
        },

        // --- RECIPE 5: MINIMALIST POMODORO ---
        {
          id: 'pomodoro',
          kcal: 470,
          costVnd: 22000,
          title: 'Mì Ý Pomodoro Tỏi Bơ Tối Giản 15 Phút',
          shortTitle: 'Pomodoro 15 Phút',
          category: 'pasta',
          timeMin: 15,
          difficulty: 'Rất dễ',
          flavor: 'Chua thanh, thơm tỏi bơ',
          hasSpiceControl: false,
          image: './images/pomodoro.webp',
          requiredPantry: ['pasta', 'tomato', 'cheese'],
          optionalPantry: ['butter'],
          heroDesc: 'Phiên bản siêu tốc chỉ cần đúng 3 nguyên liệu bạn đang có (mì Ý, sốt cà chua, bột phô mai lắc) cộng thêm tỏi bơ là tròn vị.',
          onePotLogic: '<strong>Luộc mì trước</strong> → <strong>Đổ bỏ nước thừa (giữ 80ml)</strong> → <strong>Phi tỏi bơ &amp; xào sốt cà chua ngay trong nồi</strong> → <strong>Đảo mì &amp; tắt bếp nhũ hóa bột phô mai</strong>.',
          goldenTip: 'Vì không có thịt hay sữa, hãy dùng một chút bơ lạt (hoặc dầu ăn + tiêu đen) và nước luộc mì để tạo cầu nối mềm mượt giữa vị chua cà chua và vị ngọt mặn của bột phô mai lắc.',
          ingredientGroups: [
            {
              group: '3 nguyên liệu bạn đã có', icon: 'utensils',
              items: [
                { id: 'pasta', name: 'Mì Ý (Spaghetti)', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Luộc ít hơn bao bì 1,5 phút.' },
                { id: 'tomato_sauce', name: 'Sốt cà chua', baseQty: 3.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Tăng lượng sốt nhẹ để áo đều sợi mì.' },
                { id: 'cheese_powder', name: 'Bột phô mai lắc', baseQty: 1.5, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: '1 muỗng trộn sốt khi tắt bếp, 0,5 muỗng rắc mặt.' }
              ]
            },
            {
              group: 'Gia vị bếp tối giản', icon: 'flame',
              items: [
                { id: 'garlic', name: 'Tỏi tươi băm vừa', baseQty: 3, unit: 'tép', badge: 'Nên có', note: 'Tỏi nhiều một chút giúp món tối giản cực kỳ dậy mùi.' },
                { id: 'butter', name: 'Bơ lạt (hoặc dầu ăn)', baseQty: 1, unit: 'muỗng canh', badge: 'Nên có', note: 'Làm mượt sốt cà chua và bột phô mai.' },
                { id: 'salt', name: 'Muối (chỉ luộc mì)', isWaterMatched: true, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: '1 muỗng cà phê / 1 lít nước.' },
                { id: 'pepper', name: 'Tiêu đen xay', baseQty: 0.5, unit: 'muỗng cà phê', badge: 'Nên có', note: 'Cắt vị ngọt nhẹ của bột phô mai lắc.' }
              ]
            }
          ],
          buildSteps: (n) => {
            const w = getBoilingWaterLiters(n);
            return [
              {
                id: 1, shortName: 'Luộc mì', title: 'Luộc mì Ý & giữ lại nước luộc mì', durationLabel: '8 phút',
                heat: { level: 'Đun sôi: Mức 9 → Luộc: Mức 6–7', watt: 'Đun sôi: 1800–2000W → Luộc: 1200–1400W', temp: 'Đun sôi: 220–240°C → Luộc: 160–180°C', ledCount: 7, color: '#EA580C', tag: 'Cao → Vừa cao' },
                timers: [{ id: 'pm-pasta', label: 'Luộc mì al dente (7p30)', seconds: 450 }],
                instructions: [
                  `Đun sôi <strong>${formatQty(w)} lít nước</strong> + <strong>${formatQty(w)} muỗng cà phê muối</strong>, luộc <strong>${formatQty(100 * n)}g mì Ý</strong> ít hơn bao bì 1,5 phút.`,
                  `Múc giữ <strong>${formatQty(80 * n)}ml nước luộc mì</strong>. Vớt mì ra đĩa, đổ nước thừa và lau khô lòng nồi.`
                ],
                warning: 'Vì bước nấu sốt chỉ mất 2 phút, bạn không nhất thiết phải xóc dầu vào mì sau khi vớt.'
              },
              {
                id: 2, shortName: 'Sốt tỏi bơ', title: 'Phi thơm tỏi bơ & xào sốt cà chua', durationLabel: '3 phút',
                heat: { level: 'Mức 3–4', watt: '500–800W', temp: '100–120°C', ledCount: 4, color: '#D97706', tag: 'Nhiệt nhỏ vừa' },
                timers: [{ id: 'pm-sauce', label: 'Đun sôi nhẹ sốt (2 phút)', seconds: 120 }],
                instructions: [
                  `Cho <strong>${formatQty(0.5 * n)} muỗng canh bơ lạt</strong> (hoặc dầu ăn) và <strong>${formatQty(3 * n)} tép tỏi băm</strong> vào nồi ở mức nhỏ vừa, phi 20 giây cho thơm vàng.`,
                  `Đổ <strong>${formatQty(3.5 * n)} muỗng canh sốt cà chua</strong> + <strong>${formatQty(50 * n)}ml nước luộc mì</strong> đun liu riu 2 phút đến khi sốt bóng sánh.`
                ],
                warning: 'Giữ mức 500–800W để tỏi thơm vàng đẹp, không bị cháy đắng.'
              },
              {
                id: 3, shortName: 'Trộn phô mai', title: 'Đảo mì & tắt bếp nhũ hóa bột phô mai', durationLabel: '2 phút',
                heat: { level: 'Đảo mì: Mức 4 → Trộn bột: TẮT (0)', watt: 'Đảo mì: 800W → Trộn bột: 0W', temp: 'Đảo mì: 120°C → Trộn bột: Nhiệt dư', ledCount: 0, isOffHighlight: true, color: '#16A34A', tag: 'Vừa → Tắt bếp' },
                timers: [{ id: 'pm-toss', label: 'Đảo mì thấm sốt (1 phút)', seconds: 60 }],
                instructions: [
                  `Cho <strong>${formatQty(100 * n)}g mì</strong> vào đảo đều 1 phút cho sợi mì hút sốt chín hoàn hảo.`,
                  `<strong>Tắt bếp (0W), chờ 10 giây</strong>. Cho <strong>${formatQty(0.5 * n)} muỗng canh bơ còn lại</strong> + <strong>${formatQty(n)} muỗng cà phê bột phô mai lắc</strong> + chút nước luộc mì đảo bóng mượt.`,
                  `Trút ra đĩa, rắc nốt <strong>${formatQty(0.5 * n)} muỗng cà phê bột phô mai</strong> và tiêu đen xay.`
                ],
                warning: 'Thêm vài lát ớt tươi hoặc chút tương ớt nếu bạn muốn cắt vị ngọt tốt hơn.'
              }
            ];
          },
          inductionRows: [
            { stage: '1. Đun sôi nước luộc mì', intensity: 100, color: '#DC2626', level: '9 (Booster)', watt: '1800–2000W', temp: '220–240°C', tip: 'Đậy nắp cho sôi nhanh' },
            { stage: '2. Luộc mì (đã thả mì)', intensity: 72, color: '#EA580C', level: '6–7', watt: '1200–1400W', temp: '160–180°C', tip: 'Luộc 7,5 phút al dente' },
            { stage: '3. Phi tỏi bơ & nấu sốt', intensity: 36, color: '#E8961E', level: '3–4', watt: '500–800W', temp: '100–120°C', tip: 'Phi tỏi thơm vàng, đun sốt 2 phút' },
            { stage: '4. Đảo mì thấm sốt', intensity: 45, color: '#D97706', level: '4', watt: '800W', temp: '120°C', tip: 'Đảo 1 phút' },
            { stage: '5. Trộn bột phô mai lắc', intensity: 0, color: '#16A34A', level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', tip: 'Nhũ hóa cùng bơ và nhiệt dư' }
          ],
          rescueCases: COMMON_PASTA_RESCUE
        },

        // --- RECIPE 6: CHEESE POWDER FRIED RICE ---
        {
          id: 'fried-rice',
          kcal: 590,
          costVnd: 28000,
          title: 'Cơm Chiên Trứng Xúc Xích Bột Phô Mai Lắc 1 Nồi',
          shortTitle: 'Cơm Chiên Phô Mai',
          category: 'rice',
          timeMin: 15,
          difficulty: 'Rất dễ',
          flavor: 'Hạt tơi, thơm béo',
          hasSpiceControl: false,
          image: './images/fried-rice.webp',
          requiredPantry: ['rice', 'egg', 'sausage', 'cheese'],
          optionalPantry: ['butter', 'tomato'],
          heroDesc: 'Món đổi gió siêu nhanh trong 15 phút: hạt cơm tơi vàng áo trứng, xúc xích áp chảo xém cạnh và lớp bột phô mai lắc thơm lừng.',
          onePotLogic: '<strong>Trộn 1/2 lòng đỏ trứng vào cơm nguội trước</strong> (hạt cơm vàng tơi không bết) → <strong>Áp chảo xúc xích</strong> → <strong>Đảo trứng &amp; chiên cơm lửa cao trong đúng 1 nồi</strong> → <strong>Tắt bếp trộn bơ + bột phô mai lắc</strong>.',
          goldenTip: 'Nêm cơm thật nhạt (chỉ vài giọt nước tương hoặc không cần muối) vì xúc xích và bột phô mai lắc đã rất đậm đà. Luôn tắt bếp rồi mới rắc bột phô mai lắc kẻo cháy dính đáy nồi.',
          ingredientGroups: [
            {
              group: 'Nguyên liệu chính', icon: 'utensils',
              items: [
                { id: 'rice', name: 'Cơm nguội (để tủ lạnh càng tơi)', baseQty: 1, unit: 'chén đầy (~200g)', badge: 'Bắt buộc', note: 'Đánh tơi cơm trước khi nấu.' },
                { id: 'egg', name: 'Trứng gà', baseQty: 1, unit: 'quả', badge: 'Bắt buộc', note: 'Đánh tan nhẹ, trộn 1/2 vào cơm nguội để hạt cơm vàng óng.' },
                { id: 'sausage', name: 'Xúc xích', baseQty: 1, unit: 'cây lớn', badge: 'Bắt buộc', note: 'Thái lát xéo hoặc hạt lựu.' },
                { id: 'cheese_powder', name: 'Bột phô mai lắc', baseQty: 2, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: '1,5 muỗng trộn khi tắt bếp, 0,5 muỗng rắc mặt.' }
              ]
            },
            {
              group: 'Gia vị bếp', icon: 'flame',
              items: [
                { id: 'oil', name: 'Dầu ăn', baseQty: 1, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Áp chảo xúc xích và chiên cơm.' },
                { id: 'garlic', name: 'Tỏi băm vừa', baseQty: 2, unit: 'tép', badge: 'Nên có', note: 'Phi thơm dậy mùi cơm chiên.' },
                { id: 'butter', name: 'Bơ lạt', baseQty: 0.5, unit: 'muỗng canh', badge: 'Nên có', note: 'Đảo lúc tắt bếp cho cơm thơm mùi bơ phô mai.' },
                { id: 'pepper', name: 'Tiêu đen xay & hành lá', baseQty: 0.5, unit: 'muỗng cà phê tiêu', badge: 'Nên có', note: 'Rắc cuối cùng cho thơm.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Trộn cơm', title: 'Đánh tơi cơm nguội với một phần trứng', durationLabel: '3 phút',
              heat: { level: 'Chưa bật bếp', watt: '0W (Chưa bật)', temp: 'Nhiệt phòng', ledCount: 0, color: '#64748B', tag: 'Chuẩn bị' },
              timers: [],
              instructions: [
                `Đánh tan <strong>${n} quả trứng gà</strong>. Cho 1/2 lượng trứng vào trộn đều với <strong>${n} chén cơm nguội</strong> — bí quyết giúp hạt cơm chiên lên vàng ươm, tơi rời không bị dính nồi.`,
                `Thái xúc xích lát xéo hoặc hạt lựu, băm sẵn tỏi.`
              ],
              warning: 'Không nêm muối hay hạt nêm vào cơm lúc này để tránh bị mặn sau khi trộn bột phô mai lắc.'
            },
            {
              id: 2, shortName: 'Xúc xích', title: 'Áp chảo xúc xích xém thơm', durationLabel: '2 phút',
              heat: { level: 'Mức 5', watt: '800–1000W', temp: '140–160°C', ledCount: 5, color: '#D97706', tag: 'Nhiệt vừa' },
              timers: [{ id: 'fr-saus', label: 'Áp chảo xúc xích (2 phút)', seconds: 120 }],
              instructions: [
                `Làm nóng nồi với <strong>${formatQty(n)} muỗng canh dầu ăn</strong> ở mức vừa, áp chảo xúc xích 2 phút cho cạnh vàng thơm rồi gắp ra đĩa nhỏ.`
              ],
              warning: 'Giữ nguyên dầu thơm xúc xích trong nồi để chiên cơm.'
            },
            {
              id: 3, shortName: 'Chiên cơm', title: 'Phi tỏi, đảo phần trứng còn lại & chiên cơm săn hạt', durationLabel: '5 phút',
              heat: { level: 'Phi tỏi: Mức 4 → Chiên cơm: Mức 7', watt: 'Phi tỏi: 700W → Chiên cơm: 1400W', temp: 'Phi tỏi: 120°C → Chiên cơm: 180°C', ledCount: 7, color: '#EA580C', tag: 'Vừa → Cao' },
              timers: [{ id: 'fr-fry', label: 'Đảo cơm săn hạt (4 phút)', seconds: 240 }],
              instructions: [
                `Phi thơm tỏi băm 15 giây ở mức vừa, đổ 1/2 phần trứng còn lại đảo tơi thành vụn trứng vàng.`,
                `Tăng lên mức 7 (1400W), cho cơm đã trộn trứng vào <strong>đảo đều tay 3–4 phút</strong> cho hạt cơm khô ráo, nhảy tanh tách trên đáy nồi, rồi trút xúc xích vào đảo chung 30 giây.`
              ],
              warning: 'Đảo đều tay liên tục trên bếp từ để cơm không bị cháy một điểm ở tâm đáy nồi.'
            },
            {
              id: 4, shortName: 'Trộn phô mai', title: 'Tắt bếp trộn bơ & bột phô mai lắc', durationLabel: '1 phút',
              heat: { level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', ledCount: 0, isOffHighlight: true, color: '#16A34A', tag: 'Tắt bếp hoàn toàn' },
              timers: [],
              instructions: [
                `<strong>Tắt bếp hoàn toàn (0W), chờ 10 giây</strong>.`,
                `Cho <strong>${formatQty(0.5 * n)} muỗng canh bơ lạt</strong> + <strong>${formatQty(1.5 * n)} muỗng cà phê bột phô mai lắc</strong> vào đảo đều để lớp phô mai áo quanh từng hạt cơm nóng.`,
                `Múc ra tô, rắc nốt <strong>${formatQty(0.5 * n)} muỗng cà phê bột phô mai</strong>, tiêu đen và hành lá thái nhỏ. *(Ăn kèm thêm chút sốt cà chua hoặc tương ớt chấm rất bắt vị!)*`
              ],
              warning: 'Nếu cho bột phô mai lắc khi bếp còn đang bật 1400W, bột sẽ cháy đen ngay lập tức.'
            }
          ],
          inductionRows: [
            { stage: '1. Áp chảo xúc xích', intensity: 52, color: '#D97706', level: '5', watt: '800–1000W', temp: '140–160°C', tip: 'Chiên xém 2 phút, giữ lại dầu' },
            { stage: '2. Phi tỏi & đảo trứng', intensity: 40, color: '#E8961E', level: '4', watt: '700W', temp: '120°C', tip: 'Đảo nhanh cho trứng tơi' },
            { stage: '3. Chiên cơm săn hạt', intensity: 76, color: '#EA580C', level: '7', watt: '1400W', temp: '180°C', tip: 'Đảo liên tục 3–4 phút cho hạt tơi' },
            { stage: '4. Trộn bơ & bột phô mai lắc', intensity: 0, color: '#16A34A', level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', tip: 'Chờ 10 giây rồi đảo nhiệt dư' }
          ],
          rescueCases: [
            {
              id: 'mushy', label: 'Cơm bị ướt / dính cục', icon: 'wind',
              cause: 'Dùng cơm mới nấu còn nóng ẩm hoặc đảo ở mức nhiệt quá thấp.',
              fixes: [
                'Dàn mỏng cơm ra khắp đáy nồi ở mức 7 (1400W), để yên 20 giây cho bốc hơi ẩm rồi mới đảo tơi lại — lặp lại 2–3 lần hạt cơm sẽ ráo hẳn.'
              ],
              dont: 'Không đậy nắp nồi khi chiên cơm vì hơi nước sẽ rơi ngược xuống làm cơm nhão.'
            },
            {
              id: 'salty', label: 'Cơm bị mặn / ngọt lợ', icon: 'droplets',
              cause: 'Cho hơi nhiều bột phô mai lắc hoặc nêm thêm muối trước đó.',
              fixes: [
                'Đảo thêm 1 quả trứng hoặc chút cơm trắng nguội vào nồi, rắc nhiều tiêu đen và ăn kèm tương ớt để cân lại vị.'
              ],
              dont: 'Không thêm nước lọc vào cơm chiên.'
            },
            {
              id: 'dry', label: 'Cơm bị khô cứng', icon: 'sparkles',
              cause: 'Cơm nguội để tủ lạnh quá lâu và chiên ít dầu.',
              fixes: [
                'Tắt bếp, thêm 1/2 muỗng canh bơ lạt (hoặc 1 muỗng cà phê dầu ăn) đảo đều lúc cơm còn nóng để hạt cơm mềm bóng trở lại.'
              ],
              dont: 'Không chiên quá lâu ở mức nhiệt cao nhất (>1800W).'
            },
            {
              id: 'burnt', label: 'Bột phô mai bị khét đáy', icon: 'flame',
              cause: 'Rắc bột phô mai lắc khi nồi vẫn còn đang bật bếp quá nóng.',
              fixes: [
                'Múc ngay phần cơm phía trên ra tô (không cạo sát lớp khét dưới đáy), rắc nhẹ chút bột phô mai mới và tiêu đen lên mặt.'
              ],
              dont: 'Không trộn lẫn phần cặn khét dưới đáy lên trên sẽ làm đắng cả tô cơm.'
            }
          ]
        }
,

        // --- RECIPE 7: AGLIO E OLIO SAUSAGE ---
        {
          id: 'aglio-olio',
          kcal: 540,
          costVnd: 30000,
          title: 'Mì Ý Bơ Tỏi Xúc Xích Tiêu Đen (Aglio e Olio)',
          shortTitle: 'Mì Ý Bơ Tỏi Xúc Xích',
          category: 'pasta',
          timeMin: 15,
          difficulty: 'Rất dễ',
          flavor: 'Thơm tỏi bơ, cay tiêu',
          hasSpiceControl: false,
          image: './images/aglio-olio.webp',
          requiredPantry: ['pasta', 'sausage', 'butter'],
          optionalPantry: ['cheese'],
          heroDesc: 'Không cần sốt cà chua! Sợi mì bóng mượt nhũ hóa từ bơ tỏi phi vàng giòn, xúc xích áp chảo và thật nhiều tiêu đen xay thơm nồng.',
          onePotLogic: '<strong>Luộc mì trước</strong> → <strong>Giữ 80ml nước luộc mì &amp; lau khô nồi</strong> → <strong>Áp chảo xúc xích</strong> → <strong>Phi tỏi lát vàng thơm trong bơ</strong> → <strong>Nhũ hóa mì + nước luộc mì bóng mượt</strong>.',
          goldenTip: 'Tỏi thái lát mỏng và phi ở mức nhỏ 3 (500W) cho vàng giòn như snack, tuyệt đối không để cháy nâu sẽ bị đắng.',
          substitutions: [
            'Không có <strong>bơ lạt</strong>: dùng dầu ô liu hoặc dầu ăn thường vẫn rất thơm.',
            'Không có <strong>xúc xích</strong>: thay bằng thịt xông khói, tôm bóc vỏ hoặc nấm đùi gà thái lát.',
            'Thích béo nhẹ: tắt bếp rắc thêm 1/2 muỗng cà phê <strong>bột phô mai lắc</strong> lên mặt.'
          ],
          ingredientGroups: [
            {
              group: 'Nguyên liệu chính', icon: 'utensils',
              items: [
                { id: 'pasta', name: 'Mì Ý (Spaghetti)', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Luộc ít hơn bao bì 1,5 phút.' },
                { id: 'sausage', name: 'Xúc xích', baseQty: 1.5, unit: 'cây lớn', badge: 'Bắt buộc', note: 'Thái lát xéo 0,5cm áp chảo vàng.' },
                { id: 'garlic', name: 'Tỏi tươi thái lát mỏng', baseQty: 4, unit: 'tép', badge: 'Bắt buộc', note: 'Thái lát mỏng đều tay để phi vàng giòn.' },
                { id: 'butter', name: 'Bơ lạt', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Tạo mùi thơm và lớp áo bóng mượt.' }
              ]
            },
            {
              group: 'Gia vị bếp', icon: 'flame',
              items: [
                { id: 'oil', name: 'Dầu ăn (hoặc dầu ô liu)', baseQty: 1, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Giúp bơ không bị cháy khi áp chảo.' },
                { id: 'pepper', name: 'Tiêu đen xay thô', baseQty: 0.75, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: 'Linh hồn tạo vị cay thơm của món.' },
                { id: 'salt', name: 'Muối (chỉ luộc mì)', isWaterMatched: true, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: '1 muỗng cà phê / 1 lít nước.' }
              ]
            }
          ],
          buildSteps: (n) => {
            const w = getBoilingWaterLiters(n);
            return [
              {
                id: 1, shortName: 'Luộc mì', title: 'Luộc mì Ý al dente & giữ nước tinh bột', durationLabel: '8 phút',
                heat: { level: 'Đun sôi: Mức 9 → Luộc: Mức 6–7', watt: 'Đun sôi: 1800–2000W → Luộc: 1200–1400W', temp: 'Đun sôi: 220–240°C → Luộc: 160–180°C', ledCount: 7, color: '#EA580C', tag: 'Cao → Vừa cao' },
                timers: [{ id: 'ao-pasta', label: 'Luộc mì al dente (7p30)', seconds: 450 }],
                instructions: [
                  `Đun sôi <strong>${formatQty(w)} lít nước</strong> + <strong>${formatQty(w)} muỗng cà phê muối</strong>, luộc <strong>${formatQty(100 * n)}g mì</strong> ít hơn bao bì 1,5 phút.`,
                  `Múc giữ <strong>${formatQty(80 * n)}ml nước luộc mì</strong>. Vớt mì ra đĩa và lau khô nồi.`
                ],
                warning: 'Nước luộc mì chứa tinh bột là chìa khóa giúp bơ dầu hòa quyện thành sốt bóng chứ không bị ngấy dầu.'
              },
              {
                id: 2, shortName: 'Xúc xích & Tỏi', title: 'Áp chảo xúc xích & phi tỏi lát vàng giòn', durationLabel: '3 phút',
                heat: { level: 'Xúc xích: Mức 5 → Tỏi bơ: Mức 3', watt: 'Xúc xích: 800–1000W → Tỏi bơ: 500W', temp: 'Xúc xích: 140–160°C → Tỏi bơ: 100°C', ledCount: 4, color: '#D97706', tag: 'Vừa → Nhỏ' },
                timers: [{ id: 'ao-saus', label: 'Áp chảo xúc xích (2 phút)', seconds: 120 }],
                instructions: [
                  `Áp chảo <strong>${formatQty(1.5 * n)} cây xúc xích</strong> với dầu ăn 2 phút cho xém cạnh.`,
                  `Hạ xuống mức nhỏ 3 (500W), cho <strong>${formatQty(1.5 * n)} muỗng canh bơ lạt</strong> và <strong>${formatQty(4 * n)} tép tỏi thái lát</strong> đảo nhẹ 40 giây đến khi viền tỏi vừa ngả vàng thơm.`
                ],
                warning: 'Vừa thấy tỏi ngả vàng nhạt là sang bước 3 ngay vì tỏi tiếp tục chín thêm trong bơ nóng.'
              },
              {
                id: 3, shortName: 'Nhũ hóa mì', title: 'Đảo mì với nước luộc & tiêu đen xay', durationLabel: '2 phút',
                heat: { level: 'Mức 4 → Tắt bếp (0)', watt: '700W → 0W', temp: '120°C → Tắt bếp', ledCount: 4, color: '#16A34A', tag: 'Vừa → Tắt bếp' },
                timers: [{ id: 'ao-toss', label: 'Nhũ hóa mì bóng mượt (1 phút)', seconds: 60 }],
                instructions: [
                  `Cho <strong>${formatQty(100 * n)}g mì</strong> và <strong>${formatQty(60 * n)}ml nước luộc mì</strong> vào nồi, đảo nhanh tay 1 phút cho bơ + nước tinh bột tạo lớp sốt óng mượt.`,
                  `<strong>Tắt bếp (0W)</strong>, rắc <strong>${formatQty(0.75 * n)} muỗng cà phê tiêu đen xay</strong> (và chút ớt khô hoặc bột phô mai nếu thích), trút ra đĩa ăn nóng.`
                ],
                warning: 'Nếu thấy mì hơi khô, châm thêm 1–2 muỗng nước luộc mì nóng đảo đều.'
              }
            ];
          },
          inductionRows: [
            { stage: '1. Đun sôi nước luộc mì', intensity: 100, color: '#DC2626', level: '9 (Booster)', watt: '1800–2000W', temp: '220–240°C', tip: 'Đậy nắp cho sôi nhanh' },
            { stage: '2. Luộc mì (đã thả mì)', intensity: 72, color: '#EA580C', level: '6–7', watt: '1200–1400W', temp: '160–180°C', tip: 'Luộc al dente 7,5 phút' },
            { stage: '3. Áp chảo xúc xích', intensity: 52, color: '#D97706', level: '5', watt: '800–1000W', temp: '140–160°C', tip: 'Chiên xém 2 phút' },
            { stage: '4. Phi tỏi lát với bơ', intensity: 30, color: '#E8961E', level: '3', watt: '500W', temp: '100°C', tip: 'Vàng nhẹ là dừng ngay' },
            { stage: '5. Nhũ hóa mì & tiêu đen', intensity: 40, color: '#16A34A', level: '4 → Tắt (0)', watt: '700W → 0W', temp: '120°C → Tắt', tip: 'Đảo nhanh cùng nước luộc mì' }
          ],
          rescueCases: [
            {
              id: 'burnt-garlic', label: 'Tỏi phi bị cháy đắng', icon: 'flame',
              cause: 'Phi tỏi ở mức lửa trên 1000W quá lâu khiến tỏi chuyển nâu sẫm.',
              fixes: ['Vớt bỏ ngay phần tỏi cháy đắng, tắt bếp, thêm 1 muỗng dầu ô liu/bơ lạt mới cùng 1/2 muỗng nước luộc mì nóng đảo lại với mì để lấy lại mùi thơm béo.'],
              dont: 'Không để nguyên tỏi cháy trộn chung vì sẽ làm đắng cả đĩa mì.'
            },
            {
              id: 'oily', label: 'Mì bị tách dầu, ngấy mỡ', icon: 'droplets',
              cause: 'Cho quá nhiều dầu/bơ mà thiếu nước luộc mì giàu tinh bột để nhũ hóa.',
              fixes: ['Thêm 2–3 muỗng canh <strong>nước luộc mì nóng</strong> vào nồi ở mức 2 (450W), đảo nhanh tay 20 giây để dầu và tinh bột quyện thành lớp sốt bóng mượt.'],
              dont: 'Không đổ thêm nước lạnh vì dầu sẽ càng tách lớp.'
            },
            {
              id: 'salty-ao', label: 'Mì bị hơi mặn', icon: 'sparkles',
              cause: 'Nước luộc mì nhiều muối cộng thêm xúc xích mặn.',
              fixes: ['Thêm 1/2 muỗng canh bơ lạt không muối + 2 muỗng nước lọc ấm và vắt 3–4 giọt chanh tươi, rắc thêm tiêu đen để cân bằng vị.'],
              dont: 'Không thêm nước tương hay hạt nêm nữa.'
            },
            {
              id: 'dry-ao', label: 'Mì bị khô, sợi dính chùm', icon: 'wind',
              cause: 'Mì hút hết nước luộc trước khi dọn ra đĩa.',
              fixes: ['Rưới thêm 2 muỗng nước nóng + 1 thìa dầu ô liu, đảo nhanh 15 giây ở mức 2 rồi múc ra đĩa ngay.'],
              dont: 'Không bật lửa lớn khi cứu mì khô kẻo sợi mì dính đáy chảo.'
            }
          ]
        },

        // --- RECIPE 8: CARBONARA 1-POT ---
        {
          id: 'carbonara',
          kcal: 650,
          costVnd: 38000,
          title: 'Mì Ý Sốt Kem Trứng Phô Mai (Carbonara 1 Nồi)',
          shortTitle: 'Mì Ý Carbonara',
          category: 'pasta',
          timeMin: 18,
          difficulty: 'Trung bình',
          flavor: 'Kem trứng béo mượt',
          hasSpiceControl: false,
          image: './images/carbonara.webp',
          requiredPantry: ['pasta', 'egg', 'cheese', 'sausage'],
          optionalPantry: ['butter', 'milk'],
          heroDesc: 'Sốt kem trứng vàng óng phủ đều từng sợi mì mà không cần kem tươi — bí quyết nằm ở bước tắt bếp từ (0W) để trứng chín mịn, không vón.',
          onePotLogic: '<strong>Đánh sẵn hỗn hợp trứng + bột phô mai + tiêu ra chén</strong> → <strong>Luộc mì &amp; giữ nước nóng</strong> → <strong>Áp chảo xúc xích</strong> → <strong>Tắt bếp hoàn toàn, chờ 20 giây rồi trộn hỗn hợp trứng thành kem mịn</strong>.',
          goldenTip: 'Quy tắc sống còn của Carbonara trên bếp từ: TẮT BẾP (0W) và nhấc nồi ra khỏi mặt kính 20 giây trước khi đổ trứng, nếu nồi quá nóng trứng sẽ chín thành trứng bác ngay lập tức.',
          substitutions: [
            'Muốn béo nhẹ và dễ trộn hơn: thêm 2 muỗng canh <strong>sữa tươi không đường</strong> vào chén trứng.',
            'Không có <strong>xúc xích</strong>: thay bằng thịt ba chỉ thái hạt lựu hoặc thịt xông khói áp chảo giòn.'
          ],
          ingredientGroups: [
            {
              group: 'Nguyên liệu tạo sốt kem trứng', icon: 'utensils',
              items: [
                { id: 'pasta', name: 'Mì Ý (Spaghetti)', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Luộc al dente ít hơn bao bì 1 phút.' },
                { id: 'egg', name: 'Trứng gà (ưu tiên 1 quả + 1 lòng đỏ)', baseQty: 1, unit: 'quả', badge: 'Bắt buộc', note: 'Đánh tan kỹ cùng bột phô mai và tiêu đen.' },
                { id: 'cheese_powder', name: 'Bột phô mai lắc', baseQty: 2, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: 'Trộn thẳng vào chén trứng để tạo độ sánh.' },
                { id: 'sausage', name: 'Xúc xích (hoặc bacon)', baseQty: 1, unit: 'cây lớn', badge: 'Bắt buộc', note: 'Áp chảo xém cạnh tạo vị mặn thơm.' }
              ]
            },
            {
              group: 'Gia vị bếp', icon: 'flame',
              items: [
                { id: 'pepper', name: 'Tiêu đen xay', baseQty: 0.75, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: 'Khử mùi tanh trứng và làm nổi vị Carbonara.' },
                { id: 'oil', name: 'Dầu ăn (hoặc bơ lạt)', baseQty: 1, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Áp chảo xúc xích.' },
                { id: 'salt', name: 'Muối (chỉ luộc mì)', isWaterMatched: true, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: '1 muỗng cà phê / 1 lít nước.' }
              ]
            }
          ],
          buildSteps: (n) => {
            const w = getBoilingWaterLiters(n);
            return [
              {
                id: 1, shortName: 'Pha sốt trứng', title: 'Đánh tan trứng + bột phô mai + tiêu đen', durationLabel: '3 phút',
                heat: { level: 'Chưa bật bếp', watt: '0W (Chưa bật)', temp: 'Nhiệt phòng', ledCount: 0, color: '#64748B', tag: 'Chuẩn bị' },
                timers: [],
                instructions: [
                  `Đập <strong>${n} quả trứng gà</strong> ra chén, cho <strong>${formatQty(1.5 * n)} muỗng cà phê bột phô mai lắc</strong> + <strong>${formatQty(0.5 * n)} muỗng cà phê tiêu đen</strong> đánh thật đều thành hỗn hợp sệt vàng.`,
                  `Thái xúc xích lát xéo hoặc hạt lựu.`
                ],
                warning: 'Đánh tan kỹ hỗn hợp trứng trước khi nấu để lúc trộn vào mì nóng không bị lợn cợn lòng trắng.'
              },
              {
                id: 2, shortName: 'Luộc mì', title: 'Luộc mì Ý & giữ lại nước nóng', durationLabel: '8 phút',
                heat: { level: 'Đun sôi: Mức 9 → Luộc: Mức 6–7', watt: 'Đun sôi: 1800–2000W → Luộc: 1200–1400W', temp: 'Đun sôi: 220–240°C → Luộc: 160–180°C', ledCount: 7, color: '#EA580C', tag: 'Cao → Vừa cao' },
                timers: [{ id: 'cb-pasta', label: 'Luộc mì (8 phút)', seconds: 480 }],
                instructions: [
                  `Luộc <strong>${formatQty(100 * n)}g mì</strong> trong <strong>${formatQty(w)} lít nước</strong> + <strong>${formatQty(w)} muỗng cà phê muối</strong> ít hơn bao bì 1 phút.`,
                  `Múc giữ <strong>${formatQty(80 * n)}ml nước luộc mì</strong>. Vớt mì ra đĩa và lau khô nồi.`
                ],
                warning: 'Nước luộc mì ấm sẽ giúp điều chỉnh độ sánh của kem trứng ở bước cuối.'
              },
              {
                id: 3, shortName: 'Áp chảo', title: 'Áp chảo xúc xích & đảo nóng mì', durationLabel: '3 phút',
                heat: { level: 'Mức 5 → Tắt bếp', watt: '900W → 0W', temp: '150°C → Tắt', ledCount: 5, color: '#D97706', tag: 'Vừa' },
                timers: [{ id: 'cb-saus', label: 'Áp chảo xúc xích (2 phút)', seconds: 120 }],
                instructions: [
                  `Áp chảo xúc xích với chút dầu ăn 2 phút cho xém giòn cạnh.`,
                  `Cho <strong>${formatQty(100 * n)}g mì</strong> vào đảo nhanh 20 giây cho mì nóng đều rồi <strong>TẮT BẾP HOÀN TOÀN (0W)</strong>.`
                ],
                warning: 'Không bật bếp tiếp sau bước này!'
              },
              {
                id: 4, shortName: 'Nhũ hóa kem trứng', title: 'Nhấc nồi 20 giây & trộn sốt trứng mịn mượt', durationLabel: '2 phút',
                heat: { level: 'TẮT BẾP (0) • Nhấc khỏi mặt kính', watt: '0W (Tắt)', temp: 'Nhiệt dư ~70°C', ledCount: 0, isOffHighlight: true, color: '#16A34A', tag: 'Tắt bếp hoàn toàn' },
                timers: [{ id: 'cb-cool', label: 'Nhấc nồi chờ hạ nhiệt (20 giây)', seconds: 20 }],
                instructions: [
                  `<strong>Nhấc nồi ra khỏi mặt kính bếp từ 20 giây</strong> cho nhiệt giảm còn khoảng 70°C.`,
                  `Rót hỗn hợp trứng phô mai + <strong>${formatQty(45 * n)}ml nước luộc mì ấm</strong> vào nồi, <strong>đảo liên tục thật nhanh tay</strong> trong 30 giây đến khi trứng sánh lại thành lớp kem vàng bóng bọc quanh sợi mì.`,
                  `Trút ra đĩa, rắc nốt <strong>${formatQty(0.5 * n)} muỗng cà phê bột phô mai</strong> và tiêu đen xay.`
                ],
                warning: 'Nếu sốt hơi đặc, thêm 1 muỗng nước luộc mì ấm đảo đều. Không bật lại lửa to kẻo trứng bị vón cục!'
              }
            ];
          },
          inductionRows: [
            { stage: '1. Đun sôi nước luộc mì', intensity: 100, color: '#DC2626', level: '9 (Booster)', watt: '1800–2000W', temp: '220–240°C', tip: 'Đậy nắp cho sôi nhanh' },
            { stage: '2. Luộc mì (đã thả mì)', intensity: 72, color: '#EA580C', level: '6–7', watt: '1200–1400W', temp: '160–180°C', tip: 'Luộc 8 phút, giữ nước luộc' },
            { stage: '3. Áp chảo xúc xích & đảo mì', intensity: 52, color: '#D97706', level: '5', watt: '900W', temp: '150°C', tip: 'Chiên xém 2 phút' },
            { stage: '4. Trộn sốt trứng phô mai', intensity: 0, color: '#16A34A', level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Nhiệt dư 70°C', tip: 'Nhấc nồi 20 giây rồi đảo thật nhanh' }
          ],
          rescueCases: [
            {
              id: 'scrambled', label: 'Trứng hơi vón cục', icon: 'flame',
              cause: 'Đổ trứng vào khi đáy nồi vẫn còn quá nóng (>85°C).',
              fixes: ['Thêm ngay 2–3 muỗng canh <strong>sữa tươi không đường</strong> (hoặc nước ấm) + 1/2 muỗng bơ lạt ở trạng thái tắt bếp, đảo mạnh tay để làm dịu độ khô và tăng độ béo mượt.'],
              dont: 'Không bật lại bếp từ khi trứng đã bắt đầu vón.'
            },
            {
              id: 'carb-thick', label: 'Sốt quá đặc hoặc khô', icon: 'wind',
              cause: 'Mì hút hết sốt trứng kem khi để lâu.',
              fixes: ['Rưới từng 1–2 muỗng <strong>nước luộc mì ấm</strong> (hoặc sữa tươi không đường) vào nồi đã tắt bếp, đảo đều tay cho sốt mượt trở lại.'],
              dont: 'Không bật lửa cao làm sốt trứng chín lợn cợn.'
            },
            {
              id: 'carb-salty', label: 'Mì bị quá mặn', icon: 'droplets',
              cause: 'Phô mai, thịt xông khói/xúc xích và nước luộc mì cộng dồn độ mặn.',
              fixes: ['Thêm 2–3 muỗng canh sữa tươi không đường + 1/2 lòng đỏ trứng (tắt bếp) đảo nhanh để bọc vị mặn và tăng độ béo mịn.'],
              dont: 'Không đổ nhiều nước lọc làm loãng sốt kem.'
            },
            {
              id: 'carb-rich', label: 'Sốt béo ngấy', icon: 'sparkles',
              cause: 'Nhiều bơ, kem và phô mai nhưng thiếu điểm cân bằng.',
              fixes: ['Rắc thêm nhiều <strong>tiêu đen xay mới</strong> và vắt 3–4 giọt nước cốt chanh tươi (tắt bếp) trộn đều để cắt ngấy tức thì.'],
              dont: 'Không vắt quá nhiều chanh lúc sốt đang sôi kẻo làm kết tủa sữa.'
            }
          ]
        },

        // --- RECIPE 9: KOREAN SPICY CHEESE RAMYEON ---
        {
          id: 'korean-ramen',
          kcal: 580,
          costVnd: 26000,
          title: 'Mì Cay Phô Mai Hàn Quốc 1 Nồi (12 Phút)',
          shortTitle: 'Mì Cay Phô Mai Hàn',
          category: 'noodle',
          timeMin: 12,
          difficulty: 'Rất dễ',
          flavor: 'Cay ấm, nước sệt béo',
          hasSpiceControl: true,
          image: './images/korean-ramen.webp',
          requiredPantry: ['noodle', 'cheese', 'egg', 'sausage'],
          optionalPantry: ['milk', 'tomato'],
          heroDesc: 'Món cứu đói đêm khuya đỉnh cao chỉ 12 phút: nước dùng cay sền sệt hòa bột phô mai lắc béo ngậy, xúc xích xém cạnh và trứng chần lòng đào.',
          onePotLogic: '<strong>Áp chảo nhanh xúc xích trong nồi</strong> → <strong>Đổ nước sôi + gia vị mì + tương ớt đun sôi</strong> → <strong>Thả mì + đập trứng chần lòng đào</strong> → <strong>Tắt bếp khuấy tan bột phô mai lắc</strong>.',
          goldenTip: 'Chỉ dùng khoảng 2/3 gói bột súp của mì gói (chừa lại 1/3) vì bột phô mai lắc và xúc xích đã mặn sẵn, tránh bị gắt cổ.',
          substitutions: [
            'Muốn nước dùng béo như quán Hàn: thay 100ml nước lọc bằng <strong>100ml sữa tươi không đường</strong>.',
            'Không có <strong>mì gói</strong>: dùng mì Ý luộc sẵn rồi thả vào nồi nước sốt cay sệt cũng cực ngon.'
          ],
          ingredientGroups: [
            {
              group: 'Nguyên liệu chính', icon: 'utensils',
              items: [
                { id: 'noodle', name: 'Mì gói (mì Hàn hoặc mì dai)', baseQty: 1, unit: 'gói', badge: 'Bắt buộc', note: 'Chỉ dùng 2/3 gói muối súp để không bị mặn.' },
                { id: 'sausage', name: 'Xúc xích', baseQty: 1, unit: 'cây lớn', badge: 'Bắt buộc', note: 'Thái lát xéo áp chảo thơm.' },
                { id: 'egg', name: 'Trứng gà', baseQty: 1, unit: 'quả', badge: 'Bắt buộc', note: 'Chần lòng đào trực tiếp trong nồi.' },
                { id: 'cheese_powder', name: 'Bột phô mai lắc', baseQty: 2, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: '1 muỗng khuấy tan vào nước sệt, 1 muỗng rắc mặt.' }
              ]
            },
            {
              group: 'Nước dùng & Gia vị', icon: 'flame',
              items: [
                { id: 'chili', name: 'Tương ớt (hoặc ớt bột Hàn)', baseQty: 1, unit: 'muỗng canh', isSpice: true, badge: 'Bắt buộc', note: 'Tạo màu đỏ đẹp và độ cay ấm.' },
                { id: 'garlic', name: 'Tỏi băm & hành lá', baseQty: 2, unit: 'tép tỏi', badge: 'Nên có', note: 'Phi thơm tỏi trước khi đổ nước.' },
                { id: 'oil', name: 'Dầu ăn', baseQty: 0.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Áp chảo xúc xích và phi tỏi.' }
              ]
            }
          ],
          buildSteps: (n, spice) => [
            {
              id: 1, shortName: 'Xúc xích & Nước', title: 'Áp chảo xúc xích & đun sôi nước cay', durationLabel: '4 phút',
              heat: { level: 'Áp chảo: Mức 5 → Đun sôi: Mức 9', watt: 'Áp chảo: 900W → Đun sôi: 1800W', temp: 'Áp chảo: 150°C → Đun sôi: 220°C', ledCount: 8, color: '#EA580C', tag: 'Vừa → Cao' },
              timers: [{ id: 'kr-saus', label: 'Áp chảo xúc xích (1 phút 30)', seconds: 90 }],
              instructions: [
                `Áp chảo <strong>${n} cây xúc xích</strong> với chút dầu và tỏi băm 1,5 phút cho thơm vàng.`,
                `Đổ <strong>${formatQty(350 * n)}ml nước lọc</strong> vào nồi (ít nước hơn bình thường để nước dùng sệt ngon), thêm <strong>2/3 gói súp mì</strong> + <strong>${formatQty(n * getSpiceMultiplier(spice))} muỗng canh tương ớt</strong> (${getSpiceLabel(spice).toLowerCase()}) đun sôi bùng.`
              ],
              warning: 'Nhớ bớt lại 1/3 gói muối súp của mì để khi thêm bột phô mai lắc vị sẽ vừa vặn hoàn hảo.'
            },
            {
              id: 2, shortName: 'Nấu mì & Trứng', title: 'Thả mì & chần trứng lòng đào trong 1 nồi', durationLabel: '4 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '160°C', ledCount: 6, color: '#EA580C', tag: 'Sôi vừa' },
              timers: [
                { id: 'kr-noodle', label: 'Nấu mì dai (2 phút 30)', seconds: 150 },
                { id: 'kr-egg', label: 'Đậy nắp chần trứng (1 phút 30)', seconds: 90 }
              ],
              instructions: [
                `Thả <strong>${n} gói mì</strong> vào nồi đun sôi 2 phút cho sợi mì vừa tơi (còn dai).`,
                `Đập nhẹ <strong>${n} quả trứng</strong> vào một góc nồi (không khuấy vỡ lòng đỏ), <strong>đậy nắp 1 phút 30 giây</strong> cho lòng trắng chín ôm lòng đỏ dẻo.`
              ],
              warning: 'Không nấu mì quá 4 phút kẻo sợi mì bị nở trương.'
            },
            {
              id: 3, shortName: 'Khuấy phô mai', title: 'Tắt bếp, khuấy bột phô mai lắc & thưởng thức', durationLabel: '1 phút',
              heat: { level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', ledCount: 0, isOffHighlight: true, color: '#16A34A', tag: 'Tắt bếp hoàn toàn' },
              timers: [],
              instructions: [
                `<strong>Tắt bếp hoàn toàn (0W)</strong>. Rắc <strong>${formatQty(n)} muỗng cà phê bột phô mai lắc</strong> vào nước dùng khuấy nhẹ cho tan béo mịn (tránh làm vỡ trứng).`,
                `Múc ra tô (hoặc ăn thẳng trong nồi nhỏ), rắc nốt <strong>${formatQty(n)} muỗng cà phê bột phô mai lắc</strong> và hành lá thái nhỏ lên trên.`
              ],
              warning: 'Khuấy bột phô mai khi đã tắt bếp để nước dùng sánh béo màu cam đẹp mắt.'
            }
          ],
          inductionRows: [
            { stage: '1. Áp chảo xúc xích & tỏi', intensity: 52, color: '#D97706', level: '5', watt: '900W', temp: '150°C', tip: 'Chiên xém 1,5 phút' },
            { stage: '2. Đun sôi nước cay', intensity: 95, color: '#DC2626', level: '9', watt: '1800W', temp: '220°C', tip: 'Đun sôi nhanh' },
            { stage: '3. Nấu mì & chần trứng', intensity: 65, color: '#EA580C', level: '6', watt: '1200W', temp: '160°C', tip: 'Đậy nắp chần trứng 90 giây' },
            { stage: '4. Khuấy bột phô mai lắc', intensity: 0, color: '#16A34A', level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', tip: 'Khuấy nhẹ tránh vỡ lòng đỏ' }
          ],
          rescueCases: [
            {
              id: 'salty', label: 'Nước dùng hơi mặn', icon: 'droplets',
              cause: 'Cho cả gói muối mì cộng thêm bột phô mai lắc.',
              fixes: ['Rót thêm 50–80ml <strong>sữa tươi không đường</strong> (hoặc nước sôi) rồi chọc vỡ lòng đỏ trứng trộn đều — nước dùng dịu mặn và béo ngậy ngay.'],
              dont: 'Không thêm đường vì sẽ bị lợ.'
            },
            {
              id: 'spicy', label: 'Bị quá cay', icon: 'flame',
              cause: 'Cho nhiều tương ớt hoặc mì gói sẵn đã cay mạnh.',
              fixes: ['Thêm 3–4 muỗng canh <strong>sữa tươi không đường</strong> và 1/2 muỗng bột phô mai lắc — chất béo từ sữa trung hòa vị cay cực nhanh.'],
              dont: 'Uống nước lọc lạnh không giảm cay tốt bằng thêm sữa vào nước dùng.'
            },
            {
              id: 'soggy', label: 'Mì sắp bị nở mềm', icon: 'wind',
              cause: 'Để mì ngâm quá lâu trong nồi nóng.',
              fixes: ['Gắp sợi mì ra tô trước, chỉ giữ nước dùng trong nồi để khuấy bột phô mai rồi mới chan lên mì.'],
              dont: 'Không đậy nắp kín sau khi đã tắt bếp.'
            },
            {
              id: 'clump', label: 'Bột phô mai nổi vón', icon: 'sparkles',
              cause: 'Đổ cả thìa bột vào 1 điểm trên mặt nước.',
              fixes: ['Rắc tản đều bột phô mai ra khắp mặt nồi và dùng muôi đánh tròn nhẹ ở mép nước nóng.'],
              dont: 'Không bật lửa lớn đun lại.'
            }
          ]
        },

        // --- RECIPE 10: SIMPLE BEEF BIBIMBAP 1-POT ---
        {
          id: 'bibimbap',
          kcal: 610,
          costVnd: 44000,
          title: 'Cơm Trộn Bò Bằm Trứng Lòng Đào 1 Nồi',
          shortTitle: 'Cơm Trộn Bò Trứng',
          category: 'rice',
          timeMin: 12,
          difficulty: 'Dễ',
          flavor: 'Thịt bò đậm, cay ngọt',
          hasSpiceControl: true,
          image: './images/bibimbap.webp',
          requiredPantry: ['rice', 'meat', 'egg'],
          optionalPantry: ['veggies', 'butter'],
          heroDesc: 'Tô cơm nóng hổi đổi vị siêu cuốn: thịt bò bằm xào cháy cạnh đậm đà, trứng ốp la lòng đào viền giòn và sốt tương ớt cay ngọt trộn đều.',
          onePotLogic: '<strong>Chiên trứng ốp la lòng đào trước khi nồi sạch</strong> → <strong>Dùng luôn dầu đó xào xém thịt bò bằm &amp; tỏi</strong> → <strong>Rưới lên tô cơm nóng &amp; trộn sốt cay</strong> (1 nồi duy nhất, không rửa giữa chừng!).',
          goldenTip: 'Xào thịt bò trên lửa cao 1400–1600W và dàn mỏng 30 giây để thịt thơm mùi áp chảo, sau đó mới hạ lửa cho nước tương/tương ớt để thịt lên màu nâu cánh gián bóng đẹp.',
          substitutions: [
            'Không có <strong>thịt bò bằm</strong>: thay bằng thịt heo bằm hoặc xúc xích cắt hạt lựu.',
            'Muốn có vị béo kiểu Hàn: rắc thêm 1/2 muỗng cà phê <strong>mè rang, dầu mè và 1/2 thìa tương ớt Gochujang</strong> lên phần thịt bò nóng trước khi trộn.'
          ],
          ingredientGroups: [
            {
              group: 'Nguyên liệu chính', icon: 'utensils',
              items: [
                { id: 'rice', name: 'Cơm trắng nóng (hoặc cơm nguội hâm nóng)', baseQty: 1, unit: 'tô vừa (~200g)', badge: 'Bắt buộc', note: 'Cơm nóng giúp khi trộn lòng đỏ trứng chín tái béo mịn.' },
                { id: 'meat', name: 'Thịt bò bằm', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Ướp 1 muỗng cà phê dầu ăn + tiêu đen.' },
                { id: 'egg', name: 'Trứng gà', baseQty: 1, unit: 'quả', badge: 'Bắt buộc', note: 'Chiên ốp la lòng đào viền giòn.' }
              ]
            },
            {
              group: 'Sốt trộn & Gia vị', icon: 'flame',
              items: [
                { id: 'chili', name: 'Tương ớt (hoặc sốt Gochujang)', baseQty: 1, unit: 'muỗng canh', isSpice: true, badge: 'Bắt buộc', note: 'Rưới lên tô cơm để trộn đều.' },
                { id: 'oil', name: 'Dầu ăn', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Chiên trứng và xào bò.' },
                { id: 'garlic', name: 'Tỏi băm & hành lá', baseQty: 2, unit: 'tép tỏi', badge: 'Nên có', note: 'Tạo mùi thơm đặc trưng.' },
                { id: 'pepper', name: 'Nước tương, chút đường & tiêu đen', baseQty: 1, unit: 'muỗng canh nước tương', badge: 'Bắt buộc', note: 'Nêm thịt bò đậm đà vừa ăn với cơm.' }
              ]
            }
          ],
          buildSteps: (n, spice) => [
            {
              id: 1, shortName: 'Ốp la trứng', title: 'Chiên trứng ốp la lòng đào trước khi nồi sạch', durationLabel: '2 phút',
              heat: { level: 'Viền giòn: Mức 5 → Hấp: Mức 1–2', watt: 'Viền giòn: 900W → Hấp: 300W', temp: 'Viền giòn: 150°C → Hấp: 70°C', ledCount: 5, color: '#E8961E', tag: 'Vừa → Rất nhỏ' },
              timers: [
                { id: 'bb-egg1', label: 'Chiên viền giòn (40 giây)', seconds: 40 },
                { id: 'bb-egg2', label: 'Đậy nắp hấp (50 giây)', seconds: 50 }
              ],
              instructions: [
                `Làm nóng nồi với <strong>1 muỗng canh dầu ăn</strong> ở mức vừa, chiên <strong>${n} quả trứng</strong> 40 giây cho viền xém giòn.`,
                `Hạ mức nhỏ nhất, nhỏ 1 muỗng cà phê nước và đậy nắp 50 giây. Xúc nhẹ trứng ra đĩa nhỏ, <strong>giữ lại dầu trong nồi</strong>.`
              ],
              warning: 'Chiên trứng trước giúp mặt lòng trắng sạch đẹp, không bị nhuộm màu nâu của nước tương.'
            },
            {
              id: 2, shortName: 'Xào bò xém', title: 'Xào xém thịt bò bằm & rim đậm đà', durationLabel: '4 phút',
              heat: { level: 'Xào xém: Mức 7–8 → Nêm: Mức 4', watt: 'Xào xém: 1400–1600W → Nêm: 700W', temp: 'Xào xém: 190°C → Nêm: 120°C', ledCount: 8, color: '#DC2626', tag: 'Cao → Vừa' },
              timers: [{ id: 'bb-sear', label: 'Dàn bò xém đáy (30 giây)', seconds: 30 }],
              instructions: [
                `Tăng nhiệt cao, trút <strong>${formatQty(100 * n)}g thịt bò bằm</strong> dàn mỏng đáy nồi <strong>30 giây không đảo</strong> để xém thơm, sau đó đảo tơi 1,5 phút.`,
                `Hạ xuống mức vừa 4 (700W), thêm tỏi băm + <strong>${formatQty(n)} muỗng canh nước tương</strong> + 1/2 muỗng cà phê đường + tiêu đen, đảo 1 phút cho thịt bò bóng nâu cánh gián rồi tắt bếp.`
              ],
              warning: 'Hạ nhiệt trước khi đổ nước tương để nước tương không bị cháy khét bốc khói.'
            },
            {
              id: 3, shortName: 'Trộn & Ăn', title: 'Xếp tô cơm nóng, rưới sốt cay & thưởng thức', durationLabel: '2 phút',
              heat: { level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', ledCount: 0, isOffHighlight: true, color: '#16A34A', tag: 'Hoàn thiện' },
              timers: [],
              instructions: [
                `Múc <strong>${n} tô cơm trắng nóng</strong>, xếp thịt bò xào thơm lên một bên và đặt <strong>trứng ốp la lòng đào</strong> lên bên còn lại.`,
                `Rưới <strong>${formatQty(n * getSpiceMultiplier(spice))} muỗng canh tương ớt</strong> (${getSpiceLabel(spice).toLowerCase()}), rắc hành lá (và mè rang hoặc chút mè rang, dầu mè và 1/2 thìa tương ớt Gochujang. Chọc vỡ lòng đỏ trộn đều và ăn ngay!`
              ],
              warning: 'Nếu dùng cơm nguội, có thể làm nóng cơm trực tiếp trong nồi sau khi múc thịt bò ra khoảng 1 phút ở mức 4.'
            }
          ],
          inductionRows: [
            { stage: '1. Ốp la trứng (viền giòn)', intensity: 52, color: '#D97706', level: '5', watt: '900W', temp: '150°C', tip: 'Chiên 40 giây cho xém viền' },
            { stage: '2. Ốp la trứng (hấp nắp)', intensity: 18, color: '#0284C7', level: '1–2', watt: '300W', temp: '70°C', tip: 'Đậy nắp 50 giây' },
            { stage: '3. Xào xém thịt bò bằm', intensity: 82, color: '#DC2626', level: '7–8', watt: '1400–1600W', temp: '190°C', tip: 'Dàn mỏng 30 giây rồi đảo tơi' },
            { stage: '4. Rim nước tương tỏi', intensity: 40, color: '#E8961E', level: '4', watt: '700W', temp: '120°C', tip: 'Đảo 1 phút cho thịt bóng đậm' }
          ],
          rescueCases: [
            {
              id: 'salty', label: 'Thịt bò hơi mặn', icon: 'droplets',
              cause: 'Lỡ tay cho nhiều nước tương.',
              fixes: ['Thêm 1/2 muỗng cà phê đường + 1 muỗng canh nước lọc đảo nhanh, và ăn kèm thêm cơm trắng + trộn vỡ lòng đỏ trứng sẽ cân bằng ngay.'],
              dont: 'Không ăn riêng thịt mà hãy trộn đều cùng cơm và lòng đỏ.'
            },
            {
              id: 'dry', label: 'Thịt bò bị khô bã', icon: 'wind',
              cause: 'Xào thịt bò quá lâu ở lửa cao.',
              fixes: ['Tắt bếp, trộn thêm 1/2 muỗng canh bơ lạt hoặc dầu mè vào thịt bò nóng để thịt mềm bóng trở lại.'],
              dont: 'Không xào thịt bò bằm quá 3–4 phút.'
            },
            {
              id: 'cold', label: 'Cơm nguội không nóng', icon: 'flame',
              cause: 'Dùng cơm nguội từ tủ lạnh.',
              fixes: ['Sau khi múc thịt bò ra tô, cho cơm nguội vào chính cái nồi còn dính sốt bò, thêm 1 muỗng canh nước lọc đậy nắp hâm mức 4 trong 1,5 phút là cơm nóng mềm thơm lừng.'],
              dont: 'Không hâm cơm ở lửa lớn không có nước kẻo cháy đáy.'
            },
            {
              id: 'bland', label: 'Vị hơi nhạt', icon: 'sparkles',
              cause: 'Cơm nhiều hơn lượng thịt.',
              fixes: ['Rưới thêm 1/2 muỗng nước tương + tương ớt và rắc tiêu đen hoặc chút mè rang, dầu mè và 1/2 thìa tương ớt Gochujang.'],
              dont: 'Không rắc muối hạt trực tiếp lên cơm trộn.'
            }
          ]
        },
        {
          id: 'chicken-soy-rice',
          kcal: 580,
          costVnd: 38000,
          title: 'Cơm Gà Xì Dầu Nấm Đông Cô 1 Nồi',
          shortTitle: 'Cơm Gà Xì Dầu 1 Nồi',
          category: 'rice',
          timeMin: 25,
          difficulty: 'Dễ',
          flavor: 'Thơm xì dầu, mềm ngọt',
          hasSpiceControl: false,
          image: './images/chicken-soy-rice.webp',
          requiredPantry: ['rice', 'chicken'],
          optionalPantry: ['veggies'],
          heroDesc: 'Nấu trực tiếp gạo sống cùng má đùi gà ướp xì dầu và nấm đông cô trong đúng 1 nồi — hạt cơm thấm đẫm nước cốt gà, thơm lừng như cơm niêu.',
          onePotLogic: 'Áp chảo xém da gà cho ra mỡ thơm → xào sơ nấm & gạo sống → thêm nước đậy nắp hạ mức 2 nấu chín cơm trong đúng 1 nồi.',
          goldenTip: 'Tỷ lệ vàng nấu gạo trên bếp từ: 1 phần gạo (100g) dùng đúng 135ml nước. Khi sôi phải hạ ngay xuống mức 2 (450W) và không mở nắp suốt 12 phút.',
          substitutions: [
            'Không có <strong>nấm đông cô</strong>: thay bằng nấm đùi gà, nấm rơm hoặc cà rốt thái hạt lựu.',
            'Không có <strong>má đùi gà</strong>: dùng ức gà cắt khối 2cm (thêm 1/2 muỗng dầu mè để không bị khô).'
          ],
          ingredientGroups: [
            {
              group: 'Gạo, Gà & Nấm',
              icon: 'utensils',
              items: [
                { id: 'csr_rice', name: 'Gạo tẻ thơm (vo sạch, để ráo)', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Ngâm 10 phút trước khi nấu giúp cơm chín đều trên bếp từ.' },
                { id: 'csr_chk', name: 'Má đùi gà lọc xương (cắt miếng vừa ăn)', baseQty: 130, unit: 'g', badge: 'Bắt buộc', note: 'Ướp nhanh 5 phút với nước tương, dầu hào và gừng băm.' },
                { id: 'csr_mush', name: 'Nấm đông cô tươi (hoặc khô ngâm nở)', baseQty: 40, unit: 'g', badge: 'Nên có', note: 'Thái lát dày 5mm để giữ độ giòn ngọt.' },
                { id: 'csr_water', name: 'Nước lọc (hoặc nước ngâm nấm)', baseQty: 135, unit: 'ml', badge: 'Bắt buộc', note: 'Đong chuẩn để cơm dẻo tơi, không bị nhão hay sống.' }
              ]
            },
            {
              group: 'Sốt ướp xì dầu',
              icon: 'flame',
              items: [
                { id: 'csr_soy', name: 'Nước tương (xì dầu)', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Tạo màu nâu hổ phách và vị umami.' },
                { id: 'csr_oyster', name: 'Dầu hào + 1/2 thìa đường', baseQty: 1, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Giúp thịt gà bóng đẹp, đậm đà.' },
                { id: 'csr_ginger', name: 'Gừng thái sợi + hành lá', baseQty: 1, unit: 'nhánh nhỏ', badge: 'Nên có', note: 'Khử mùi gà và dậy hương cực thơm.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo gà', title: 'Áp chảo gà & nấm dậy mùi', durationLabel: '4 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo vừa' },
              timers: [{ label: 'Áp chảo gà 3p30', seconds: 210 }],
              instructions: [
                `Làm nóng nồi ở mức 6 với 1/2 muỗng dầu ăn, cho ${formatQty(130*n)}g gà đã ướp (úp mặt da xuống trước) áp chảo 2 phút cho xém thơm.`,
                `Cho ${formatQty(40*n)}g nấm đông cô và gừng sợi vào đảo chung 1 phút rồi gạt sang một bên nồi.`
              ],
              warning: 'Không cần nấu gà chín hẳn ở bước này vì gà sẽ chín mềm hoàn toàn khi hấp cùng cơm.'
            },
            {
              id: 2, shortName: 'Rang gạo', title: 'Xào sơ gạo sống & châm nước', durationLabel: '3 phút',
              heat: { level: 'Mức 7', watt: '1400W', temp: '185°C', ledCount: 7, isOffHighlight: false, color: '#DC2626', tag: 'Đun sôi nhanh' },
              timers: [{ label: 'Chờ sôi 2 phút', seconds: 120 }],
              instructions: [
                `Đổ ${formatQty(100*n)}g gạo đã vo ráo vào đáy nồi, đảo nhẹ 45 giây cho hạt gạo áo đều mỡ gà và nước tương.`,
                `Châm đúng ${formatQty(135*n)}ml nước lọc, dàn phẳng gạo, xếp thịt gà và nấm lên mặt trên rồi đậy kín nắp đun sôi bùng.`
              ],
              warning: 'Ngay khi thấy hơi nước bốc mạnh qua khe nắp, lập tức chuyển sang Bước 3.'
            },
            {
              id: 3, shortName: 'Nấu liu riu', title: 'Hạ lửa nhỏ nhất nấu chín cơm', durationLabel: '12 phút',
              heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Nấu cơm liu riu' },
              timers: [{ label: 'Nấu cơm 12 phút', seconds: 720 }],
              instructions: [
                'Hạ ngay bếp từ xuống mức 2 (450W), giữ nguyên nắp kín trong suốt 12 phút.',
                'Tuyệt đối không mở nắp giữa chừng để tránh thất thoát hơi nước làm cơm sượng.'
              ],
              warning: 'Nếu dùng nồi inox đáy mỏng, có thể hạ xuống mức 1 (300W) ở 4 phút cuối để chống cháy đáy.'
            },
            {
              id: 4, shortName: 'Ủ hơi & ăn', title: 'Tắt bếp ủ hơi 5 phút cho hạt cơm ráo tơi', durationLabel: '5 phút',
              heat: { level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', ledCount: 0, isOffHighlight: true, color: '#16A34A', tag: 'Tắt bếp • Ủ hơi' },
              timers: [{ label: 'Ủ cơm 5 phút', seconds: 300 }],
              instructions: [
                'Tắt bếp hoàn toàn, để nguyên nắp ủ thêm 5 phút.',
                'Mở nắp, rắc hành lá thái nhỏ và chút tiêu đen, xới nhẹ cơm từ đáy lên và thưởng thức nóng.'
              ],
              warning: 'Ủ hơi là bí quyết giúp hạt cơm ráo mặt và tự bong khỏi đáy nồi cực dễ rửa.'
            }
          ],
          inductionRows: [
            { stage: '1. Áp chảo gà & nấm', intensity: 65, color: '#EA580C', level: 'Mức 6', watt: '1200W', temp: '170°C', tip: 'Áp mặt da trước để ra mỡ thơm' },
            { stage: '2. Đun sôi nước cơm', intensity: 80, color: '#DC2626', level: 'Mức 7', watt: '1400W', temp: '185°C', tip: 'Sôi bùng là hạ lửa ngay' },
            { stage: '3. Nấu chín cơm', intensity: 22, color: '#0284C7', level: 'Mức 2', watt: '450W', temp: '90°C', tip: 'Giữ kín nắp suốt 12 phút' },
            { stage: '4. Ủ hơi ráo hạt', intensity: 0, color: '#16A34A', level: '0 (Tắt)', watt: '0W', temp: 'Tắt bếp', tip: 'Ủ 5 phút rồi mới mở nắp' }
          ],
          rescueCases: [
            { id: 'undercooked', label: 'Cơm hơi sượng', icon: 'droplets', cause: 'Hết nước sớm hoặc mở nắp sớm.', fixes: ['Rưới đều 2 muỗng canh nước sôi quanh thành nồi, đậy nắp bật mức 1 thêm 4 phút rồi ủ 3 phút.'], dont: 'Không đổ nước lạnh vào cơm đang nóng.' },
            { id: 'burnt', label: 'Đáy nồi hơi cháy xém', icon: 'flame', cause: 'Nhiệt cao hơn 450W lúc cạn nước.', fixes: ['Tắt bếp ngay, chỉ múc phần cơm thơm phía trên; ngâm nồi nước ấm 10 phút là tự bong sạch.'], dont: 'Không cạo đáy nồi chống dính bằng thìa kim loại.' }
          ]
        },
        {
          id: 'century-egg-congee',
          kcal: 420,
          costVnd: 24000,
          title: 'Cháo Trứng Bách Thảo Thịt Bằm 15 Phút',
          shortTitle: 'Cháo Trứng Bách Thảo',
          category: 'rice',
          timeMin: 15,
          difficulty: 'Rất dễ',
          flavor: 'Ấm bụng, sánh mịn',
          hasSpiceControl: false,
          image: './images/century-egg-congee.webp',
          requiredPantry: ['rice', 'meat'],
          optionalPantry: ['egg'],
          heroDesc: 'Tận dụng cơm nguội nấu cháo sánh mịn chỉ trong 15 phút, kết hợp thịt bằm mềm ngọt, trứng bách thảo béo bùi và gừng sợi ấm bụng cực tiết kiệm.',
          onePotLogic: 'Xào thơm thịt bằm trực tiếp trong nồi → đổ cơm nguội và nước đun sôi hạ mức 3 đánh tơi thành cháo sánh mịn → thả trứng bách thảo ở 2 phút cuối.',
          goldenTip: 'Dùng cơm nguội thay gạo sống rút ngắn thời gian nấu từ 50 phút xuống còn đúng 12 phút mà hạt cháo vẫn nở bung sánh dẻo.',
          substitutions: [
            'Không có <strong>trứng bách thảo</strong>: thay bằng 1 quả trứng gà đánh tan hoặc trứng vịt muối.',
            'Không có <strong>thịt bằm</strong>: thay bằng ức gà xé nhỏ hoặc nấm hương băm.'
          ],
          ingredientGroups: [
            {
              group: 'Cháo & Topping',
              icon: 'utensils',
              items: [
                { id: 'cec_rice', name: 'Cơm nguội', baseQty: 150, unit: 'g', badge: 'Bắt buộc', note: 'Khoảng 3/4 chén cơm nguội.' },
                { id: 'cec_meat', name: 'Thịt heo bằm', baseQty: 70, unit: 'g', badge: 'Bắt buộc', note: 'Trộn trước với 1/2 thìa nước mắm và tiêu.' },
                { id: 'cec_egg', name: 'Trứng bách thảo (bóc vỏ, bổ múi cau)', baseQty: 1, unit: 'quả', badge: 'Bắt buộc', note: 'Cắt làm 4 hoặc 6 miếng.' },
                { id: 'cec_water', name: 'Nước lọc', baseQty: 450, unit: 'ml', badge: 'Bắt buộc', note: 'Tăng thêm 50ml nếu thích ăn cháo loãng.' }
              ]
            },
            {
              group: 'Gia vị ấm bụng',
              icon: 'flame',
              items: [
                { id: 'cec_season', name: 'Hạt nêm + 1/2 thìa nước mắm ngon', baseQty: 1, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: 'Nêm sau khi cháo đã sánh.' },
                { id: 'cec_ginger', name: 'Gừng thái sợi + hành lá + tiêu đen', baseQty: 1, unit: 'ít', badge: 'Nên có', note: 'Rắc lên mặt cháo nóng ngay khi ăn.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào thịt', title: 'Xào thơm thịt bằm ngay trong nồi', durationLabel: '2 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Xào nhanh' },
              timers: [{ label: 'Xào thịt 2 phút', seconds: 120 }],
              instructions: [
                `Bật mức 6 với 1/2 muỗng dầu ăn, phi thơm đầu hành trắng rồi cho ${formatQty(70*n)}g thịt bằm vào đảo tơi 2 phút cho săn thơm.`
              ],
              warning: 'Dùng đũa đánh tơi thịt ngay khi vào nồi để thịt không bị vón cục lớn.'
            },
            {
              id: 2, shortName: 'Ninh cháo', title: 'Nấu cơm nguội thành cháo sánh mịn', durationLabel: '10 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Sôi liu riu' },
              timers: [{ label: 'Ninh cháo 10 phút', seconds: 600 }],
              instructions: [
                `Cho ${formatQty(150*n)}g cơm nguội và ${formatQty(450*n)}ml nước lọc vào nồi, bật mức 8 đun sôi rồi hạ ngay xuống mức 4 (800W).`,
                'Mở hé nắp, khuấy nhẹ đáy nồi mỗi 3 phút trong 10 phút cho hạt cơm bung nhừ thành cháo sánh.'
              ],
              warning: 'Không đậy kín nắp ở lửa lớn vì cháo rất dễ trào lên mặt kính bếp từ.'
            },
            {
              id: 3, shortName: 'Thả trứng', title: 'Nêm vị & thả trứng bách thảo', durationLabel: '2 phút',
              heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Giữ nóng nhẹ' },
              timers: [{ label: 'Đun nhẹ 2 phút', seconds: 120 }],
              instructions: [
                `Hạ mức 2, nêm ${formatQty(1*n)} muỗng cà phê hạt nêm và nước mắm cho vừa miệng.`,
                `Thả ${formatQty(1*n)} quả trứng bách thảo cắt múi vào nồi đun nhẹ 1–2 phút cho nóng đều, tắt bếp rắc gừng sợi, hành lá và tiêu đen.`
              ],
              warning: 'Khuấy nhẹ tay sau khi cho trứng bách thảo để lòng đỏ không bị nát vụn.'
            }
          ],
          inductionRows: [
            { stage: '1. Xào tơi thịt bằm', intensity: 65, color: '#EA580C', level: 'Mức 6', watt: '1200W', temp: '170°C', tip: 'Đảo nhanh tay cho thịt tơi' },
            { stage: '2. Ninh nhừ cơm nguội', intensity: 45, color: '#D97706', level: 'Mức 4', watt: '800W', temp: '130°C', tip: 'Mở hé nắp chống trào' },
            { stage: '3. Nêm vị & thả trứng', intensity: 22, color: '#0284C7', level: 'Mức 2', watt: '450W', temp: '90°C', tip: 'Đảo nhẹ giữ nguyên miếng trứng' }
          ],
          rescueCases: [
            { id: 'thick', label: 'Cháo bị quá đặc', icon: 'droplets', cause: 'Nước bay hơi nhanh.', fixes: ['Châm thêm 50–80ml nước sôi, khuấy đều mức 3 trong 1 phút.'], dont: 'Không thêm nước lạnh làm cháo tách nước.' },
            { id: 'salty', label: 'Cháo hơi mặn', icon: 'salt', cause: 'Nước mắm/hạt nêm hơi quá tay.', fixes: ['Thêm 100ml nước sôi + 1/4 muỗng đường hoặc đập thêm 1 quả trứng gà đánh tan vào.'], dont: 'Không đun cạn thêm.' }
          ]
        },
        {
          id: 'black-pepper-beef-rice',
          kcal: 640,
          costVnd: 46000,
          title: 'Cơm Bò Sốt Tiêu Đen Trứng Ốp La 1 Nồi',
          shortTitle: 'Cơm Bò Sốt Tiêu Đen',
          category: 'rice',
          timeMin: 10,
          difficulty: 'Dễ',
          flavor: 'Thơm nồng tiêu đen, béo bơ',
          hasSpiceControl: false,
          image: './images/black-pepper-beef-rice.webp',
          requiredPantry: ['rice', 'meat', 'egg'],
          optionalPantry: ['butter', 'veggies'],
          heroDesc: 'Thịt bò xào nhanh lửa lớn giữ trọn độ mềm mọng, quyện sốt tiêu đen bơ tỏi bóng mượt ăn kèm trứng ốp la viền giòn — chuẩn vị quán ăn Đài Loan.',
          onePotLogic: 'Ốp la trứng trước ra tô cơm → dùng ngay dầu đó xào bò lửa lớn mức 8 trong 60 giây → hạ mức 4 rưới sốt tiêu đen bơ tỏi sệt lại rồi trút thẳng lên cơm.',
          goldenTip: 'Xào thịt bò trên bếp từ phải bật mức 8 (1600W) thật nóng và đảo đúng 60–90 giây: bò vừa chín tới mềm ngọt, không bao giờ bị ra nước hay dai.',
          substitutions: [
            'Không có <strong>thịt bò thăn</strong>: thay bằng thịt heo nạc vai thái mỏng hoặc ức gà.',
            'Không có <strong>bơ lạt</strong>: thay bằng 1 thìa dầu ăn + 1/2 thìa dầu mè.'
          ],
          ingredientGroups: [
            {
              group: 'Bò, Trứng & Cơm',
              icon: 'utensils',
              items: [
                { id: 'bpb_beef', name: 'Thịt bò thái lát mỏng', baseQty: 120, unit: 'g', badge: 'Bắt buộc', note: 'Ướp 1/2 thìa dầu ăn + 1/2 thìa nước tương để bò mềm.' },
                { id: 'bpb_rice', name: 'Cơm trắng nóng (hoặc cơm nguội)', baseQty: 200, unit: 'g', badge: 'Bắt buộc', note: '1 chén đầy.' },
                { id: 'bpb_egg', name: 'Trứng gà tươi', baseQty: 1, unit: 'quả', badge: 'Bắt buộc', note: 'Ốp la lòng đào viền giòn.' },
                { id: 'bpb_onion', name: 'Hành tây thái múi cau mỏng', baseQty: 40, unit: 'g', badge: 'Nên có', note: 'Tăng vị ngọt tự nhiên cho sốt tiêu.' }
              ]
            },
            {
              group: 'Sốt tiêu đen bơ tỏi',
              icon: 'flame',
              items: [
                { id: 'bpb_sauce', name: 'Hỗn hợp: 1 mcf tiêu đen đập dập + 1 mc dầu hào + 1/2 mc nước tương + 2 mc nước', baseQty: 1, unit: 'chén nhỏ', badge: 'Bắt buộc', note: 'Khuấy sẵn trước khi bật bếp.' },
                { id: 'bpb_butter', name: 'Bơ lạt + 2 tép tỏi băm', baseQty: 10, unit: 'g', badge: 'Nên có', note: 'Cho vào cuối cùng để sốt thơm ngậy.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Ốp la trứng', title: 'Chiên trứng ốp la viền giòn lòng đào', durationLabel: '3 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Chiên viền giòn' },
              timers: [{ label: 'Ốp la 2p30', seconds: 150 }],
              instructions: [
                `Làm nóng nồi mức 5 với 1 muỗng dầu ăn, đập ${formatQty(1*n)} quả trứng vào chiên 2,5 phút đến khi viền lòng trắng giòn vàng, lòng đỏ còn dẻo.`,
                'Gắp trứng đặt sẵn lên tô cơm nóng.'
              ],
              warning: 'Không rửa nồi, giữ lại phần dầu nóng để xào thịt bò ngay.'
            },
            {
              id: 2, shortName: 'Xào bò lửa lớn', title: 'Áp chảo nhanh thịt bò & hành tây', durationLabel: '2 phút',
              heat: { level: 'Mức 8', watt: '1600W', temp: '200°C', ledCount: 8, isOffHighlight: false, color: '#DC2626', tag: 'Nhiệt cao giữ nước thịt' },
              timers: [{ label: 'Xào bò 90 giây', seconds: 90 }],
              instructions: [
                `Tăng lên mức 8, phi nhanh tỏi băm 10 giây rồi cho ${formatQty(120*n)}g thịt bò và ${formatQty(40*n)}g hành tây vào đảo liên tục đúng 70–90 giây.`,
                'Thịt vừa chuyển màu tái hồng khoảng 80% là hạ lửa ngay.'
              ],
              warning: 'Không xào thịt bò ở lửa nhỏ dưới 1200W vì bò sẽ tiết nước và dai cứng.'
            },
            {
              id: 3, shortName: 'Áo sốt tiêu', title: 'Rưới sốt tiêu đen & bơ lạt hoàn thiện', durationLabel: '2 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#E8961E', tag: 'Sốt sánh bóng' },
              timers: [{ label: 'Áo sốt 1 phút', seconds: 60 }],
              instructions: [
                `Hạ mức 4, đổ chén sốt tiêu đen đã pha sẵn và ${formatQty(10*n)}g bơ lạt vào đảo nhanh 45–60 giây cho sốt sánh bóng bao quanh từng lát bò.`,
                'Tắt bếp, trút toàn bộ bò sốt tiêu lên tô cơm trứng ốp la và rắc hành lá.'
              ],
              warning: 'Nếu muốn sốt đặc hơn kiểu nhà hàng, hòa thêm 1/2 thìa cà phê bột bắp vào chén sốt trước khi đổ.'
            }
          ],
          inductionRows: [
            { stage: '1. Chiên trứng ốp la', intensity: 55, color: '#D97706', level: 'Mức 5', watt: '1000W', temp: '150°C', tip: 'Viền giòn, lòng đỏ chảy' },
            { stage: '2. Xào nhanh thịt bò', intensity: 88, color: '#DC2626', level: 'Mức 8', watt: '1600W', temp: '200°C', tip: 'Đảo nhanh đúng 90 giây' },
            { stage: '3. Áo sốt tiêu & bơ', intensity: 44, color: '#E8961E', level: 'Mức 4', watt: '800W', temp: '130°C', tip: 'Bơ tan là tắt bếp ngay' }
          ],
          rescueCases: [
            { id: 'spicy', label: 'Tiêu hơi nồng cay', icon: 'flame', cause: 'Cho hơi nhiều tiêu đập dập.', fixes: ['Thêm 1/2 muỗng bơ lạt hoặc 1 muỗng sữa tươi không đường đảo nhanh 15 giây để dịu vị cay nồng.'], dont: 'Không thêm nước lã làm loãng sốt.' },
            { id: 'salty', label: 'Sốt hơi mặn', icon: 'salt', cause: 'Dầu hào và nước tương cô đặc.', fixes: ['Thêm 2 muỗng nước lọc + 1/3 muỗng đường, đảo sôi nhẹ 20 giây rồi chan lên nhiều cơm trắng.'], dont: 'Không đun cạn thêm.' }
          ]
        },
        {
          id: 'com-ga-hai-nam-1-noi',
          kcal: 570,
          costVnd: 44000,
          title: 'Cơm Gà Hải Nam Thơm Gừng Hành 1 Nồi',
          shortTitle: 'Cơm Gà Hải Nam',
          category: 'rice',
          timeMin: 28,
          difficulty: 'Dễ',
          flavor: 'Thơm béo dịu nhẹ mềm mọng',
          hasSpiceControl: false,
          image: './images/com-ga-hai-nam-1-noi.webp',
          requiredPantry: ['rice', 'chicken'],
          optionalPantry: ['veggies'],
          heroDesc: 'Hạt cơm nấu trực tiếp cùng nước luộc gà vàng óng thơm mùi gừng tỏi lá dứa, thịt đùi gà chín mọng da bóng mịn, ăn kèm dưa leo và chén sốt gừng hành tuyệt hảo.',
          onePotLogic: '<strong>Rang thơm gạo với tỏi gừng &amp; chút mỡ/da gà</strong> → <strong>Đặt đùi gà lên mặt gạo nấu chín cùng lúc trong 1 nồi</strong> → <strong>Pha sốt gừng hành ăn nóng</strong>.',
          goldenTip: 'Xào hạt gạo sống với tỏi gừng băm và 1/4 thìa bột nghệ khoảng 2 phút trước khi đổ nước giúp hạt cơm tơi bóng vàng ươm và thơm lừng như tiệm Singapore.',
          ingredientGroups: [
            {
              group: 'Gạo & Đùi gà', icon: 'drumstick',
              items: [
                { id: 'cghn_chk', name: 'Má đùi gà rút xương còn da (xát muối gừng rửa sạch)', baseQty: 180, unit: 'g', badge: 'Bắt buộc', note: 'Ướp nhẹ chút muối và dầu mè.' },
                { id: 'cghn_rice', name: 'Gạo tẻ thơm vo sạch, để thật ráo nước', baseQty: 120, unit: 'g', badge: 'Bắt buộc', note: 'Tỉ lệ nước chuẩn: 1 gạo : 1,2 nước.' }
              ]
            },
            {
              group: 'Sốt gừng hành & Ăn kèm', icon: 'flame',
              items: [
                { id: 'cghn_ging', name: 'Gừng băm + hành lá băm + 1,5 thìa dầu nóng + 1/3 thìa muối', baseQty: 20, unit: 'g', badge: 'Bắt buộc', note: 'Trộn đều làm sốt gừng hành ăn kèm siêu bắt cơm.' },
                { id: 'cghn_cuc', name: 'Dưa leo cắt lát + ngò rí + 2 lá dứa + 1/4 thìa bột nghệ', baseQty: 60, unit: 'g', badge: 'Nên có', note: 'Lá dứa thả vào nồi giúp cơm thơm dịu.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Rang thơm gạo nghệ', title: 'Phi thơm tỏi gừng & đảo săn hạt gạo', durationLabel: '4 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Rang thơm hạt gạo' },
              timers: [{ label: 'Đảo gạo 3p', seconds: 180 }],
              instructions: [
                `Làm nóng 1 thìa dầu ăn ở mức 5, phi thơm tỏi gừng băm, trút ${formatQty(120*n)}g gạo ráo nước và 1/4 thìa bột nghệ vào đảo đều 2,5 phút cho hạt gạo bóng săn.`
              ],
              warning: 'Đảo đều tay để gạo không dính đáy nồi.'
            },
            {
              id: 2, shortName: 'Nấu cơm & gà 1 nồi', title: 'Đặt gà lên mặt gạo nấu chín mềm thơm', durationLabel: '20 phút',
              heat: { level: 'Mức 2', watt: '400W', temp: '95°C', ledCount: 2, isOffHighlight: false, color: '#E8961E', tag: 'Nấu cơm liu riu' },
              timers: [{ label: 'Nấu cơm gà 16p', seconds: 960 }],
              instructions: [
                `Đổ ${formatQty(155*n)}ml nước lọc cùng chút hạt nêm và lá dứa vào gạo, đặt ${formatQty(180*n)}g má đùi gà (úp mặt da lên trên) lên mặt gạo. Bật mức 7 vừa sôi bùng thì hạ ngay mức 2 đậy kín nắp nấu 16 phút.`,
                `Tắt bếp (0W), để nguyên nắp ủ thêm 5 phút cho cơm ráo dẻo và gà chín mọng. Thái lát gà, xới cơm ra đĩa, xếp dưa leo và rưới sốt gừng hành.`
              ],
              warning: 'Tuyệt đối không mở nắp trong 16 phút nấu để cơm chín đều không bị sống.'
            }
          ]
        },
        {
          id: 'nui-xao-bo',
          kcal: 590,
          costVnd: 36000,
          title: 'Nui Xào Bò Sốt Cà Chua Trứng Lòng Đào',
          shortTitle: 'Nui Xào Bò Sốt Cà',
          category: 'noodle',
          timeMin: 18,
          difficulty: 'Dễ',
          flavor: 'Chua ngọt đậm đà kiểu Sài Gòn',
          hasSpiceControl: true,
          image: './images/nui-xao-bo.webp',
          requiredPantry: ['tomato', 'meat', 'egg'],
          optionalPantry: ['veggies', 'butter'],
          heroDesc: 'Món nui xào bò trứ danh vỉa hè Sài Gòn phiên bản 1 nồi: nui dẻo thấm sốt cà chua tương ớt bóng đỏ, thịt bò mềm ngọt và trứng ốp la béo ngậy.',
          onePotLogic: 'Luộc nui trước rồi vớt trộn dầu → lau khô nồi ốp la trứng → xào nhanh bò lửa lớn mức 8 → đảo nui với sốt cà chua tương ớt và bơ trong cùng 1 nồi.',
          goldenTip: 'Thêm 1 thìa cà phê tương ớt và 1/2 thìa bơ lạt vào sốt cà chua sẽ tạo ra đúng hương vị "nui xào bò hàng quán" béo thơm khó cưỡng.',
          substitutions: [
            'Không có <strong>thịt bò</strong>: thay bằng xúc xích thái lát hoặc thịt heo bằm.',
            'Không có <strong>nui ống</strong>: dùng nui xoắn, nui sò hoặc mì Ý bẻ đôi đều ngon.'
          ],
          ingredientGroups: [
            {
              group: 'Nui, Bò & Trứng',
              icon: 'utensils',
              items: [
                { id: 'nxb_nui', name: 'Nui khô (ống hoặc xoắn)', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Luộc vừa chín tới 7–8 phút.' },
                { id: 'nxb_beef', name: 'Thịt bò thái mỏng', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Ướp xíu dầu ăn, tỏi băm và nước tương.' },
                { id: 'nxb_egg', name: 'Trứng gà tươi', baseQty: 1, unit: 'quả', badge: 'Bắt buộc', note: 'Chiên ốp la lòng đào.' },
                { id: 'nxb_water', name: 'Nước luộc nui', baseQty: 1, unit: 'lít', badge: 'Bắt buộc', isWaterMatched: true, note: 'Giữ lại 2 muỗng nước luộc để xào sốt.' }
              ]
            },
            {
              group: 'Sốt cà chua xào nui',
              icon: 'flame',
              items: [
                { id: 'nxb_tomato', name: 'Tương cà (ketchup) / Sốt cà chua', baseQty: 2.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Tạo màu đỏ bóng và vị chua ngọt.' },
                { id: 'nxb_chili', name: 'Tương ớt', baseQty: 1, unit: 'muỗng canh', badge: 'Bắt buộc', isSpice: true, note: 'Tự động chỉnh theo độ cay.' },
                { id: 'nxb_butter', name: 'Bơ lạt + hành tây thái múi', baseQty: 10, unit: 'g', badge: 'Nên có', note: 'Giúp nui xào thơm nức mũi.' }
              ]
            }
          ],
          buildSteps: (n, spice) => [
            {
              id: 1, shortName: 'Luộc nui', title: 'Luộc nui vừa chín tới & trộn dầu', durationLabel: '8 phút',
              heat: { level: 'Mức 7', watt: '1400W', temp: '185°C', ledCount: 7, isOffHighlight: false, color: '#EA580C', tag: 'Luộc sôi đều' },
              timers: [{ label: 'Luộc nui 7p30', seconds: 450 }],
              instructions: [
                `Đun sôi ${getBoilingWaterLiters(n)} lít nước với 1/2 thìa muối, cho ${formatQty(100*n)}g nui vào luộc 7,5 phút ở mức 7.`,
                'Múc giữ lại 2 muỗng nước luộc, đổ nui ra rổ trộn ngay 1 thìa dầu ăn, dùng khăn giấy lau khô đáy nồi.'
              ],
              warning: 'Không luộc nui quá mềm vì lát nữa còn đảo thêm 2 phút với sốt.'
            },
            {
              id: 2, shortName: 'Ốp la & xào bò', title: 'Chiên trứng ốp la rồi xào bò lửa lớn', durationLabel: '4 phút',
              heat: { level: 'Mức 8', watt: '1600W', temp: '200°C', ledCount: 8, isOffHighlight: false, color: '#DC2626', tag: 'Xào bò lửa lớn' },
              timers: [{ label: 'Ốp la 2p', seconds: 120 }, { label: 'Xào bò 60s', seconds: 60 }],
              instructions: [
                `Ốp la ${formatQty(1*n)} trứng ở mức 5 (1000W (Mức 5 để ốp la rồi tăng Mức 8 – 1600W khi xào bò)) khoảng 2 phút rồi gắp ra đĩa.`,
                `Tăng lên mức 8, xào nhanh ${formatQty(100*n)}g thịt bò với hành tây đúng 60 giây cho vừa chín tới rồi gắp ra đĩa để bò không bị dai.`
              ],
              warning: 'Gắp thịt bò ra trước khi xào nui là bí quyết giúp bò mềm mọng.'
            },
            {
              id: 3, shortName: 'Xào nui sốt cà', title: 'Đảo nui thấm sốt cà chua bơ tỏi', durationLabel: '3 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Áo sốt bóng đỏ' },
              timers: [{ label: 'Đảo nui 2 phút', seconds: 120 }],
              instructions: [
                `Hạ mức 5, cho ${formatQty(10*n)}g bơ lạt, ${formatQty(2.5*n)} muỗng sốt cà chua, ${formatQty(1*n*getSpiceMultiplier(spice))} muỗng tương ớt và 2 muỗng nước luộc nui vào khuấy sôi nhẹ.`,
                'Trút nui vào đảo đều 1,5 phút cho sốt bám bóng đỏ từng ống nui, cuối cùng cho thịt bò vào đảo nhanh 15 giây rồi tắt bếp, đặt trứng ốp la lên trên.'
              ],
              warning: 'Rắc thêm hành lá và ăn kèm nước tương tỏi ớt sẽ chuẩn vị Sài Gòn 100%.'
            }
          ],
          inductionRows: [
            { stage: '1. Luộc nui chín tới', intensity: 78, color: '#EA580C', level: 'Mức 7', watt: '1400W', temp: '185°C', tip: 'Giữ lại 2 muỗng nước luộc' },
            { stage: '2. Ốp la trứng & xào bò', intensity: 88, color: '#DC2626', level: 'Mức 8', watt: '1600W', temp: '200°C', tip: 'Xào bò đúng 60 giây rồi vớt ra' },
            { stage: '3. Đảo nui áo sốt cà', intensity: 55, color: '#D97706', level: 'Mức 5', watt: '1000W', temp: '150°C', tip: 'Trộn bò vào sau cùng 15 giây' }
          ],
          rescueCases: COMMON_PASTA_RESCUE
        },
        {
          id: 'mi-tron-top-mo',
          kcal: 550,
          costVnd: 21000,
          title: 'Mì Trộn Tóp Mỡ Tỏi Phi Trứng Lòng Đào 12 Phút',
          shortTitle: 'Mì Trộn Tóp Mỡ 12p',
          category: 'noodle',
          timeMin: 12,
          difficulty: 'Rất dễ',
          flavor: 'Giòn rụm, đậm đà cực cuốn',
          hasSpiceControl: true,
          image: './images/mi-tron-top-mo.webp',
          requiredPantry: ['noodle', 'egg'],
          optionalPantry: ['meat'],
          heroDesc: 'Cứu tinh đêm khuya và cuối tháng chỉ ~21k: sợi mì dai giòn quyện sốt nước tương tỏi phi bóng bẩy, tóp mỡ giòn tan và trứng chần lòng đào chảy béo.',
          onePotLogic: 'Pha sẵn sốt trộn ngay trong tô ăn → dùng 1 nồi đun nước chần trứng lòng đào 3 phút rồi trụng luôn mì 2 phút trong chính nồi nước đó — chỉ rửa đúng 1 cái nồi sạch tinh.',
          goldenTip: 'Trụng mì xong chỉ vớt ráo 90% (giữ lại 1 muỗng nước nóng) rồi trộn ngay vào tô sốt để sợi mì bóng mướt, không bị vón cục hay quá mặn.',
          substitutions: [
            'Không có <strong>tóp mỡ</strong>: thay bằng xúc xích chiên giòn cắt hạt lựu hoặc hành phi giòn.',
            'Không ăn cay: bỏ sa tế, thêm 1/2 thìa dầu mè thơm.'
          ],
          ingredientGroups: [
            {
              group: 'Mì, Trứng & Tóp mỡ',
              icon: 'utensils',
              items: [
                { id: 'mtm_noodle', name: 'Mì gói (ưu tiên sợi dai như Indomie/Omachi)', baseQty: 1, unit: 'gói', badge: 'Bắt buộc', note: 'Chỉ dùng gói mì, tự pha sốt ngon hơn gấp đôi.' },
                { id: 'mtm_egg', name: 'Trứng gà tươi', baseQty: 1, unit: 'quả', badge: 'Bắt buộc', note: 'Chần lòng đào trực tiếp trong nồi.' },
                { id: 'mtm_pork', name: 'Tóp mỡ giòn + tỏi phi vàng', baseQty: 25, unit: 'g', badge: 'Nên có', note: 'Rắc sau cùng để giữ độ giòn rụm.' }
              ]
            },
            {
              group: 'Sốt trộn thần thánh (pha sẵn trong tô)',
              icon: 'flame',
              items: [
                { id: 'mtm_soy', name: 'Nước tương + dầu hào (mỗi loại 1/2 mc)', baseQty: 1, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Nền vị mặn ngọt đậm đà.' },
                { id: 'mtm_chili', name: 'Tương ớt / Sa tế tỏi ớt', baseQty: 1, unit: 'muỗng cà phê', badge: 'Bắt buộc', isSpice: true, note: 'Tự chỉnh theo độ cay.' },
                { id: 'mtm_sugar', name: 'Đường + 1/2 thìa nước cốt tắc (quất) + hành lá', baseQty: 0.5, unit: 'muỗng cà phê', badge: 'Nên có', note: 'Cân vị béo của tóp mỡ cực bắt miệng.' }
              ]
            }
          ],
          buildSteps: (n, spice) => [
            {
              id: 1, shortName: 'Pha sốt trộn', title: 'Pha sẵn sốt trộn & hành lá ngay trong tô', durationLabel: '2 phút',
              heat: { level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', ledCount: 0, isOffHighlight: true, color: '#16A34A', tag: 'Pha sốt trong tô' },
              timers: [],
              instructions: [
                `Cho vào tô ăn: ${formatQty(1*n)} muỗng hỗn hợp nước tương–dầu hào, ${formatQty(1*n*getSpiceMultiplier(spice))} muỗng cà phê tương ớt/sa tế, ${formatQty(0.5*n)} muỗng cà phê đường, chút nước tắc và hành lá cắt nhỏ.`,
                'Khuấy tan đều để chờ mì nóng đổ vào.'
              ],
              warning: 'Nếu dùng kèm 1/3 gói muối mì có sẵn thì giảm bớt nước tương để không bị mặn.'
            },
            {
              id: 2, shortName: 'Chần trứng', title: 'Chần trứng lòng đào chuẩn 3 phút', durationLabel: '4 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Nước sôi lăn tăn' },
              timers: [{ label: 'Chần trứng 3 phút', seconds: 180 }],
              instructions: [
                `Đun sôi ${formatQty(600*n)}ml nước ở mức 8 rồi hạ ngay xuống mức 4 để nước chỉ sôi lăn tăn.`,
                `Đập ${formatQty(1*n)} quả trứng nhẹ nhàng sát mặt nước, chần đúng 3 phút (lòng trắng đông mềm, lòng đỏ còn chảy) rồi vớt ra chén riêng.`
              ],
              warning: 'Không để nước sôi sùng sục kẻo lòng trắng trứng bị đánh tan thành sợi.'
            },
            {
              id: 3, shortName: 'Trụng mì & trộn', title: 'Trụng mì 2 phút & trộn nóng cùng tóp mỡ', durationLabel: '3 phút',
              heat: { level: 'Mức 7', watt: '1400W', temp: '185°C', ledCount: 7, isOffHighlight: false, color: '#EA580C', tag: 'Trụng mì sợi dai' },
              timers: [{ label: 'Trụng mì 2 phút', seconds: 120 }],
              instructions: [
                `Tăng bếp lên mức 7, thả ${formatQty(1*n)} gói mì vào chính nồi nước đó trụng đúng 2 phút cho sợi mì vừa tơi dai.`,
                `Vớt mì kèm 1 muỗng nước nóng cho vào tô sốt trộn đều tay, đặt trứng lòng đào lên giữa và rắc ${formatQty(25*n)}g tóp mỡ, tỏi phi giòn rụm.`
              ],
              warning: 'Ăn ngay khi mì còn nóng và tóp mỡ còn giòn tan!'
            }
          ],
          inductionRows: [
            { stage: '1. Pha sốt sẵn trong tô', intensity: 0, color: '#16A34A', level: '0 (Tắt)', watt: '0W', temp: 'Tắt bếp', tip: 'Khuấy tan đường trước' },
            { stage: '2. Chần trứng lòng đào', intensity: 45, color: '#D97706', level: 'Mức 4', watt: '800W', temp: '130°C', tip: 'Nước chỉ sôi lăn tăn 3 phút' },
            { stage: '3. Trụng mì sợi dai', intensity: 78, color: '#EA580C', level: 'Mức 7', watt: '1400W', temp: '185°C', tip: 'Đúng 2 phút vớt ra trộn ngay' }
          ],
          rescueCases: [
            { id: 'salty', label: 'Mì trộn hơi mặn', icon: 'salt', cause: 'Cho quá tay nước tương.', fixes: ['Vắt thêm vài giọt tắc/chanh và thêm 1 muỗng nước nóng, đánh vỡ lòng đỏ trứng lòng đào trộn đều sẽ dịu mặn ngay.'], dont: 'Không rửa mì lại bằng nước lạnh.' }
          ]
        },
        {
          id: 'kimchi-soup',
          kcal: 460,
          costVnd: 35000,
          title: 'Canh Kim Chi Thịt Ba Chỉ Đậu Hũ Non 1 Nồi',
          shortTitle: 'Canh Kim Chi 1 Nồi',
          category: 'soup',
          timeMin: 16,
          difficulty: 'Rất dễ',
          flavor: 'Chua cay ấm nóng, giải ngán',
          hasSpiceControl: true,
          image: './images/kimchi-soup.webp',
          requiredPantry: ['kimchi', 'meat'],
          optionalPantry: ['veggies'],
          heroDesc: 'Nồi canh kim chi sôi lục bục chua cay đậm đà với ba chỉ mềm béo, đậu hũ non tan trong miệng và nấm kim châm giòn ngọt — ăn cùng cơm trắng hoặc mì gói đều hết sẩy.',
          onePotLogic: 'Áp chảo thịt ba chỉ ra mỡ → xào chín kim chi trong mỡ thịt cho dậy mùi → châm nước ninh 8 phút → thả đậu hũ non và nấm kim châm ở 2 phút cuối.',
          goldenTip: 'Xào kỹ kim chi với mỡ thịt ba chỉ 2 phút trước khi đổ nước là bí quyết giúp nước canh có màu đỏ óng đẹp và vị chua sâu, không bị gắt.',
          substitutions: [
            'Không có <strong>thịt ba chỉ</strong>: thay bằng thịt bò mỹ ba chỉ, cá ngừ hộp hoặc xúc xích.',
            'Không có <strong>nấm kim châm</strong>: thay bằng nấm đùi gà, nấm bào ngư hoặc giá đỗ.'
          ],
          ingredientGroups: [
            {
              group: 'Kim chi, Thịt & Đậu hũ',
              icon: 'utensils',
              items: [
                { id: 'kcs_kimchi', name: 'Kim chi cải thảo (nên dùng loại hơi chua)', baseQty: 120, unit: 'g', badge: 'Bắt buộc', note: 'Giữ lại cả 2 muỗng nước cốt kim chi.' },
                { id: 'kcs_pork', name: 'Thịt ba chỉ heo thái lát mỏng', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Có chút mỡ sẽ giúp nước canh béo ngọt.' },
                { id: 'kcs_tofu', name: 'Đậu hũ non (cắt khối vuông)', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Khoảng 1/2 hộp đậu hũ non.' },
                { id: 'kcs_enoki', name: 'Nấm kim châm + hành lá', baseQty: 50, unit: 'g', badge: 'Nên có', note: 'Cắt gốc, rửa sạch.' }
              ]
            },
            {
              group: 'Nước dùng chua cay',
              icon: 'flame',
              items: [
                { id: 'kcs_water', name: 'Nước lọc (hoặc nước vo gạo lần 2)', baseQty: 400, unit: 'ml', badge: 'Bắt buộc', note: 'Nước vo gạo giúp canh sánh đậm kiểu Hàn.' },
                { id: 'kcs_paste', name: 'Tương ớt Hàn Gochujang (hoặc ớt bột + 1/2 mc nước mắm)', baseQty: 1, unit: 'muỗng canh', badge: 'Bắt buộc', isSpice: true, note: 'Tạo màu đỏ đẹp và vị cay ấm.' }
              ]
            }
          ],
          buildSteps: (n, spice) => [
            {
              id: 1, shortName: 'Xào thịt & kim chi', title: 'Áp chảo ba chỉ & xào dậy mùi kim chi', durationLabel: '4 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Xào dậy mùi' },
              timers: [{ label: 'Xào kim chi 3p', seconds: 180 }],
              instructions: [
                `Bật mức 6 (không cần thêm dầu), áp chảo ${formatQty(100*n)}g thịt ba chỉ 2 phút cho xém cạnh và tiết mỡ.`,
                `Cho ${formatQty(120*n)}g kim chi, ${formatQty(1*n*getSpiceMultiplier(spice))} muỗng tương ớt Gochujang và tỏi băm vào đảo đều 1,5 phút cho thơm nồng.`
              ],
              warning: 'Xào kim chi cho hơi trong lại rồi mới đổ nước, canh sẽ thơm gấp đôi.'
            },
            {
              id: 2, shortName: 'Ninh nước canh', title: 'Đun sôi & ninh ngọt nước canh kim chi', durationLabel: '8 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Sôi đều vừa' },
              timers: [{ label: 'Ninh canh 8 phút', seconds: 480 }],
              instructions: [
                `Châm ${formatQty(400*n)}ml nước lọc và nước cốt kim chi vào nồi, bật mức 8 cho sôi bùng rồi hạ xuống mức 5.`,
                'Đậy hé nắp đun 8 phút để thịt ba chỉ mềm và vị ngọt thịt hòa quyện với kim chi.'
              ],
              warning: 'Nêm thử sau 6 phút: nếu kim chi quá chua thì dằn thêm 1/2 muỗng cà phê đường.'
            },
            {
              id: 3, shortName: 'Thả đậu & nấm', title: 'Thả đậu hũ non & nấm kim châm', durationLabel: '2 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Sôi nhẹ giữ nguyên đậu' },
              timers: [{ label: 'Đun đậu nấm 2p', seconds: 120 }],
              instructions: [
                `Hạ mức 3, nhẹ nhàng thả ${formatQty(100*n)}g đậu hũ non và ${formatQty(50*n)}g nấm kim châm vào nồi.`,
                'Đun liu riu đúng 2 phút, rắc hành lá cắt xéo lên trên rồi tắt bếp dùng nóng.'
              ],
              warning: 'Không khuấy mạnh sau khi thả đậu hũ non kẻo đậu bị vỡ nát.'
            }
          ],
          inductionRows: [
            { stage: '1. Áp chảo ba chỉ & xào kim chi', intensity: 65, color: '#EA580C', level: 'Mức 6', watt: '1200W', temp: '170°C', tip: 'Xào kỹ kim chi 1,5 phút' },
            { stage: '2. Ninh ngọt nước canh', intensity: 55, color: '#D97706', level: 'Mức 5', watt: '1000W', temp: '150°C', tip: 'Đậy hé nắp 8 phút' },
            { stage: '3. Thả đậu hũ & nấm', intensity: 33, color: '#E8961E', level: 'Mức 3', watt: '600W', temp: '110°C', tip: 'Sôi nhẹ 2 phút, không khuấy mạnh' }
          ],
          rescueCases: [
            { id: 'sour', label: 'Canh quá chua', icon: 'flame', cause: 'Kim chi lên men lâu.', fixes: ['Thêm 1/2–1 muỗng cà phê đường + 1/2 muỗng dầu mè, đun sôi nhẹ 30 giây là vị chua dịu hẳn.'], dont: 'Không đổ thêm quá nhiều muối.' }
          ]
        },
        {
          id: 'pumpkin-cream-soup',
          kcal: 380,
          costVnd: 22000,
          title: 'Súp Kem Bí Đỏ Bơ Tỏi 1 Nồi',
          shortTitle: 'Súp Kem Bí Đỏ 1 Nồi',
          category: 'soup',
          timeMin: 18,
          difficulty: 'Rất dễ',
          flavor: 'Ngọt thanh, sánh mịn béo nhẹ',
          hasSpiceControl: false,
          image: './images/pumpkin-cream-soup.webp',
          requiredPantry: ['pumpkin', 'milk'],
          optionalPantry: ['butter', 'veggies'],
          heroDesc: 'Bữa tối nhẹ bụng chuẩn quán Âu chỉ ~22k mà không cần máy xay: thái lát bí đỏ thật mỏng ninh nhừ rồi dằm mịn trực tiếp bằng muôi trong 1 nồi cùng bơ tỏi và sữa tươi.',
          onePotLogic: 'Xào bơ tỏi & hành tây → cho bí đỏ thái lát mỏng 3mm ninh 10 phút → dằm mịn trực tiếp bằng muôi ngay trong nồi → hạ mức 2 đổ sữa tươi khuấy sánh.',
          goldenTip: 'Thái bí đỏ lát mỏng 2–3mm sẽ chín bở tan chỉ sau 10 phút, bạn chỉ cần dùng lưng muôi hoặc nĩa ép nhẹ là sánh mịn như xay bằng máy.',
          substitutions: [
            'Không có <strong>sữa tươi</strong>: thay bằng nước cốt dừa loãng (sẽ ra vị súp bí đỏ kiểu Thái cực thơm).',
            'Không có <strong>bánh mì ăn kèm</strong>: rắc thêm phô mai con bò cười hoặc hạt điều rang.'
          ],
          ingredientGroups: [
            {
              group: 'Bí đỏ & Kem sữa',
              icon: 'utensils',
              items: [
                { id: 'pcs_pump', name: 'Bí đỏ gọt vỏ, thái lát thật mỏng (2–3mm)', baseQty: 220, unit: 'g', badge: 'Bắt buộc', note: 'Thái mỏng giúp chín nhừ nhanh không cần máy xay.' },
                { id: 'pcs_milk', name: 'Sữa tươi không đường', baseQty: 120, unit: 'ml', badge: 'Bắt buộc', note: 'Tạo độ béo mịn tự nhiên.' },
                { id: 'pcs_water', name: 'Nước lọc', baseQty: 200, unit: 'ml', badge: 'Bắt buộc', note: 'Vừa xấp mặt bí để ninh bở.' }
              ]
            },
            {
              group: 'Bơ tỏi & Gia vị',
              icon: 'flame',
              items: [
                { id: 'pcs_butter', name: 'Bơ lạt + 2 tép tỏi + 30g hành tây băm', baseQty: 12, unit: 'g', badge: 'Bắt buộc', note: 'Nền mùi thơm béo kiểu Âu.' },
                { id: 'pcs_salt', name: 'Muối tinh + tiêu đen xay', baseQty: 0.5, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: 'Chút muối làm bật vị ngọt tự nhiên của bí.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào bơ & bí', title: 'Xào thơm bơ tỏi, hành tây & bí đỏ', durationLabel: '3 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Làm thơm bơ nhẹ' },
              timers: [{ label: 'Xào bí 2p30', seconds: 150 }],
              instructions: [
                `Làm tan chảy ${formatQty(12*n)}g bơ lạt ở mức 4, xào thơm hành tây và tỏi băm 1 phút (không để cháy vàng).`,
                `Cho ${formatQty(220*n)}g bí đỏ thái lát mỏng và xíu muối vào đảo đều 1,5 phút cho bí áo bơ bóng đẹp.`
              ],
              warning: 'Giữ nhiệt mức 4 để bơ thơm ngọt mà không bị cháy đen.'
            },
            {
              id: 2, shortName: 'Ninh bở & dằm', title: 'Ninh nhừ bí đỏ & dằm mịn trong nồi', durationLabel: '11 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Ninh nhừ' },
              timers: [{ label: 'Ninh bí 10 phút', seconds: 600 }],
              instructions: [
                `Châm ${formatQty(200*n)}ml nước lọc, đậy nắp đun sôi rồi giữ mức 5 trong đúng 10 phút đến khi dùng đũa xắn qua lát bí tan ngay.`,
                'Hạ bếp xuống mức 1, dùng lưng muôi (hoặc nĩa) ép dằm đều trực tiếp trong nồi khoảng 1 phút cho bí nhuyễn mịn.'
              ],
              warning: 'Nếu muốn mịn mượt 100% kiểu nhà hàng, có thể rây nhanh qua vợt lọc.'
            },
            {
              id: 3, shortName: 'Hòa sữa tươi', title: 'Thêm sữa tươi khuấy sánh mượt', durationLabel: '2 phút',
              heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Lửa nhỏ không sôi bùng' },
              timers: [{ label: 'Khuấy sánh 1p30', seconds: 90 }],
              instructions: [
                `Rót từ từ ${formatQty(120*n)}ml sữa tươi không đường vào nồi ở mức 2, khuấy đều tay 1,5 phút cho súp sánh vàng óng.`,
                'Nêm lại muối tiêu vừa miệng, tắt bếp múc ra tô (ngon hơn khi chấm kèm bánh mì nướng áp chảo).'
              ],
              warning: 'Không đun sôi bùng ở mức cao sau khi cho sữa để tránh sữa tách béo.'
            }
          ],
          inductionRows: [
            { stage: '1. Xào thơm bơ tỏi & bí', intensity: 44, color: '#D97706', level: 'Mức 4', watt: '800W', temp: '130°C', tip: 'Không để bơ cháy' },
            { stage: '2. Ninh bở bí lát mỏng', intensity: 55, color: '#EA580C', level: 'Mức 5', watt: '1000W', temp: '150°C', tip: 'Đậy nắp 10 phút rồi dằm mịn' },
            { stage: '3. Khuấy sánh với sữa', intensity: 22, color: '#0284C7', level: 'Mức 2', watt: '450W', temp: '90°C', tip: 'Sôi lăn tăn nhẹ là tắt bếp' }
          ],
          rescueCases: [
            { id: 'thick', label: 'Súp quá đặc', icon: 'droplets', cause: 'Bí dẻo nhiều tinh bột.', fixes: ['Thêm 30–50ml sữa tươi hoặc nước nóng, khuấy đều mức 2 trong 30 giây.'], dont: 'Không đun sôi mạnh.' },
            { id: 'bland', label: 'Vị hơi nhạt', icon: 'sparkles', cause: 'Bí đỏ nhạt vị.', fixes: ['Thêm 1 nhúm muối tinh + 1 miếng phô mai con bò cười dằm tan là đậm đà ngay.'], dont: 'Không cho nước mắm vào súp kem.' }
          ]
        },
        {
          id: 'thit-kho-trung-cut',
          kcal: 650,
          costVnd: 45000,
          title: 'Thịt Ba Chỉ Kho Trứng Cút 1 Nồi',
          shortTitle: 'Thịt Kho Trứng Cút',
          category: 'braise',
          timeMin: 28,
          difficulty: 'Dễ',
          flavor: 'Đậm đà, mềm béo, màu cánh gián',
          hasSpiceControl: false,
          image: './images/thit-kho-trung-cut.webp',
          requiredPantry: ['pork', 'egg'],
          optionalPantry: ['veggies'],
          heroDesc: 'Món kho quốc dân hao cơm chuẩn 1 nồi: thắng nước màu trực tiếp, áp chảo thịt săn cạnh rồi kho liu riu cùng trứng cút cho thấm đẫm trong 28 phút.',
          onePotLogic: 'Thắng đường trực tiếp ở mức 4 → áp chảo ba chỉ săn mặt → đổ nước dừa/nước lọc + nước mắm + trứng cút luộc bóc vỏ kho liu riu mức 3 đến khi nước sánh.',
          goldenTip: 'Thắng đường ở mức 4 (800W) và đổ ngay nước khi đường vừa chuyển màu hổ phách giúp nước kho bóng đẹp mà tuyệt đối không bị đắng.',
          substitutions: [
            'Không có <strong>trứng cút</strong>: thay bằng 2 quả trứng gà luộc bổ đôi hoặc thêm củ cải trắng.',
            'Không có <strong>nước dừa tươi</strong>: dùng nước lọc + thêm 1/2 muỗng cà phê đường phèn.'
          ],
          ingredientGroups: [
            {
              group: 'Thịt & Trứng',
              icon: 'utensils',
              items: [
                { id: 'tkt_pork', name: 'Thịt ba chỉ cắt miếng vuông 2,5cm', baseQty: 220, unit: 'g', badge: 'Bắt buộc', note: 'Chọn miếng nạc mỡ xen kẽ để kho mềm không khô.' },
                { id: 'tkt_quail', name: 'Trứng cút đã luộc bóc vỏ (hoặc 2 trứng gà)', baseQty: 8, unit: 'quả', badge: 'Bắt buộc', note: 'Mua loại bóc sẵn ở siêu thị siêu tiện.' }
              ]
            },
            {
              group: 'Nước kho & Gia vị',
              icon: 'flame',
              items: [
                { id: 'tkt_coco', name: 'Nước dừa tươi (hoặc nước lọc)', baseQty: 220, unit: 'ml', badge: 'Bắt buộc', note: 'Giúp thịt mềm nhanh và ngọt thanh.' },
                { id: 'tkt_sauce', name: 'Nước mắm ngon + 1 muỗng cà phê đường thắng màu', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Nêm cân bằng mặn ngọt.' },
                { id: 'tkt_arom', name: 'Hành tím băm + tiêu xay + hành lá, ớt', baseQty: 1, unit: 'muỗng canh', badge: 'Tùy chọn', note: 'Tăng hương thơm chuẩn cơm nhà.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Thắng màu & săn thịt', title: 'Thắng nước màu & áp chảo săn thịt ba chỉ', durationLabel: '6 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Thắng màu chuẩn' },
              timers: [{ label: 'Săn thịt 4p', seconds: 240 }],
              instructions: [
                `Cho ${formatQty(1*n)} muỗng cà phê đường và 1 muỗng canh nước vào nồi ở mức 4. Khi đường tan chuyển màu cánh gián, cho hành tím băm và ${formatQty(220*n)}g ba chỉ vào đảo đều 4 phút cho thịt săn cạnh, ra bớt mỡ.`,
                `Nêm ${formatQty(1.5*n)} muỗng canh nước mắm ngon, đảo nhanh 30 giây cho thịt thấm hương mắm.`
              ],
              warning: 'Không bật bếp quá mức 5 khi thắng đường vì bếp từ lên nhiệt rất nhanh, dễ khét.'
            },
            {
              id: 2, shortName: 'Kho liu riu', title: 'Kho mềm thịt & trứng cút thấm vị', durationLabel: '22 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Kho liu riu' },
              timers: [{ label: 'Kho thịt 20p', seconds: 1200 }],
              instructions: [
                `Đổ ${formatQty(220*n)}ml nước dừa tươi (hoặc nước lọc) vào, bật mức 7 cho sôi bùng rồi vớt bọt nhẹ.`,
                `Thả ${formatQty(8*n)} quả trứng cút vào, hạ về mức 3 đậy nắp hờ kho liu riu 20 phút đến khi nước sánh kẹo màu cánh gián. Rắc hành lá, tiêu và ớt cắt lát rồi tắt bếp.`
              ],
              warning: 'Đảo nhẹ tay khi nước sắp cạn để trứng cút không bị vỡ.'
            }
          ]
        },
        {
          id: 'ga-rim-mam-toi',
          kcal: 540,
          costVnd: 38000,
          title: 'Gà Rim Mắm Tỏi Ớt Kẹo Bóng',
          shortTitle: 'Gà Rim Mắm Tỏi',
          category: 'braise',
          timeMin: 22,
          difficulty: 'Dễ',
          flavor: 'Mặn ngọt đậm đà, thơm lừng tỏi phi',
          hasSpiceControl: true,
          image: './images/ga-rim-mam-toi.webp',
          requiredPantry: ['chicken'],
          optionalPantry: ['butter'],
          heroDesc: 'Đùi gà góc tư hoặc má đùi áp chảo da vàng giòn bằng chính mỡ gà, sau đó rim kẹo sốt mắm tỏi ớt sóng sánh ngay trong 1 chảo/nồi.',
          onePotLogic: 'Áp chảo mặt da gà trước ở mức 6 cho ra mỡ vàng giòn → chắt bớt mỡ thừa → đổ chén sốt mắm tỏi ớt rim mức 3 cho kẹo bóng.',
          goldenTip: 'Đặt mặt da gà úp xuống trước khi chảo vừa ấm và không lật sớm trong 4 phút đầu để da vàng rụm, không dính đáy.',
          substitutions: [
            'Không có <strong>má đùi gà</strong>: dùng cánh gà hoặc ức gà cắt khối vuông (giảm thời gian rim còn 6 phút).',
            'Ăn ít cay: bỏ ớt tươi, thay bằng 1/2 muỗng cà phê tiêu đen.'
          ],
          ingredientGroups: [
            {
              group: 'Thịt gà',
              icon: 'utensils',
              items: [
                { id: 'grm_chick', name: 'Má đùi gà (hoặc cánh gà) khứa nhẹ mặt thịt', baseQty: 250, unit: 'g', badge: 'Bắt buộc', note: 'Thấm thật khô bằng giấy ăn để áp chảo không bắn dầu.' }
              ]
            },
            {
              group: 'Sốt mắm tỏi ớt',
              icon: 'flame',
              items: [
                { id: 'grm_garlic', name: 'Tỏi băm + tỏi cắt lát phi thơm', baseQty: 15, unit: 'g', badge: 'Bắt buộc', note: 'Linh hồn của món gà rim.' },
                { id: 'grm_sauce', name: 'Nước mắm + đường + tương ớt (tỷ lệ 1 : 1 : 1)', baseQty: 3, unit: 'muỗng canh', isSpice: true, badge: 'Bắt buộc', note: 'Pha sẵn cùng 3 muỗng canh nước lọc.' },
                { id: 'grm_herb', name: 'Hành lá, ớt sừng cắt lát', baseQty: 10, unit: 'g', badge: 'Tùy chọn', note: 'Rắc lúc tắt bếp.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo da giòn', title: 'Áp chảo vàng giòn 2 mặt thịt gà', durationLabel: '10 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo vàng da' },
              timers: [{ label: 'Áp chảo mặt da 5p', seconds: 300 }, { label: 'Mặt còn lại 4p', seconds: 240 }],
              instructions: [
                `Làm nóng nồi với 1 muỗng cà phê dầu ở mức 6, úp mặt da ${formatQty(250*n)}g gà xuống áp chảo 5 phút cho da vàng giòn và tiết mỡ.`,
                `Lật mặt gà, áp chảo thêm 4 phút cho thịt chín 80%. Nếu mỡ ra nhiều, dùng giấy thấm bớt chỉ chừa lại 1 muỗng canh.`
              ],
              warning: 'Đậy nắp lưới hoặc nắp hé nếu thịt còn ẩm để tránh bắn dầu.'
            },
            {
              id: 2, shortName: 'Rim mắm tỏi', title: 'Phi tỏi & rim kẹo sốt mắm ớt', durationLabel: '12 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Rim kẹo bóng' },
              timers: [{ label: 'Rim sốt 8p', seconds: 480 }],
              instructions: [
                `Gạt gà sang một bên, cho ${formatQty(15*n)}g tỏi vào phi thơm 45 giây ở mức 4.`,
                `Đổ chén sốt (${formatQty(3*n)} muỗng canh hỗn hợp mắm-đường-tương ớt + ${formatQty(3*n)} muỗng canh nước) vào, hạ mức 3 rim 8 phút, liên tục rưới sốt lên mặt gà cho kẹo bóng. Rắc hành ớt và tắt bếp.`
              ],
              warning: 'Sốt có đường nên tuyệt đối giữ mức 3 lúc cuối để sốt kẹo trong, không cháy khét.'
            }
          ]
        },
        {
          id: 'tom-rim-thit-ba-chi',
          kcal: 590,
          costVnd: 48000,
          title: 'Tôm Rim Thịt Ba Chỉ Đậm Đà',
          shortTitle: 'Tôm Rim Thịt Ba Chỉ',
          category: 'braise',
          timeMin: 20,
          difficulty: 'Dễ',
          flavor: 'Ngọt tôm, béo ba chỉ, mặn ngọt đưa cơm',
          hasSpiceControl: false,
          image: './images/tom-rim-thit-ba-chi.webp',
          requiredPantry: ['shrimp', 'pork'],
          optionalPantry: ['veggies'],
          heroDesc: 'Cặp đôi hoàn hảo trên mâm cơm Việt: rang cháy cạnh ba chỉ để lấy mỡ thơm, sau đó rim chung tôm tươi cho vỏ bóng đỏ au, thấm đều gia vị.',
          onePotLogic: 'Rang cháy cạnh thịt ba chỉ ở mức 6 → đẩy thịt sang bên đảo tôm đổi màu → đổ sốt mắm đường rim kẹo mức 4 trong 6 phút.',
          goldenTip: 'Tôm rất nhanh chín, chỉ cho tôm vào sau khi thịt ba chỉ đã cháy cạnh vàng ruộm để tôm giữ được độ giòn ngọt.',
          substitutions: [
            'Không có <strong>ba chỉ</strong>: thay bằng nạc vai hoặc thịt heo xay rang săn.',
            'Muốn có màu đỏ đẹp hơn: thêm 1 muỗng cà phê dầu điều khi cho tôm vào.'
          ],
          ingredientGroups: [
            {
              group: 'Tôm & Thịt',
              icon: 'utensils',
              items: [
                { id: 'trt_pork', name: 'Thịt ba chỉ cắt lát mỏng 0,5cm', baseQty: 150, unit: 'g', badge: 'Bắt buộc', note: 'Thái mỏng giúp rang cháy cạnh siêu nhanh.' },
                { id: 'trt_shrimp', name: 'Tôm tươi cắt râu, rút chỉ lưng (để nguyên vỏ hoặc bóc)', baseQty: 160, unit: 'g', badge: 'Bắt buộc', note: 'Để ráo nước trước khi rim.' }
              ]
            },
            {
              group: 'Gia vị rim',
              icon: 'flame',
              items: [
                { id: 'trt_sauce', name: 'Nước mắm + đường + tiêu xay + hành tím băm', baseQty: 2, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Tỷ lệ 1,2 mắm : 0,8 đường.' },
                { id: 'trt_scallion', name: 'Hành lá cắt nhỏ & vài lát ớt', baseQty: 15, unit: 'g', badge: 'Tùy chọn', note: 'Tạo màu xanh nổi bật.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Rang ba chỉ', title: 'Rang cháy cạnh thịt ba chỉ lấy mỡ thơm', durationLabel: '8 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Rang cháy cạnh' },
              timers: [{ label: 'Rang thịt 6p', seconds: 360 }],
              instructions: [
                `Cho ${formatQty(150*n)}g thịt ba chỉ vào nồi khô (không cần dầu) ở mức 6, đảo đều 6 phút cho thịt tiết mỡ và cháy cạnh vàng thơm.`,
                `Chắt bớt mỡ thừa nếu quá nhiều, cho hành tím băm vào đảo 30 giây cho dậy mùi.`
              ],
              warning: 'Không đậy nắp khi rang thịt để thịt khô ráo và cháy cạnh ngon.'
            },
            {
              id: 2, shortName: 'Rim tôm kẹo', title: 'Cho tôm vào rim bóng đỏ thấm vị', durationLabel: '12 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Rim sánh kẹo' },
              timers: [{ label: 'Rim tôm thịt 7p', seconds: 420 }],
              instructions: [
                `Cho ${formatQty(160*n)}g tôm tươi vào đảo lửa vừa (mức 6) 2 phút đến khi tôm chuyển đỏ cong đều.`,
                `Hạ mức 4, nêm ${formatQty(2*n)} muỗng canh hỗn hợp nước mắm + đường + 2 muỗng canh nước lọc, rim liu riu 7 phút đến khi sốt kẹo bám bóng quanh tôm thịt. Rắc tiêu và hành lá rồi tắt bếp.`
              ],
              warning: 'Tắt bếp ngay khi sốt vừa sánh kẹo để tôm không bị khô cứng.'
            }
          ]
        },
        {
          id: 'dau-hu-sot-ca-chua',
          kcal: 440,
          costVnd: 24000,
          title: 'Đậu Hũ Sốt Cà Chua Thịt Bằm',
          shortTitle: 'Đậu Hũ Sốt Cà Chua',
          category: 'braise',
          timeMin: 18,
          difficulty: 'Rất dễ',
          flavor: 'Chua ngọt dịu, đậu mềm thấm sốt',
          hasSpiceControl: false,
          image: './images/dau-hu-sot-ca-chua.webp',
          requiredPantry: ['tofu', 'tomato'],
          optionalPantry: ['meat'],
          heroDesc: 'Món cơm nhà siêu tiết kiệm chỉ ~24k: áp chảo đậu hũ vàng nhẹ 2 mặt, sau đó xào thịt bằm và om trực tiếp trong sốt cà chua đậm đà.',
          onePotLogic: 'Áp chảo đậu hũ vàng 2 mặt → gạt sang rìa nồi xào thơm hành tỏi & thịt bằm → đổ cà chua/sốt cà chua om mức 4 trong 6 phút.',
          goldenTip: 'Dùng đậu hũ trắng chiên sẵn hoặc thấm khô đậu tươi trước khi áp chảo để miếng đậu vuông vức, không bị nát khi om sốt.',
          substitutions: [
            'Ăn chay / cuối tháng: bỏ <strong>thịt bằm</strong>, thay bằng nấm hương hoặc nấm đùi gà băm nhỏ vẫn cực kỳ ngọt nước.',
            'Không có <strong>sốt cà chua</strong>: dùng 2 quả cà chua tươi băm nhuyễn xào nhừ.'
          ],
          ingredientGroups: [
            {
              group: 'Đậu hũ & Thịt',
              icon: 'utensils',
              items: [
                { id: 'dhc_tofu', name: 'Đậu hũ chiên sẵn (hoặc đậu trắng cắt vuông 2,5cm)', baseQty: 200, unit: 'g', badge: 'Bắt buộc', note: 'Thấm ráo nước.' },
                { id: 'dhc_meat', name: 'Thịt heo bằm (tùy chọn)', baseQty: 80, unit: 'g', badge: 'Nên có', note: 'Giúp sốt béo ngọt hơn.' }
              ]
            },
            {
              group: 'Sốt cà chua',
              icon: 'flame',
              items: [
                { id: 'dhc_tom', name: 'Cà chua chín thái hạt lựu (hoặc 4 muỗng sốt cà chua)', baseQty: 150, unit: 'g', badge: 'Bắt buộc', note: 'Xào kỹ cho ra màu đỏ đẹp.' },
                { id: 'dhc_season', name: 'Nước mắm + đường + hạt nêm + hành ngò', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Nêm vừa khẩu vị gia đình.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo đậu', title: 'Áp chảo vàng nhẹ đậu hũ & xào thịt bằm', durationLabel: '8 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo nhanh' },
              timers: [{ label: 'Áp chảo đậu 5p', seconds: 300 }],
              instructions: [
                `Đun nóng 1 muỗng canh dầu ở mức 6, áp chảo ${formatQty(200*n)}g đậu hũ 5 phút cho vàng nhẹ các mặt rồi gạt gọn sang một bên nồi.`,
                `Cho hành tỏi băm và ${formatQty(80*n)}g thịt bằm vào phần trống của nồi, đảo tơi 2 phút cho thịt săn lại.`
              ],
              warning: 'Lật đậu nhẹ tay bằng phới silicon để giữ khối vuông đẹp mắt.'
            },
            {
              id: 2, shortName: 'Om sốt cà chua', title: 'Om đậu hũ thấm đẫm sốt cà chua', durationLabel: '10 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Om thấm sốt' },
              timers: [{ label: 'Om sốt 6p', seconds: 360 }],
              instructions: [
                `Cho ${formatQty(150*n)}g cà chua (hoặc sốt cà chua), ${80 * n}ml nước lọc và ${formatQty(1.5*n)} muỗng canh gia vị vào, hạ mức 4 đậy nắp om 6 phút cho cà chua nhừ sánh và thấm sâu vào đậu.`,
                `Rắc hành lá, ngò rí và tiêu đen xay, tắt bếp dùng nóng với cơm trắng.`
              ],
              warning: 'Nếu sốt đặc nhanh, châm thêm 2–3 muỗng nước ấm.'
            }
          ]
        },
        {
          id: 'trung-chan-shakshuka',
          kcal: 380,
          costVnd: 22000,
          title: 'Trứng Chần Sốt Cà Chua 10 Phút (Shakshuka)',
          shortTitle: 'Shakshuka 10 Phút',
          category: 'breakfast',
          timeMin: 10,
          difficulty: 'Rất dễ',
          flavor: 'Chua ngọt thơm thảo mộc, trứng lòng đào',
          hasSpiceControl: false,
          image: './images/trung-chan-shakshuka.webp',
          requiredPantry: ['egg', 'tomato'],
          optionalPantry: ['veggies', 'cheese'],
          heroDesc: 'Bữa sáng kiểu Địa Trung Hải siêu gọn 10 phút trong 1 chảo: xào sốt cà chua ớt chuông đậm vị rồi đập thẳng 2 quả trứng vào đậy nắp chín lòng đào.',
          onePotLogic: 'Xào thơm hành tây & ớt chuông 2 phút → đổ sốt cà chua đun sôi 2 phút → khoét 2 hố nhỏ đập trứng vào đậy nắp mức 3 trong 4 phút.',
          goldenTip: 'Đậy nắp kính và giữ lửa nhỏ mức 3 giúp lòng trắng chín mượt trong khi lòng đỏ vẫn tan chảy béo ngậy.',
          substitutions: [
            'Không có <strong>ớt chuông</strong>: chỉ cần hành tây + tỏi + sốt cà chua đã rất ngon.',
            'Ăn kèm bánh mì nướng hoặc bánh mì sandwich áp chảo giòn.'
          ],
          ingredientGroups: [
            {
              group: 'Nguyên liệu chính',
              icon: 'utensils',
              items: [
                { id: 'shk_egg', name: 'Trứng gà tươi', baseQty: 2, unit: 'quả', badge: 'Bắt buộc', note: 'Đập nhẹ tay để không vỡ lòng đỏ.' },
                { id: 'shk_tom', name: 'Sốt cà chua (hoặc cà chua hộp/tươi băm)', baseQty: 140, unit: 'g', badge: 'Bắt buộc', note: 'Nền sốt sánh đỏ.' },
                { id: 'shk_veg', name: 'Hành tây & ớt chuông cắt hạt lựu', baseQty: 60, unit: 'g', badge: 'Nên có', note: 'Tăng vị ngọt tự nhiên.' }
              ]
            },
            {
              group: 'Gia vị & Ăn kèm',
              icon: 'flame',
              items: [
                { id: 'shk_sp', name: 'Dầu ô liu/dầu ăn + tỏi băm + tiêu + chút muối', baseQty: 1, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Có thể thêm bột ớt paprika nếu thích.' },
                { id: 'shk_bread', name: 'Bánh mì ăn kèm & rau mùi tây/ngò rí', baseQty: 1, unit: 'ổ', badge: 'Tùy chọn', note: 'Chấm sốt cà chua siêu cuốn.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào nền sốt', title: 'Xào thơm hành tây, ớt chuông & sốt cà chua', durationLabel: '5 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Xào sốt sánh' },
              timers: [{ label: 'Xào sốt 4p', seconds: 240 }],
              instructions: [
                `Xào thơm ${formatQty(60*n)}g hành tây, ớt chuông và tỏi băm với dầu ăn ở mức 5 trong 2 phút.`,
                `Đổ ${formatQty(140*n)}g sốt cà chua + ${30 * n}ml nước + chút muối tiêu, đun sôi nhẹ 2 phút cho sốt sánh đặc.`
              ],
              warning: 'Sốt không nên quá khô trước khi cho trứng để đáy chảo không bị khét.'
            },
            {
              id: 2, shortName: 'Chần trứng lòng đào', title: 'Đập trứng vào sốt & đậy nắp chín lòng đào', durationLabel: '5 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Hấp trứng mượt' },
              timers: [{ label: 'Trứng lòng đào 4p', seconds: 240 }],
              instructions: [
                `Hạ bếp xuống mức 3. Dùng muôi tạo ${formatQty(2*n)} hố nhỏ trên mặt sốt rồi đập nhẹ ${formatQty(2*n)} quả trứng gà vào.`,
                `Đậy nắp kín 4 phút đến khi lòng trắng đông hẳn còn lòng đỏ vẫn mềm dẻo. Rắc tiêu đen, ngò rí (và chút bột phô mai nếu thích), tắt bếp dùng ngay.`
              ],
              warning: 'Tắt bếp sớm hơn 30 giây nếu bạn thích lòng đỏ chảy nhiều vì chảo giữ nhiệt khá lâu.'
            }
          ]
        },
        {
          id: 'chao-yen-mach-trung-nam',
          kcal: 350,
          costVnd: 20000,
          title: 'Cháo Yến Mạch Mặn Trứng Nấm 10 Phút',
          shortTitle: 'Cháo Yến Mạch Nấm',
          category: 'breakfast',
          timeMin: 10,
          difficulty: 'Rất dễ',
          flavor: 'Ấm bụng, ngọt nấm, giàu chất xơ',
          hasSpiceControl: false,
          image: './images/chao-yen-mach-trung-nam.webp',
          requiredPantry: ['oats', 'egg'],
          optionalPantry: ['veggies'],
          heroDesc: 'Bữa sáng ấm nóng, no lâu và nhẹ bụng chỉ 20k trong đúng 10 phút: xào thơm nấm đông cô rồi nấu yến mạch cán dẹt cùng trứng ngay trong 1 nồi.',
          onePotLogic: 'Xào thơm nấm & gừng thái sợi ở mức 5 → đổ nước sôi + yến mạch nấu 4 phút → thả trứng chần hoặc khuấy vân trứng rồi rưới dầu mè.',
          goldenTip: 'Xào nấm đông cô với vài giọt nước tương trước khi đổ nước giúp nồi cháo yến mạch thơm ngọt như cháo ninh xương.',
          substitutions: [
            'Không có <strong>nấm đông cô</strong>: thay bằng nấm kim châm, nấm đùi gà hoặc chút thịt bằm.',
            'Muốn tăng đạm: thêm 50g ức gà xé hoặc đậu hũ non.'
          ],
          ingredientGroups: [
            {
              group: 'Yến mạch & Topping',
              icon: 'utensils',
              items: [
                { id: 'cym_oats', name: 'Yến mạch cán dẹt (rolled oats)', baseQty: 55, unit: 'g', badge: 'Bắt buộc', note: 'Nấu nhanh 4 phút, sánh mịn không bị nhão.' },
                { id: 'cym_egg', name: 'Trứng gà', baseQty: 1, unit: 'quả', badge: 'Bắt buộc', note: 'Chần lòng đào hoặc đánh tan.' },
                { id: 'cym_mush', name: 'Nấm đông cô tươi (hoặc nấm hương ngâm nở) thái lát', baseQty: 60, unit: 'g', badge: 'Nên có', note: 'Tạo vị ngọt umami.' }
              ]
            },
            {
              group: 'Nước & Gia vị',
              icon: 'flame',
              items: [
                { id: 'cym_water', name: 'Nước lọc (hoặc nước dùng)', baseQty: 380, unit: 'ml', badge: 'Bắt buộc', note: 'Tỷ lệ chuẩn cho cháo sánh vừa.' },
                { id: 'cym_season', name: 'Nước tương + dầu mè + gừng sợi + hành lá, mè rang', baseQty: 1, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Khử mùi yến mạch hoàn hảo.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào nấm thơm', title: 'Xào thơm nấm đông cô & gừng sợi', durationLabel: '3 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Xào dậy mùi' },
              timers: [{ label: 'Xào nấm 2p', seconds: 120 }],
              instructions: [
                `Làm nóng 1 muỗng cà phê dầu mè (hoặc dầu ăn) ở mức 5, cho gừng sợi và ${formatQty(60*n)}g nấm thái lát vào xào thơm 2 phút cùng 1/2 muỗng canh nước tương.`
              ],
              warning: 'Gạt bớt vài lát nấm đẹp ra bát nhỏ nếu muốn bày lên mặt tô cho đẹp mắt.'
            },
            {
              id: 2, shortName: 'Nấu cháo & trứng', title: 'Nấu yến mạch sánh mịn & thả trứng', durationLabel: '7 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Nấu cháo nhanh' },
              timers: [{ label: 'Nấu cháo 5p', seconds: 300 }],
              instructions: [
                `Đổ ${formatQty(380*n)}ml nước vào nồi, bật mức 7 cho sôi rồi cho ${formatQty(55*n)}g yến mạch vào khuấy đều.`,
                `Hạ mức 4 nấu 4 phút cho cháo sánh mịn. Đập ${formatQty(1*n)} quả trứng vào (đậy nắp 2 phút nếu thích lòng đào, hoặc khuấy tan), nêm thêm nước tương, rắc hành lá & mè rang rồi tắt bếp.`
              ],
              warning: 'Khuấy đều đáy nồi 1–2 lần để yến mạch không dính đáy.'
            }
          ]
        },
        {
          id: 'mi-trung-dau-hanh',
          kcal: 480,
          costVnd: 18000,
          title: 'Mì Trứng Dầu Hành Tương Đen 10 Phút',
          shortTitle: 'Mì Dầu Hành Tương Đen',
          category: 'breakfast',
          timeMin: 10,
          difficulty: 'Rất dễ',
          flavor: 'Thơm nức hành phi, đậm vị tương đen',
          hasSpiceControl: false,
          image: './images/mi-trung-dau-hanh.webp',
          requiredPantry: ['noodle', 'egg'],
          optionalPantry: [],
          heroDesc: 'Món sáng kinh điển kiểu Thượng Hải chỉ 18k trong 10 phút: làm dầu hành phi thơm lừng, chiên trứng ốp la viền giòn rồi trộn thẳng mì với sốt tương đen.',
          onePotLogic: 'Luộc mì nhanh trong nồi vớt ra tô → đổ nước đi, lau khô nồi → chiên trứng ốp la & phi hành lá làm dầu hành tương đen rưới thẳng lên mì.',
          goldenTip: 'Tách riêng phần đầu hành trắng cho vào trước, phần lá xanh cho vào sau ở mức 4 để hành thơm ngọt mà không cháy đen.',
          substitutions: [
            'Không có <strong>mì trứng khô</strong>: dùng mì gói (bỏ gói bột nêm) hoặc mì sợi tươi đều cực hợp.',
            'Không có <strong>hắc xì dầu</strong>: thay bằng nước tương thường + 1/2 muỗng cà phê dầu hào.'
          ],
          ingredientGroups: [
            {
              group: 'Mì & Trứng',
              icon: 'utensils',
              items: [
                { id: 'mdh_noodle', name: 'Mì trứng khô (hoặc 1 vắt mì gói)', baseQty: 85, unit: 'g', badge: 'Bắt buộc', note: 'Luộc vừa chín tới để sợi dai.' },
                { id: 'mdh_egg', name: 'Trứng gà ốp la', baseQty: 1, unit: 'quả', badge: 'Bắt buộc', note: 'Chiên viền giòn lòng đào.' }
              ]
            },
            {
              group: 'Dầu hành tương đen',
              icon: 'flame',
              items: [
                { id: 'mdh_scallion', name: 'Hành lá cắt khúc dài 5cm', baseQty: 35, unit: 'g', badge: 'Bắt buộc', note: 'Rửa sạch thấm thật khô nước.' },
                { id: 'mdh_sauce', name: 'Nước tương + hắc xì dầu (hoặc dầu hào) + đường', baseQty: 2, unit: 'muỗng canh', badge: 'Bắt buộc', note: '1 muỗng nước tương + 0,5 muỗng tương đen + 0,5 muỗng đường.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Luộc mì dai', title: 'Luộc mì trứng vừa chín tới & vớt ra tô', durationLabel: '4 phút',
              heat: { level: 'Mức 8', watt: '1600W', temp: '200°C', ledCount: 8, isOffHighlight: false, color: '#DC2626', tag: 'Sôi nhanh' },
              timers: [{ label: 'Luộc mì 3p', seconds: 180 }],
              instructions: [
                `Đun sôi ${500 * n}ml nước ở mức 8, thả ${formatQty(85*n)}g mì trứng vào luộc 3 phút cho sợi vừa chín dai. Vớt mì ra tô, đổ nước luộc đi và dùng giấy ăn lau khô lòng nồi.`
              ],
              warning: 'Không luộc quá nhũn vì mì trộn dầu hành ngon nhất khi sợi còn săn dai.'
            },
            {
              id: 2, shortName: 'Ốp la & dầu hành', title: 'Chiên trứng ốp la & thắng dầu hành tương đen', durationLabel: '6 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Phi hành thơm' },
              timers: [{ label: 'Phi hành 2p30', seconds: 150 }],
              instructions: [
                `Cho 1,5 muỗng canh dầu ăn vào nồi ở mức 5, ốp la ${formatQty(1*n)} quả trứng viền giòn rồi gắp đặt lên tô mì.`,
                `Hạ mức 4, cho ${formatQty(35*n)}g hành lá cắt khúc vào phi 2 phút đến khi hành xém thơm. Đổ ${formatQty(2*n)} muỗng canh sốt tương đen vào sôi lăn tăn 15 giây rồi rưới toàn bộ lên tô mì trộn đều.`
              ],
              warning: 'Hạ xuống mức 3 hoặc tắt bếp ngay khi đổ nước tương vào dầu nóng để tránh bắn.'
            }
          ]
        },
        {
          id: 'banh-mi-chao-trung-xuc-xich',
          kcal: 520,
          costVnd: 25000,
          title: 'Bánh Mì Chảo Xúc Xích Trứng Ốp La',
          shortTitle: 'Bánh Mì Chảo 10p',
          category: 'breakfast',
          timeMin: 10,
          difficulty: 'Rất dễ',
          flavor: 'Nóng hổi, đậm đà sốt cà pate, béo trứng',
          hasSpiceControl: false,
          image: './images/banh-mi-chao-trung-xuc-xich.webp',
          requiredPantry: ['egg', 'sausage', 'tomato'],
          optionalPantry: ['butter'],
          heroDesc: 'Bữa sáng chuẩn tiệm Sài Gòn làm gọn trong 10 phút ngay trên 1 chảo bếp từ: xúc xích xém cạnh, trứng ốp la lòng đào và sốt cà chua thơm bơ.',
          onePotLogic: 'Áp chảo xúc xích vàng cạnh ở mức 5 → gạt sang một góc đập trứng ốp la → rưới sốt cà chua pha loãng + miếng bơ/pate xung quanh đun sôi lăn tăn.',
          goldenTip: 'Pha loãng sốt cà chua với 2 muỗng nước + chút tương ớt trước khi rưới vào chảo giúp sốt sôi xèo xèo hấp dẫn mà không cháy đáy.',
          substitutions: [
            'Có sẵn <strong>pate hộp</strong>: thả thêm 1 muỗng pate vào góc chảo cho chuẩn vị bánh mì chảo ngoài tiệm.',
            'Không có <strong>xúc xích</strong>: thay bằng chả lụa hoặc thịt nguội.'
          ],
          ingredientGroups: [
            {
              group: 'Topping chảo nóng',
              icon: 'utensils',
              items: [
                { id: 'bmc_egg', name: 'Trứng gà tươi', baseQty: 2, unit: 'quả', badge: 'Bắt buộc', note: 'Ốp la lòng đào.' },
                { id: 'bmc_saus', name: 'Xúc xích cắt lát xéo', baseQty: 80, unit: 'g', badge: 'Bắt buộc', note: 'Áp chảo vàng cạnh.' },
                { id: 'bmc_bread', name: 'Bánh mì giòn ăn kèm', baseQty: 1, unit: 'ổ', badge: 'Bắt buộc', note: 'Chấm sốt trực tiếp trên chảo.' }
              ]
            },
            {
              group: 'Sốt cà chua bơ',
              icon: 'flame',
              items: [
                { id: 'bmc_tom', name: 'Sốt cà chua + tương ớt + 30ml nước lọc', baseQty: 4, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Khuấy đều trong chén trước.' },
                { id: 'bmc_but', name: 'Bơ lạt (hoặc pate) + hành ngò, tiêu xay', baseQty: 10, unit: 'g', badge: 'Nên có', note: 'Tạo độ béo thơm chuẩn tiệm.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo xúc xích', title: 'Áp chảo xúc xích vàng cạnh với bơ', durationLabel: '4 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo thơm bơ' },
              timers: [{ label: 'Xúc xích 2p30', seconds: 150 }],
              instructions: [
                `Làm tan ${formatQty(10*n)}g bơ lạt (cùng chút dầu ăn) ở mức 5, cho ${formatQty(80*n)}g xúc xích cắt lát vào áp chảo 2,5 phút cho xém cạnh thơm phức rồi gạt sang một góc chảo.`
              ],
              warning: 'Không dùng lửa quá cao để bơ không bị khét.'
            },
            {
              id: 2, shortName: 'Ốp la & rưới sốt', title: 'Ốp la trứng & đun sôi sốt cà chua xung quanh', durationLabel: '6 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Chảo nóng xèo xèo' },
              timers: [{ label: 'Ốp la & sốt 3p30', seconds: 210 }],
              instructions: [
                `Hạ bếp xuống mức 4, đập nhẹ ${formatQty(2*n)} quả trứng gà vào phần trống của chảo.`,
                `Khi lòng trắng vừa định hình (khoảng 1 phút), rưới ${formatQty(4*n)} muỗng canh sốt cà chua pha sẵn xung quanh viền chảo (thêm pate nếu có), đậy nắp hờ 2,5 phút cho sốt sôi sánh và trứng chín lòng đào. Rắc hành ngò, tiêu rồi bưng cả chảo ra ăn nóng với bánh mì.`
              ],
              warning: 'Đặt chảo lên lót nồi chịu nhiệt khi ăn trực tiếp trên bàn.'
            }
          ]
        },
        {
          id: 'uc-ga-ap-chao-bong-cai',
          kcal: 360,
          costVnd: 34000,
          title: 'Ức Gà Áp Chảo Bông Cải Tỏi Tiêu',
          shortTitle: 'Ức Gà Bông Cải',
          category: 'eatclean',
          timeMin: 15,
          difficulty: 'Dễ',
          flavor: 'Mềm mọng không khô, thơm tỏi tiêu',
          hasSpiceControl: false,
          image: './images/uc-ga-ap-chao-bong-cai.webp',
          requiredPantry: ['chicken', 'broccoli'],
          optionalPantry: ['butter'],
          heroDesc: 'Món Eat Clean giàu đạm chỉ 360 kcal: áp chảo ức gà kiểu khóa nước giúp thịt mềm mọng, rồi hấp-xào bông cải xanh ngay trên lớp nước sốt tỏi tiêu cùng 1 chảo.',
          onePotLogic: 'Áp chảo ức gà 2 mặt mỗi mặt 3 phút ở mức 5 → cho bông cải + 3 muỗng nước vào đậy nắp hấp 3 phút để gà chín mọng và rau xanh giòn cùng lúc.',
          goldenTip: 'Xẻ đôi miếng ức gà theo chiều ngang (dày ~1,5cm) và đậy nắp 2 phút cuối giúp ức gà chín đều bên trong mà vẫn mọng nước tuyệt đối.',
          substitutions: [
            'Không có <strong>bông cải xanh</strong>: thay bằng đậu que, măng tây hoặc bí ngòi.',
            'Ăn kèm 1 củ khoai lang nhỏ hoặc 1/2 chén cơm gạo lứt nếu cần thêm tinh bột.'
          ],
          ingredientGroups: [
            {
              group: 'Đạm & Rau xanh',
              icon: 'utensils',
              items: [
                { id: 'ugb_chick', name: 'Ức gà phi lê cắt mỏng đều ~1,5cm', baseQty: 180, unit: 'g', badge: 'Bắt buộc', note: 'Ướp nhanh muối, tiêu đen, chút dầu ô liu.' },
                { id: 'ugb_broc', name: 'Bông cải xanh tách nhánh vừa ăn', baseQty: 150, unit: 'g', badge: 'Bắt buộc', note: 'Rửa sạch để ráo.' }
              ]
            },
            {
              group: 'Gia vị Eat Clean',
              icon: 'flame',
              items: [
                { id: 'ugb_gar', name: 'Tỏi đập dập nguyên tép + tiêu đen xay + dầu ô liu', baseQty: 1, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Dùng tỏi nguyên tép thơm dịu không cháy.' },
                { id: 'ugb_salt', name: 'Muối hồng/muối tinh + chút lá hương thảo (hoặc chanh)', baseQty: 0.5, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: 'Giữ vị tươi ngọt tự nhiên.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo ức gà', title: 'Áp chảo vàng đều 2 mặt ức gà khóa nước', durationLabel: '7 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo mọng nước' },
              timers: [{ label: 'Mặt 1: 3p', seconds: 180 }, { label: 'Mặt 2: 3p', seconds: 180 }],
              instructions: [
                `Làm nóng chảo với ${formatQty(1*n)} muỗng cà phê dầu ô liu ở mức 5, đặt ${formatQty(180*n)}g ức gà (đã xát muối tiêu) và tỏi nguyên tép vào áp chảo 3 phút không xê dịch.`,
                `Lật mặt ức gà, áp chảo thêm 3 phút cho vàng đều 2 mặt.`
              ],
              warning: 'Không bật bếp quá mức 6 vì ức gà nạc rất dễ bị khô mặt ngoài trước khi chín lõi.'
            },
            {
              id: 2, shortName: 'Hấp-xào bông cải', title: 'Cho bông cải vào hấp-xào chung 1 chảo', durationLabel: '8 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Hấp rau xanh giòn' },
              timers: [{ label: 'Đậy nắp 3p30', seconds: 210 }],
              instructions: [
                `Gạt gà sang một bên, thả ${formatQty(150*n)}g bông cải xanh vào chảo, rưới 3 muỗng canh nước lọc + xíu muối tiêu rồi đậy nắp kín 3,5 phút ở mức 4.`,
                `Mở nắp đảo nhanh bông cải 30 giây cho ráo nước, tắt bếp để ức gà nghỉ 2 phút rồi thái lát chéo dọn ra đĩa.`
              ],
              warning: 'Cho ức gà nghỉ 2 phút trước khi cắt để nước thịt không chảy mất.'
            }
          ]
        },
        {
          id: 'canh-rong-bien-dau-hu-tom',
          kcal: 290,
          costVnd: 32000,
          title: 'Canh Rong Biển Đậu Hũ Tôm Tươi',
          shortTitle: 'Canh Rong Biển Tôm',
          category: 'eatclean',
          timeMin: 12,
          difficulty: 'Rất dễ',
          flavor: 'Thanh mát, ngọt tôm, siêu ít calo',
          hasSpiceControl: false,
          image: './images/canh-rong-bien-dau-hu-tom.webp',
          requiredPantry: ['seaweed', 'tofu', 'shrimp'],
          optionalPantry: [],
          heroDesc: 'Tô canh siêu nhẹ bụng chỉ 290 kcal nhưng cực kỳ đủ chất: xào sơ rong biển với dầu mè cho hết tanh, nấu ngọt thanh cùng tôm tươi và đậu hũ non.',
          onePotLogic: 'Xào thơm rong biển đã ngâm nở + tôm với 1 muỗng cà phê dầu mè & tỏi → đổ nước sôi nấu 5 phút → thả đậu hũ non đun nhẹ 2 phút.',
          goldenTip: 'Xào rong biển 1 phút với dầu mè và chút nước tương trước khi đổ nước là bí quyết giúp canh rong biển thơm bùi, hoàn toàn không tanh.',
          substitutions: [
            'Không có <strong>tôm tươi</strong>: thay bằng thịt bò thái mỏng hoặc nấm kim châm.',
            'Có thể dùng đậu hũ trắng cắt vuông nhỏ nếu không có đậu hũ non.'
          ],
          ingredientGroups: [
            {
              group: 'Rong biển, Đậu & Tôm',
              icon: 'utensils',
              items: [
                { id: 'crb_sea', name: 'Rong biển khô nấu canh (ngâm nước 5p, cắt vừa ăn)', baseQty: 8, unit: 'g', badge: 'Bắt buộc', note: 'Nở ra rất nhiều, 8g khô đủ 1 tô lớn.' },
                { id: 'crb_shrimp', name: 'Tôm tươi bóc vỏ, rút chỉ lưng', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Tạo vị ngọt thanh tự nhiên.' },
                { id: 'crb_tofu', name: 'Đậu hũ non (hoặc đậu trắng mềm) cắt vuông', baseQty: 150, unit: 'g', badge: 'Bắt buộc', note: 'Bổ sung đạm thực vật mềm mịn.' }
              ]
            },
            {
              group: 'Nước canh & Gia vị',
              icon: 'flame',
              items: [
                { id: 'crb_water', name: 'Nước lọc', baseQty: 450, unit: 'ml', badge: 'Bắt buộc', note: 'Vừa 1 tô canh lớn.' },
                { id: 'crb_oil', name: 'Dầu mè + tỏi băm + nước tương + chút muối, gừng', baseQty: 1, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Khử mùi biển và dậy hương thơm.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào rong biển', title: 'Xào thơm rong biển & tôm với dầu mè', durationLabel: '4 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Khử tanh rong biển' },
              timers: [{ label: 'Xào sơ 2p', seconds: 120 }],
              instructions: [
                `Làm nóng 1 muỗng cà phê dầu mè ở mức 5, phi thơm tỏi băm + vài lát gừng.`,
                `Cho ${formatQty(8*n)}g rong biển đã ngâm ráo và ${formatQty(100*n)}g tôm tươi vào đảo 2 phút cùng 1/2 muỗng canh nước tương cho tôm săn hồng và rong biển thơm lừng.`
              ],
              warning: 'Không xào quá lửa để dầu mè không bị đắng.'
            },
            {
              id: 2, shortName: 'Nấu canh & thả đậu', title: 'Đun sôi canh & thả đậu hũ non', durationLabel: '8 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Nấu canh thanh' },
              timers: [{ label: 'Nấu canh 5p', seconds: 300 }],
              instructions: [
                `Đổ ${formatQty(450*n)}ml nước vào nồi, bật mức 7 cho sôi rồi hạ mức 5 nấu 4 phút cho rong biển mềm mượt.`,
                `Thả nhẹ ${formatQty(150*n)}g đậu hũ cắt vuông vào, nêm lại muối/hạt nêm vừa ăn, đun sôi lăn tăn thêm 2 phút rồi tắt bếp. Rắc mè rang và hành lá.`
              ],
              warning: 'Không khuấy mạnh tay sau khi cho đậu hũ non để miếng đậu không vỡ.'
            }
          ]
        },
        {
          id: 'mien-tron-uc-ga-nam',
          kcal: 390,
          costVnd: 35000,
          title: 'Miến Trộn Ức Gà Nấm Đông Cô',
          shortTitle: 'Miến Trộn Ức Gà',
          category: 'eatclean',
          timeMin: 15,
          difficulty: 'Dễ',
          flavor: 'Dai giòn, ít dầu mỡ, thơm mùi dầu mè',
          hasSpiceControl: false,
          image: './images/mien-tron-uc-ga-nam.webp',
          requiredPantry: ['noodle', 'chicken'],
          optionalPantry: ['veggies'],
          heroDesc: 'Phiên bản miến trộn kiểu Hàn (Japchae) siêu gọn 1 nồi dưới 400 kcal: chần nhanh miến rồi xào áp chảo ức gà, nấm đông cô và cà rốt sợi trong sốt nước tương dầu mè.',
          onePotLogic: 'Trụng nhanh miến dong/miến khoai lang trong nồi vớt ra → chắt nước → xào ức gà, nấm & cà rốt với nước tương + dầu mè rồi đảo miến vào thấm sốt.',
          goldenTip: 'Trộn 1/2 muỗng cà phê dầu mè vào miến ngay sau khi vớt ra giúp sợi miến tơi bóng, tuyệt đối không bị vón cục.',
          substitutions: [
            'Không có <strong>ức gà</strong>: thay bằng tôm tươi, trứng chiên thái sợi hoặc đậu hũ áp chảo.',
            'Thêm cải bó xôi hoặc giá đỗ vào phút cuối cho nhiều chất xơ hơn.'
          ],
          ingredientGroups: [
            {
              group: 'Miến, Gà & Rau nấm',
              icon: 'utensils',
              items: [
                { id: 'mug_nood', name: 'Miến dong (hoặc miến khoai lang) ngâm mềm', baseQty: 60, unit: 'g', badge: 'Bắt buộc', note: 'Chỉ số GI thấp, no lâu.' },
                { id: 'mug_chick', name: 'Ức gà thái sợi mỏng', baseQty: 130, unit: 'g', badge: 'Bắt buộc', note: 'Thái sợi giúp chín siêu nhanh.' },
                { id: 'mug_veg', name: 'Nấm đông cô thái lát + cà rốt bào sợi', baseQty: 100, unit: 'g', badge: 'Nên có', note: 'Giòn ngọt và đẹp mắt.' }
              ]
            },
            {
              group: 'Sốt trộn ít calo',
              icon: 'flame',
              items: [
                { id: 'mug_sauce', name: 'Nước tương + dầu mè + tỏi băm + 1/2 muỗng mật ong', baseQty: 2, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Khuấy đều trước khi xào.' },
                { id: 'mug_sesame', name: 'Mè trắng rang & hành lá cắt xéo', baseQty: 1, unit: 'muỗng cà phê', badge: 'Tùy chọn', note: 'Tăng độ bùi thơm.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Trụng miến tơi', title: 'Trụng nhanh miến & áo dầu mè chống dính', durationLabel: '5 phút',
              heat: { level: 'Mức 8', watt: '1600W', temp: '200°C', ledCount: 8, isOffHighlight: false, color: '#DC2626', tag: 'Trụng nhanh' },
              timers: [{ label: 'Trụng miến 2p', seconds: 120 }],
              instructions: [
                `Đun sôi ${450 * n}ml nước ở mức 8, thả ${formatQty(60*n)}g miến đã ngâm vào trụng 2 phút cho vừa mềm dai. Vớt ra tô, trộn ngay vài giọt dầu mè cho sợi tơi, đổ nước trong nồi đi.`
              ],
              warning: 'Không trụng quá mềm vì lát nữa còn đảo chung với sốt.'
            },
            {
              id: 2, shortName: 'Xào gà & trộn miến', title: 'Xào ức gà, nấm cà rốt & đảo miến thấm sốt', durationLabel: '10 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Xào ít dầu' },
              timers: [{ label: 'Xào nhân 4p', seconds: 240 }],
              instructions: [
                `Cho 1 muỗng cà phê dầu ăn vào nồi ở mức 5, xào thơm tỏi, ${formatQty(130*n)}g ức gà thái sợi và ${formatQty(100*n)}g nấm + cà rốt trong 4 phút cho chín đều.`,
                `Hạ mức 3, thả miến và ${formatQty(2*n)} muỗng canh sốt nước tương dầu mè vào đảo đều 1,5 phút cho miến bóng mượt thấm vị. Tắt bếp, rắc hành lá và mè rang.`
              ],
              warning: 'Nếu nồi hơi khô khi đảo miến, châm thêm 2 muỗng canh nước lọc.'
            }
          ]
        },
        {
          id: 'ca-hoi-sot-bo-chanh',
          kcal: 430,
          costVnd: 68000,
          title: 'Cá Hồi Áp Chảo Sốt Bơ Chanh Măng Tây',
          shortTitle: 'Cá Hồi Bơ Chanh',
          category: 'eatclean',
          timeMin: 14,
          difficulty: 'Dễ',
          flavor: 'Da giòn thịt béo, sốt bơ chanh thanh nhẹ',
          hasSpiceControl: false,
          image: './images/ca-hoi-sot-bo-chanh.webp',
          requiredPantry: ['salmon', 'broccoli'],
          optionalPantry: ['butter'],
          heroDesc: 'Bữa tối Eat Clean giàu Omega-3 chuẩn nhà hàng chỉ 14 phút trong 1 chảo: áp chảo da cá hồi giòn rụm, xào măng tây ngay cạnh rồi rưới sốt bơ tỏi chanh tươi.',
          onePotLogic: 'Áp chảo mặt da cá hồi 4 phút ở mức 5 → lật cá và cho măng tây vào cạnh bên 3 phút → tắt bếp tận dụng nhiệt dư tan chảy bơ tỏi & nước cốt chanh rưới đều.',
          goldenTip: 'Thấm thật khô miếng cá hồi bằng giấy ăn và ấn nhẹ phới lên mặt cá trong 30 giây đầu áp chảo để lớp da phẳng, giòn rụm không bị cong.',
          substitutions: [
            'Không có <strong>măng tây</strong>: thay bằng bông cải xanh hoặc đậu que đều cực kỳ hợp.',
            'Không dùng <strong>bơ lạt</strong>: thay bằng dầu ô liu + tỏi băm + nước cốt chanh vàng/chanh tươi.'
          ],
          ingredientGroups: [
            {
              group: 'Cá hồi & Măng tây',
              icon: 'utensils',
              items: [
                { id: 'chb_sal', name: 'Phi lê cá hồi còn da (thấm thật khô)', baseQty: 160, unit: 'g', badge: 'Bắt buộc', note: 'Ướp muối tiêu 2 mặt trước 3 phút.' },
                { id: 'chb_asp', name: 'Măng tây (hoặc bông cải xanh) cắt bỏ gốc già', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Chín giòn ngọt chỉ sau 3 phút.' }
              ]
            },
            {
              group: 'Sốt bơ tỏi chanh',
              icon: 'flame',
              items: [
                { id: 'chb_but', name: 'Bơ lạt + 2 tép tỏi băm nhỏ', baseQty: 12, unit: 'g', badge: 'Bắt buộc', note: 'Tan chảy bằng nhiệt dư để không cháy.' },
                { id: 'chb_lem', name: 'Nước cốt chanh tươi + chút muối tiêu & rau mùi', baseQty: 1, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Cân bằng độ béo của cá hồi.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo da giòn', title: 'Áp chảo giòn da cá hồi & xào măng tây', durationLabel: '9 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo giòn da' },
              timers: [{ label: 'Mặt da 4p', seconds: 240 }, { label: 'Mặt thịt + rau 3p', seconds: 180 }],
              instructions: [
                `Làm nóng chảo với 1 muỗng cà phê dầu ô liu ở mức 5. Đặt úp mặt da ${formatQty(160*n)}g cá hồi xuống, áp chảo 4 phút đến khi da giòn vàng và phần thịt chuyển hồng nhạt lên 2/3 miếng cá.`,
                `Lật nhẹ miếng cá sang mặt thịt, đồng thời xếp ${formatQty(100*n)}g măng tây vào khoảng trống bên cạnh, áp chảo thêm 3 phút cho cá chín mềm mọng và măng tây xanh giòn.`
              ],
              warning: 'Không áp chảo cá hồi quá lâu kẻo thịt bị khô và mất vị béo tự nhiên.'
            },
            {
              id: 2, shortName: 'Sốt bơ chanh', title: 'Tạo sốt bơ tỏi chanh bằng nhiệt dư', durationLabel: '5 phút',
              heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Nhiệt nhẹ tan bơ' },
              timers: [{ label: 'Rưới sốt 1p', seconds: 60 }],
              instructions: [
                `Hạ bếp xuống mức 2 (hoặc tắt bếp), thả ${formatQty(12*n)}g bơ lạt và tỏi băm vào chảo. Khi bơ tan thơm, vắt ${formatQty(1*n)} muỗng canh nước cốt chanh tươi vào khuấy nhẹ.`,
                `Dùng muỗng rưới liên tục sốt bơ chanh lên mặt cá hồi và măng tây trong 30 giây, rắc thêm tiêu đen và dọn ra đĩa thưởng thức ngay.`
              ],
              warning: 'Tắt bếp ngay khi vắt chanh để bơ chanh sánh thơm, không bị tách dầu.'
            }
          ]
        },
        {
          id: 'canh-chua-ca-basa',
          kcal: 380,
          costVnd: 36000,
          title: 'Canh Chua Cá Basa Đậu Bắp 1 Nồi',
          shortTitle: 'Canh Chua Cá Basa',
          category: 'soup',
          timeMin: 18,
          difficulty: 'Dễ',
          flavor: 'Chua ngọt thanh mát, cá mềm không tanh',
          hasSpiceControl: false,
          image: './images/canh-chua-ca-basa.webp',
          requiredPantry: ['fish', 'tomato'],
          optionalPantry: ['cabbage'],
          heroDesc: 'Tô canh chua miền Nam chuẩn vị nấu gọn trong 1 nồi bếp từ: phi thơm tỏi, xào sơ thơm cà chua, thả cá basa khứa tươi rồi cho đậu bắp, giá đỗ và rau om ngò gai.',
          onePotLogic: 'Phi tỏi thơm (vớt bớt 1/2 tỏi phi rắc mặt) → xào cà chua & thơm → đổ nước sôi + nước cốt me → thả cá basa nấu 6 phút → thả đậu bắp & giá đỗ tắt bếp.',
          goldenTip: 'Chỉ thả cá vào khi nước đã sôi bùng ở mức 7 và không đảo mạnh tay để thịt cá basa trắng chắc, tuyệt đối không tanh hay nát.',
          substitutions: [
            'Không có <strong>cá basa</strong>: thay bằng cá hú, cá diêu hồng cắt khúc hoặc tôm tươi đều cực ngon.',
            'Không có <strong>me vắt</strong>: thay bằng gói gia vị canh chua hoặc 2 muỗng nước cốt chanh/tắc (cho lúc tắt bếp).'
          ],
          ingredientGroups: [
            {
              group: 'Cá & Rau canh chua',
              icon: 'utensils',
              items: [
                { id: 'ccc_fish', name: 'Cá basa (hoặc cá hú) cắt khứa rửa sạch với muối chanh', baseQty: 180, unit: 'g', badge: 'Bắt buộc', note: 'Để ráo nước trước khi nấu.' },
                { id: 'ccc_veg', name: 'Đậu bắp + thơm (dứa) + cà chua bổ múi cau + giá đỗ', baseQty: 180, unit: 'g', badge: 'Bắt buộc', note: 'Tạo vị chua ngọt và độ giòn mát.' }
              ]
            },
            {
              group: 'Nước canh & Gia vị',
              icon: 'flame',
              items: [
                { id: 'ccc_water', name: 'Nước lọc + 2 muỗng nước cốt me chua', baseQty: 500, unit: 'ml', badge: 'Bắt buộc', note: 'Cân bằng chua ngọt đậm đà.' },
                { id: 'ccc_season', name: 'Nước mắm + đường + tỏi băm + ngò gai, rau om, ớt', baseQty: 2, unit: 'muỗng canh', badge: 'Bắt buộc', note: '1,2 đường : 1 mắm chuẩn vị Nam Bộ.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Phi tỏi & nấu nước', title: 'Phi thơm tỏi, xào cà chua thơm & đun sôi nước me', durationLabel: '7 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Sôi bùng nước canh' },
              timers: [{ label: 'Đun sôi 4p', seconds: 240 }],
              instructions: [
                `Phi thơm tỏi băm với 1 muỗng dầu ở mức 5 (múc riêng 1 nửa tỏi phi vàng để rắc mặt tô lúc cuối).`,
                `Cho cà chua và thơm vào xào 1 phút, đổ ${formatQty(500*n)}ml nước lọc và nước cốt me vào bật mức 7 đun sôi bùng, nêm đường và nước mắm.`
              ],
              warning: 'Nêm gia vị canh chua trước khi thả cá để cá ngấm vị ngay từ đầu.'
            },
            {
              id: 2, shortName: 'Nấu cá & rau', title: 'Thả cá basa chín mềm & thêm đậu bắp, giá đỗ', durationLabel: '11 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Chín cá không nát' },
              timers: [{ label: 'Nấu cá 6p', seconds: 360 }],
              instructions: [
                `Khi nước đang sôi, thả nhẹ ${formatQty(180*n)}g cá basa vào, hạ mức 5 nấu 6 phút (hớt bọt nhẹ, hạn chế đảo).`,
                `Cho đậu bắp vào nấu thêm 2 phút rồi thả giá đỗ, rau om, ngò gai, ớt lát và tỏi phi vào, tắt bếp ngay.`
              ],
              warning: 'Tắt bếp ngay sau khi thả giá đỗ để giá còn giòn ngọt.'
            }
          ]
        },
        {
          id: 'canh-bi-do-thit-bam',
          kcal: 340,
          costVnd: 26000,
          title: 'Canh Bí Đỏ Thịt Bằm Thanh Ngọt',
          shortTitle: 'Canh Bí Đỏ Thịt Bằm',
          category: 'soup',
          timeMin: 16,
          difficulty: 'Rất dễ',
          flavor: 'Ngọt bùi bí đỏ, nước canh trong dịu',
          hasSpiceControl: false,
          image: './images/canh-bi-do-thit-bam.webp',
          requiredPantry: ['pumpkin', 'meat'],
          optionalPantry: [],
          heroDesc: 'Món canh quốc dân bổ dưỡng chỉ ~26k: xào săn thịt bằm với hành tím ngay trong nồi, đổ nước ninh bí đỏ vừa bở dẻo, rắc hành ngò tiêu thơm lừng.',
          onePotLogic: 'Phi hành tím xào săn thịt bằm với chút nước mắm → đổ nước sôi + bí đỏ cắt miếng vuông ninh 10 phút mức 5 → nêm lại & rắc hành ngò.',
          goldenTip: 'Xào sơ thịt bằm với 1/2 muỗng nước mắm trước khi đổ nước giúp nước canh thơm ngọt và ít bọt đục hơn hẳn.',
          substitutions: [
            'Không có <strong>thịt heo bằm</strong>: thay bằng tôm khô ngâm mềm giã dập hoặc đậu phộng tươi giã dập (kiểu miền Bắc).',
            'Thích béo bùi hơn: thêm 30g hạt sen tươi nấu chung với bí.'
          ],
          ingredientGroups: [
            {
              group: 'Bí đỏ & Thịt bằm',
              icon: 'utensils',
              items: [
                { id: 'cbd_pump', name: 'Bí đỏ gọt vỏ, cắt khúc vuông 2,5cm', baseQty: 220, unit: 'g', badge: 'Bắt buộc', note: 'Chọn bí hồ lô dẻo ngọt.' },
                { id: 'cbd_meat', name: 'Thịt heo bằm (nạc vai)', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Ướp nhanh chút tiêu và hạt nêm.' }
              ]
            },
            {
              group: 'Nước canh & Rau thơm',
              icon: 'flame',
              items: [
                { id: 'cbd_water', name: 'Nước lọc', baseQty: 500, unit: 'ml', badge: 'Bắt buộc', note: 'Vừa 1 tô canh lớn.' },
                { id: 'cbd_herb', name: 'Hành tím băm + hành lá, ngò rí + nước mắm, tiêu', baseQty: 1, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Tăng hương thơm mộc mạc.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào thịt bằm', title: 'Phi hành tím & xào săn thịt bằm', durationLabel: '4 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Xào săn thơm' },
              timers: [{ label: 'Xào thịt 2p', seconds: 120 }],
              instructions: [
                `Làm nóng 1 muỗng cà phê dầu ở mức 5, phi thơm hành tím băm rồi cho ${formatQty(100*n)}g thịt bằm vào đảo tơi 2 phút với 1/2 muỗng canh nước mắm.`
              ],
              warning: 'Dùng đũa đánh tơi thịt để không vón cục lớn.'
            },
            {
              id: 2, shortName: 'Ninh bí đỏ', title: 'Ninh bí đỏ chín bở & nêm hoàn thiện', durationLabel: '12 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Ninh bở đều' },
              timers: [{ label: 'Ninh bí 10p', seconds: 600 }],
              instructions: [
                `Đổ ${formatQty(500*n)}ml nước vào nồi, bật mức 7 cho sôi rồi vớt bọt nhẹ.`,
                `Thả ${formatQty(220*n)}g bí đỏ vào, hạ mức 5 nấu 10 phút đến khi xiên đũa qua miếng bí thấy mềm dẻo. Nêm lại muối/hạt nêm, rắc hành lá, ngò rí và tiêu đen rồi tắt bếp.`
              ],
              warning: 'Không ninh quá lâu làm bí nát đục nước nếu bạn thích miếng bí nguyên khối.'
            }
          ]
        },
        {
          id: 'lau-thai-tomyum-mini',
          kcal: 470,
          costVnd: 49000,
          title: 'Lẩu Thái Tomyum Tôm Nấm 1 Người',
          shortTitle: 'Lẩu Thái 1 Người',
          category: 'soup',
          timeMin: 15,
          difficulty: 'Dễ',
          flavor: 'Chua cay thơm sả lá chanh, ăn ngay trên bếp',
          hasSpiceControl: true,
          image: './images/lau-thai-tomyum-mini.webp',
          requiredPantry: ['shrimp', 'tofu'],
          optionalPantry: ['noodle', 'milk', 'tomato'],
          heroDesc: 'Trời mưa thèm lẩu vẫn ăn gọn 1 mình ngay trên bếp từ: xào thơm sả ớt sốt Tomyum, đổ nước dùng sôi bùng rồi thả tôm, nấm, đậu hũ và nhúng bún/mì tại nồi.',
          onePotLogic: 'Xào thơm sả đập dập + sốt Tomyum/sa tế + cà chua → đổ nước sôi nấu 5 phút cho ra hương → hạ mức 4 thả tôm, nấm, đậu hũ và ăn nóng trực tiếp.',
          goldenTip: 'Vắt nước cốt chanh tươi vào sau cùng khi hạ lửa nhỏ (hoặc tắt bếp) để nước lẩu chua thanh mà không bị đắng.',
          substitutions: [
            'Không có <strong>sốt Tomyum</strong>: thay bằng 1 muỗng sa tế tôm + 2 muỗng nước cốt me + 1 muỗng tương ớt.',
            'Muốn nước lẩu béo kiểu Tomyum Creamy: thêm 40ml sữa tươi không đường hoặc nước cốt dừa lúc cuối.'
          ],
          ingredientGroups: [
            {
              group: 'Topping nhúng lẩu',
              icon: 'utensils',
              items: [
                { id: 'ltt_shrimp', name: 'Tôm tươi cắt râu, rút chỉ lưng', baseQty: 140, unit: 'g', badge: 'Bắt buộc', note: 'Có thể thêm vài khoanh mực hoặc bò.' },
                { id: 'ltt_tofu', name: 'Đậu hũ non/trắng cắt miếng + nấm rơm/nấm kim châm', baseQty: 150, unit: 'g', badge: 'Bắt buộc', note: 'Hút đẫm nước lẩu chua cay.' },
                { id: 'ltt_nood', name: 'Bún tươi hoặc 1 vắt mì gói ăn kèm', baseQty: 100, unit: 'g', badge: 'Tùy chọn', note: 'Nhúng trực tiếp ở mức 3.' }
              ]
            },
            {
              group: 'Nước lẩu Tomyum',
              icon: 'flame',
              items: [
                { id: 'ltt_paste', name: 'Sốt lẩu Thái Tomyum (hoặc sa tế + cốt me)', baseQty: 2, unit: 'muỗng canh', isSpice: true, badge: 'Bắt buộc', note: 'Linh hồn tạo vị chua cay.' },
                { id: 'ltt_arom', name: 'Sả đập dập + cà chua + lá chanh + 550ml nước + chanh tươi', baseQty: 550, unit: 'ml', badge: 'Bắt buộc', note: 'Thơm nức chuẩn quán Thái.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Nấu nước lẩu', title: 'Xào thơm sả, cà chua & nấu cốt lẩu Tomyum', durationLabel: '7 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Sôi thơm sả ớt' },
              timers: [{ label: 'Nấu cốt lẩu 5p', seconds: 300 }],
              instructions: [
                `Xào thơm sả đập dập, cà chua bổ múi và ${formatQty(2*n)} muỗng canh sốt Tomyum với 1 muỗng cà phê dầu ở mức 5 trong 1 phút.`,
                `Đổ ${formatQty(550*n)}ml nước vào, thêm lá chanh vò nhẹ, bật mức 7 đun sôi rồi hạ mức 5 nấu 4 phút cho nước lẩu dậy mùi.`
              ],
              warning: 'Nêm cân bằng nước mắm và đường trước khi thả topping.'
            },
            {
              id: 2, shortName: 'Nhúng topping', title: 'Thả tôm, nấm, đậu hũ & thưởng thức nóng', durationLabel: '8 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Giữ sôi lăn tăn' },
              timers: [{ label: 'Chín tôm nấm 4p', seconds: 240 }],
              instructions: [
                `Thả ${formatQty(150*n)}g nấm và đậu hũ vào trước 2 phút, sau đó thả ${formatQty(140*n)}g tôm tươi vào nấu thêm 2 phút cho tôm vừa đỏ cong.`,
                `Hạ mức 3 (hoặc tắt bếp), vắt thêm 1/2 quả chanh tươi, rắc ngò gai và ăn nóng ngay tại nồi cùng bún hoặc mì.`
              ],
              warning: 'Không đun sôi mạnh sau khi vắt chanh để giữ vị chua thơm.'
            }
          ]
        },
        {
          id: 'lau-nam-bo-my-mini',
          kcal: 510,
          costVnd: 55000,
          title: 'Lẩu Nấm Bò Mỹ Thanh Ngọt 1 Người',
          shortTitle: 'Lẩu Nấm Bò Mỹ',
          category: 'soup',
          timeMin: 15,
          difficulty: 'Rất dễ',
          flavor: 'Ngọt thanh từ nấm, bò mềm tan béo nhẹ',
          hasSpiceControl: false,
          image: './images/lau-nam-bo-my-mini.webp',
          requiredPantry: ['meat', 'cabbage'],
          optionalPantry: ['noodle', 'tofu'],
          heroDesc: 'Nồi lẩu nấm kiểu Nhật–Việt siêu bổ dưỡng chỉ 15 phút: nấu ngọt nước bằng nấm đông cô, nấm kim châm, cải thìa rồi nhúng ba chỉ bò Mỹ ngay trên bếp từ.',
          onePotLogic: 'Xào thơm hành boa-rô/hành tím + nấm đông cô → đổ nước nấu ngọt 6 phút → hạ mức 4 xếp cải thìa, nấm kim châm và nhúng bò Mỹ chín tới.',
          goldenTip: 'Chỉ nhúng ba chỉ bò Mỹ vào nước sôi lăn tăn 20–30 giây ở mức 4 để thịt giữ nguyên độ mềm ngọt, không bị dai.',
          substitutions: [
            'Không có <strong>ba chỉ bò Mỹ</strong>: thay bằng nạc vai bò thái mỏng hoặc ức gà thái lát mỏng.',
            'Thêm 1 muỗng canh nước tương Nhật (hoặc dầu hào chay) giúp nước dùng đậm đà chuẩn lẩu nấm.'
          ],
          ingredientGroups: [
            {
              group: 'Bò Mỹ, Nấm & Rau',
              icon: 'utensils',
              items: [
                { id: 'lnb_beef', name: 'Ba chỉ bò Mỹ cắt lát mỏng', baseQty: 140, unit: 'g', badge: 'Bắt buộc', note: 'Béo mềm, chín chỉ sau 25 giây.' },
                { id: 'lnb_mush', name: 'Nấm tổng hợp (nấm đông cô, kim châm, nấm đùi gà)', baseQty: 160, unit: 'g', badge: 'Bắt buộc', note: 'Tạo vị ngọt tự nhiên cho nước dùng.' },
                { id: 'lnb_veg', name: 'Cải thìa (hoặc cải thảo) rửa sạch cắt khúc', baseQty: 120, unit: 'g', badge: 'Bắt buộc', note: 'Giòn mát cân bằng độ béo.' }
              ]
            },
            {
              group: 'Nước dùng nấm',
              icon: 'flame',
              items: [
                { id: 'lnb_broth', name: 'Nước lọc + 1 muỗng nước tương + hạt nêm + vài lát gừng', baseQty: 550, unit: 'ml', badge: 'Bắt buộc', note: 'Nước dùng trong, thơm gừng nhẹ.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Nấu nước nấm', title: 'Xào thơm nấm đông cô & nấu nước dùng ngọt thanh', durationLabel: '8 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Nấu nước ngọt nấm' },
              timers: [{ label: 'Nấu nước nấm 6p', seconds: 360 }],
              instructions: [
                `Làm nóng 1 muỗng cà phê dầu ở mức 5, phi thơm đầu hành trắng, vài lát gừng và nấm đông cô trong 1 phút.`,
                `Đổ ${formatQty(550*n)}ml nước lọc, nêm nước tương + hạt nêm + xíu muối, bật mức 7 đun sôi rồi hạ mức 5 nấu 5 phút cho nấm tiết vị ngọt.`
              ],
              warning: 'Có thể thêm vài hạt kỷ tử hoặc táo đỏ nếu có sẵn trong bếp.'
            },
            {
              id: 2, shortName: 'Nhúng rau & bò', title: 'Xếp rau nấm & nhúng ba chỉ bò Mỹ mềm ngọt', durationLabel: '7 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Nhúng lẩu vừa tới' },
              timers: [{ label: 'Chín rau nấm 3p', seconds: 180 }],
              instructions: [
                `Xếp ${formatQty(120*n)}g cải thìa và phần nấm kim châm còn lại vào nồi đun 2–3 phút ở mức 4.`,
                `Nhúng từng lát ${formatQty(140*n)}g ba chỉ bò Mỹ vào nước sôi lăn tăn khoảng 25 giây vừa chuyển màu là gắp ra chấm nước tương ớt thưởng thức ngay.`
              ],
              warning: 'Giữ mức 3 để nước lẩu ấm nóng suốt bữa mà không bị cạn mặn.'
            }
          ]
        },
        {
          id: 'canh-cai-thao-thit-bam',
          kcal: 320,
          costVnd: 28000,
          title: 'Canh Cải Thảo Thịt Viên Nấm Đông Cô',
          shortTitle: 'Canh Cải Thảo Thịt Viên',
          category: 'soup',
          timeMin: 16,
          difficulty: 'Rất dễ',
          flavor: 'Ngọt thanh dễ ăn, nhẹ bụng giải ngấy',
          hasSpiceControl: false,
          image: './images/canh-cai-thao-thit-bam.webp',
          requiredPantry: ['cabbage', 'meat'],
          optionalPantry: [],
          heroDesc: 'Tô canh cơm nhà siêu êm bụng chỉ 320 kcal: vo nhanh thịt bằm thành viên nhỏ thả nước sôi cùng nấm đông cô và cải thảo ngọt mềm.',
          onePotLogic: 'Đun sôi nước với vài lát gừng & nấm đông cô → dùng muỗng múc từng viên thịt bằm thả vào nấu 5 phút → thả cải thảo nấu 3 phút tắt bếp.',
          goldenTip: 'Tách riêng phần cọng trắng cải thảo cho vào trước 1,5 phút, phần lá xanh cho vào sau để cả cọng lẫn lá đều chín tới hoàn hảo.',
          substitutions: [
            'Không có <strong>cải thảo</strong>: thay bằng cải ngọt, rau tần ô (cải cúc) hoặc mướp hương.',
            'Trộn thêm 1/2 muỗng cà phê bột năng vào thịt bằm giúp viên thịt dai mềm hơn.'
          ],
          ingredientGroups: [
            {
              group: 'Thịt viên & Cải thảo',
              icon: 'utensils',
              items: [
                { id: 'cct_meat', name: 'Thịt heo bằm (trộn chút hành tím, tiêu, hạt nêm)', baseQty: 120, unit: 'g', badge: 'Bắt buộc', note: 'Múc thành từng viên nhỏ bằng muỗng cà phê.' },
                { id: 'cct_cab', name: 'Cải thảo cắt khúc 4cm + 3 tai nấm đông cô thái lát', baseQty: 200, unit: 'g', badge: 'Bắt buộc', note: 'Tách riêng cọng và lá.' }
              ]
            },
            {
              group: 'Nước canh & Gia vị',
              icon: 'flame',
              items: [
                { id: 'cct_water', name: 'Nước lọc + 2 lát gừng + hành ngò, tiêu xay', baseQty: 500, unit: 'ml', badge: 'Bắt buộc', note: 'Vài lát gừng giúp canh thơm ấm.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Nấu thịt viên', title: 'Đun sôi nước gừng nấm & thả thịt viên', durationLabel: '9 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Nấu ngọt nước' },
              timers: [{ label: 'Chín thịt viên 5p', seconds: 300 }],
              instructions: [
                `Đun sôi ${formatQty(500*n)}ml nước cùng gừng lát và nấm đông cô ở mức 7.`,
                `Hạ mức 5, dùng muỗng cà phê múc từng viên nhỏ từ ${formatQty(120*n)}g thịt bằm thả vào nồi, nấu 5 phút cho thịt nổi lên và chín đều (vớt bọt cho trong nước).`
              ],
              warning: 'Hạ lửa mức 5 trước khi thả thịt viên để viên thịt không bị vỡ.'
            },
            {
              id: 2, shortName: 'Thả cải thảo', title: 'Nấu cải thảo chín mềm & rắc hành tiêu', durationLabel: '7 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Chín rau xanh ngọt' },
              timers: [{ label: 'Nấu cải thảo 3p', seconds: 180 }],
              instructions: [
                `Thả phần cọng trắng cải thảo vào nấu 1,5 phút rồi cho phần lá xanh vào nấu thêm 1,5 phút.`,
                `Nêm nước mắm/muối vừa miệng, rắc hành lá, ngò rí và tiêu đen xay rồi tắt bếp.`
              ],
              warning: 'Không đậy nắp sau khi cho rau xanh để giữ màu rau đẹp mắt.'
            }
          ]
        },
        {
          id: 'sup-hoanh-thanh-tom-thit',
          kcal: 430,
          costVnd: 35000,
          title: 'Súp Hoành Thánh Tôm Thịt Cải Ngọt',
          shortTitle: 'Súp Hoành Thánh',
          category: 'soup',
          timeMin: 12,
          difficulty: 'Rất dễ',
          flavor: 'Vỏ mềm mượt, nhân tôm thịt ngọt, thơm hành phi',
          hasSpiceControl: false,
          image: './images/sup-hoanh-thanh-tom-thit.webp',
          requiredPantry: ['cabbage', 'shrimp'],
          optionalPantry: ['meat'],
          heroDesc: 'Tô súp hoành thánh kiểu Hoa ấm bụng làm xong trong 12 phút bằng 1 nồi duy nhất: nấu nước dùng thơm dầu mè rồi thả hoành thánh tươi/đông lạnh và cải ngọt.',
          onePotLogic: 'Nấu nước dùng trong thơm đầu hành & dầu mè ở mức 7 → hạ mức 5 luộc trực tiếp hoành thánh 4 phút cho nổi lên → thả cải ngọt 1 phút tắt bếp.',
          goldenTip: 'Khuấy nhẹ một vòng theo thành nồi ngay khi thả hoành thánh để lớp vỏ bột mỏng không dính xuống đáy nồi.',
          substitutions: [
            'Dùng <strong>hoành thánh/há cảo nhân tôm thịt</strong> gói sẵn ở siêu thị cực kỳ nhanh gọn.',
            'Muốn ăn no hơn: thả thêm 1 vắt mì trứng nhỏ thành món Mì Hoành Thánh.'
          ],
          ingredientGroups: [
            {
              group: 'Hoành thánh & Rau',
              icon: 'utensils',
              items: [
                { id: 'sht_won', name: 'Hoành thánh nhân tôm thịt (tươi hoặc đông lạnh)', baseQty: 8, unit: 'viên', badge: 'Bắt buộc', note: 'Không cần rã đông trước nếu dùng loại đông lạnh.' },
                { id: 'sht_veg', name: 'Cải ngọt (hoặc cải thìa) rửa sạch', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Tạo độ giòn thanh.' }
              ]
            },
            {
              group: 'Nước súp kiểu Hoa',
              icon: 'flame',
              items: [
                { id: 'sht_water', name: 'Nước lọc + 1 muỗng hạt nêm/nước dùng + 1/2 muỗng nước tương', baseQty: 500, unit: 'ml', badge: 'Bắt buộc', note: 'Nước súp trong ngọt.' },
                { id: 'sht_top', name: 'Hành phi + hẹ/hành lá cắt nhỏ + vài giọt dầu mè + tiêu', baseQty: 1, unit: 'muỗng canh', badge: 'Nên có', note: 'Bật mùi thơm chuẩn tiệm Hoa.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Nấu nước súp', title: 'Đun sôi nước súp thơm đầu hành & thả hoành thánh', durationLabel: '8 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Luộc mềm không rách' },
              timers: [{ label: 'Nấu hoành thánh 4p', seconds: 240 }],
              instructions: [
                `Đun sôi ${formatQty(500*n)}ml nước cùng hạt nêm, 1/2 muỗng nước tương và đầu hành đập dập ở mức 7.`,
                `Hạ mức 5, thả ${formatQty(8*n)} viên hoành thánh vào, khuấy nhẹ vòng tròn tránh dính đáy rồi nấu 4 phút đến khi viên hoành thánh nổi lên và lớp vỏ trong mượt.`
              ],
              warning: 'Không bật mức 8–9 khi luộc hoành thánh vì nước sôi quá mạnh sẽ làm rách vỏ.'
            },
            {
              id: 2, shortName: 'Thả cải & rưới dầu mè', title: 'Chần cải ngọt & hoàn thiện tô súp', durationLabel: '4 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Hoàn thiện nhanh' },
              timers: [{ label: 'Chín cải 1p', seconds: 60 }],
              instructions: [
                `Thả ${formatQty(100*n)}g cải ngọt vào nồi nấu 1 phút cho vừa xanh giòn rồi tắt bếp.`,
                `Rưới vài giọt dầu mè thơm, rắc hành phi, hẹ cắt nhỏ và tiêu đen xay lên mặt tô.`
              ],
              warning: 'Múc ra tô ăn ngay lúc nóng để vỏ hoành thánh không bị trương mềm.'
            }
          ]
        },
        {
          id: 'ca-thu-sot-ca-chua',
          kcal: 460,
          costVnd: 42000,
          title: 'Cá Thu Sốt Cà Chua Thì Là 1 Chảo',
          shortTitle: 'Cá Thu Sốt Cà Chua',
          category: 'home',
          timeMin: 20,
          difficulty: 'Dễ',
          flavor: 'Chua ngọt đậm đà, thịt cá chắc béo thơm thì là',
          hasSpiceControl: false,
          image: './images/ca-thu-sot-ca-chua.webp',
          requiredPantry: ['fish', 'tomato'],
          optionalPantry: [],
          heroDesc: 'Món cơm nhà đưa cơm bậc nhất: áp chảo khứa cá thu vàng xém hai mặt ngay trong chảo, rồi làm sốt cà chua hành tím om trực tiếp cho thấm sâu từng thớ thịt.',
          onePotLogic: 'Áp chảo khứa cá thu vàng 2 mặt ở mức 5 → gạt cá sang rìa xào nhừ cà chua & nước mắm → hạ mức 3 om cá thấm sốt 7 phút rồi rắc thì là.',
          goldenTip: 'Thấm thật khô khứa cá thu và rắc chút xíu bột mì hoặc muối tinh lên bề mặt trước khi áp chảo để cá vàng giòn, không dính và không bắn dầu.',
          substitutions: [
            'Không có <strong>cá thu</strong>: thay bằng cá nục, cá ngừ cắt khoanh hoặc cá basa phi lê đều rất hợp.',
            'Không ăn được <strong>thì là</strong>: thay bằng hành lá và ngò rí cắt nhỏ.'
          ],
          ingredientGroups: [
            {
              group: 'Cá thu',
              icon: 'utensils',
              items: [
                { id: 'ctc_fish', name: 'Cá thu cắt lát dày ~1,5cm (rửa muối, thấm thật khô)', baseQty: 180, unit: 'g', badge: 'Bắt buộc', note: 'Thịt chắc ngọt, ít xương dăm.' }
              ]
            },
            {
              group: 'Sốt cà chua thì là',
              icon: 'flame',
              items: [
                { id: 'ctc_tom', name: 'Cà chua chín băm hạt lựu (hoặc sốt cà chua)', baseQty: 160, unit: 'g', badge: 'Bắt buộc', note: 'Xào nhừ tạo màu đỏ đẹp.' },
                { id: 'ctc_sauce', name: 'Nước mắm + đường + hành tím băm + 60ml nước', baseQty: 2, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Cân bằng vị chua ngọt.' },
                { id: 'ctc_dill', name: 'Rau thì là, hành lá & vài lát ớt', baseQty: 15, unit: 'g', badge: 'Nên có', note: 'Khử tanh cá tuyệt đối.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo cá thu', title: 'Áp chảo vàng xém 2 mặt khứa cá thu', durationLabel: '8 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo vàng đều' },
              timers: [{ label: 'Áp chảo cá 6p', seconds: 360 }],
              instructions: [
                `Làm nóng 1,5 muỗng canh dầu ở mức 5, đặt ${formatQty(180*n)}g cá thu vào áp chảo mỗi mặt 3 phút đến khi xém vàng săn chắc rồi gạt gọn sang một bên chảo.`
              ],
              warning: 'Không lật cá quá sớm trước 2,5 phút để mặt cá không bị sát chảo.'
            },
            {
              id: 2, shortName: 'Om sốt cà chua', title: 'Xào nhừ cà chua & om cá thấm sốt', durationLabel: '12 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Om thấm vị' },
              timers: [{ label: 'Om cá 7p', seconds: 420 }],
              instructions: [
                `Phi thơm hành tím ở phần chảo trống, cho ${formatQty(160*n)}g cà chua vào dằm nhừ 2 phút, thêm ${60 * n}ml nước và ${formatQty(2*n)} muỗng canh nước mắm + đường.`,
                `Trở nhẹ cá vào giữa sốt, hạ mức 3 đậy nắp om 7 phút (lật mặt cá 1 lần ở phút thứ 4) cho sốt sánh đỏ bám quanh cá. Rắc thì là, hành lá, ớt và tiêu rồi tắt bếp.`
              ],
              warning: 'Nêm sốt hơi đậm nhẹ một chút để ăn với cơm trắng thật vừa miệng.'
            }
          ]
        },
        {
          id: 'bo-xao-hanh-can',
          kcal: 440,
          costVnd: 52000,
          title: 'Bò Xào Hành Tây Cần Tỏi 1 Chảo',
          shortTitle: 'Bò Xào Hành Cần',
          category: 'home',
          timeMin: 12,
          difficulty: 'Dễ',
          flavor: 'Bò mềm mọng, rau giòn thơm tỏi tiêu',
          hasSpiceControl: false,
          image: './images/bo-xao-hanh-can.webp',
          requiredPantry: ['meat', 'veggies'],
          optionalPantry: ['tomato'],
          heroDesc: 'Món xào cơm nhà chuẩn quán chỉ 12 phút: xào lửa lớn áp chảo nhanh thịt bò vừa chín tới rồi đảo chung hành tây, cà chua và cần tây giòn ngọt.',
          onePotLogic: 'Xào lửa lớn mức 7 thịt bò đã ướp dầu hào trong 90 giây rồi gạt ra đĩa/rìa chảo → xào nhanh hành tây, cà chua & cần tây 2 phút → trút bò lại đảo đều 30 giây.',
          goldenTip: 'Ướp thịt bò với 1 muỗng cà phê dầu ăn trước khi xào giúp miếng bò khóa nước, mềm mượt và không bị ra nước lênh láng trong chảo.',
          substitutions: [
            'Không có <strong>cần tây</strong>: thay bằng bông cải xanh, đậu que hoặc cải ngọt đều cực kỳ bắt cơm.',
            'Có thể thêm 1/2 muỗng cà phê bơ lạt lúc tắt bếp cho hương thơm béo nhẹ.'
          ],
          ingredientGroups: [
            {
              group: 'Thịt bò & Rau củ',
              icon: 'utensils',
              items: [
                { id: 'bxh_beef', name: 'Thịt bò thăn/bắp thái mỏng ngang thớ', baseQty: 160, unit: 'g', badge: 'Bắt buộc', note: 'Ướp 5p với tỏi băm, 1 muỗng dầu hào, 1/2 muỗng dầu ăn, tiêu.' },
                { id: 'bxh_veg', name: 'Hành tây múi cau + cần tây cắt khúc + 1 quả cà chua', baseQty: 180, unit: 'g', badge: 'Bắt buộc', note: 'Rau củ giòn ngọt giải ngấy.' }
              ]
            },
            {
              group: 'Gia vị xào',
              icon: 'flame',
              items: [
                { id: 'bxh_sauce', name: 'Dầu hào + nước tương + tỏi đập dập + tiêu đen xay', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Nêm nhanh tay trên lửa lớn.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào tái thịt bò', title: 'Áp chảo lửa lớn thịt bò vừa chín tới', durationLabel: '4 phút',
              heat: { level: 'Mức 7', watt: '1400W', temp: '185°C', ledCount: 7, isOffHighlight: false, color: '#EA580C', tag: 'Lửa lớn khóa nước' },
              timers: [{ label: 'Xào bò 1p30', seconds: 90 }],
              instructions: [
                `Làm nóng chảo với 1 muỗng canh dầu và tỏi băm ở mức 7, trút ${formatQty(160*n)}g thịt bò đã ướp vào đảo thật nhanh 1,5 phút vừa chuyển màu chín tái 80% thì trút tạm ra bát (giữ nguyên nước sốt trong chảo).`
              ],
              warning: 'Không xào thịt bò quá 2 phút kẻo thịt bị dai và khô.'
            },
            {
              id: 2, shortName: 'Xào rau & trộn bò', title: 'Xào giòn hành tây, cà chua, cần tây & đảo bò', durationLabel: '8 phút',
              heat: { level: 'Mức 7', watt: '1400W', temp: '185°C', ledCount: 7, isOffHighlight: false, color: '#EA580C', tag: 'Xào giòn nhanh' },
              timers: [{ label: 'Xào rau 2p30', seconds: 150 }],
              instructions: [
                `Cho hành tây và cà chua vào chảo đảo nhanh 1,5 phút ở mức 7 với chút dầu hào, sau đó cho cần tây vào đảo thêm 1 phút.`,
                `Trút lại toàn bộ thịt bò cùng nước thịt vào chảo, đảo đều tay 30 giây cho nóng quyện, rắc thật nhiều tiêu đen xay rồi tắt bếp ngay.`
              ],
              warning: 'Dọn ăn nóng ngay để hành tây và cần tây giữ trọn độ giòn.'
            }
          ]
        },
        {
          id: 'trung-chung-thit-mam-tep',
          kcal: 490,
          costVnd: 28000,
          title: 'Trứng Chưng Thịt Bằm Mắm Tép 1 Nồi',
          shortTitle: 'Trứng Chưng Thịt Bằm',
          category: 'home',
          timeMin: 16,
          difficulty: 'Rất dễ',
          flavor: 'Mềm xốp thơm béo, đậm đà siêu hao cơm',
          hasSpiceControl: false,
          image: './images/trung-chung-thit-mam-tep.webp',
          requiredPantry: ['egg', 'meat'],
          optionalPantry: [],
          heroDesc: 'Món cơm nhà "cứu đói" chỉ 28k không cần nồi hấp cồng kềnh: xào săn thịt bằm ngay trong nồi rồi đổ trứng đánh tan pha chút nước, đậy nắp chưng mềm xốp.',
          onePotLogic: 'Xào săn thịt bằm & nấm mèo/hành tím trong nồi ở mức 5 → hạ mức 2 đổ hỗn hợp trứng đánh tan pha 3 muỗng nước vào đậy nắp chưng chín xốp 7 phút.',
          goldenTip: 'Pha thêm 3 muỗng canh nước lọc vào trứng trước khi đánh tan và giữ lửa thật nhỏ (mức 2) giúp mặt trứng chưng phồng mềm, ẩm mượt không bị cháy đáy.',
          substitutions: [
            'Không có <strong>mắm tép / mắm ruốc</strong>: nêm bằng nước mắm ngon + tiêu xay + hành tím vẫn cực kỳ thơm ngon chuẩn vị chả trứng.',
            'Thêm ít nấm mèo (mộc nhĩ) thái nhỏ cho độ giòn sần sật.'
          ],
          ingredientGroups: [
            {
              group: 'Trứng & Thịt bằm',
              icon: 'utensils',
              items: [
                { id: 'tct_egg', name: 'Trứng gà tươi (đánh tan với 3 muỗng canh nước lọc)', baseQty: 3, unit: 'quả', badge: 'Bắt buộc', note: 'Thêm nước giúp trứng mềm xốp.' },
                { id: 'tct_meat', name: 'Thịt heo bằm (nạc vai có chút mỡ)', baseQty: 120, unit: 'g', badge: 'Bắt buộc', note: 'Xào chín trước để không bị tanh.' }
              ]
            },
            {
              group: 'Gia vị đậm đà',
              icon: 'flame',
              items: [
                { id: 'tct_sauce', name: 'Nước mắm ngon (hoặc 1/2 muỗng mắm tép) + tiêu + hành tím', baseQty: 1, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Dậy mùi đặc trưng cơm nhà.' },
                { id: 'tct_herb', name: 'Hành lá cắt nhỏ & ớt sừng thái lát', baseQty: 15, unit: 'g', badge: 'Tùy chọn', note: 'Rắc lên mặt trứng.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào săn thịt', title: 'Phi hành tím & xào chín săn thịt bằm', durationLabel: '5 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Xào chín thịt' },
              timers: [{ label: 'Xào thịt 3p', seconds: 180 }],
              instructions: [
                `Phi thơm hành tím với 1 muỗng cà phê dầu ở mức 5, cho ${formatQty(120*n)}g thịt bằm vào xào tơi 3 phút cùng 1/2 muỗng canh nước mắm (hoặc mắm tép) cho thịt chín thơm, dàn đều thịt khắp đáy nồi.`
              ],
              warning: 'Dàn thịt thật đều đáy nồi để lát đổ trứng phủ kín đẹp mắt.'
            },
            {
              id: 2, shortName: 'Chưng trứng xốp', title: 'Đổ trứng pha nước & đậy nắp chưng mềm xốp', durationLabel: '11 phút',
              heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Lửa nhỏ chín đều' },
              timers: [{ label: 'Chưng trứng 7p', seconds: 420 }],
              instructions: [
                `Hạ bếp xuống mức 2. Đổ hỗn hợp ${formatQty(3*n)} quả trứng gà đã đánh tan cùng ${formatQty(3*n)} muỗng nước lọc, 1/2 muỗng nước mắm và tiêu vào nồi.`,
                `Đậy nắp kín chưng ở mức 2 trong 7 phút đến khi trứng phồng xốp, mặt trên se vàng. Rắc hành lá, ớt lát và tiêu đen rồi tắt bếp múc ăn nóng với cơm.`
              ],
              warning: 'Tuyệt đối giữ mức 2 để trứng chín đều từ đáy lên mặt mà không bị khét.'
            }
          ]
        },
        {
          id: 'suon-non-rim-chua-ngot',
          kcal: 620,
          costVnd: 54000,
          title: 'Sườn Non Rim Chua Ngọt Cánh Gián',
          shortTitle: 'Sườn Rim Chua Ngọt',
          category: 'home',
          timeMin: 26,
          difficulty: 'Trung bình',
          flavor: 'Chua ngọt cân bằng, sườn mềm róc xương bóng đẹp',
          hasSpiceControl: false,
          image: './images/suon-non-rim-chua-ngot.webp',
          requiredPantry: ['ribs'],
          optionalPantry: ['tomato'],
          heroDesc: 'Sườn xào chua ngọt phiên bản 1 nồi không cần chiên ngập dầu: áp chảo sườn vàng cạnh rồi om mềm với chén sốt chua ngọt tỷ lệ vàng cho kẹo bóng.',
          onePotLogic: 'Áp chảo sườn vàng xém cạnh ở mức 6 → đổ nước xâm xấp om mềm 12 phút mức 4 → đổ chén sốt chua ngọt rim kẹo bóng mức 3 trong 5 phút.',
          goldenTip: 'Pha sẵn chén sốt theo tỷ lệ vàng 1 mắm : 1 đường : 1 giấm (hoặc nước cốt chanh) : 1 tương cà giúp vị chua ngọt hài hòa chuẩn quán ngay lần đầu.',
          substitutions: [
            'Không có <strong>giấm gạo</strong>: thay bằng nước cốt chanh tươi hoặc nước cốt me.',
            'Rắc thêm mè trắng rang lúc tắt bếp để tăng hương thơm và độ bóng.'
          ],
          ingredientGroups: [
            {
              group: 'Sườn non',
              icon: 'utensils',
              items: [
                { id: 'snc_ribs', name: 'Sườn non chặt miếng vừa ăn 3–4cm (rửa sạch, thấm khô)', baseQty: 260, unit: 'g', badge: 'Bắt buộc', note: 'Chọn sườn có chút sụn non ăn siêu ngon.' }
              ]
            },
            {
              group: 'Sốt chua ngọt tỷ lệ vàng',
              icon: 'flame',
              items: [
                { id: 'snc_sauce', name: 'Nước mắm + đường + giấm + tương cà (mỗi thứ 1 muỗng canh)', baseQty: 4, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Khuấy tan đều trước khi rim.' },
                { id: 'snc_arom', name: 'Tỏi băm + hành tím + mè rang + hành lá', baseQty: 15, unit: 'g', badge: 'Nên có', note: 'Hoàn thiện hương vị.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo & om mềm', title: 'Áp chảo vàng cạnh & om mềm sườn non', durationLabel: '18 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Om mềm róc xương' },
              timers: [{ label: 'Áp chảo 5p', seconds: 300 }, { label: 'Om mềm sườn 12p', seconds: 720 }],
              instructions: [
                `Làm nóng 1 muỗng canh dầu ở mức 6, áp chảo ${formatQty(260*n)}g sườn non 5 phút cho vàng xém đều các mặt.`,
                `Đổ 180ml nước lọc xâm xấp mặt sườn, hạ mức 4 đậy nắp om 12 phút đến khi sườn mềm và nước gần cạn.`
              ],
              warning: 'Không om quá khô kẻo cháy đáy nồi trước khi cho sốt.'
            },
            {
              id: 2, shortName: 'Rim sốt chua ngọt', title: 'Phi tỏi & rim kẹo bóng sốt chua ngọt', durationLabel: '8 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Rim kẹo bóng' },
              timers: [{ label: 'Rim sốt 5p', seconds: 300 }],
              instructions: [
                `Gạt sườn sang bên, cho tỏi băm vào phi thơm 30 giây, sau đó đổ chén sốt chua ngọt (${formatQty(4*n)} muỗng canh) vào đảo đều.`,
                `Hạ mức 3 rim 5 phút, đảo liên tục đến khi sốt sánh kẹo áo đỏ bóng quanh từng miếng sườn. Rắc mè rang và hành lá rồi tắt bếp.`
              ],
              warning: 'Canh lửa nhỏ mức 3 lúc cuối vì đường trong sốt rất nhanh kẹo.'
            }
          ]
        },
        {
          id: 'muc-xao-sa-te-hanh-tay',
          kcal: 370,
          costVnd: 48000,
          title: 'Mực Xào Sa Tế Hành Tây Ớt Chuông',
          shortTitle: 'Mực Xào Sa Tế',
          category: 'home',
          timeMin: 12,
          difficulty: 'Dễ',
          flavor: 'Giòn sần sật, cay thơm mùi sả sa tế',
          hasSpiceControl: true,
          image: './images/muc-xao-sa-te-hanh-tay.webp',
          requiredPantry: ['squid', 'veggies'],
          optionalPantry: [],
          heroDesc: 'Mực tươi khía vảy rồng xào lửa lớn trên bếp từ chỉ 12 phút: giòn ngọt tự nhiên, không hề ra nước, quyện sốt sa tế tôm cay thơm cùng hành tây và ớt chuông.',
          onePotLogic: 'Trụng nhanh mực trong nước sôi có lát gừng 45 giây rồi đổ nước lau khô chảo → phi tỏi sả sa tế mức 7 → xào hành tây, ớt chuông và mực chỉ 2 phút.',
          goldenTip: 'Trụng sơ mực 45 giây trước khi xào giúp mực săn giòn, khử sạch tanh và giữ cho chảo mực xào khô ráo, bóng đẹp không bị ra nước.',
          substitutions: [
            'Không có <strong>mực ống</strong>: thay bằng bạch tuộc nhỏ hoặc tôm tươi bóc vỏ đều rất hợp.',
            'Ăn ít cay: giảm sa tế còn 1/2 muỗng và thay bằng dầu màu điều + dầu hào.'
          ],
          ingredientGroups: [
            {
              group: 'Mực & Rau củ',
              icon: 'utensils',
              items: [
                { id: 'mxs_squid', name: 'Mực ống tươi làm sạch, cắt khoanh hoặc khía vảy rồng', baseQty: 200, unit: 'g', badge: 'Bắt buộc', note: 'Thấm ráo sau khi trụng sơ.' },
                { id: 'mxs_veg', name: 'Hành tây múi cau + ớt chuông xanh/đỏ cắt miếng', baseQty: 140, unit: 'g', badge: 'Bắt buộc', note: 'Tạo màu đẹp và độ giòn ngọt.' }
              ]
            },
            {
              group: 'Sốt sa tế cay thơm',
              icon: 'flame',
              items: [
                { id: 'mxs_satay', name: 'Sa tế tôm + dầu hào + tỏi sả băm + hành lá', baseQty: 2, unit: 'muỗng canh', isSpice: true, badge: 'Bắt buộc', note: '1,2 sa tế : 0,8 dầu hào.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Trụng sơ mực', title: 'Trụng sơ mực 45 giây với gừng để giòn & không ra nước', durationLabel: '4 phút',
              heat: { level: 'Mức 8', watt: '1600W', temp: '200°C', ledCount: 8, isOffHighlight: false, color: '#DC2626', tag: 'Trụng nhanh 45s' },
              timers: [{ label: 'Trụng mực 45s', seconds: 45 }],
              instructions: [
                `Đun sôi ${350 * n}ml nước cùng 2 lát gừng ở mức 8, thả ${formatQty(200*n)}g mực vào trụng đúng 45 giây cho mực vừa săn trắng rồi vớt ra rổ, đổ nước và dùng giấy lau khô chảo.`
              ],
              warning: 'Không trụng quá 1 phút kẻo mực bị dai.'
            },
            {
              id: 2, shortName: 'Xào lửa lớn', title: 'Xào sa tế hành tây, ớt chuông & mực giòn', durationLabel: '8 phút',
              heat: { level: 'Mức 7', watt: '1400W', temp: '185°C', ledCount: 7, isOffHighlight: false, color: '#EA580C', tag: 'Xào lửa lớn' },
              timers: [{ label: 'Xào mực 2p30', seconds: 150 }],
              instructions: [
                `Làm nóng 1 muỗng dầu ở mức 7, phi thơm tỏi sả rồi cho ${formatQty(140*n)}g hành tây, ớt chuông vào đảo nhanh 1,5 phút.`,
                `Trút mực và ${formatQty(2*n)} muỗng canh hỗn hợp sa tế + dầu hào vào xóc mạnh tay 1 phút cho sốt bám bóng đỏ au, thêm hành lá rồi tắt bếp ngay.`
              ],
              warning: 'Xào nhanh tay trên mức 7 để mực giòn sần sật.'
            }
          ]
        },
        {
          id: 'thit-rang-chay-canh',
          kcal: 580,
          costVnd: 34000,
          title: 'Thịt Ba Chỉ Rang Cháy Cạnh Hành Lá',
          shortTitle: 'Thịt Rang Cháy Cạnh',
          category: 'home',
          timeMin: 15,
          difficulty: 'Rất dễ',
          flavor: 'Xém cạnh thơm béo, mặn ngọt dậy mùi hành tiêu',
          hasSpiceControl: false,
          image: './images/thit-rang-chay-canh.webp',
          requiredPantry: ['pork'],
          optionalPantry: [],
          heroDesc: 'Món cơm nhà Bắc Bộ chuẩn vị chỉ 15 phút và 34k: không cần dầu ăn, rang trực tiếp thịt ba chỉ cho tiết mỡ xém cạnh rồi áo lớp mắm đường hành lá bóng đẹp.',
          onePotLogic: 'Rang thịt ba chỉ thái mỏng trên chảo khô ở mức 6 cho cháy cạnh vàng ruộm → chắt bớt mỡ thừa → hạ mức 4 rưới mắm đường & thả hành lá đảo nhanh 1 phút.',
          goldenTip: 'Thái thịt ba chỉ mỏng đều 3–4mm (để ngăn đá 15 phút trước khi thái cực dễ cắt) để miếng thịt xém giòn rìa mà bên trong vẫn mềm béo.',
          substitutions: [
            'Có thể thêm 1/2 củ hành tây thái lát vào phút cuối nếu thích vị ngọt dịu.',
            'Ăn kèm dưa cải chua hoặc cà pháo là đúng bài cơm nhà.'
          ],
          ingredientGroups: [
            {
              group: 'Thịt ba chỉ',
              icon: 'utensils',
              items: [
                { id: 'trc_pork', name: 'Thịt ba chỉ thái lát mỏng 3–4mm', baseQty: 220, unit: 'g', badge: 'Bắt buộc', note: 'Không cần thêm dầu ăn khi rang.' }
              ]
            },
            {
              group: 'Nước mắm hành lá',
              icon: 'flame',
              items: [
                { id: 'trc_sauce', name: 'Nước mắm ngon + đường + hành tím băm + tiêu đen', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: '1 muỗng mắm + 0,5 muỗng đường.' },
                { id: 'trc_scal', name: 'Hành lá cắt khúc 3cm & vài lát ớt', baseQty: 25, unit: 'g', badge: 'Bắt buộc', note: 'Cho nhiều hành lá sẽ cực kỳ thơm.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Rang xém cạnh', title: 'Rang thịt ba chỉ ra mỡ & xém vàng 2 mặt', durationLabel: '10 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Rang cháy cạnh' },
              timers: [{ label: 'Rang thịt 8p', seconds: 480 }],
              instructions: [
                `Cho ${formatQty(220*n)}g thịt ba chỉ vào chảo khô ở mức 6, đảo đều tay 8 phút cho thịt tiết hết mỡ thừa và chuyển màu vàng xém cạnh thơm lừng.`,
                `Nghiêng chảo chắt bớt phần mỡ nước ra chén (chỉ chừa lại khoảng 1 muỗng cà phê trong chảo).`
              ],
              warning: 'Không đậy nắp trong suốt quá trình rang để miếng thịt khô ráo, không bị hấp mềm.'
            },
            {
              id: 2, shortName: 'Áo mắm hành lá', title: 'Phi hành tím, áo nước mắm đường & hành lá', durationLabel: '5 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Áo mắm bóng đẹp' },
              timers: [{ label: 'Rim mắm 1p30', seconds: 90 }],
              instructions: [
                `Hạ mức 4, cho hành tím băm vào đảo 30 giây, rưới ${formatQty(1.5*n)} muỗng canh hỗn hợp nước mắm + đường + 1 muỗng nước lọc vào đảo đều 1 phút cho thịt lên màu hổ phách bóng đẹp.`,
                `Thả ${formatQty(25*n)}g hành lá cắt khúc, ớt lát và nhiều tiêu đen xay vào đảo nhanh 15 giây rồi tắt bếp.`
              ],
              warning: 'Tắt bếp ngay khi hành lá vừa chuyển xanh bóng để giữ mùi thơm tươi.'
            }
          ]
        },
        {
          id: 'dau-hu-kho-nam-rom-tieu-xanh',
          kcal: 350,
          costVnd: 24000,
          title: 'Đậu Hũ Kho Nấm Rơm Tiêu Xanh Chay',
          shortTitle: 'Đậu Hũ Kho Tiêu Xanh',
          category: 'vegan',
          timeMin: 18,
          difficulty: 'Rất dễ',
          flavor: 'Đậm đà cay thơm tiêu xanh, siêu đưa cơm',
          hasSpiceControl: true,
          image: './images/dau-hu-kho-nam-rom-tieu-xanh.webp',
          requiredPantry: ['tofu', 'mushroom'],
          optionalPantry: [],
          heroDesc: 'Món kho chay quốc dân chỉ 24k: áp chảo đậu hũ vàng nhẹ rồi kho sệt cùng nấm rơm giòn ngọt, nước tương, dầu hào chay và tiêu xanh đập dập.',
          onePotLogic: 'Áp chảo đậu hũ vàng cạnh ở mức 6 → gạt sang rìa đảo nấm rơm & tiêu xanh → đổ sốt nước tương kho sệt mức 3 trong 8 phút.',
          goldenTip: 'Đập dập 1/2 nhánh tiêu xanh cho vào lúc kho để thơm nồng, giữ nguyên 1/2 nhánh bày lên mặt cho đẹp mắt.',
          substitutions: [
            'Không có <strong>tiêu xanh</strong>: thay bằng tiêu đen đập dập và vài lát ớt sừng.',
            'Không có <strong>nấm rơm</strong>: thay bằng nấm đùi gà cắt khoanh tròn.'
          ],
          ingredientGroups: [
            {
              group: 'Đậu hũ & Nấm',
              icon: 'utensils',
              items: [
                { id: 'dhc_tofu_fried', name: 'Đậu hũ chiên sẵn (hoặc đậu trắng cắt vuông 2,5cm)', baseQty: 200, unit: 'g', badge: 'Bắt buộc', note: 'Thấm ráo trước khi kho.' },
                { id: 'dhn_mush', name: 'Nấm rơm búp (gọt gốc, ngâm nước muối loãng, bổ đôi)', baseQty: 140, unit: 'g', badge: 'Bắt buộc', note: 'Giòn ngọt đậm đà.' }
              ]
            },
            {
              group: 'Sốt kho chay',
              icon: 'flame',
              items: [
                { id: 'dhn_sauce', name: 'Nước tương + dầu hào chay + đường + 80ml nước', baseQty: 2.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Kho sệt màu cánh gián.' },
                { id: 'dhn_pep', name: 'Tiêu xanh tươi (2 nhánh) + hành boa-rô + ớt lát', baseQty: 15, unit: 'g', isSpice: true, badge: 'Nên có', note: 'Tạo mùi cay thơm đặc trưng.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo đậu & nấm', title: 'Áp chảo vàng đậu hũ & xào săn nấm rơm', durationLabel: '7 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo vàng' },
              timers: [{ label: 'Áp chảo 5p', seconds: 300 }],
              instructions: [
                `Làm nóng 1 muỗng dầu ở mức 6, áp chảo ${formatQty(200*n)}g đậu hũ 3 phút rồi gạt gọn sang bên.`,
                `Phi thơm hành boa-rô, cho ${formatQty(140*n)}g nấm rơm vào đảo nhanh 2 phút cho nấm săn ráo nước.`
              ],
              warning: 'Xào nấm lửa vừa-cao (mức 6) để nấm không bị chảy nhiều nước.'
            },
            {
              id: 2, shortName: 'Kho sệt tiêu xanh', title: 'Kho liu riu thấm sốt nước tương & tiêu xanh', durationLabel: '11 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Kho liu riu' },
              timers: [{ label: 'Kho sệt 8p', seconds: 480 }],
              instructions: [
                `Đổ hỗn hợp ${formatQty(2.5*n)} muỗng canh nước tương + dầu hào chay + đường + ${80 * n}ml nước lọc và tiêu xanh đập dập vào nồi.`,
                `Hạ mức 3 kho liu riu 8 phút đến khi nước sốt sánh kẹo bám bóng quanh đậu hũ và nấm. Thêm ớt lát và tắt bếp.`
              ],
              warning: 'Đảo nhẹ tay để đậu hũ không bị bể góc.'
            }
          ]
        },
        {
          id: 'ca-ri-rau-cu-cot-dua-chay',
          kcal: 460,
          costVnd: 28000,
          title: 'Cà Ri Rau Củ Nước Cốt Dừa Chay',
          shortTitle: 'Cà Ri Rau Củ Chay',
          category: 'vegan',
          timeMin: 22,
          difficulty: 'Dễ',
          flavor: 'Béo thơm cốt dừa, sả cà ri dậy mùi',
          hasSpiceControl: true,
          image: './images/ca-ri-rau-cu-cot-dua-chay.webp',
          requiredPantry: ['tofu', 'veggies'],
          optionalPantry: ['pumpkin'],
          heroDesc: 'Nồi cà ri chay béo mịn chuẩn tiệm chỉ 28k trong 1 nồi: xào thơm sả bột cà ri, ninh bở khoai lang cà rốt cùng đậu hũ chiên và nước cốt dừa sánh ngậy.',
          onePotLogic: 'Phi sả đập dập & bột cà ri ở mức 4 → xào sơ khoai lang, cà rốt & đậu hũ → đổ nước nấu mềm 12 phút → hạ mức 3 đổ nước cốt dừa đun nhẹ 2 phút.',
          goldenTip: 'Chỉ đổ nước cốt dừa đậm đặc vào 2 phút cuối ở mức 3 và không đun sôi bùng kẻo nước cốt dừa bị tách dầu.',
          substitutions: [
            'Ăn kèm bánh mì giòn, bún tươi hoặc cơm trắng đều tuyệt vời.',
            'Không có <strong>khoai lang</strong>: thay bằng khoai tây hoặc bí đỏ.'
          ],
          ingredientGroups: [
            {
              group: 'Rau củ & Đậu hũ',
              icon: 'utensils',
              items: [
                { id: 'crc_veg', name: 'Khoai lang vàng + cà rốt gọt vỏ cắt khúc vừa ăn', baseQty: 220, unit: 'g', badge: 'Bắt buộc', note: 'Cắt miếng vừa giúp chín mềm trong 12 phút.' },
                { id: 'crc_tofu', name: 'Đậu hũ chiên sẵn (cắt miếng vuông)', baseQty: 120, unit: 'g', badge: 'Bắt buộc', note: 'Thấm đẫm nước cà ri.' }
              ]
            },
            {
              group: 'Nước cà ri cốt dừa',
              icon: 'flame',
              items: [
                { id: 'crc_coco', name: 'Nước cốt dừa đóng lon + 280ml nước lọc', baseQty: 120, unit: 'ml', badge: 'Bắt buộc', note: 'Tạo độ béo thơm tự nhiên.' },
                { id: 'crc_curry', name: 'Bột cà ri (1 muỗng) + sả đập dập + hạt nêm chay + húng quế', baseQty: 1.5, unit: 'muỗng canh', isSpice: true, badge: 'Bắt buộc', note: 'Dậy hương cà ri Việt.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào thơm cà ri', title: 'Phi sả, bột cà ri & xào áo gia vị rau củ', durationLabel: '5 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Phi thơm cà ri' },
              timers: [{ label: 'Xào rau củ 3p', seconds: 180 }],
              instructions: [
                `Làm nóng 1 muỗng dầu ở mức 4, phi thơm sả đập dập và bột cà ri trong 40 giây (không để cháy bột).`,
                `Cho ${formatQty(220*n)}g khoai lang, cà rốt vào đảo 2 phút cùng chút hạt nêm chay cho rau củ săn mặt.`
              ],
              warning: 'Giữ mức 4 khi phi bột cà ri để mùi thơm bùng lên mà không bị đắng.'
            },
            {
              id: 2, shortName: 'Ninh mềm & cốt dừa', title: 'Ninh mềm khoai củ, thả đậu hũ & nước cốt dừa', durationLabel: '17 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Ninh mềm béo mịn' },
              timers: [{ label: 'Ninh rau củ 12p', seconds: 720 }],
              instructions: [
                `Đổ ${formatQty(280*n)}ml nước lọc vào đun sôi rồi hạ mức 4 ninh 10 phút, thả ${formatQty(120*n)}g đậu hũ chiên vào ninh thêm 2 phút cho khoai mềm bở.`,
                `Hạ mức 3, đổ ${formatQty(120*n)}ml nước cốt dừa vào khuấy nhẹ 2 phút cho sánh mịn, nêm lại vừa ăn rồi tắt bếp, thả lá húng quế lên trên.`
              ],
              warning: 'Tắt bếp ngay khi nước cốt dừa vừa lăn tăn sủi nhẹ.'
            }
          ]
        },
        {
          id: 'com-chien-dua-hat-dieu-chay',
          kcal: 510,
          costVnd: 26000,
          title: 'Cơm Chiên Dứa Hạt Điều Chay',
          shortTitle: 'Cơm Chiên Dứa Chay',
          category: 'vegan',
          timeMin: 14,
          difficulty: 'Rất dễ',
          flavor: 'Chua ngọt thơm dứa, bùi giòn hạt điều',
          hasSpiceControl: false,
          image: './images/com-chien-dua-hat-dieu-chay.webp',
          requiredPantry: ['rice', 'tofu'],
          optionalPantry: ['veggies'],
          heroDesc: 'Đĩa cơm chiên chay đầy màu sắc chuẩn nhà hàng Thái–Việt chỉ 26k: hạt cơm tơi vàng nghệ, quyện vị chua ngọt của dứa tươi và độ béo giòn của hạt điều rang.',
          onePotLogic: 'Áp chảo đậu hũ hạt lựu + dứa tươi cho ráo nước → đẩy sang rìa chiên cơm nguội trộn chút bột nghệ & nước tương → đảo chung hạt điều rang tắt bếp.',
          goldenTip: 'Xào dứa tươi cắt hạt lựu 1 phút cho xém cạnh ráo nước trước khi cho cơm nguội vào giúp hạt cơm chiên tơi ráo, không bị nhão.',
          substitutions: [
            'Không có <strong>hạt điều</strong>: thay bằng đậu phộng rang giã dập vẫn cực kỳ bùi ngon.',
            'Thêm 1/2 muỗng cà phê bột cà ri nhẹ nếu thích hương vị kiểu Thái.'
          ],
          ingredientGroups: [
            {
              group: 'Cơm & Topping chay',
              icon: 'utensils',
              items: [
                { id: 'ccd_rice', name: 'Cơm nguội để ráo tơi', baseQty: 220, unit: 'g', badge: 'Bắt buộc', note: 'Trộn trước 1/4 muỗng bột nghệ cho vàng đẹp.' },
                { id: 'ccd_pine', name: 'Dứa (thơm) tươi cắt hạt lựu + đậu Hà Lan/cà rốt', baseQty: 120, unit: 'g', badge: 'Bắt buộc', note: 'Tạo vị chua ngọt thanh.' },
                { id: 'ccd_tofu', name: 'Đậu hũ chiên cắt hạt lựu + 25g hạt điều rang', baseQty: 90, unit: 'g', badge: 'Bắt buộc', note: 'Bổ sung đạm và độ giòn.' }
              ]
            },
            {
              group: 'Gia vị',
              icon: 'flame',
              items: [
                { id: 'ccd_season', name: 'Nước tương + hạt nêm chay + tiêu + hành ngò', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Nêm gọn đậm đà.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào dứa & đậu', title: 'Xào ráo dứa, rau củ & đậu hũ', durationLabel: '5 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Xào ráo nước' },
              timers: [{ label: 'Xào nhân 3p', seconds: 180 }],
              instructions: [
                `Làm nóng 1 muỗng dầu ở mức 6, cho ${formatQty(120*n)}g dứa, cà rốt/đậu Hà Lan và đậu hũ cắt hạt lựu vào đảo 3 phút cho xém cạnh thơm và ráo nước.`
              ],
              warning: 'Không xào lửa nhỏ kẻo dứa ra nhiều nước.'
            },
            {
              id: 2, shortName: 'Chiên cơm tơi', title: 'Chiên cơm nguội săn tơi & trộn hạt điều', durationLabel: '9 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Chiên cơm săn hạt' },
              timers: [{ label: 'Chiên cơm 5p', seconds: 300 }],
              instructions: [
                `Cho ${formatQty(220*n)}g cơm nguội (đã trộn chút bột nghệ) vào đảo đều tay 5 phút ở mức 6 cho hạt cơm săn tơi.`,
                `Nêm ${formatQty(1.5*n)} muỗng canh nước tương + hạt nêm chay, đảo thêm 1 phút rồi thả hạt điều rang, ngò rí và tiêu đen vào đảo đều rồi tắt bếp.`
              ],
              warning: 'Cho hạt điều vào sau cùng để giữ trọn độ giòn.'
            }
          ]
        },
        {
          id: 'bun-xao-nghe-nam-chay',
          kcal: 420,
          costVnd: 22000,
          title: 'Bún Xào Nghệ Nấm Đùi Gà Chay',
          shortTitle: 'Bún Xào Nghệ Chay',
          category: 'vegan',
          timeMin: 14,
          difficulty: 'Dễ',
          flavor: 'Thơm lừng nghệ tươi, nấm giòn sần sật',
          hasSpiceControl: false,
          image: './images/bun-xao-nghe-nam-chay.webp',
          requiredPantry: ['noodle', 'mushroom', 'tofu'],
          optionalPantry: [],
          heroDesc: 'Đĩa bún xào nghệ vàng óng kiểu miền Trung bản chay chỉ 22k: sợi bún gạo tơi thơm mùi nghệ, xào giòn cùng nấm đùi gà thái lát, đậu hũ và lá hẹ xanh.',
          onePotLogic: 'Trụng nhanh bún khô/bún gạo vớt ráo → lau chảo phi thơm nghệ băm/bột nghệ → xào săn nấm đùi gà & đậu hũ → đảo bún thấm sốt nước tương & lá hẹ.',
          goldenTip: 'Trộn trước 1/2 muỗng bột nghệ + 1 muỗng cà phê dầu ăn vào bún đã ráo nước giúp từng sợi bún lên màu vàng đều tăm tắp và không bết dính chảo.',
          substitutions: [
            'Có thể dùng <strong>bún tươi</strong> (xào ngay không cần trụng) hoặc <strong>bún gạo khô</strong> ngâm mềm.',
            'Không có <strong>lá hẹ</strong>: thay bằng hành lá hoặc rau răm cắt nhỏ.'
          ],
          ingredientGroups: [
            {
              group: 'Bún, Nấm & Đậu hũ',
              icon: 'utensils',
              items: [
                { id: 'bxn_bun', name: 'Bún tươi (hoặc bún gạo khô đã trụng ráo)', baseQty: 180, unit: 'g', badge: 'Bắt buộc', note: 'Áo chút bột nghệ và dầu trước khi xào.' },
                { id: 'bxn_mush', name: 'Nấm đùi gà thái lát mỏng + đậu hũ chiên thái thanh', baseQty: 150, unit: 'g', badge: 'Bắt buộc', note: 'Giòn ngọt như thịt.' }
              ]
            },
            {
              group: 'Nghệ & Gia vị',
              icon: 'flame',
              items: [
                { id: 'bxn_turm', name: 'Bột nghệ (1/2 muỗng cà phê) + nước tương + dầu hào chay', baseQty: 2, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Thơm dịu, màu vàng đẹp mắt.' },
                { id: 'bxn_chive', name: 'Lá hẹ cắt khúc 4cm + ớt lát + tiêu đen', baseQty: 25, unit: 'g', badge: 'Nên có', note: 'Hợp mùi nghệ tuyệt đối.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào nấm & đậu', title: 'Áp chảo vàng nấm đùi gà & đậu hũ', durationLabel: '6 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo giòn nấm' },
              timers: [{ label: 'Xào nấm 4p', seconds: 240 }],
              instructions: [
                `Làm nóng 1 muỗng dầu ở mức 6, cho ${formatQty(150*n)}g nấm đùi gà và đậu hũ vào áp chảo 4 phút cho cạnh nấm xém vàng thơm.`
              ],
              warning: 'Nêm 1/2 muỗng nước tương vào nấm để nấm đậm vị từ bên trong.'
            },
            {
              id: 2, shortName: 'Xào bún nghệ', title: 'Đảo bún áo nghệ tơi vàng & thêm lá hẹ', durationLabel: '8 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Xào tơi sợi bún' },
              timers: [{ label: 'Xào bún 3p', seconds: 180 }],
              instructions: [
                `Cho ${formatQty(180*n)}g bún (đã trộn đều bột nghệ) và phần nước tương + dầu hào chay còn lại vào đảo đều tay 3 phút ở mức 5 cho sợi bún nóng tơi.`,
                `Thả ${formatQty(25*n)}g lá hẹ cắt khúc, ớt lát và tiêu vào đảo nhanh 30 giây rồi tắt bếp.`
              ],
              warning: 'Dùng đũa tơi nhẹ sợi bún thay vì ép mạnh làm đứt bún.'
            }
          ]
        },
        {
          id: 'canh-nam-rong-bien-dau-hu-chay',
          kcal: 240,
          costVnd: 20000,
          title: 'Canh Nấm Rong Biển Đậu Hũ Chay',
          shortTitle: 'Canh Rong Biển Chay',
          category: 'vegan',
          timeMin: 12,
          difficulty: 'Rất dễ',
          flavor: 'Thanh mát, ngọt nấm, siêu nhẹ bụng 240 kcal',
          hasSpiceControl: false,
          image: './images/canh-nam-rong-bien-dau-hu-chay.webp',
          requiredPantry: ['seaweed', 'tofu', 'mushroom'],
          optionalPantry: [],
          heroDesc: 'Tô canh thuần chay siêu thanh lọc chỉ 20k và 240 kcal: xào thơm rong biển với gừng sợi, dầu mè và nấm đông cô rồi nấu ngọt cùng đậu hũ non mềm mịn.',
          onePotLogic: 'Xào thơm gừng sợi, nấm đông cô & rong biển với dầu mè → đổ nước nấu 5 phút → thả đậu hũ non nấu nhẹ 2 phút tắt bếp.',
          goldenTip: 'Thêm vài sợi gừng tươi thái chỉ giúp trung hòa tính hàn của rong biển và đậu hũ, làm tô canh ấm bụng hơn hẳn.',
          substitutions: [
            'Có thể cho thêm 1 muỗng tương Miso lúc tắt bếp để thành món Canh Miso Rong Biển kiểu Nhật.'
          ],
          ingredientGroups: [
            {
              group: 'Rong biển, Nấm & Đậu',
              icon: 'utensils',
              items: [
                { id: 'cnr_sea', name: 'Rong biển khô nấu canh (ngâm nở, cắt vừa ăn)', baseQty: 8, unit: 'g', badge: 'Bắt buộc', note: 'Nở rất nhiều.' },
                { id: 'cnr_mush', name: 'Nấm đông cô tươi (hoặc nấm hương) thái lát', baseQty: 70, unit: 'g', badge: 'Bắt buộc', note: 'Tạo vị ngọt thanh tự nhiên.' },
                { id: 'cnr_tofu', name: 'Đậu hũ non/trắng cắt khối vuông', baseQty: 150, unit: 'g', badge: 'Bắt buộc', note: 'Giàu đạm thực vật.' }
              ]
            },
            {
              group: 'Nước canh',
              icon: 'flame',
              items: [
                { id: 'cnr_water', name: 'Nước lọc + dầu mè + gừng sợi + hạt nêm chay + mè rang', baseQty: 480, unit: 'ml', badge: 'Bắt buộc', note: 'Thơm dịu không tanh.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào thơm nấm rong', title: 'Xào gừng sợi, nấm đông cô & rong biển với dầu mè', durationLabel: '4 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Khử tanh nhẹ' },
              timers: [{ label: 'Xào sơ 2p', seconds: 120 }],
              instructions: [
                `Làm nóng 1 muỗng cà phê dầu mè ở mức 5, cho gừng sợi, ${formatQty(70*n)}g nấm và ${formatQty(8*n)}g rong biển vào xào thơm 2 phút cùng 1/2 muỗng nước tương.`
              ],
              warning: 'Không bật lửa lớn kẻo dầu mè cháy đắng.'
            },
            {
              id: 2, shortName: 'Nấu canh & thả đậu', title: 'Đun sôi ngọt nước & thả đậu hũ non', durationLabel: '8 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Nấu canh thanh' },
              timers: [{ label: 'Nấu canh 5p', seconds: 300 }],
              instructions: [
                `Đổ ${formatQty(480*n)}ml nước vào đun sôi 4 phút, nêm hạt nêm chay vừa miệng.`,
                `Thả nhẹ ${formatQty(150*n)}g đậu hũ vào nấu thêm 2 phút rồi tắt bếp, rắc mè rang lên trên.`
              ],
              warning: 'Không khuấy mạnh sau khi thả đậu hũ non.'
            }
          ]
        },
        {
          id: 'dau-hu-non-hap-tuong-gung',
          kcal: 260,
          costVnd: 18000,
          title: 'Đậu Hũ Non Hấp Nước Tương Gừng Hành',
          shortTitle: 'Đậu Hũ Hấp Tương Gừng',
          category: 'vegan',
          timeMin: 10,
          difficulty: 'Rất dễ',
          flavor: 'Mềm tan như pudding, thơm gừng dầu mè',
          hasSpiceControl: false,
          image: './images/dau-hu-non-hap-tuong-gung.webp',
          requiredPantry: ['tofu'],
          optionalPantry: [],
          heroDesc: 'Món chay tối giản chỉ 18k trong 10 phút: hấp nóng khối đậu hũ non trực tiếp trong chảo/nồi rồi rưới nước tương gừng dầu mè nóng hổi thơm lừng kiểu Quảng Đông.',
          onePotLogic: 'Đặt đĩa đậu hũ non vào nồi có 1cm nước đậy nắp hấp 5 phút → nhấc đĩa ra đổ nước trong nồi → đun nhanh sốt nước tương dầu mè 45 giây rưới thẳng lên mặt đậu.',
          goldenTip: 'Khía nhẹ khối đậu hũ non thành các lát dày 1,5cm trước khi hấp giúp sốt nước tương gừng thấm sâu vào từng miếng đậu.',
          substitutions: [
            'Có thể thay dầu mè bằng dầu hành phi nóng rưới lên mặt gừng hành để dậy hương thơm bùng nổ.'
          ],
          ingredientGroups: [
            {
              group: 'Đậu hũ non',
              icon: 'utensils',
              items: [
                { id: 'dht_tofu', name: 'Đậu hũ non (loại hộp 300g, khía lát nhẹ)', baseQty: 250, unit: 'g', badge: 'Bắt buộc', note: 'Đặt trên đĩa chịu nhiệt vừa lòng nồi.' }
              ]
            },
            {
              group: 'Sốt nước tương gừng hành',
              icon: 'flame',
              items: [
                { id: 'dht_sauce', name: 'Nước tương + dầu mè + chút đường + 2 muỗng nước lọc', baseQty: 2, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Đun ấm cho sánh vị.' },
                { id: 'dht_top', name: 'Gừng thái chỉ + hành lá chẻ sợi + ớt chỉ + mè rang', baseQty: 20, unit: 'g', badge: 'Bắt buộc', note: 'Xếp đẹp lên mặt đậu.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Hấp nóng đậu', title: 'Hấp nóng khối đậu hũ non trong 1 nồi', durationLabel: '6 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Hấp nhanh' },
              timers: [{ label: 'Hấp đậu 5p', seconds: 300 }],
              instructions: [
                `Đặt đĩa chứa ${formatQty(250*n)}g đậu hũ non vào nồi đã có khoảng 1cm nước, đậy nắp hấp 5 phút ở mức 6 cho đậu nóng đều. Nhấc đĩa đậu ra, chắt bỏ nước tiết ra trên đĩa.`
              ],
              warning: 'Dùng kẹp gắp hoặc khăn lót tay khi nhấc đĩa nóng.'
            },
            {
              id: 2, shortName: 'Đun sốt & rưới', title: 'Đun sôi sốt tương dầu mè & rưới lên gừng hành', durationLabel: '4 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Đun sốt thơm' },
              timers: [{ label: 'Đun sốt 45s', seconds: 45 }],
              instructions: [
                `Đổ nước hấp trong nồi đi, cho ${formatQty(2*n)} muỗng canh hỗn hợp nước tương + dầu mè + đường + 2 muỗng nước vào đun sôi lăn tăn 45 giây.`,
                `Xếp gừng thái chỉ, hành lá chẻ sợi, ớt và mè rang lên mặt đĩa đậu hũ rồi rưới đều sốt nóng lên thưởng thức ngay.`
              ],
              warning: 'Ăn nóng với cơm trắng sẽ ngon mềm tan trong miệng.'
            }
          ]
        },
        {
          id: 'com-ca-ri-ga-nhat',
          kcal: 640,
          costVnd: 44000,
          title: 'Cơm Cà Ri Gà Kiểu Nhật 1 Nồi',
          shortTitle: 'Cà Ri Gà Nhật',
          category: 'fusion',
          timeMin: 24,
          difficulty: 'Dễ',
          flavor: 'Sánh mịn, ngọt thơm hành tây, không cay gắt',
          hasSpiceControl: false,
          image: './images/com-ca-ri-ga-nhat.webp',
          requiredPantry: ['chicken', 'veggies'],
          optionalPantry: ['rice', 'butter'],
          heroDesc: 'Món cơm cà ri Nhật sánh đậm chuẩn quán CoCo Ichibanya chỉ 1 nồi: xào ngọt hành tây với gà, khoai tây, cà rốt rồi thả viên cà ri Nhật tan mịn.',
          onePotLogic: 'Xào thơm hành tây + thịt gà + khoai tây cà rốt ở mức 5 → đổ nước ninh mềm 12 phút → tắt bếp hòa tan viên cà ri Nhật → bật mức 2 khuấy sánh 3 phút.',
          goldenTip: 'Tắt bếp trước khi thả viên cà ri Nhật vào khuấy tan hoàn toàn, sau đó mới bật lại mức 2 đun sánh để tuyệt đối không bị vón cục hay khét đáy.',
          substitutions: [
            'Không có <strong>viên cà ri Nhật (Golden Curry)</strong>: thay bằng 1 muỗng bột cà ri + 1 muỗng bột mì xào với bơ rồi hòa nước.',
            'Có thể thay thịt gà bằng thịt heo thái vuông hoặc thịt bò.'
          ],
          ingredientGroups: [
            {
              group: 'Gà & Rau củ',
              icon: 'utensils',
              items: [
                { id: 'ccn_chick', name: 'Thịt đùi gà lọc xương cắt miếng vuông 2,5cm', baseQty: 170, unit: 'g', badge: 'Bắt buộc', note: 'Đùi gà mềm mọng hơn ức gà khi ninh.' },
                { id: 'ccn_veg', name: 'Khoai tây + cà rốt + hành tây cắt miếng vừa ăn', baseQty: 200, unit: 'g', badge: 'Bắt buộc', note: 'Hành tây tạo độ ngọt tự nhiên.' }
              ]
            },
            {
              group: 'Viên cà ri Nhật & Ăn kèm',
              icon: 'flame',
              items: [
                { id: 'ccn_cube', name: 'Viên sốt cà ri Nhật (1,5–2 viên) + 320ml nước lọc', baseQty: 35, unit: 'g', badge: 'Bắt buộc', note: 'Tạo độ sánh mịn chuẩn vị.' },
                { id: 'ccn_rice', name: 'Cơm trắng nóng ăn kèm', baseQty: 180, unit: 'g', badge: 'Nên có', note: 'Rưới cà ri ngập một nửa đĩa.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào & ninh mềm', title: 'Xào thơm hành tây, gà, khoai cà rốt & ninh mềm', durationLabel: '18 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Ninh mềm rau củ' },
              timers: [{ label: 'Xào sơ 4p', seconds: 240 }, { label: 'Ninh mềm 12p', seconds: 720 }],
              instructions: [
                `Xào thơm hành tây với 1 muỗng dầu (hoặc bơ) ở mức 5 trong 2 phút, cho ${formatQty(170*n)}g gà, khoai tây và cà rốt vào đảo thêm 2 phút.`,
                `Đổ ${formatQty(320*n)}ml nước vào đun sôi, vớt bọt rồi hạ mức 4 đậy nắp ninh 12 phút đến khi khoai cà rốt chín mềm.`
              ],
              warning: 'Cắt khoai tây và cà rốt miếng vừa 2cm để kịp chín mềm sau 12 phút.'
            },
            {
              id: 2, shortName: 'Hòa viên cà ri', title: 'Tắt bếp hòa tan viên cà ri & đun sánh mịn', durationLabel: '6 phút',
              heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Đun sánh nhẹ' },
              timers: [{ label: 'Đun sánh 3p', seconds: 180 }],
              instructions: [
                `Tắt bếp tạm thời, thả ${formatQty(35*n)}g viên cà ri Nhật vào khuấy đều đến khi tan mịn hoàn toàn.`,
                `Bật lại mức 2 đun nhẹ 3 phút, khuấy liên tục đáy nồi cho sốt cà ri sánh bóng rồi tắt bếp, chan lên cơm trắng nóng.`
              ],
              warning: 'Khuấy đều đáy nồi khi bật lại bếp vì sốt cà ri đặc rất nhanh bén đáy.'
            }
          ]
        },
        {
          id: 'pad-thai-tom-trung-1-chao',
          kcal: 560,
          costVnd: 42000,
          title: 'Pad Thái Tôm Trứng Đậu Hũ 1 Chảo',
          shortTitle: 'Pad Thái 1 Chảo',
          category: 'fusion',
          timeMin: 15,
          difficulty: 'Trung bình',
          flavor: 'Chua ngọt me đường thốt nốt, bùi đậu phộng',
          hasSpiceControl: false,
          image: './images/pad-thai-tom-trung-1-chao.webp',
          requiredPantry: ['noodle', 'shrimp', 'egg', 'tofu'],
          optionalPantry: [],
          heroDesc: 'Món đường phố Bangkok chuẩn vị làm gọn trong 1 chảo bếp từ: sợi hủ tiếu dai mượt áo sốt me chua ngọt, tôm tươi, đậu hũ vàng, trứng bác và đậu phộng rang.',
          onePotLogic: 'Xào tôm & đậu hũ vàng cạnh → gạt sang bên bác nhanh 1 quả trứng → cho sợi hủ tiếu đã ngâm mềm + sốt me đảo mức 6 → thả giá hẹ tắt bếp.',
          goldenTip: 'Ngâm sợi hủ tiếu/phở khô bằng nước ấm trước 10 phút cho vừa mềm (không luộc chín nhũn) để khi xào cùng sốt me sợi dai bóng tuyệt đẹp.',
          substitutions: [
            'Không có <strong>sốt Pad Thái</strong>: pha nhanh 1,5 muỗng nước cốt me + 1 muỗng nước mắm + 1 muỗng đường thốt nốt/đường nâu + 1/2 muỗng tương ớt.',
            'Có thể thay tôm bằng thịt gà thái mỏng.'
          ],
          ingredientGroups: [
            {
              group: 'Sợi & Topping',
              icon: 'utensils',
              items: [
                { id: 'pth_nood', name: 'Hủ tiếu dai (hoặc phở khô ngâm nước ấm 10p cho mềm)', baseQty: 110, unit: 'g', badge: 'Bắt buộc', note: 'Để ráo nước trước khi xào.' },
                { id: 'pth_shrimp', name: 'Tôm tươi bóc vỏ + 60g đậu hũ chiên cắt hạt lựu', baseQty: 150, unit: 'g', badge: 'Bắt buộc', note: 'Đủ đạm hải sản & thực vật.' },
                { id: 'pth_egg', name: 'Trứng gà tươi', baseQty: 1, unit: 'quả', badge: 'Bắt buộc', note: 'Đánh tan bác ngay trong chảo.' }
              ]
            },
            {
              group: 'Sốt Pad Thái & Rau ăn kèm',
              icon: 'flame',
              items: [
                { id: 'pth_sauce', name: 'Sốt me Pad Thái (cốt me + mắm + đường + 2 muỗng nước)', baseQty: 3, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Chua ngọt mặn hài hòa.' },
                { id: 'pth_top', name: 'Giá đỗ + lá hẹ + đậu phộng rang giã dập + lát chanh', baseQty: 60, unit: 'g', badge: 'Bắt buộc', note: 'Tạo độ giòn tươi đúng điệu.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào tôm & trứng', title: 'Xào tôm, đậu hũ & bác nhanh trứng trong 1 chảo', durationLabel: '6 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Xào nhanh lửa vừa-cao' },
              timers: [{ label: 'Xào topping 3p', seconds: 180 }],
              instructions: [
                `Làm nóng 1,5 muỗng dầu ở mức 6, phi thơm hành tím rồi xào ${formatQty(150*n)}g tôm và đậu hũ 2 phút cho tôm đỏ hồng, gạt gọn sang một bên chảo.`,
                `Đập ${formatQty(1*n)} quả trứng vào khoảng trống, đảo nhanh tay 45 giây cho trứng chín tơi.`
              ],
              warning: 'Giữ chảo đủ nóng để trứng thơm và không dính đáy.'
            },
            {
              id: 2, shortName: 'Xào sốt Pad Thái', title: 'Đảo sợi hủ tiếu thấm sốt me & thêm giá hẹ', durationLabel: '9 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Áo sốt bóng đẹp' },
              timers: [{ label: 'Đảo sợi 3p', seconds: 180 }],
              instructions: [
                `Cho ${formatQty(110*n)}g sợi hủ tiếu và ${formatQty(3*n)} muỗng canh sốt Pad Thái vào đảo đều tay 3 phút đến khi sợi mềm dai, hút hết sốt óng ánh.`,
                `Thả giá đỗ và lá hẹ vào đảo nhanh 20 giây rồi tắt bếp. Dọn ra đĩa rắc đậu phộng rang, ớt bột và vắt chanh tươi.`
              ],
              warning: 'Nếu sợi còn hơi cứng, rưới thêm 2 muỗng nước ấm và đảo thêm 1 phút.'
            }
          ]
        },
        {
          id: 'com-bo-gyudon-hanh-tay',
          kcal: 610,
          costVnd: 48000,
          title: 'Cơm Bò Gyudon Hành Tây Kiểu Nhật',
          shortTitle: 'Cơm Bò Gyudon',
          category: 'fusion',
          timeMin: 14,
          difficulty: 'Rất dễ',
          flavor: 'Ngọt dịu hành tây, bò mềm mọng vị nước tương Nhật',
          hasSpiceControl: false,
          image: './images/com-bo-gyudon-hanh-tay.webp',
          requiredPantry: ['meat', 'veggies'],
          optionalPantry: ['rice', 'egg'],
          heroDesc: 'Tô cơm bò Nhật chuẩn quán Yoshinoya làm siêu tốc 14 phút trong 1 nồi: ninh mềm hành tây trong sốt nước tương dịu ngọt rồi thả ba chỉ bò Mỹ chín tái mềm tan.',
          onePotLogic: 'Nấu sôi nước dùng nước tương + đường + gừng → thả hành tây thái múi mỏng nấu mềm 5 phút → thả ba chỉ bò Mỹ nấu nhanh 3 phút mức 5 rồi chan lên cơm nóng.',
          goldenTip: 'Đập 1 quả trứng lòng đào (dùng hẹn giờ 5p ở Mẹo bếp) lên trên tô cơm bò Gyudon rồi trộn đều sẽ béo mượt như ngoài tiệm Nhật.',
          substitutions: [
            'Không có <strong>rượu Mirin/Sake</strong>: thay bằng nước lọc + 1/2 muỗng đường + 1/2 muỗng cà phê giấm táo hoặc nước cốt táo.',
            'Có thể thay ba chỉ bò Mỹ bằng thịt bò thăn thái thật mỏng.'
          ],
          ingredientGroups: [
            {
              group: 'Bò & Hành tây',
              icon: 'utensils',
              items: [
                { id: 'gyu_beef', name: 'Ba chỉ bò Mỹ cắt lát mỏng', baseQty: 150, unit: 'g', badge: 'Bắt buộc', note: 'Mềm béo, thấm sốt siêu nhanh.' },
                { id: 'gyu_onion', name: 'Hành tây thái múi mỏng dọc', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Ninh mềm sẽ ngọt lịm.' },
                { id: 'gyu_rice', name: 'Cơm trắng nóng + 1 trứng lòng đào (tùy chọn)', baseQty: 200, unit: 'g', badge: 'Nên có', note: 'Hấp thụ nước sốt siêu ngon.' }
              ]
            },
            {
              group: 'Sốt Gyudon',
              icon: 'flame',
              items: [
                { id: 'gyu_sauce', name: 'Nước tương + đường + gừng băm + 120ml nước (thêm Mirin nếu có)', baseQty: 2.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Vị mặn ngọt dịu kiểu Nhật.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Ninh hành tây', title: 'Đun sôi sốt Gyudon & ninh mềm hành tây', durationLabel: '7 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Ninh mềm ngọt' },
              timers: [{ label: 'Ninh hành 5p', seconds: 300 }],
              instructions: [
                `Cho ${formatQty(120*n)}ml nước lọc, ${formatQty(2.5*n)} muỗng canh nước tương + đường + chút gừng băm và ${formatQty(100*n)}g hành tây vào nồi đun sôi, hạ mức 5 nấu 5 phút cho hành trong mềm.`
              ],
              warning: 'Nấu hành mềm trong trước giúp nước sốt ngọt tự nhiên mà không hăng.'
            },
            {
              id: 2, shortName: 'Nấu bò chín tới', title: 'Thả ba chỉ bò Mỹ nấu nhanh & chan cơm nóng', durationLabel: '7 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Chín bò mềm mọng' },
              timers: [{ label: 'Nấu bò 3p', seconds: 180 }],
              instructions: [
                `Tách tơi ${formatQty(150*n)}g ba chỉ bò Mỹ thả vào nồi, hớt bọt nhẹ và nấu đúng 3 phút ở mức 5 cho thịt vừa chín thấm đẫm sốt rồi tắt bếp.`,
                `Xếp thịt bò, hành tây và chan nước sốt lên tô cơm nóng, rắc hành lá (thêm trứng lòng đào nếu thích).`
              ],
              warning: 'Không nấu bò quá lâu kẻo thịt bị khô và nước sốt bị mặn.'
            }
          ]
        },
        {
          id: 'ga-sot-kem-nam-tuscan',
          kcal: 520,
          costVnd: 46000,
          title: 'Ức Gà Sốt Kem Nấm Cải Bó Xôi (Tuscan)',
          shortTitle: 'Gà Kem Nấm Tuscan',
          category: 'fusion',
          timeMin: 18,
          difficulty: 'Dễ',
          flavor: 'Béo thơm kem tỏi phô mai, đậm chất Ý',
          hasSpiceControl: false,
          image: './images/ga-sot-kem-nam-tuscan.webp',
          requiredPantry: ['chicken', 'mushroom', 'milk'],
          optionalPantry: ['butter', 'cheese'],
          heroDesc: 'Món Âu sang xịn làm gọn trong 1 chảo bếp từ: áp chảo ức gà vàng ruộm rồi làm sốt kem sữa tỏi nấm và cải bó xôi ngay trên lớp cặn thơm trong chảo.',
          onePotLogic: 'Áp chảo ức gà vàng 2 mặt rồi gạt sang bên → phi bơ tỏi xào nấm → đổ sữa tươi + bột phô mai om mức 3 cho sánh mịn → thả cải bó xôi tắt bếp.',
          goldenTip: 'Dùng sữa tươi không đường + 1 muỗng bột phô mai (hoặc 1 miếng phô mai con bò cười) sẽ ra sốt kem sánh béo mà ít calo hơn whipping cream rất nhiều.',
          substitutions: [
            'Không có <strong>cải bó xôi</strong>: thay bằng bông cải xanh thái nhỏ hoặc đậu Hà Lan.',
            'Ăn kèm bánh mì nướng bơ tỏi hoặc mì Ý luộc đều tuyệt đỉnh.'
          ],
          ingredientGroups: [
            {
              group: 'Gà, Nấm & Rau',
              icon: 'utensils',
              items: [
                { id: 'tus_chick', name: 'Ức gà phi lê cắt mỏng ~1,5cm (xát muối tiêu)', baseQty: 180, unit: 'g', badge: 'Bắt buộc', note: 'Áp chảo nhanh chín mọng.' },
                { id: 'tus_mush', name: 'Nấm mỡ / nấm đùi gà thái lát + 60g cải bó xôi', baseQty: 140, unit: 'g', badge: 'Bắt buộc', note: 'Hấp thụ sốt kem cực ngon.' }
              ]
            },
            {
              group: 'Sốt kem tỏi Ý',
              icon: 'flame',
              items: [
                { id: 'tus_milk', name: 'Sữa tươi không đường (hoặc kem tươi) + 10g bơ lạt + tỏi băm', baseQty: 150, unit: 'ml', badge: 'Bắt buộc', note: 'Đun lửa nhỏ để sốt sánh mịn.' },
                { id: 'tus_cheese', name: 'Bột phô mai lắc / Parmesan + tiêu đen + chút muối', baseQty: 15, unit: 'g', badge: 'Nên có', note: 'Tạo độ sánh và vị béo mặn.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo gà & nấm', title: 'Áp chảo vàng 2 mặt ức gà & xào thơm nấm bơ tỏi', durationLabel: '10 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo vàng mặt' },
              timers: [{ label: 'Áp chảo gà 6p', seconds: 360 }],
              instructions: [
                `Làm nóng 1 muỗng dầu ở mức 5, áp chảo ${formatQty(180*n)}g ức gà mỗi mặt 3 phút cho vàng đẹp rồi gạt sang rìa chảo.`,
                `Cho bơ lạt, tỏi băm và nấm thái lát vào khoảng trống xào thơm 2,5 phút cho nấm xém cạnh.`
              ],
              warning: 'Không rửa chảo — lớp xém nâu dưới đáy chảo chính là bí quyết giúp sốt Tuscan thơm sâu.'
            },
            {
              id: 2, shortName: 'Om sốt kem phô mai', title: 'Nấu sốt kem sữa phô mai & thả cải bó xôi', durationLabel: '8 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Sốt kem sánh mịn' },
              timers: [{ label: 'Om sốt kem 4p', seconds: 240 }],
              instructions: [
                `Hạ mức 3, đổ ${formatQty(150*n)}ml sữa tươi + ${formatQty(15*n)}g phô mai vào khuấy nhẹ cho tan đều, om gà trong sốt 3,5 phút cho sốt hơi sánh lại.`,
                `Thả cải bó xôi vào đảo 45 giây cho vừa xẹp xanh mướt, rắc thêm tiêu đen xay và tắt bếp.`
              ],
              warning: 'Giữ mức 3 để sữa không bị sôi trào hay tách nước.'
            }
          ]
        },
        {
          id: 'mien-xao-tom-kieu-hoa',
          kcal: 490,
          costVnd: 40000,
          title: 'Miến Xào Tôm Trứng Kiểu Hoa',
          shortTitle: 'Miến Xào Tôm Hoa',
          category: 'fusion',
          timeMin: 15,
          difficulty: 'Dễ',
          flavor: 'Sợi miến tơi bóng không bết, thơm mùi dầu hào tiêu',
          hasSpiceControl: false,
          image: './images/mien-xao-tom-kieu-hoa.webp',
          requiredPantry: ['noodle', 'shrimp', 'egg'],
          optionalPantry: ['mushroom'],
          heroDesc: 'Đĩa miến xào kiểu tiệm Hoa tơi từng sợi không vón cục: tôm tươi giòn ngọt, trứng chiên bông xốp, nấm mèo sần sật và sốt dầu hào nước tương đậm đà.',
          onePotLogic: 'Ngâm miến nước lạnh 10p cắt khúc trộn dầu ăn → bác trứng và xào tôm, nấm mèo trong chảo → thả miến + chén sốt dầu hào xào tơi mức 6.',
          goldenTip: 'Ngâm miến bằng nước lạnh (không trụng nước sôi trước) rồi trộn 1 muỗng cà phê dầu ăn giúp sợi miến khi xào hút trọn sốt mà vẫn tơi rời hoàn hảo.',
          substitutions: [
            'Có thể thay tôm bằng thịt cua gỡ hoặc thanh cua xé sợi.',
            'Thêm giá đỗ và hành tây thái mỏng nếu muốn đĩa miến đầy đặn hơn.'
          ],
          ingredientGroups: [
            {
              group: 'Miến, Tôm & Trứng',
              icon: 'utensils',
              items: [
                { id: 'mxt_nood', name: 'Miến dong (ngâm nước lạnh 10p, cắt khúc, trộn 1 muỗng dầu)', baseQty: 75, unit: 'g', badge: 'Bắt buộc', note: 'Không luộc trước để sợi không bết.' },
                { id: 'mxt_shrimp', name: 'Tôm tươi bóc vỏ + 20g nấm mèo thái sợi', baseQty: 140, unit: 'g', badge: 'Bắt buộc', note: 'Giòn ngọt tự nhiên.' },
                { id: 'mxt_egg', name: 'Trứng gà đánh tan', baseQty: 1, unit: 'quả', badge: 'Bắt buộc', note: 'Bác thành miếng bông vàng.' }
              ]
            },
            {
              group: 'Sốt xào kiểu Hoa',
              icon: 'flame',
              items: [
                { id: 'mxt_sauce', name: 'Dầu hào + nước tương + chút đường + 40ml nước lọc', baseQty: 2, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Khuấy tan trước khi rưới vào miến.' },
                { id: 'mxt_herb', name: 'Hành lá, ngò rí, tỏi băm & tiêu đen', baseQty: 15, unit: 'g', badge: 'Nên có', note: 'Rắc lúc tắt bếp.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Bác trứng & xào tôm', title: 'Bác trứng bông & xào săn tôm nấm mèo', durationLabel: '6 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Xào thơm lửa vừa-cao' },
              timers: [{ label: 'Xào tôm trứng 3p', seconds: 180 }],
              instructions: [
                `Làm nóng 1 muỗng dầu ở mức 6, đổ ${formatQty(1*n)} quả trứng đánh tan vào đảo nhanh thành miếng bông rồi gạt sang rìa.`,
                `Phi tỏi thơm, cho ${formatQty(140*n)}g tôm và nấm mèo vào đảo 2 phút cho tôm đỏ cong.`
              ],
              warning: 'Giữ trứng miếng vừa ăn, không đánh quá nát.'
            },
            {
              id: 2, shortName: 'Xào tơi miến', title: 'Xào miến thấm sốt dầu hào tơi bóng', durationLabel: '9 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Xào tơi sợi miến' },
              timers: [{ label: 'Xào miến 3p30', seconds: 210 }],
              instructions: [
                `Cho ${formatQty(75*n)}g miến và ${formatQty(2*n)} muỗng canh sốt dầu hào pha nước vào chảo, dùng đũa đảo tơi liên tục 3,5 phút đến khi sợi miến trong bóng, hút cạn sốt.`,
                `Thả hành lá cắt khúc và thật nhiều tiêu đen xay vào đảo nhanh 15 giây rồi tắt bếp.`
              ],
              warning: 'Dùng đũa tơi liên tục để sợi miến không bết vào đáy chảo.'
            }
          ]
        },
        {
          id: 'com-chien-kim-chi-pho-mai',
          kcal: 620,
          costVnd: 36000,
          title: 'Cơm Chiên Kim Chi Phô Mai Trứng Lòng Đào',
          shortTitle: 'Cơm Chiên Kim Chi',
          category: 'fusion',
          timeMin: 14,
          difficulty: 'Rất dễ',
          flavor: 'Chua cay đậm đà kim chi, béo kéo sợi phô mai',
          hasSpiceControl: true,
          image: './images/com-chien-kim-chi-pho-mai.webp',
          requiredPantry: ['rice', 'kimchi', 'egg'],
          optionalPantry: ['cheese', 'sausage', 'pork'],
          heroDesc: 'Món Hàn quốc dân "cháy chảo" chỉ 14 phút: xào cháy cạnh kim chi và xúc xích/ba chỉ, chiên cơm tơi đỏ đẹp rồi phủ phô mai kéo sợi và trứng ốp la lòng đào ngay trên chảo.',
          onePotLogic: 'Xào kim chi cắt nhỏ với chút đường & xúc xích → cho cơm nguội + nước kim chi chiên tơi mức 6 → gạt 1 góc ốp la trứng, rắc phô mai đậy nắp mức 2 tan chảy.',
          goldenTip: 'Vắt nhẹ nước kim chi để riêng: xào phần xác kim chi trước cho thơm, sau đó mới rưới 2 muỗng nước kim chi vào cơm để cơm đỏ đẹp mà không bị ướt nhão.',
          substitutions: [
            'Không có <strong>phô mai Mozzarella</strong>: dùng phô mai lát burger hoặc rắc bột phô mai lắc vẫn rất béo ngon.',
            'Không có <strong>xúc xích</strong>: thay bằng thịt ba chỉ, thịt hộp Spam hoặc cá ngừ hộp.'
          ],
          ingredientGroups: [
            {
              group: 'Cơm, Kim chi & Topping',
              icon: 'utensils',
              items: [
                { id: 'ckp_rice', name: 'Cơm nguội để tơi', baseQty: 220, unit: 'g', badge: 'Bắt buộc', note: 'Cơm nguội chiên săn hạt hơn cơm mới.' },
                { id: 'ckp_kim', name: 'Kim chi cải thảo cắt nhỏ (giữ lại 2 muỗng nước kim chi)', baseQty: 100, unit: 'g', isSpice: true, badge: 'Bắt buộc', note: 'Chọn kim chi chua vừa.' },
                { id: 'ckp_egg', name: 'Trứng gà + 40g phô mai Mozzarella/phô mai lát', baseQty: 1, unit: 'quả', badge: 'Bắt buộc', note: 'Tạo độ béo tan chảy.' }
              ]
            },
            {
              group: 'Gia vị Hàn',
              icon: 'flame',
              items: [
                { id: 'ckp_sauce', name: 'Tương ớt Hàn Gochujang (hoặc tương ớt) + dầu mè + rong biển vụn', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Dậy mùi thơm chuẩn quán Hàn.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Chiên cơm kim chi', title: 'Xào thơm kim chi & chiên săn cơm nguội', durationLabel: '8 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Chiên cơm săn tơi' },
              timers: [{ label: 'Chiên cơm 5p', seconds: 300 }],
              instructions: [
                `Làm nóng 1 muỗng dầu ở mức 6, xào ${formatQty(100*n)}g kim chi cắt nhỏ (và xúc xích/thịt nếu có) 2 phút cùng 1/2 muỗng cà phê đường.`,
                `Cho ${formatQty(220*n)}g cơm nguội, 2 muỗng nước kim chi và tương ớt vào chiên tơi 4 phút đến khi hạt cơm ráo đỏ đẹp, rưới vài giọt dầu mè.`
              ],
              warning: 'Ép nhẹ cơm xuống đáy chảo 30 giây cuối nếu thích có lớp cơm cháy giòn kiểu Hàn.'
            },
            {
              id: 2, shortName: 'Phủ phô mai & trứng', title: 'Ốp la trứng & đậy nắp cho phô mai tan chảy', durationLabel: '6 phút',
              heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Tan chảy phô mai' },
              timers: [{ label: 'Tan phô mai 2p30', seconds: 150 }],
              instructions: [
                `Hạ mức 2, khoét một khoảng trống giữa chảo cơm để đập ${formatQty(1*n)} quả trứng gà vào, rải đều phô mai xung quanh mặt cơm.`,
                `Đậy nắp kính 2,5 phút đến khi phô mai tan chảy kéo sợi và lòng trắng trứng chín mượt. Rắc rong biển vụn, mè rang và hành lá rồi tắt bếp.`
              ],
              warning: 'Ăn nóng trực tiếp trên chảo để phô mai luôn kéo sợi.'
            }
          ]
        },
        {
          id: 'trung-bac-ca-chua-kieu-hoa',
          kcal: 320,
          costVnd: 16000,
          title: 'Trứng Bác Cà Chua Kiểu Hoa 6 Phút',
          shortTitle: 'Trứng Bác Cà Chua 6p',
          category: 'express',
          timeMin: 6,
          difficulty: 'Rất dễ',
          flavor: 'Mềm mượt béo trứng, chua ngọt dịu siêu tốn cơm',
          hasSpiceControl: false,
          image: './images/trung-bac-ca-chua-kieu-hoa.webp',
          requiredPantry: ['egg', 'tomato'],
          optionalPantry: [],
          heroDesc: 'Món cứu đói huyền thoại chỉ 16k và đúng 6 phút: trứng gà đánh tan bác mềm xốp như mây rồi quyện trong sốt cà chua tươi chua ngọt bóng đẹp.',
          onePotLogic: 'Bác nhanh trứng gà chín 80% ở mức 6 rồi gạt sang rìa → xào nhừ cà chua múi cau với chút đường muối 2 phút → đảo quyện trứng lại 20 giây tắt bếp.',
          goldenTip: 'Đánh tan trứng với 1 muỗng canh nước lọc + xíu muối và gạt trứng ra khi mặt trên còn hơi ướt bóng giúp miếng trứng mềm mịn như mây, không bao giờ khô.',
          substitutions: [
            'Thêm 1 muỗng canh tương cà (ketchup) giúp sốt sánh đỏ đẹp và đậm vị hơn.'
          ],
          ingredientGroups: [
            {
              group: '2 nguyên liệu chính',
              icon: 'utensils',
              items: [
                { id: 'tbc_egg', name: 'Trứng gà tươi (đánh tan với 1 muỗng nước lọc + xíu muối)', baseQty: 2, unit: 'quả', badge: 'Bắt buộc', note: 'Mềm mượt không khô.' },
                { id: 'tbc_tom', name: 'Cà chua chín bổ múi cau', baseQty: 160, unit: 'g', badge: 'Bắt buộc', note: 'Khoảng 2 quả vừa.' }
              ]
            },
            {
              group: 'Gia vị',
              icon: 'flame',
              items: [
                { id: 'tbc_season', name: 'Đường (1 muỗng cà phê) + muối/nước mắm + hành lá cắt nhỏ', baseQty: 1, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Chút đường làm dịu vị chua gắt.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Bác trứng mềm', title: 'Bác trứng chín 80% mềm xốp như mây', durationLabel: '2 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Bác nhanh mềm mượt' },
              timers: [{ label: 'Bác trứng 45s', seconds: 45 }],
              instructions: [
                `Làm nóng 1 muỗng canh dầu ở mức 6, đổ ${formatQty(2*n)} quả trứng đánh tan vào, đẩy nhẹ từ viền vào giữa trong 45 giây khi trứng vừa đông 80% thì trút tạm ra bát (hoặc gạt sang bên).`
              ],
              warning: 'Không chiên trứng kỹ quá kẻo bị khô cứng.'
            },
            {
              id: 2, shortName: 'Xào cà & trộn trứng', title: 'Xào mềm cà chua & đảo quyện trứng nóng', durationLabel: '4 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Sốt cà sánh ngọt' },
              timers: [{ label: 'Xào cà 2p', seconds: 120 }],
              instructions: [
                `Cho ${formatQty(160*n)}g cà chua vào chảo đảo 2 phút cùng chút muối, 1 muỗng cà phê đường và 2 muỗng nước lọc đến khi cà chua mềm ra sốt đỏ đẹp.`,
                `Trút trứng trở lại chảo, đảo nhẹ tay 20 giây cho trứng hút đẫm sốt cà chua, rắc hành lá rồi tắt bếp ngay.`
              ],
              warning: 'Dùng nóng với cơm trắng là chuẩn bài cứu đói 6 phút.'
            }
          ]
        },
        {
          id: 'com-tron-ca-ngu-mayo-rong-bien',
          kcal: 520,
          costVnd: 28000,
          title: 'Cơm Trộn Cá Ngừ Mayo Rong Biển 5 Phút',
          shortTitle: 'Cơm Cá Ngừ Mayo 5p',
          category: 'express',
          timeMin: 5,
          difficulty: 'Rất dễ',
          flavor: 'Béo bùi mayo, mặn ngọt nước tương, giòn rong biển',
          hasSpiceControl: false,
          image: './images/com-tron-ca-ngu-mayo-rong-bien.webp',
          requiredPantry: ['rice', 'tuna'],
          optionalPantry: ['seaweed', 'egg'],
          heroDesc: 'Bữa cứu đói khuya hoặc trưa văn phòng siêu tốc đúng 5 phút gần như không cần đứng bếp: làm nóng cơm/cá ngừ 1 phút rồi rưới mayo, nước tương ngọt và rong biển giòn.',
          onePotLogic: 'Hâm nóng cơm nguội (hoặc áp chảo nhanh cá ngừ hộp 1 phút cho thơm bớt dầu) ngay trong nồi → múc ra tô rưới mayo, nước tương, dầu mè, dưa leo và rong biển.',
          goldenTip: 'Chắt bỏ phần dầu/nước ngâm trong hộp cá ngừ trước khi trộn giúp tô cơm khô ráo, thơm béo mà không bị ngấy.',
          substitutions: [
            'Có thêm 1 quả trứng ốp la lòng đào đặt lên trên sẽ biến thành bữa tối cực kỳ thịnh soạn.',
            'Thích cay: trộn thêm 1/2 muỗng tương ớt Sriracha vào sốt mayonnaise.'
          ],
          ingredientGroups: [
            {
              group: 'Cơm & Cá ngừ',
              icon: 'utensils',
              items: [
                { id: 'cnm_rice', name: 'Cơm trắng nóng (hoặc cơm nguội hâm nóng)', baseQty: 200, unit: 'g', badge: 'Bắt buộc', note: 'Nên dùng cơm còn ấm để dậy mùi dầu mè.' },
                { id: 'cnm_tuna', name: 'Cá ngừ ngâm dầu/nước đóng hộp (chắt ráo)', baseQty: 90, unit: 'g', badge: 'Bắt buộc', note: 'Khoảng 2/3 hộp tiêu chuẩn.' }
              ]
            },
            {
              group: 'Sốt & Topping giòn',
              icon: 'flame',
              items: [
                { id: 'cnm_mayo', name: 'Sốt Mayonnaise + 1 muỗng nước tương + 1/2 muỗng dầu mè', baseQty: 2.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Bộ ba tạo vị chuẩn quán Hàn.' },
                { id: 'cnm_top', name: 'Rong biển ăn liền cắt sợi + dưa leo thái lát + mè rang', baseQty: 40, unit: 'g', badge: 'Nên có', note: 'Giòn mát cân bằng độ béo.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Làm ấm nhanh', title: 'Áp chảo thơm cá ngừ & làm ấm cơm (tùy chọn)', durationLabel: '2 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Làm ấm nhanh' },
              timers: [{ label: 'Làm ấm 1p30', seconds: 90 }],
              instructions: [
                `Nếu dùng cơm nguội, cho ${formatQty(200*n)}g cơm và 1 muỗng nước vào nồi đậy nắp hâm nóng 1,5 phút ở mức 4. Hoặc đảo nhanh ${formatQty(90*n)}g cá ngừ hộp trên chảo ấm 1 phút cho dậy mùi.`
              ],
              warning: 'Nếu đã có sẵn cơm nóng từ nồi cơm điện, bạn có thể bỏ qua bước bật bếp và trộn ngay!'
            },
            {
              id: 2, shortName: 'Rưới sốt & trộn', title: 'Xếp topping, rưới mayo nước tương & trộn đều', durationLabel: '3 phút',
              heat: { level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', ledCount: 0, isOffHighlight: true, color: '#16A34A', tag: 'Trộn ăn ngay' },
              timers: [],
              instructions: [
                `Cho cơm nóng ra tô, xếp dưa leo thái lát, rong biển cắt sợi và ${formatQty(90*n)}g cá ngừ lên trên.`,
                `Rưới sốt Mayonnaise, nước tương, vài giọt dầu mè và rắc mè rang, hành lá. Trộn đều tay và thưởng thức ngay.`
              ],
              warning: 'Rắc rong biển sau cùng ngay trước khi ăn để giữ độ giòn rụm.'
            }
          ]
        },
        {
          id: 'mi-tron-bo-dau-phong-cay',
          kcal: 540,
          costVnd: 20000,
          title: 'Mì Trộn Sốt Bơ Đậu Phộng Cay 7 Phút',
          shortTitle: 'Mì Bơ Đậu Phộng 7p',
          category: 'express',
          timeMin: 7,
          difficulty: 'Rất dễ',
          flavor: 'Béo bùi bơ đậu phộng, cay nồng sa tế dầu ớt',
          hasSpiceControl: true,
          image: './images/mi-tron-bo-dau-phong-cay.webp',
          requiredPantry: ['noodle', 'tuna'],
          optionalPantry: ['egg'],
          heroDesc: 'Món mì trộn kiểu Tứ Xuyên phiên bản 7 phút chỉ 20k: pha sốt bơ đậu phộng, nước tương, giấm và dầu ớt trực tiếp trong tô bằng chính nước luộc mì nóng.',
          onePotLogic: 'Luộc 1 vắt mì trong nồi 3 phút → trong lúc luộc khuấy sẵn sốt bơ đậu phộng trong tô → múc 3 muỗng nước luộc mì đánh tan sốt rồi vớt mì trộn đều.',
          goldenTip: 'Dùng chính 3 muỗng nước luộc mì đang nóng để đánh tan bơ đậu phộng sẽ tạo thành hỗn hợp sốt kem sánh mịn bám chặt từng sợi mì.',
          substitutions: [
            'Không có <strong>dầu ớt sa tế</strong>: thay bằng tương ớt + chút tỏi băm phi.',
            'Thêm dưa leo bào sợi và đậu phộng rang giã dập cho giòn mát.'
          ],
          ingredientGroups: [
            {
              group: 'Mì & Rau giòn',
              icon: 'utensils',
              items: [
                { id: 'mbd_nood', name: 'Mì gói (bỏ gói nêm) hoặc mì trứng khô', baseQty: 85, unit: 'g', badge: 'Bắt buộc', note: 'Luộc vừa chín dai.' },
                { id: 'mbd_cuc', name: 'Dưa leo bào sợi + hành lá + đậu phộng rang', baseQty: 50, unit: 'g', badge: 'Nên có', note: 'Giải ngấy cực đỉnh.' }
              ]
            },
            {
              group: 'Sốt bơ đậu phộng cay',
              icon: 'flame',
              items: [
                { id: 'mbd_pb', name: 'Bơ đậu phộng mịn (1,5 muỗng canh)', baseQty: 25, unit: 'g', badge: 'Bắt buộc', note: 'Tạo độ béo thơm sánh.' },
                { id: 'mbd_sauce', name: 'Nước tương + dầu ớt/sa tế + 1/2 muỗng giấm/chanh + tỏi băm', baseQty: 2.5, unit: 'muỗng canh', isSpice: true, badge: 'Bắt buộc', note: 'Khuấy sẵn trong tô.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Luộc mì & pha sốt', title: 'Luộc mì dai & đánh tan sốt bơ đậu phộng trong tô', durationLabel: '5 phút',
              heat: { level: 'Mức 8', watt: '1600W', temp: '200°C', ledCount: 8, isOffHighlight: false, color: '#DC2626', tag: 'Luộc nhanh 3p' },
              timers: [{ label: 'Luộc mì 3p', seconds: 180 }],
              instructions: [
                `Đun sôi ${450 * n}ml nước ở mức 8, thả ${formatQty(85*n)}g mì vào luộc 3 phút cho vừa chín dai.`,
                `Trong lúc chờ mì, cho ${formatQty(25*n)}g bơ đậu phộng, nước tương, dầu ớt, giấm và tỏi băm vào tô. Múc 3 muỗng nước luộc mì nóng vào khuấy đều thành sốt sánh mịn.`
              ],
              warning: 'Châm từng muỗng nước luộc mì để điều chỉnh độ sánh vừa ý.'
            },
            {
              id: 2, shortName: 'Trộn mì nóng', title: 'Vớt mì trộn đều sốt & rắc dưa leo đậu phộng', durationLabel: '2 phút',
              heat: { level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', ledCount: 0, isOffHighlight: true, color: '#16A34A', tag: 'Trộn ăn ngay' },
              timers: [],
              instructions: [
                `Tắt bếp, vớt mì ráo nước thả thẳng vào tô sốt trộn đều cho từng sợi mì áo lớp bơ đậu phộng bóng đẹp.`,
                `Xếp dưa leo bào sợi, hành lá, đậu phộng rang và thêm vài giọt dầu ớt lên trên.`
              ],
              warning: 'Ăn ngay lúc ấm nóng để sốt bơ đậu phộng mượt mà nhất.'
            }
          ]
        },
        {
          id: 'pad-kra-pao-thit-bam',
          kcal: 510,
          costVnd: 34000,
          title: 'Thịt Bằm Xào Húng Quế Pad Kra Pao (Meal Prep)',
          shortTitle: 'Pad Kra Pao Meal Prep',
          category: 'express',
          timeMin: 12,
          difficulty: 'Rất dễ',
          flavor: 'Cay nồng tỏi ớt, thơm bùng nổ húng quế',
          hasSpiceControl: true,
          image: './images/pad-kra-pao-thit-bam.webp',
          requiredPantry: ['meat', 'egg'],
          optionalPantry: ['rice'],
          heroDesc: 'Món Thái số 1 cho dân văn phòng Meal Prep (có thể nhân 3 phần chia hộp ăn cả 3 ngày): thịt bằm xào lửa lớn đậm đà quyện lá húng quế và trứng ốp la viền giòn.',
          onePotLogic: 'Ốp la trứng viền giòn trước rồi gắp ra đĩa → phi thơm tỏi ớt băm trong chính chảo đó → xào săn thịt bằm với sốt dầu hào nước mắm → thả lá húng quế tắt bếp.',
          goldenTip: 'Xào thịt bằm trên lửa lớn (mức 7) để thịt hơi xém cạnh thơm mùi chảo và hoàn toàn khô ráo — bảo quản hộp Meal Prep 3 ngày trong tủ mát vẫn ngon như mới.',
          substitutions: [
            'Có thể thay thịt heo bằm bằng ức gà bằm (giảm calo) hoặc thịt bò bằm.',
            'Không có <strong>lá húng quế hương (holy basil)</strong>: dùng húng quế ăn phở của Việt Nam cực kỳ hợp.'
          ],
          ingredientGroups: [
            {
              group: 'Thịt bằm & Trứng',
              icon: 'utensils',
              items: [
                { id: 'pkp_meat', name: 'Thịt heo bằm (hoặc ức gà bằm)', baseQty: 180, unit: 'g', badge: 'Bắt buộc', note: 'Có thể nhân 2–3 lần để chia hộp Meal Prep.' },
                { id: 'pkp_egg', name: 'Trứng gà ốp la viền giòn', baseQty: 1, unit: 'quả', badge: 'Nên có', note: 'Ăn kèm cơm trắng siêu cuốn.' }
              ]
            },
            {
              group: 'Sốt & Húng quế',
              icon: 'flame',
              items: [
                { id: 'pkp_sauce', name: 'Dầu hào + nước mắm + hắc xì dầu/nước tương + chút đường', baseQty: 2, unit: 'muỗng canh', isSpice: true, badge: 'Bắt buộc', note: 'Đậm đà chuẩn vị đường phố Thái.' },
                { id: 'pkp_basil', name: '1 nắm lớn lá húng quế + tỏi băm + ớt hiểm băm', baseQty: 30, unit: 'g', badge: 'Bắt buộc', note: 'Thả vào ngay lúc tắt bếp.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Ốp la viền giòn', title: 'Chiên trứng ốp la viền giòn lòng đào', durationLabel: '3 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Ốp la giòn viền' },
              timers: [{ label: 'Ốp la 2p', seconds: 120 }],
              instructions: [
                `Làm nóng 1,5 muỗng dầu ở mức 6, đập ${formatQty(1*n)} quả trứng gà vào chiên 2 phút cho viền trứng phồng giòn còn lòng đỏ vẫn dẻo, gắp ra đĩa.`
              ],
              warning: 'Giữ lại phần dầu thơm trong chảo để xào thịt ngay.'
            },
            {
              id: 2, shortName: 'Xào thịt & húng quế', title: 'Xào lửa lớn thịt bằm tỏi ớt & đảo lá húng quế', durationLabel: '9 phút',
              heat: { level: 'Mức 7', watt: '1400W', temp: '185°C', ledCount: 7, isOffHighlight: false, color: '#EA580C', tag: 'Xào khô thơm chảo' },
              timers: [{ label: 'Xào thịt 5p', seconds: 300 }],
              instructions: [
                `Phi thơm tỏi ớt băm trong 30 giây, trút ${formatQty(180*n)}g thịt bằm vào đảo tơi trên mức 7 trong 4 phút cho thịt săn khô và hơi xém cạnh.`,
                `Rưới ${formatQty(2*n)} muỗng canh sốt dầu hào + mắm + đường vào đảo đều 1 phút, tắt bếp rồi thả ngay 1 nắm lá húng quế vào đảo 15 giây cho dậy hương thơm bùng nổ.`
              ],
              warning: 'Tắt bếp trước khi thả húng quế để lá xanh mướt và không bị héo đắng.'
            }
          ]
        },
        {
          id: 'uc-ga-sot-teriyaki-meal-prep',
          kcal: 440,
          costVnd: 35000,
          title: 'Ức Gà Sốt Teriyaki Mè Rang (Meal Prep)',
          shortTitle: 'Gà Teriyaki Meal Prep',
          category: 'express',
          timeMin: 15,
          difficulty: 'Rất dễ',
          flavor: 'Mặn ngọt bóng mượt kiểu Nhật, giữ mềm 3 ngày',
          hasSpiceControl: false,
          image: './images/uc-ga-sot-teriyaki-meal-prep.webp',
          requiredPantry: ['chicken'],
          optionalPantry: ['broccoli', 'rice'],
          heroDesc: 'Công thức Meal Prep giàu đạm (42g Protein/phần) mà không hề ngán: áp chảo ức gà mềm mọng rồi rim bóng sốt Teriyaki mặn ngọt mè rang, hâm lại vẫn cực kỳ ngon.',
          onePotLogic: 'Áp chảo ức gà vàng 2 mặt ở mức 5 → đổ chén sốt Teriyaki pha sẵn rim kẹo bóng mức 3 trong 3 phút → thái lát xếp hộp cùng bông cải & cơm.',
          goldenTip: 'Sốt Teriyaki tự pha chuẩn 1 nồi: 2 nước tương : 1 mật ong (hoặc đường) : 1 giấm gạo (hoặc Mirin) : 2 nước lọc + chút gừng tỏi băm.',
          substitutions: [
            'Có thể dùng <strong>má đùi gà lọc xương</strong> nếu muốn miếng thịt béo mềm hơn.',
            'Hấp kèm bông cải xanh ngay trong chảo ở 2 phút cuối cho đủ rau.'
          ],
          ingredientGroups: [
            {
              group: 'Ức gà & Rau',
              icon: 'utensils',
              items: [
                { id: 'ter_chick', name: 'Ức gà phi lê cắt mỏng đều ~1,5cm (thấm khô)', baseQty: 180, unit: 'g', badge: 'Bắt buộc', note: 'Có thể nhân 3 phần chia 3 hộp ăn trưa.' },
                { id: 'ter_broc', name: 'Bông cải xanh (tùy chọn ăn kèm)', baseQty: 100, unit: 'g', badge: 'Nên có', note: 'Tăng chất xơ.' }
              ]
            },
            {
              group: 'Sốt Teriyaki tự pha',
              icon: 'flame',
              items: [
                { id: 'ter_sauce', name: 'Nước tương + mật ong/đường + chút gừng tỏi + 2 muỗng nước', baseQty: 3, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Khuấy tan đều.' },
                { id: 'ter_ses', name: 'Mè trắng rang & hành lá cắt nhỏ', baseQty: 1, unit: 'muỗng cà phê', badge: 'Tùy chọn', note: 'Rắc lên mặt bóng đẹp.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo ức gà', title: 'Áp chảo vàng đều 2 mặt ức gà', durationLabel: '8 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo khóa nước' },
              timers: [{ label: 'Áp chảo 6p', seconds: 360 }],
              instructions: [
                `Làm nóng 1 muỗng cà phê dầu ở mức 5, đặt ${formatQty(180*n)}g ức gà vào áp chảo mỗi mặt 3 phút cho vàng đều 2 mặt.`
              ],
              warning: 'Không bật bếp quá mức 6 để ức gà giữ được độ mọng nước.'
            },
            {
              id: 2, shortName: 'Rim sốt Teriyaki', title: 'Rim kẹo bóng sốt Teriyaki & rắc mè rang', durationLabel: '7 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Rim bóng đẹp' },
              timers: [{ label: 'Rim sốt 3p', seconds: 180 }],
              instructions: [
                `Hạ mức 3, đổ ${formatQty(3*n)} muỗng canh sốt Teriyaki vào chảo, rim 3 phút và liên tục lật gà rưới sốt đến khi sốt sánh kẹo bám bóng quanh miếng gà.`,
                `Tắt bếp để gà nghỉ 2 phút rồi thái lát xéo, rưới phần sốt còn lại, rắc mè rang và hành lá.`
              ],
              warning: 'Sốt có mật ong/đường nên giữ mức 3 để sốt kẹo nâu bóng không bị khét.'
            }
          ]
        },
        {
          id: 'bo-ham-rau-cu-kieu-au',
          kcal: 540,
          costVnd: 58000,
          title: 'Bò Hầm Rau Củ Cà Chua Kiểu Âu (Meal Prep)',
          shortTitle: 'Bò Hầm Rau Củ Âu',
          category: 'express',
          timeMin: 28,
          difficulty: 'Trung bình',
          flavor: 'Đậm sâu, bò mềm rục, sốt cà chua thảo mộc sánh quyện',
          hasSpiceControl: false,
          image: './images/bo-ham-rau-cu-kieu-au.webp',
          requiredPantry: ['meat', 'tomato', 'veggies'],
          optionalPantry: ['butter'],
          heroDesc: 'Nồi bò hầm kiểu Âu (Beef Stew) lý tưởng để nấu 1 lần ăn 2–3 bữa: càng hâm lại ngày hôm sau thịt bò và khoai cà rốt càng thấm đẫm sốt cà chua thảo mộc.',
          onePotLogic: 'Áp chảo thịt bò cắt khối vuông xém cạnh ở mức 6 → xào tỏi hành tây & sốt cà chua → đổ nước hầm liu riu mức 3 cùng khoai tây cà rốt 20 phút.',
          goldenTip: 'Áp chảo mặt ngoài khối thịt bò thật xém nâu ở bước 1 (phản ứng Maillard) và rắc 1 muỗng cà phê bột mì giúp nước hầm sánh mịn tự nhiên như nhà hàng. (Lưu ý: thái bò vuông nhỏ 2cm; nếu dùng bắp/gân bò dai hãy tăng thời gian hầm thêm 15–20 phút).',
          substitutions: [
            'Ăn kèm bánh mì giòn, cơm trắng hoặc mì Ý đều cực kỳ hợp.',
            'Có thể thêm 1 nhánh hương thảo (rosemary) hoặc lá nguyệt quế nếu có sẵn.'
          ],
          ingredientGroups: [
            {
              group: 'Thịt bò & Rau củ',
              icon: 'utensils',
              items: [
                { id: 'bha_beef', name: 'Thịt nạm bò / gầu bò cắt khối vuông 2,5cm (thấm khô)', baseQty: 180, unit: 'g', badge: 'Bắt buộc', note: 'Ướp muối tiêu 5 phút.' },
                { id: 'bha_veg', name: 'Khoai tây bi + cà rốt + hành tây cắt miếng vừa', baseQty: 200, unit: 'g', badge: 'Bắt buộc', note: 'Cắt miếng 2,5cm để mềm đồng đều.' }
              ]
            },
            {
              group: 'Nước hầm cà chua thảo mộc',
              icon: 'flame',
              items: [
                { id: 'bha_tom', name: 'Sốt cà chua (4 muỗng canh) + 320ml nước lọc + tỏi băm', baseQty: 320, unit: 'ml', badge: 'Bắt buộc', note: 'Nền sốt sánh đỏ đậm vị.' },
                { id: 'bha_herb', name: 'Bơ lạt (10g) + lá xạ hương/nguyệt quế + tiêu đen, muối', baseQty: 10, unit: 'g', badge: 'Nên có', note: 'Dậy hương kiểu Âu.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo xém bò', title: 'Áp chảo xém nâu thịt bò & xào thơm sốt cà chua', durationLabel: '7 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo xém cạnh' },
              timers: [{ label: 'Áp chảo bò 4p', seconds: 240 }],
              instructions: [
                `Làm nóng 1 muỗng dầu và bơ ở mức 6, áp chảo ${formatQty(180*n)}g thịt bò 4 phút cho xém nâu đều các mặt.`,
                `Cho hành tây, tỏi băm và sốt cà chua vào đảo thêm 1,5 phút cho dậy mùi thơm.`
              ],
              warning: 'Không đổ nước vội trước khi thịt bò xém vàng các cạnh.'
            },
            {
              id: 2, shortName: 'Hầm liu riu', title: 'Hầm mềm thịt bò cùng khoai tây & cà rốt', durationLabel: '21 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Hầm liu riu' },
              timers: [{ label: 'Hầm bò 20p', seconds: 1200 }],
              instructions: [
                `Đổ ${formatQty(320*n)}ml nước lọc, thả khoai tây, cà rốt và thảo mộc vào, bật mức 7 cho sôi bùng rồi hạ mức 3 đậy nắp hầm liu riu 20 phút.`,
                `Mở nắp nêm lại muối tiêu vừa ăn, tắt bếp rắc ngò tây/ngò rí và thưởng thức nóng với bánh mì giòn (hoặc chia hộp Meal Prep).`
              ],
              warning: 'Nếu dùng bắp bò gân dày, hầm thêm 10 phút ở mức 3 sẽ mềm rục tan trong miệng.'
            }
          ]
        },
        // ============================================================
        // V7.3: +10 MÓN MỀM CHO BÉ & NGƯỜI MỚI ỐM DẬY (CHÁO, SÚP, HẤP)
        // ============================================================
        {
          id: 'chao-thit-bam-bi-do',
          kcal: 360,
          costVnd: 24000,
          title: 'Cháo Thịt Bằm Bí Đỏ Phô Mai Mềm Ngọt',
          shortTitle: 'Cháo Thịt Bí Đỏ',
          category: 'soup',
          timeMin: 22,
          difficulty: 'Rất dễ',
          flavor: 'Ngọt béo dịu nhẹ',
          hasSpiceControl: false,
          image: './images/chao-thit-bam-bi-do.webp',
          requiredPantry: ['rice', 'pork', 'pumpkin'],
          optionalPantry: ['cheese'],
          heroDesc: 'Cháo sánh mịn vàng ươm từ bí đỏ nghiền, thịt nạc vai bằm mềm ngọt và một viên phô mai tan béo nhẹ — cực hợp cho bé nhỏ hoặc người mới ốm dậy.',
          onePotLogic: '<strong>Xào sơ thịt bằm cho tơi thơm</strong> → <strong>Đổ gạo, bí đỏ và nước nấu nhừ trong cùng 1 nồi</strong> → <strong>Tắt bếp dầm bí đỏ &amp; khuấy tan phô mai</strong>.',
          goldenTip: 'Xào thịt với 1 thìa nước lọc trước khi bật lửa để thịt tơi hạt không vón cục; tắt bếp rồi mới thả phô mai để giữ trọn độ béo mịn và không bị tách dầu.',
          ingredientGroups: [
            {
              group: 'Gạo & Bí đỏ', icon: 'utensils',
              items: [
                { id: 'ctb_rice', name: 'Gạo tẻ (hoặc gạo nấu cháo đã vo sạch)', baseQty: 60, unit: 'g', badge: 'Bắt buộc', note: 'Ngâm nước ấm 15 phút giúp cháo nở nhừ nhanh gấp đôi.' },
                { id: 'ctb_pump', name: 'Bí đỏ gọt vỏ, cắt hạt lựu nhỏ', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Cắt nhỏ để bí tự tan sánh vào cháo.' }
              ]
            },
            {
              group: 'Đạm & Béo nhẹ', icon: 'beef',
              items: [
                { id: 'ctb_pork', name: 'Thịt nạc vai heo bằm nhuyễn', baseQty: 80, unit: 'g', badge: 'Bắt buộc', note: 'Chọn nạc vai có chút mỡ giúp thịt mềm không khô.' },
                { id: 'ctb_cheese', name: 'Phô mai con bò cười (hoặc phô mai tách muối)', baseQty: 1, unit: 'viên', badge: 'Nên có', note: 'Tạo độ béo thơm tự nhiên mà không cần nêm nhiều gia vị.' }
              ]
            },
            {
              group: 'Gia vị dịu nhẹ', icon: 'flame',
              items: [
                { id: 'ctb_season', name: 'Nước mắm ngon (1/2 thìa cà phê) + hành lá băm + dầu ăn dặm', baseQty: 1, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: 'Nêm thật nhạt nếu nấu cho bé dưới 2 tuổi.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào tơi thịt', title: 'Đảo tơi thịt bằm với hành thơm', durationLabel: '3 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Xào nhẹ tơi thịt' },
              timers: [{ label: 'Đảo thịt 2p', seconds: 120 }],
              instructions: [
                `Cho 1 thìa cà phê dầu ăn vào nồi cùng ${formatQty(80*n)}g thịt bằm và 2 thìa nước lọc, đảo nhanh tay ở mức 5 khoảng 2 phút cho thịt săn tơi, không vón cục.`
              ],
              warning: 'Không xào thịt quá lửa làm thịt khô cứng, mất độ mềm ngọt.'
            },
            {
              id: 2, shortName: 'Ninh cháo bí đỏ', title: 'Ninh nhừ gạo & bí đỏ ở lửa liu riu', durationLabel: '18 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '100°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Ninh cháo liu riu' },
              timers: [{ label: 'Ninh cháo 16p', seconds: 960 }],
              instructions: [
                `Cho ${formatQty(60*n)}g gạo, ${formatQty(100*n)}g bí đỏ và ${formatQty(550*n)}ml nước lọc vào nồi. Bật mức 7 cho sôi bùng rồi hạ ngay mức 3, đậy nắp hé ninh 16 phút.`,
                `Thỉnh thoảng khuấy đáy nồi để cháo không bén. Tắt bếp (0W), dùng muôi tán nhẹ bí đỏ cho sánh vàng, thả ${formatQty(1*n)} viên phô mai khuấy tan, nêm chút nước mắm và rắc hành lá.`
              ],
              warning: 'Luôn đậy nắp hé hở 1 khe nhỏ để cháo không trào ra mặt kính bếp từ.'
            }
          ]
        },
        {
          id: 'chao-ca-hoi-cai-bo-xoi',
          kcal: 380,
          costVnd: 46000,
          title: 'Cháo Cá Hồi Cải Bó Xôi Dầu Ô Liu',
          shortTitle: 'Cháo Cá Hồi',
          category: 'soup',
          timeMin: 20,
          difficulty: 'Dễ',
          flavor: 'Thơm béo giàu Omega-3',
          hasSpiceControl: false,
          image: './images/chao-ca-hoi-cai-bo-xoi.webp',
          requiredPantry: ['rice', 'salmon', 'veggies'],
          optionalPantry: [],
          heroDesc: 'Cá hồi áp chảo xém vàng khử sạch mùi tanh, quyện cùng cháo trắng sánh mịn, cải bó xôi xanh tươi và vài giọt dầu ô liu thơm dịu.',
          onePotLogic: '<strong>Áp chảo cá hồi xém mặt rồi gắp ra tách thịt</strong> → <strong>Nấu cháo ngay trong nồi thơm dầu cá</strong> → <strong>Thả cải bó xôi &amp; cá hồi lúc cuối</strong>.',
          goldenTip: 'Ngâm cá hồi với sữa tươi không đường 5 phút rồi thấm khô trước khi áp chảo sẽ khử 100% mùi tanh mà thịt cá vẫn ngọt mềm.',
          ingredientGroups: [
            {
              group: 'Cá hồi & Rau xanh', icon: 'fish',
              items: [
                { id: 'cch_sal', name: 'Phi lê cá hồi tươi (đã lọc xương kỹ)', baseQty: 90, unit: 'g', badge: 'Bắt buộc', note: 'Thấm khô mặt cá trước khi áp chảo.' },
                { id: 'cch_spi', name: 'Cải bó xôi (rau bina) rửa sạch, băm nhỏ', baseQty: 50, unit: 'g', badge: 'Bắt buộc', note: 'Chỉ lấy phần lá non để cháo mượt mịn.' }
              ]
            },
            {
              group: 'Gạo & Gia vị dịu', icon: 'utensils',
              items: [
                { id: 'cch_rice', name: 'Gạo tẻ (hoặc 1 chén cơm nguội nấu siêu nhanh)', baseQty: 60, unit: 'g', badge: 'Bắt buộc', note: 'Dùng cơm nguội rút ngắn thời gian nấu còn 10 phút.' },
                { id: 'cch_oil', name: 'Dầu ô liu nguyên chất + 2 lát gừng + chút nước mắm', baseQty: 1, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: 'Dầu ô liu rưới sau khi tắt bếp để giữ trọn dưỡng chất.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo cá hồi', title: 'Áp chảo thơm cá hồi & tách nhỏ', durationLabel: '4 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '160°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo vừa' },
              timers: [{ label: 'Áp chảo cá 3p', seconds: 180 }],
              instructions: [
                `Làm nóng 1 thìa dầu ăn cùng 2 lát gừng ở mức 5, đặt ${formatQty(90*n)}g cá hồi áp chảo mỗi mặt 1,5 phút cho xém vàng thơm, gắp ra đĩa dùng nĩa tách tơi và kiểm tra lại xương.`
              ],
              warning: 'Không áp chảo quá lâu kẻo cá hồi bị khô xác.'
            },
            {
              id: 2, shortName: 'Nấu cháo & thả rau', title: 'Ninh cháo mềm, thả cải bó xôi & cá hồi', durationLabel: '16 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '100°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Ninh cháo liu riu' },
              timers: [{ label: 'Ninh cháo 14p', seconds: 840 }],
              instructions: [
                `Đổ ${formatQty(60*n)}g gạo và ${formatQty(550*n)}ml nước vào nồi, đun sôi ở mức 7 rồi hạ mức 3 ninh nhừ 14 phút.`,
                `Cho ${formatQty(50*n)}g cải bó xôi băm vào đảo 1 phút cho chín xanh, nêm nhẹ nước mắm. Tắt bếp, cho cá hồi lên mặt và rưới ${formatQty(1*n)} thìa cà phê dầu ô liu.`
              ],
              warning: 'Không đun cải bó xôi quá 2 phút sẽ làm rau ngả màu xỉn.'
            }
          ]
        },
        {
          id: 'chao-ga-hat-sen-nam-huong',
          kcal: 410,
          costVnd: 34000,
          title: 'Cháo Gà Hạt Sen Nấm Hương Bồi Bổ',
          shortTitle: 'Cháo Gà Hạt Sen',
          category: 'soup',
          timeMin: 28,
          difficulty: 'Dễ',
          flavor: 'Thanh ngọt ấm bụng',
          hasSpiceControl: false,
          image: './images/chao-ga-hat-sen-nam-huong.webp',
          requiredPantry: ['rice', 'chicken', 'mushroom'],
          optionalPantry: [],
          heroDesc: 'Tô cháo nóng hổi thanh ngọt từ thịt gà xé, hạt sen bùi mềm, nấm hương thơm dịu và vài sợi gừng tươi giúp ấm bụng, giải cảm cực tốt.',
          onePotLogic: '<strong>Luộc gà + hạt sen lấy nước ngọt tự nhiên</strong> → <strong>Vớt gà xé sợi, thả gạo &amp; nấm hương ninh chung nước luộc</strong> → <strong>Trộn gà xé &amp; gừng sợi</strong>.',
          goldenTip: 'Rang sơ gạo trắng trên nồi khô 2 phút ở mức 4 trước khi đổ nước giúp hạt cháo nở bung đẹp, thơm bùi và không bị vữa nước.',
          ingredientGroups: [
            {
              group: 'Gà & Hạt sen', icon: 'drumstick',
              items: [
                { id: 'cgh_chk', name: 'Má đùi gà (hoặc ức gà) rửa sạch với muối gừng', baseQty: 140, unit: 'g', badge: 'Bắt buộc', note: 'Má đùi giúp nước cháo ngọt và thịt mềm mọng hơn.' },
                { id: 'cgh_lot', name: 'Hạt sen tươi (đã bỏ tim sen)', baseQty: 40, unit: 'g', badge: 'Bắt buộc', note: 'Nhớ lấy sạch tim xanh để cháo không bị đắng.' }
              ]
            },
            {
              group: 'Gạo & Nấm hương', icon: 'utensils',
              items: [
                { id: 'cgh_rice', name: 'Gạo tẻ pha chút gạo nếp (tỉ lệ 4:1)', baseQty: 65, unit: 'g', badge: 'Bắt buộc', note: 'Thêm 1 nhúm gạo nếp giúp cháo sánh mượt như ngoài hàng.' },
                { id: 'cgh_mush', name: 'Nấm hương tươi (hoặc nấm khô ngâm nở) thái lát', baseQty: 40, unit: 'g', badge: 'Bắt buộc', note: 'Tạo mùi thơm ngọt thanh đặc trưng.' }
              ]
            },
            {
              group: 'Gia vị ấm bụng', icon: 'flame',
              items: [
                { id: 'cgh_ging', name: 'Gừng thái sợi + hành lá, ngò rí + nước mắm, tiêu', baseQty: 10, unit: 'g', badge: 'Bắt buộc', note: 'Rắc gừng sợi lúc nóng giúp toát mồ hôi nhẹ khi cảm lạnh.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Luộc gà & hạt sen', title: 'Nấu nước dùng gà & hạt sen bùi mềm', durationLabel: '12 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '100°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Sôi nhẹ lấy ngọt' },
              timers: [{ label: 'Luộc gà 10p', seconds: 600 }],
              instructions: [
                `Cho ${formatQty(140*n)}g gà, ${formatQty(40*n)}g hạt sen, 3 lát gừng và ${formatQty(700*n)}ml nước vào nồi. Đun sôi ở mức 8, hớt bọt rồi hạ mức 5 nấu 10 phút cho gà chín mềm.`,
                `Vớt thịt gà ra đĩa để nguội bớt rồi xé sợi vừa ăn.`
              ],
              warning: 'Nhớ hớt bọt ngay khi sôi để nồi cháo trong và thơm.'
            },
            {
              id: 2, shortName: 'Ninh cháo nấm', title: 'Ninh gạo cùng nấm hương & hoàn thiện', durationLabel: '16 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '100°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Ninh cháo liu riu' },
              timers: [{ label: 'Ninh cháo 15p', seconds: 900 }],
              instructions: [
                `Thả ${formatQty(65*n)}g gạo đã vo và ${formatQty(40*n)}g nấm hương vào nồi nước luộc gà có sẵn hạt sen, hạ mức 3 đậy nắp hé ninh 15 phút cho cháo nở sánh.`,
                `Nêm nước mắm vừa miệng, tắt bếp, xếp gà xé sợi lên trên cùng gừng sợi, hành ngò và chút tiêu xay.`
              ],
              warning: 'Khuấy đều đáy nồi mỗi 5 phút để hạt sen và gạo không dính đáy.'
            }
          ]
        },
        {
          id: 'chao-tom-rau-ngot',
          kcal: 330,
          costVnd: 36000,
          title: 'Cháo Tôm Tươi Rau Ngót Ngọt Thanh',
          shortTitle: 'Cháo Tôm Rau Ngót',
          category: 'soup',
          timeMin: 20,
          difficulty: 'Rất dễ',
          flavor: 'Ngọt tự nhiên dễ tiêu',
          hasSpiceControl: false,
          image: './images/chao-tom-rau-ngot.webp',
          requiredPantry: ['rice', 'shrimp', 'veggies'],
          optionalPantry: [],
          heroDesc: 'Tôm tươi bóc vỏ băm nhỏ xào thơm với hành tím, hòa cùng cháo trắng ninh nhừ và lá rau ngót vò mềm mát lành — nhẹ bụng, giàu canxi.',
          onePotLogic: '<strong>Xào thơm tôm tươi với hành tím rồi múc riêng</strong> → <strong>Ninh cháo trắng ngay trong nồi thơm vị tôm</strong> → <strong>Thả rau ngót &amp; tôm vào 2 phút cuối</strong>.',
          goldenTip: 'Vò nhẹ lá rau ngót trước khi băm nhỏ giúp rau mềm mượt, không bị cứng xơ và dậy mùi ngọt đặc trưng khi nấu cháo.',
          ingredientGroups: [
            {
              group: 'Tôm tươi & Rau ngót', icon: 'fish',
              items: [
                { id: 'ctr_shr', name: 'Tôm tươi bóc vỏ, rút chỉ lưng, băm nhỏ', baseQty: 90, unit: 'g', badge: 'Bắt buộc', note: 'Giữ lại phần thịt tôm giòn ngọt.' },
                { id: 'ctr_veg', name: 'Rau ngót tuốt lá, rửa sạch, vò nhẹ băm nhỏ', baseQty: 60, unit: 'g', badge: 'Bắt buộc', note: 'Rau ngót rất mát và giàu chất xơ.' }
              ]
            },
            {
              group: 'Gạo & Gia vị', icon: 'utensils',
              items: [
                { id: 'ctr_rice', name: 'Gạo tẻ vo sạch (ngâm 15 phút)', baseQty: 60, unit: 'g', badge: 'Bắt buộc', note: 'Nấu cùng 550ml nước lọc.' },
                { id: 'ctr_sea', name: 'Hành tím băm + 1 thìa dầu ăn + nước mắm ngon', baseQty: 1, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: 'Nêm vừa nhạt thanh.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào thơm tôm', title: 'Phi thơm hành tím & xào săn tôm tươi', durationLabel: '3 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Xào thơm nhanh' },
              timers: [{ label: 'Xào tôm 2p', seconds: 120 }],
              instructions: [
                `Phi thơm hành tím với 1 thìa cà phê dầu ăn ở mức 5, cho ${formatQty(90*n)}g tôm băm vào đảo nhanh 1,5 phút vừa chuyển hồng cam thì múc riêng ra chén.`
              ],
              warning: 'Không xào tôm quá lâu kẻo thịt tôm bị dai và mất nước ngọt.'
            },
            {
              id: 2, shortName: 'Ninh cháo & thả rau', title: 'Ninh nhừ cháo, thả rau ngót và tôm', durationLabel: '17 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '100°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Ninh cháo liu riu' },
              timers: [{ label: 'Ninh cháo 15p', seconds: 900 }],
              instructions: [
                `Đổ ${formatQty(60*n)}g gạo và ${formatQty(550*n)}ml nước vào nồi, bật mức 7 cho sôi rồi hạ mức 3 đậy nắp hé ninh 15 phút.`,
                `Cho ${formatQty(60*n)}g rau ngót vào nấu thêm 2 phút cho mềm xanh, trút chén tôm xào vào đảo đều, nêm chút nước mắm rồi tắt bếp múc nóng.`
              ],
              warning: 'Khuấy đều khi cho rau ngót để lá rau tơi đều trong cháo.'
            }
          ]
        },
        {
          id: 'sup-ga-ngo-non-trung-cut',
          kcal: 310,
          costVnd: 28000,
          title: 'Súp Gà Ngô Non Trứng Cút Sánh Mịn',
          shortTitle: 'Súp Gà Ngô Non',
          category: 'soup',
          timeMin: 18,
          difficulty: 'Rất dễ',
          flavor: 'Ngọt thanh sánh mượt',
          hasSpiceControl: false,
          image: './images/sup-ga-ngo-non-trung-cut.webp',
          requiredPantry: ['chicken', 'egg'],
          optionalPantry: ['mushroom'],
          heroDesc: 'Súp sánh trong mượt mà với ức gà xé nhỏ, ngô ngọt vàng ươm, vân trứng tơ mịn và trứng cút bùi béo — bé nào cũng mê tít.',
          onePotLogic: '<strong>Luộc ức gà &amp; trứng cút trong 1 nồi</strong> → <strong>Vớt gà xé sợi, thả ngô ngọt nấu sôi</strong> → <strong>Xuống bột năng &amp; kéo vân trứng tơ</strong>.',
          goldenTip: 'Khuấy nước súp theo một chiều tròn ở lửa nhỏ (mức 3) rồi rót trứng đã đánh tan qua rây thật chậm để tạo vân trứng tơ mảnh đẹp như nhà hàng.',
          ingredientGroups: [
            {
              group: 'Gà, Ngô & Trứng', icon: 'drumstick',
              items: [
                { id: 'sgn_chk', name: 'Ức gà (hoặc má đùi gà) rửa sạch', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Luộc vừa chín tới rồi xé sợi mảnh.' },
                { id: 'sgn_corn', name: 'Hạt ngô ngọt (ngô Mỹ tươi hoặc đóng hộp)', baseQty: 60, unit: 'g', badge: 'Bắt buộc', note: 'Tạo vị ngọt tự nhiên không cần nhiều đường.' },
                { id: 'sgn_egg', name: 'Trứng gà (1 quả đánh tan) + Trứng cút luộc bóc vỏ (3 quả)', baseQty: 1, unit: 'bộ', badge: 'Bắt buộc', note: 'Lấy lòng trắng hoặc cả quả đánh tan đều.' }
              ]
            },
            {
              group: 'Tạo sánh & Gia vị', icon: 'flame',
              items: [
                { id: 'sgn_starch', name: 'Bột năng (hoặc bột bắp) hòa tan với 3 thìa nước lạnh', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Khuấy đều trước khi rót để không vón cục.' },
                { id: 'sgn_sea', name: 'Hạt nêm dịu + chút muối + dầu mè + ngò rí', baseQty: 1, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: 'Thêm 2 giọt dầu mè khi tắt bếp cực thơm.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Luộc gà & ngô', title: 'Luộc ức gà lấy nước ngọt & nấu ngô', durationLabel: '11 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '100°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Sôi nhẹ lấy ngọt' },
              timers: [{ label: 'Luộc gà 8p', seconds: 480 }],
              instructions: [
                `Cho ${formatQty(100*n)}g ức gà và ${formatQty(450*n)}ml nước vào nồi, luộc ở mức 5 khoảng 8 phút cho gà vừa chín mềm rồi vớt ra xé sợi nhỏ.`,
                `Thả ${formatQty(60*n)}g hạt ngô ngọt và trứng cút bóc vỏ vào nồi nước luộc gà, đun sôi nhẹ 3 phút và nêm gia vị vừa ăn.`
              ],
              warning: 'Không luộc ức gà quá lâu sẽ làm thịt bị khô bở.'
            },
            {
              id: 2, shortName: 'Xuống bột & kéo trứng', title: 'Tạo độ sánh mượt & kéo vân trứng tơ', durationLabel: '5 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '95°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Lửa nhỏ tạo sánh' },
              timers: [{ label: 'Nấu sánh 3p', seconds: 180 }],
              instructions: [
                `Cho gà xé trở lại nồi, hạ bếp về mức 3. Rót từ từ nước bột năng vào và khuấy đều tay cho đến khi súp sánh trong vừa ý.`,
                `Khuấy nhẹ nồi súp theo một chiều rồi đổ chậm trứng gà đánh tan vào để tạo sợi tơ mịn. Đợi sôi lăn tăn lại 30 giây thì tắt bếp, nhỏ vài giọt dầu mè và rắc ngò rí.`
              ],
              warning: 'Rót trứng khi súp đang sôi mạnh sẽ làm trứng đóng cục to thay vì tạo sợi tơ.'
            }
          ]
        },
        {
          id: 'sup-cua-nam-tuyet',
          kcal: 300,
          costVnd: 45000,
          title: 'Súp Cua Nấm Tuyết Mềm Mịn Dễ Ăn',
          shortTitle: 'Súp Cua Nấm Tuyết',
          category: 'soup',
          timeMin: 18,
          difficulty: 'Dễ',
          flavor: 'Thanh ngọt giàu đạm',
          hasSpiceControl: false,
          image: './images/sup-cua-nam-tuyet.webp',
          requiredPantry: ['egg', 'mushroom'],
          optionalPantry: ['chicken'],
          heroDesc: 'Thịt cua gỡ ngọt thơm kết hợp nấm tuyết giòn mềm mát phổi, vân trứng tơ óng ả — món bồi bổ nhẹ nhàng, ấm áp cả ngày mưa.',
          onePotLogic: '<strong>Xào sơ thịt cua với hành tím cho dậy mùi</strong> → <strong>Đổ nước dùng nấu mềm nấm tuyết</strong> → <strong>Xuống bột năng &amp; kéo sợi trứng</strong>.',
          goldenTip: 'Ngâm nấm tuyết khô bằng nước ấm 15 phút, cắt bỏ phần chân vàng cứng rồi xé nhỏ bằng đầu ngón tay để ăn mượt mịn không bị sượng.',
          ingredientGroups: [
            {
              group: 'Thịt cua & Nấm tuyết', icon: 'fish',
              items: [
                { id: 'scn_crab', name: 'Thịt cua biển gỡ sẵn (hoặc ghẹ gỡ)', baseQty: 80, unit: 'g', badge: 'Bắt buộc', note: 'Kiểm tra kỹ xem còn sót mảnh vỏ cứng không.' },
                { id: 'scn_fung', name: 'Nấm tuyết khô (ngâm nở, xé nhỏ)', baseQty: 15, unit: 'g', badge: 'Bắt buộc', note: '15g nấm khô nở ra rất nhiều, đủ 1 tô đầy đặn.' },
                { id: 'scn_egg', name: 'Trứng gà (1 quả) + Trứng cút luộc (2 quả)', baseQty: 1, unit: 'bộ', badge: 'Bắt buộc', note: 'Đánh tan trứng gà trước khi nấu.' }
              ]
            },
            {
              group: 'Tạo sánh & Gia vị', icon: 'flame',
              items: [
                { id: 'scn_st', name: 'Bột năng hòa tan với 3 thìa nước lọc', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Giúp súp bóng mịn.' },
                { id: 'scn_sea', name: 'Hành tím băm + nước mắm + dầu mè + ngò rí', baseQty: 1, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: 'Thêm 1 chút tiêu xay nếu người lớn ăn.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào cua & nấu nấm', title: 'Xào thơm thịt cua & nấu mềm nấm tuyết', durationLabel: '10 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Xào thơm & đun sôi' },
              timers: [{ label: 'Nấu nấm tuyết 7p', seconds: 420 }],
              instructions: [
                `Phi thơm hành tím với 1 thìa dầu ăn ở mức 5, cho ${formatQty(80*n)}g thịt cua vào đảo nhanh 1 phút cho dậy mùi (múc bớt 1/3 để trang trí mặt).`,
                `Đổ ${formatQty(480*n)}ml nước lọc (hoặc nước dùng gà), thả nấm tuyết xé nhỏ và trứng cút vào nấu 7 phút cho nấm mềm mọng, nêm gia vị vừa thanh.`
              ],
              warning: 'Đảo thịt cua nhẹ tay để giữ thớ cua đẹp, không bị nát vụn.'
            },
            {
              id: 2, shortName: 'Xuống bột & trứng tơ', title: 'Tạo độ sánh mịn & rưới vân trứng', durationLabel: '5 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '95°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Lửa nhỏ tạo sánh' },
              timers: [{ label: 'Kéo súp 3p', seconds: 180 }],
              instructions: [
                `Hạ bếp về mức 3, rót từ từ nước bột năng khuấy đều đến khi súp sánh mượt.`,
                `Rót chậm trứng gà đánh tan theo vòng tròn tạo vân tơ, sôi lăn tăn 30 giây thì tắt bếp. Múc ra tô, xếp phần thịt cua còn lại, rưới 2 giọt dầu mè và ngò rí.`
              ],
              warning: 'Nếu ăn không hết, không hâm lại nhiều lần kẻo bột năng bị tách nước.'
            }
          ]
        },
        {
          id: 'sup-bi-do-kem-tuoi',
          kcal: 290,
          costVnd: 22000,
          title: 'Súp Bí Đỏ Kem Sữa Mịn Màng Ấm Bụng',
          shortTitle: 'Súp Bí Đỏ Kem',
          category: 'soup',
          timeMin: 20,
          difficulty: 'Rất dễ',
          flavor: 'Béo thơm ngọt tự nhiên',
          hasSpiceControl: false,
          image: './images/sup-bi-do-kem-tuoi.webp',
          requiredPantry: ['pumpkin', 'milk'],
          optionalPantry: ['butter'],
          heroDesc: 'Bí đỏ chín mềm dầm nhuyễn quyện cùng hành tây xào bơ ngọt lịm và sữa tươi béo nhẹ — cực dễ nuốt, ngon cả khi ăn riêng lẫn chấm bánh mì.',
          onePotLogic: '<strong>Xào mềm hành tây &amp; bí đỏ với chút bơ</strong> → <strong>Đổ nước nấu nhừ rục trong 1 nồi</strong> → <strong>Dầm nhuyễn (hoặc xay) &amp; khuấy sữa tươi ở lửa nhỏ</strong>.',
          goldenTip: 'Xào bí đỏ với bơ và hành tây 3 phút trước khi đổ nước giúp súp dậy vị ngọt sâu như súp nhà hàng Âu mà không cần đường.',
          ingredientGroups: [
            {
              group: 'Rau củ nền', icon: 'carrot',
              items: [
                { id: 'sbk_pump', name: 'Bí đỏ gọt vỏ, thái lát mỏng', baseQty: 220, unit: 'g', badge: 'Bắt buộc', note: 'Thái mỏng giúp bí chín mềm rục chỉ sau 10 phút.' },
                { id: 'sbk_oni', name: 'Hành tây thái nhỏ', baseQty: 40, unit: 'g', badge: 'Nên có', note: 'Tạo độ ngọt thanh tự nhiên.' }
              ]
            },
            {
              group: 'Bơ sữa & Gia vị', icon: 'milk',
              items: [
                { id: 'sbk_milk', name: 'Sữa tươi không đường (hoặc kem tươi nấu ăn)', baseQty: 100, unit: 'ml', badge: 'Bắt buộc', note: 'Dùng sữa hạt (hạnh nhân/yến mạch) nếu ăn thuần chay.' },
                { id: 'sbk_but', name: 'Bơ lạt (hoặc dầu ô liu) + 1/3 thìa cà phê muối', baseQty: 10, unit: 'g', badge: 'Bắt buộc', note: 'Rắc thêm hạt bí rang nếu thích.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào thơm bí đỏ', title: 'Xào mềm hành tây & bí đỏ với bơ', durationLabel: '4 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#EA580C', tag: 'Xào bơ thơm' },
              timers: [{ label: 'Xào bí đỏ 3p', seconds: 180 }],
              instructions: [
                `Làm tan chảy ${formatQty(10*n)}g bơ ở mức 4, cho hành tây và ${formatQty(220*n)}g bí đỏ vào đảo đều 3 phút cho dậy mùi thơm ngọt.`
              ],
              warning: 'Giữ mức 4 để bơ không bị cháy khét.'
            },
            {
              id: 2, shortName: 'Ninh mềm & khuấy sữa', title: 'Nấu nhừ bí đỏ, dầm mịn & hòa sữa tươi', durationLabel: '14 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '100°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Ninh mềm & ấm sữa' },
              timers: [{ label: 'Ninh bí 11p', seconds: 660 }],
              instructions: [
                `Đổ ${formatQty(250*n)}ml nước lọc ngập mặt bí, đậy nắp nấu 11 phút cho bí chín nhừ hoàn toàn.`,
                `Dùng máy xay cầm tay (hoặc muôi tán kỹ trực tiếp trong nồi) cho bí mịn mượt. Đổ ${formatQty(100*n)}ml sữa tươi vào khuấy ấm ở mức 2 trong 2 phút (không để sôi bùng), nêm chút muối rồi tắt bếp.`
              ],
              warning: 'Không đun sôi mạnh sau khi đổ sữa kẻo súp bị tách nước lợn cợn.'
            }
          ]
        },
        {
          id: 'trung-hap-thit-bam-nam-meo',
          kcal: 320,
          costVnd: 22000,
          title: 'Trứng Hấp Thịt Bằm Nấm Mèo Mềm Mịn',
          shortTitle: 'Trứng Hấp Thịt Bằm',
          category: 'home',
          timeMin: 16,
          difficulty: 'Rất dễ',
          flavor: 'Mềm mịn tan trong miệng',
          hasSpiceControl: false,
          image: './images/trung-hap-thit-bam-nam-meo.webp',
          requiredPantry: ['egg', 'pork'],
          optionalPantry: ['mushroom'],
          heroDesc: 'Trứng hấp mềm núng nính như tàu hũ, không bị rỗ mặt, quyện thịt bằm ngọt mềm và nấm mèo giòn nhẹ — ăn với cơm nóng cực kỳ đưa cơm.',
          onePotLogic: '<strong>Trộn trứng với nước ấm tỉ lệ 1:1.5 + thịt bằm</strong> → <strong>Đặt tô vào nồi hấp cách thủy trên bếp từ ở mức 3</strong> → <strong>Bưng nguyên tô ăn nóng</strong>.',
          goldenTip: 'Dùng nước ấm (khoảng 40°C) pha vào trứng theo tỉ lệ 1 trứng : 1.5 vỏ trứng nước, lược qua rây và bọc màng bọc (hoặc đậy đĩa lên tô) giúp mặt trứng mịn bóng không một lỗ rỗ.',
          ingredientGroups: [
            {
              group: 'Trứng & Nhân thịt', icon: 'egg',
              items: [
                { id: 'tht_egg', name: 'Trứng gà tươi', baseQty: 2, unit: 'quả', badge: 'Bắt buộc', note: 'Đánh tan nhẹ tay theo 1 chiều để ít bọt khí.' },
                { id: 'tht_pork', name: 'Thịt nạc vai bằm nhuyễn', baseQty: 60, unit: 'g', badge: 'Bắt buộc', note: 'Ướp trước với chút hành tím băm và 1/2 thìa nước mắm.' },
                { id: 'tht_mush', name: 'Nấm mèo (mộc nhĩ) ngâm nở, băm nhỏ', baseQty: 15, unit: 'g', badge: 'Nên có', note: 'Tạo độ giòn nhẹ vui miệng.' }
              ]
            },
            {
              group: 'Nước ấm & Gia vị', icon: 'flame',
              items: [
                { id: 'tht_wat', name: 'Nước ấm 40°C + 1 thìa cà phê nước mắm + hành lá', baseQty: 120, unit: 'ml', badge: 'Bắt buộc', note: 'Nước ấm giúp trứng chín đều mịn mượt.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Pha hỗn hợp trứng', title: 'Đánh trứng cùng nước ấm & trộn nhân thịt', durationLabel: '4 phút',
              heat: { level: 'Tắt bếp', watt: '0W', temp: 'Chuẩn bị', ledCount: 0, isOffHighlight: true, color: '#6E6158', tag: 'Trộn nhẹ tay' },
              timers: [],
              instructions: [
                `Đánh tan ${formatQty(2*n)} quả trứng với ${formatQty(120*n)}ml nước ấm và 1 thìa cà phê nước mắm, vớt hết bọt trên mặt.`,
                `Cho ${formatQty(60*n)}g thịt bằm và nấm mèo băm vào khuấy đều nhẹ nhàng trong tô chịu nhiệt, đậy 1 chiếc đĩa nhỏ (hoặc bọc kín) lên miệng tô.`
              ],
              warning: 'Đậy miệng tô để hơi nước trên nắp nồi không nhỏ xuống làm rỗ mặt trứng.'
            },
            {
              id: 2, shortName: 'Hấp cách thủy', title: 'Hấp trứng lửa nhỏ cho chín mịn núng nính', durationLabel: '12 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '95°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Hấp lửa nhỏ mịn' },
              timers: [{ label: 'Hấp trứng 12p', seconds: 720 }],
              instructions: [
                `Đổ 2cm nước vào nồi, đặt xửng (hoặc chén kê) rồi đặt tô trứng vào. Bật mức 7 cho nước sôi, lập tức hạ mức 3 đậy nắp hấp liu riu 12 phút.`,
                `Xiên tăm thấy không còn nước đục chảy ra là chín. Tắt bếp, rắc hành lá và 1 thìa nước tương hoặc vài giọt dầu mè lên mặt.`
              ],
              warning: 'Hấp lửa quá to (trên mức 5) sẽ làm trứng bị rỗ tổ ong và ra nước.'
            }
          ]
        },
        {
          id: 'dau-hu-non-hap-tom-thit',
          kcal: 280,
          costVnd: 32000,
          title: 'Đậu Hũ Non Hấp Tôm Thịt Nước Tương',
          shortTitle: 'Đậu Hũ Hấp Tôm Thịt',
          category: 'eatclean',
          timeMin: 15,
          difficulty: 'Rất dễ',
          flavor: 'Thanh đạm mềm mượt',
          hasSpiceControl: false,
          image: './images/dau-hu-non-hap-tom-thit.webp',
          requiredPantry: ['tofu', 'shrimp', 'pork'],
          optionalPantry: [],
          heroDesc: 'Đậu hũ non trắng mướt hấp chín cùng lớp tôm thịt bằm ngọt đậm đà, rưới nước tương gừng hành thơm nức — siêu nhẹ bụng, ít dầu mỡ.',
          onePotLogic: '<strong>Xếp đậu hũ non &amp; phết nhân tôm thịt vào đĩa sâu lòng</strong> → <strong>Hấp cách thủy trong 1 nồi đúng 10 phút</strong> → <strong>Rưới sốt nước tương gừng hành</strong>.',
          goldenTip: 'Cắt đậu hũ non thành khoanh dày 1,5cm ngay trong đĩa sâu lòng để đậu không bị vỡ nát; chắt bớt nước trắng tiết ra sau khi hấp rồi mới rưới nước tương cho đậm vị.',
          ingredientGroups: [
            {
              group: 'Đậu hũ & Nhân tôm thịt', icon: 'utensils',
              items: [
                { id: 'dhn_tofu', name: 'Đậu hũ non (1 hộp 250g–300g)', baseQty: 250, unit: 'g', badge: 'Bắt buộc', note: 'Cắt khoanh dày xếp gọn vào đĩa sâu lòng.' },
                { id: 'dhn_shr', name: 'Tôm tươi bóc vỏ băm nhỏ + Thịt nạc bằm (tỉ lệ 1:1)', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Trộn đều với 1 thìa dầu hào, chút tiêu và hành tím băm.' }
              ]
            },
            {
              group: 'Nước tương gừng hành', icon: 'flame',
              items: [
                { id: 'dhn_soy', name: 'Nước tương ngon (1,5 thìa canh) + 1/2 thìa đường + gừng sợi + hành lá', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Hòa tan nước tương với 1 thìa nước lọc cho vị thanh dịu.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xếp đậu & nhân', title: 'Xếp đậu hũ non & phủ nhân tôm thịt', durationLabel: '4 phút',
              heat: { level: 'Tắt bếp', watt: '0W', temp: 'Chuẩn bị', ledCount: 0, isOffHighlight: true, color: '#6E6158', tag: 'Sơ chế gọn' },
              timers: [],
              instructions: [
                `Xếp ${formatQty(250*n)}g đậu hũ non cắt khoanh vào đĩa sâu lòng, dàn đều ${formatQty(100*n)}g nhân tôm thịt đã ướp lên trên mặt đậu, rải thêm vài sợi gừng tươi.`
              ],
              warning: 'Thao tác nhẹ tay vì đậu hũ non rất mềm.'
            },
            {
              id: 2, shortName: 'Hấp 10 phút', title: 'Hấp cách thủy & rưới nước tương thơm', durationLabel: '10 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '100°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Hấp hơi đều' },
              timers: [{ label: 'Hấp đậu hũ 10p', seconds: 600 }],
              instructions: [
                `Đun sôi 2cm nước trong nồi, đặt xửng hấp và đĩa đậu hũ vào, đậy nắp hấp ở mức 5 đúng 10 phút cho tôm thịt chín ngọt.`,
                `Mở nắp rưới nước tương pha và hành lá lên trên, đậy nắp ủ thêm 30 giây rồi tắt bếp bưng ra thưởng thức nóng.`
              ],
              warning: 'Nước hấp đậu hũ trộn với nước tương ăn cùng cơm trắng rất ngon ngọt.'
            }
          ]
        },
        {
          id: 'ca-loc-hap-bau-gung-hanh',
          kcal: 295,
          costVnd: 38000,
          title: 'Cá Lóc Hấp Bầu Gừng Hành Thanh Ngọt',
          shortTitle: 'Cá Lóc Hấp Bầu',
          category: 'eatclean',
          timeMin: 18,
          difficulty: 'Dễ',
          flavor: 'Ngọt mát không dầu mỡ',
          hasSpiceControl: false,
          image: './images/ca-loc-hap-bau-gung-hanh.webp',
          requiredPantry: ['fish', 'veggies'],
          optionalPantry: [],
          heroDesc: 'Khúc cá lóc thịt trắng chắc ngọt hấp cùng bầu non mềm mọng, gừng sợi và hành lá — nước ngọt tự nhiên từ bầu và cá, cực kỳ mát lành.',
          onePotLogic: '<strong>Lót bầu cắt khoanh xuống đáy đĩa/nồi</strong> → <strong>Đặt cá lóc ướp gừng hành lên trên</strong> → <strong>Hấp (hoặc om ít nước) trong đúng 1 nồi 12 phút</strong>.',
          goldenTip: 'Xát cá lóc với chút muối hạt và nước cốt chanh rồi rửa sạch nhớt trước khi ướp, đảm bảo cá hấp trắng tinh và thơm lừng không chút mùi bùn.',
          ingredientGroups: [
            {
              group: 'Cá lóc & Bầu non', icon: 'fish',
              items: [
                { id: 'clb_fish', name: 'Cá lóc cắt khúc (hoặc phi lê cá quả)', baseQty: 180, unit: 'g', badge: 'Bắt buộc', note: 'Khứa nhẹ 2 đường trên mình cá cho nhanh thấm.' },
                { id: 'clb_gourd', name: 'Bầu non gọt vỏ, cắt khoanh dày 1cm', baseQty: 200, unit: 'g', badge: 'Bắt buộc', note: 'Bầu tiết nước ngọt rất hợp với cá lóc.' }
              ]
            },
            {
              group: 'Gia vị khử tanh', icon: 'flame',
              items: [
                { id: 'clb_ging', name: 'Gừng thái sợi (15g) + đầu hành lá + nước mắm ngon (1 thìa canh)', baseQty: 1, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Thêm 1/2 thìa hạt nêm dịu và chút tiêu.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Lót bầu & ướp cá', title: 'Ướp nhanh cá lóc & xếp lên lớp bầu non', durationLabel: '5 phút',
              heat: { level: 'Tắt bếp', watt: '0W', temp: 'Chuẩn bị', ledCount: 0, isOffHighlight: true, color: '#6E6158', tag: 'Xếp lớp gọn' },
              timers: [],
              instructions: [
                `Xếp ${formatQty(200*n)}g khoanh bầu kín đáy nồi (hoặc đĩa hấp), đặt ${formatQty(180*n)}g cá lóc đã ướp nước mắm, hạt nêm lên trên, phủ kín gừng sợi và đầu hành lá.`
              ],
              warning: 'Lót bầu ở đáy giúp cá không dính nồi và thấm trọn vị ngọt của bầu.'
            },
            {
              id: 2, shortName: 'Hấp om 12 phút', title: 'Hấp chín mềm cá lóc & bầu ngọt nước', durationLabel: '12 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '100°C', ledCount: 4, isOffHighlight: false, color: '#EA580C', tag: 'Hấp om dịu lửa' },
              timers: [{ label: 'Hấp cá bầu 12p', seconds: 720 }],
              instructions: [
                `Chế thêm ${formatQty(60*n)}ml nước lọc quanh thành nồi, bật mức 7 cho sôi bùng rồi hạ mức 4 đậy kín nắp hấp om 12 phút.`,
                `Khi cá chín trắng và bầu trong mềm, rắc hành lá cắt khúc lên trên, tắt bếp và thưởng thức nóng (chấm thêm nước mắm gừng nếu thích).`
              ],
              warning: 'Không đảo lật nhiều lần kẻo thịt cá lóc bị nát.'
            }
          ]
        },

        // ============================================================
        // V7.3: +10 ĐẶC SẢN VIỆT NAM CUỐI TUẦN 1 NỒI
        // ============================================================
        {
          id: 'bun-bo-hue-1-noi',
          kcal: 640,
          costVnd: 55000,
          title: 'Bún Bò Huế Sa Tế Sả Thơm 1 Nồi',
          shortTitle: 'Bún Bò Huế 1 Nồi',
          category: 'noodle',
          timeMin: 35,
          difficulty: 'Trung bình',
          flavor: 'Cay thơm nồng mùi sả',
          hasSpiceControl: true,
          image: './images/bun-bo-hue-1-noi.webp',
          requiredPantry: ['noodle', 'meat'],
          optionalPantry: ['sausage'],
          heroDesc: 'Phiên bản 1 nồi rút gọn thông minh nhưng vẫn trọn hương vị cố đô: bắp bò hầm mềm, nước dùng đỏ cam thơm sả mắm ruốc, chả lụa và sa tế cay nồng.',
          onePotLogic: '<strong>Phi thơm sả băm + dầu điều + sa tế ngay trong nồi</strong> → <strong>Xào săn bắp bò rồi đổ nước hầm mềm 25 phút</strong> → <strong>Chan nóng lên tô bún to</strong>.',
          goldenTip: 'Hòa tan 1/2 thìa cà phê mắm ruốc Huế với 3 thìa nước nóng, để lắng cặn rồi chỉ chắt phần nước trong đổ vào nồi giúp nước dùng thơm chuẩn vị Huế mà vẫn trong đẹp.',
          ingredientGroups: [
            {
              group: 'Bún & Thịt bò', icon: 'beef',
              items: [
                { id: 'bbh_beef', name: 'Bắp bò (hoặc nạm bò) thái lát vừa ăn', baseQty: 150, unit: 'g', badge: 'Bắt buộc', note: 'Thái lát mỏng 0,5cm giúp hầm mềm nhanh trong 25 phút.' },
                { id: 'bbh_ham', name: 'Chả lụa (giò lụa) thái lát', baseQty: 50, unit: 'g', badge: 'Nên có', note: 'Tăng độ đầy đặn chuẩn tô bún Huế.' },
                { id: 'bbh_bun', name: 'Bún sợi to (đã chần nước sôi)', baseQty: 160, unit: 'g', badge: 'Bắt buộc', note: 'Dùng bún tươi hoặc bún khô sợi to.' }
              ]
            },
            {
              group: 'Hương liệu Huế', icon: 'flame',
              items: [
                { id: 'bbh_lem', name: 'Sả cây đập dập (2 cây) + sả băm + hành tím + dầu màu điều', baseQty: 2, unit: 'cây', badge: 'Bắt buộc', note: 'Linh hồn của mùi thơm Bún bò Huế.' },
                { id: 'bbh_sate', name: 'Sa tế tôm cay (hoặc ớt chưng) + 1/2 thìa mắm ruốc lọc trong', baseQty: 1, unit: 'muỗng canh', isSpice: true, badge: 'Bắt buộc', note: 'Điều chỉnh lượng sa tế theo độ cay cả nhà.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào thơm sả & bò', title: 'Phi sả dầu điều & xào săn bắp bò', durationLabel: '6 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '165°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Phi thơm dậy mùi' },
              timers: [{ label: 'Xào bò 4p', seconds: 240 }],
              instructions: [
                `Làm nóng 1,5 thìa dầu điều ở mức 6, phi thơm hành tím, sả băm và ${formatQty(1*n)} thìa sa tế. Cho ${formatQty(150*n)}g bắp bò vào đảo săn 3 phút cùng chút nước mắm.`
              ],
              warning: 'Phi sả vừa vàng thơm thì cho bò vào ngay kẻo sả bị đắng.'
            },
            {
              id: 2, shortName: 'Hầm nước dùng Huế', title: 'Hầm mềm bắp bò & nêm nước ruốc trong', durationLabel: '28 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '100°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Hầm liu riu' },
              timers: [{ label: 'Hầm bò 25p', seconds: 1500 }],
              instructions: [
                `Đổ ${formatQty(650*n)}ml nước lọc, thả 2 cây sả đập dập và nước mắm ruốc đã lọc trong vào nồi. Bật mức 8 sôi bùng, hớt bọt rồi hạ mức 3 đậy nắp hầm 25 phút cho bắp bò mềm ngon.`,
                `Nêm lại muối, đường phèn, nước mắm cho đậm đà. Xếp bún và chả lụa ra tô, chan nước dùng nóng hổi cùng hành tây thái mỏng, rau thơm và chanh ớt.`
              ],
              warning: 'Dùng đường phèn thay đường cát giúp nước dùng ngọt thanh dịu hơn.'
            }
          ]
        },
        {
          id: 'bun-rieu-cua-1-noi',
          kcal: 540,
          costVnd: 44000,
          title: 'Bún Riêu Cua Cà Chua Đậu Hũ 1 Nồi',
          shortTitle: 'Bún Riêu Cua 1 Nồi',
          category: 'noodle',
          timeMin: 24,
          difficulty: 'Trung bình',
          flavor: 'Chua thanh thơm gạch cua',
          hasSpiceControl: false,
          image: './images/bun-rieu-cua-1-noi.webp',
          requiredPantry: ['noodle', 'tomato', 'tofu', 'egg'],
          optionalPantry: ['pork'],
          heroDesc: 'Nước dùng chua thanh từ cà chua và giấm bỗng, tảng riêu cua trứng nổi xốp thơm lừng quyện đậu hũ chiên vàng mọng nước — ngon bất bại cuối tuần.',
          onePotLogic: '<strong>Xào cà chua tạo màu đỏ đẹp rồi múc riêng</strong> → <strong>Đun nước cua ở lửa nhỏ cho riêu đóng tảng nổi lên</strong> → <strong>Thả cà chua &amp; đậu hũ vào hoàn thiện</strong>.',
          goldenTip: 'Khi đun nước cua lọc, tuyệt đối không khuấy mạnh tay và hạ ngay về mức 4 khi nước bắt đầu lăn tăn để riêu cua đóng mảng dày, nổi nguyên tảng đẹp mắt.',
          ingredientGroups: [
            {
              group: 'Riêu cua & Đậu hũ', icon: 'utensils',
              items: [
                { id: 'brc_crab', name: 'Cua đồng xay lọc nước (hoặc 1 hũ riêu cua đóng hộp + 1 trứng + 50g thịt bằm)', baseQty: 150, unit: 'g', badge: 'Bắt buộc', note: 'Trộn chút trứng giúp riêu đóng tảng chắc và xốp.' },
                { id: 'brc_tofu', name: 'Đậu hũ chiên vàng cắt miếng vuông', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Thả vào nước dùng để đậu thấm vị chua ngọt.' },
                { id: 'brc_bun', name: 'Bún tươi sợi nhỏ', baseQty: 160, unit: 'g', badge: 'Bắt buộc', note: 'Ăn kèm rau muống chẻ, hoa chuối và kinh giới.' }
              ]
            },
            {
              group: 'Cà chua & Vị chua thanh', icon: 'flame',
              items: [
                { id: 'brc_tom', name: 'Cà chua chín đỏ bổ múi cau', baseQty: 2, unit: 'quả', badge: 'Bắt buộc', note: 'Xào với hành tím và chút dầu điều cho lên màu.' },
                { id: 'brc_vin', name: 'Giấm bỗng (hoặc me chua) + 1/2 thìa mắm tôm (tùy chọn) + hành ngò', baseQty: 2, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Tạo độ chua thanh dậy hương Bắc.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào cà chua', title: 'Xào thơm cà chua lên màu đẹp', durationLabel: '4 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Xào tạo màu' },
              timers: [{ label: 'Xào cà chua 3p', seconds: 180 }],
              instructions: [
                `Phi thơm hành tím với 1 thìa dầu ăn ở mức 5, cho ${formatQty(2*n)} quả cà chua bổ múi vào xào 3 phút cùng chút muối cho ra màu đỏ cam đẹp rồi múc riêng ra chén.`
              ],
              warning: 'Không xào cà chua quá nát để giữ múi cà chua đẹp mắt trong tô bún.'
            },
            {
              id: 2, shortName: 'Nấu tảng riêu cua', title: 'Đun lửa nhỏ tạo tảng riêu & thả đậu hũ', durationLabel: '18 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '100°C', ledCount: 4, isOffHighlight: false, color: '#E8961E', tag: 'Sôi nhẹ đóng riêu' },
              timers: [{ label: 'Nấu riêu 12p', seconds: 720 }],
              instructions: [
                `Đổ ${formatQty(650*n)}ml nước lọc cua (hoặc nước dùng hòa riêu cua) vào nồi, đun mức 6 đến khi thấy riêu bắt đầu nổi thì hạ ngay mức 4, không khuấy để riêu kết tảng.`,
                `Trút nhẹ cà chua đã xào và ${formatQty(100*n)}g đậu hũ chiên vào góc nồi, nêm giấm bỗng, nước mắm, hạt nêm cho vị chua thanh vừa miệng. Nấu thêm 5 phút rồi chan nóng lên tô bún.`
              ],
              warning: 'Hạ lửa sớm khi nước cua sắp sôi để không bị trào và vỡ tảng riêu.'
            }
          ]
        },
        {
          id: 'mi-quang-ga-1-noi',
          kcal: 590,
          costVnd: 46000,
          title: 'Mì Quảng Gà Trứng Cút Đậm Đà 1 Nồi',
          shortTitle: 'Mì Quảng Gà 1 Nồi',
          category: 'noodle',
          timeMin: 30,
          difficulty: 'Dễ',
          flavor: 'Thơm nghệ béo đậu phộng',
          hasSpiceControl: true,
          image: './images/mi-quang-ga-1-noi.webp',
          requiredPantry: ['noodle', 'chicken', 'egg'],
          optionalPantry: [],
          heroDesc: 'Sợi mì Quảng vàng ươm chan nước nhưn gà kho nghệ sánh đậm xâm xấp, trứng cút béo bùi, đậu phộng rang giòn và bánh tráng mè nướng.',
          onePotLogic: '<strong>Phi dầu phộng + củ nén/hành tỏi + bột nghệ</strong> → <strong>Kho gà thấm đẫm cùng trứng cút trong 1 nồi</strong> → <strong>Chan xâm xấp lên sợi mì Quảng</strong>.',
          goldenTip: 'Nước nhưn Mì Quảng phải đậm vị hơn nước phở và chỉ chan xâm xấp khoảng 1/3 tô mì; dùng dầu đậu phộng phi hành tỏi sẽ dậy đúng hương vị xứ Quảng.',
          ingredientGroups: [
            {
              group: 'Gà & Mì Quảng', icon: 'drumstick',
              items: [
                { id: 'mqg_chk', name: 'Đùi gà chặt miếng vừa ăn', baseQty: 180, unit: 'g', badge: 'Bắt buộc', note: 'Ướp trước 15 phút với bột nghệ, hành tỏi băm, nước mắm, tiêu.' },
                { id: 'mqg_nood', name: 'Sợi mì Quảng tươi (hoặc mì trứng sợi dẹp)', baseQty: 150, unit: 'g', badge: 'Bắt buộc', note: 'Trụng nhanh nước sôi 15 giây cho mềm.' },
                { id: 'mqg_egg', name: 'Trứng cút luộc bóc vỏ', baseQty: 4, unit: 'quả', badge: 'Nên có', note: 'Kho cùng gà cho trứng thấm màu vàng đẹp.' }
              ]
            },
            {
              group: 'Gia vị & Ăn kèm', icon: 'flame',
              items: [
                { id: 'mqg_tur', name: 'Bột nghệ (1/2 thìa cà phê) + dầu phộng + nước mắm + ớt thái', baseQty: 1, unit: 'bộ', isSpice: true, badge: 'Bắt buộc', note: 'Màu vàng nghệ tự nhiên rất đẹp mắt.' },
                { id: 'mqg_pea', name: 'Đậu phộng rang giã dập + bánh tráng mè nướng + rau sống', baseQty: 20, unit: 'g', badge: 'Nên có', note: 'Bẻ nhỏ bánh tráng trộn vào ăn cực cuốn.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào săn gà nghệ', title: 'Phi thơm hành tỏi & xào săn gà ướp nghệ', durationLabel: '7 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '165°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Xào săn thấm vị' },
              timers: [{ label: 'Xào gà 5p', seconds: 300 }],
              instructions: [
                `Làm nóng 1,5 thìa dầu phộng ở mức 6, phi thơm hành tỏi băm (hoặc củ nén), trút ${formatQty(180*n)}g gà đã ướp bột nghệ vào đảo săn chắc 5 phút cho da gà lên màu vàng óng.`
              ],
              warning: 'Đảo đều để bột nghệ bám mượt quanh miếng gà, không bị cháy đáy.'
            },
            {
              id: 2, shortName: 'Om nước nhưn đậm', title: 'Om gà & trứng cút thành nước nhưn sánh đậm', durationLabel: '20 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '105°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Om liu riu đậm vị' },
              timers: [{ label: 'Om gà 18p', seconds: 1080 }],
              instructions: [
                `Đổ ${formatQty(300*n)}ml nước lọc (hoặc nước dừa tươi) xâm xấp mặt gà, thả ${formatQty(4*n)} quả trứng cút vào. Sôi lên thì hạ mức 3 đậy nắp om 18 phút cho gà mềm thấm.`,
                `Nêm nước nhưn hơi đậm đà một chút. Xếp rau sống và mì Quảng ra tô, gắp gà, trứng cút, chan nước nhưn xâm xấp, rắc đậu phộng rang và kẹp miếng bánh tráng nướng.`
              ],
              warning: 'Không đổ quá nhiều nước kẻo nước nhưn bị loãng, mất chất Mì Quảng.'
            }
          ]
        },
        {
          id: 'bo-kho-banh-mi-1-noi',
          kcal: 620,
          costVnd: 58000,
          title: 'Bò Kho Cà Rốt Thơm Quế Hồi 1 Nồi',
          shortTitle: 'Bò Kho Bánh Mì',
          category: 'braise',
          timeMin: 40,
          difficulty: 'Trung bình',
          flavor: 'Thơm đậm đà ấm nồng',
          hasSpiceControl: false,
          image: './images/bo-kho-banh-mi-1-noi.webp',
          requiredPantry: ['meat'],
          optionalPantry: ['tomato'],
          heroDesc: 'Thịt nạm bò hầm mềm rục, cà rốt ngọt bùi trong nước sốt đỏ nâu sánh thơm mùi sả, hoa hồi và quế — chấm bánh mì nóng giòn là hết sảy.',
          onePotLogic: '<strong>Áp chảo săn thịt bò ướp gia vị bò kho</strong> → <strong>Đổ nước dừa/nước lọc hầm mềm 30 phút</strong> → <strong>Thả cà rốt &amp; tạo sánh nhẹ ngay trong nồi</strong>.',
          goldenTip: 'Ướp thịt bò với 1 thìa dầu điều và gia vị bò kho trước 20 phút, khi hầm thêm 1 cánh hoa hồi và 1 mẩu quế nhỏ sẽ thơm nức cả gian bếp. (Lưu ý: cắt thịt nạm/dẻ sườn nhỏ 2cm để kịp mềm trong 30–35p; nếu dùng gân bò cần tăng hầm lên 45–50p).',
          ingredientGroups: [
            {
              group: 'Thịt bò & Cà rốt', icon: 'beef',
              items: [
                { id: 'bkh_beef', name: 'Nạm bò (hoặc bắp bò có chút gân) cắt vuông 3cm', baseQty: 200, unit: 'g', badge: 'Bắt buộc', note: 'Cắt vuông vừa phải để nhanh mềm trên bếp từ.' },
                { id: 'bkh_car', name: 'Cà rốt gọt vỏ, cắt khoanh dày 1,5cm', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Cho vào 10 phút cuối để cà rốt không bị nát.' }
              ]
            },
            {
              group: 'Gia vị Bò kho & Ăn kèm', icon: 'flame',
              items: [
                { id: 'bkh_sp', name: 'Gói gia vị bò kho (1 thìa canh) + 1 cây sả đập dập + 1 hoa hồi + hành tỏi', baseQty: 1, unit: 'bộ', badge: 'Bắt buộc', note: 'Thêm 1 thìa tương cà giúp sốt đỏ bóng tự nhiên.' },
                { id: 'bkh_brd', name: 'Bánh mì nóng giòn (hoặc hủ tiếu) + rau quế, ngò gai, muối tiêu chanh', baseQty: 1, unit: 'ổ', badge: 'Nên có', note: 'Chấm bánh mì cực kỳ bắt vị.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào săn bò kho', title: 'Phi sả tỏi & đảo săn thịt bò thấm gia vị', durationLabel: '6 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '165°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Xào săn dậy mùi' },
              timers: [{ label: 'Xào bò 5p', seconds: 300 }],
              instructions: [
                `Phi thơm hành tỏi, sả đập dập và 1 cánh hoa hồi với 1 thìa dầu ăn ở mức 6. Trút ${formatQty(200*n)}g thịt bò đã ướp gia vị bò kho và tương cà vào đảo săn 4 phút.`
              ],
              warning: 'Đảo cho thịt bò săn đều các mặt để giữ trọn độ ngọt bên trong.'
            },
            {
              id: 2, shortName: 'Hầm mềm & thả cà rốt', title: 'Hầm rục thịt bò cùng cà rốt sánh mượt', durationLabel: '34 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '105°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Hầm liu riu' },
              timers: [{ label: 'Hầm bò 25p', seconds: 1500 }, { label: 'Nấu cà rốt 8p', seconds: 480 }],
              instructions: [
                `Đổ ${formatQty(400*n)}ml nước lọc (hoặc nước dừa tươi) ngập mặt thịt, sôi bùng thì hạ mức 3 đậy nắp hầm liu riu 25 phút.`,
                `Thả ${formatQty(100*n)}g cà rốt vào hầm thêm 8 phút cho chín mềm. Nếu thích sốt sánh bóng chấm bánh mì, hòa 1 thìa cà phê bột năng với 2 thìa nước rót vào khuấy 1 phút rồi tắt bếp.`
              ],
              warning: 'Kiểm tra mực nước giữa chừng nếu hầm lâu hơn, châm thêm nước sôi.'
            }
          ]
        },
        {
          id: 'pho-ga-ta-1-noi',
          kcal: 510,
          costVnd: 44000,
          title: 'Phở Gà Ta Thơm Gừng Hành Nướng 1 Nồi',
          shortTitle: 'Phở Gà Ta 1 Nồi',
          category: 'noodle',
          timeMin: 30,
          difficulty: 'Dễ',
          flavor: 'Trong ngọt thơm dịu',
          hasSpiceControl: false,
          image: './images/pho-ga-ta-1-noi.webp',
          requiredPantry: ['noodle', 'chicken'],
          optionalPantry: [],
          heroDesc: 'Nước dùng phở gà trong vắt ngọt tự nhiên nhờ hành tây và gừng áp chảo cháy cạnh ngay trong nồi, thịt gà da giòn ngọt mềm, thêm lá chanh thái chỉ thơm nức.',
          onePotLogic: '<strong>Áp chảo cháy cạnh gừng &amp; hành tây ngay đáy nồi</strong> → <strong>Đổ nước luộc gà ở lửa nhỏ lấy nước dùng trong</strong> → <strong>Vớt gà thái lát &amp; chan lên bánh phở</strong>.',
          goldenTip: 'Áp chảo khô gừng và hành tây 3 phút ngay trong nồi trước khi đổ nước là bí quyết thay thế bếp than nướng hành giúp nước phở thơm chuẩn vị Hà Nội.',
          ingredientGroups: [
            {
              group: 'Gà & Bánh phở', icon: 'drumstick',
              items: [
                { id: 'pgt_chk', name: 'Má đùi gà (hoặc đùi góc tư gà ta) còn da', baseQty: 180, unit: 'g', badge: 'Bắt buộc', note: 'Thịt đùi gà ta ngọt, da vàng giòn ngon nhất.' },
                { id: 'pgt_pho', name: 'Bánh phở tươi (trụng nhanh nước sôi)', baseQty: 160, unit: 'g', badge: 'Bắt buộc', note: 'Dùng bánh phở sợi dẹt mềm.' }
              ]
            },
            {
              group: 'Hương vị Phở gà', icon: 'flame',
              items: [
                { id: 'pgt_aro', name: '1/2 củ hành tây + 1 nhánh gừng đập dập + 1 bông hoa hồi + rễ ngò rí', baseQty: 1, unit: 'bộ', badge: 'Bắt buộc', note: 'Không cho quá nhiều quế hồi kẻo át mùi gà.' },
                { id: 'pgt_herb', name: 'Hành lá, ngò rí, lá chanh thái chỉ + chanh tươi, ớt', baseQty: 15, unit: 'g', badge: 'Bắt buộc', note: 'Vài sợi lá chanh làm tô phở gà thơm gấp đôi.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo gừng hành', title: 'Áp chảo cháy cạnh gừng & hành tây', durationLabel: '4 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo khô thơm' },
              timers: [{ label: 'Áp chảo 3p', seconds: 180 }],
              instructions: [
                `Làm nóng nồi khô ở mức 6, đặt hành tây bổ đôi, gừng đập dập và 1 cánh hoa hồi áp mặt cắt xuống đáy nồi 3 phút cho xém cạnh dậy mùi thơm lừng.`
              ],
              warning: 'Không cần cho dầu ăn ở bước này để nước dùng phở trong veo không váng mỡ.'
            },
            {
              id: 2, shortName: 'Luộc gà lấy nước phở', title: 'Ninh lửa nhỏ giữ nước trong & hoàn thiện', durationLabel: '24 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '95°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Lăn tăn giữ nước trong' },
              timers: [{ label: 'Luộc gà 20p', seconds: 1200 }],
              instructions: [
                `Đổ ${formatQty(700*n)}ml nước lọc và ${formatQty(180*n)}g gà vào nồi cùng chút muối. Đun sôi mức 8, hớt sạch bọt rồi hạ ngay mức 3 đậy nắp hờ ninh 20 phút.`,
                `Vớt gà ra ngâm nước đá 2 phút cho da giòn rồi thái lát. Nêm nước dùng với nước mắm ngon và chút đường phèn. Xếp bánh phở, thịt gà, hành ngò, lá chanh rồi chan nước dùng sôi.`
              ],
              warning: 'Nước dùng phở chỉ nên sôi lăn tăn ở mức 3 để nước trong và thịt gà không bị nứt da.'
            }
          ]
        },
        {
          id: 'lau-ga-la-e-1-noi',
          kcal: 490,
          costVnd: 52000,
          title: 'Lẩu Gà Lá É Măng Tươi 1 Nồi Kiểu Đà Lạt',
          shortTitle: 'Lẩu Gà Lá É',
          category: 'soup',
          timeMin: 25,
          difficulty: 'Dễ',
          flavor: 'Cay the thơm mùi lá é',
          hasSpiceControl: true,
          image: './images/lau-ga-la-e-1-noi.webp',
          requiredPantry: ['chicken', 'mushroom', 'veggies'],
          optionalPantry: ['noodle'],
          heroDesc: 'Nồi lẩu nóng hổi đặt ngay trên bếp từ giữa bàn ăn: thịt gà ngọt mềm, măng tươi giòn sần sật, nấm bào ngư và lá é giã ớt xiêm xanh cay the thơm lừng.',
          onePotLogic: '<strong>Xào săn gà cùng sả đập dập &amp; 1/3 lá é giã ớt xiêm</strong> → <strong>Đổ nước nấu sôi cùng măng tươi &amp; nấm</strong> → <strong>Giữ ấm mức 3 nhúng lá é ăn ngay tại bàn</strong>.',
          goldenTip: 'Giã dập 1 nắm nhỏ lá é với 2 trái ớt xiêm xanh và 2 tép tỏi để ướp và nấu nước dùng; phần lá é còn lại chỉ nhúng vào 15 giây trước khi gắp để giữ trọn hương chanh sả đặc trưng.',
          ingredientGroups: [
            {
              group: 'Gà & Măng nấm', icon: 'drumstick',
              items: [
                { id: 'lge_chk', name: 'Thịt gà chặt miếng vừa ăn', baseQty: 200, unit: 'g', badge: 'Bắt buộc', note: 'Gà ta hoặc đùi gà công nghiệp đều ngon.' },
                { id: 'lge_bam', name: 'Măng tươi (hoặc măng củ) luộc sơ, thái miếng vừa', baseQty: 80, unit: 'g', badge: 'Bắt buộc', note: 'Luộc bỏ nước đầu giúp măng hết đắng.' },
                { id: 'lge_mush', name: 'Nấm bào ngư tươi xé nhỏ', baseQty: 80, unit: 'g', badge: 'Nên có', note: 'Làm nước lẩu ngọt thanh hơn.' }
              ]
            },
            {
              group: 'Lá é & Ớt xiêm xanh', icon: 'flame',
              items: [
                { id: 'lge_leaf', name: 'Lá é tươi (hoặc húng quế trắng) nhặt lá non', baseQty: 50, unit: 'g', badge: 'Bắt buộc', note: 'Chia 1/3 giã dập nấu nước, 2/3 để nhúng tươi.' },
                { id: 'lge_ch', name: 'Ớt xiêm xanh (2 trái) + 1 cây sả đập dập + bún tươi ăn kèm', baseQty: 2, unit: 'trái', isSpice: true, badge: 'Bắt buộc', note: 'Giảm ớt nếu có trẻ nhỏ ăn cùng.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào săn gà sả', title: 'Xào săn thịt gà với sả & lá é giã ớt', durationLabel: '5 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '165°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Xào săn dậy hương' },
              timers: [{ label: 'Xào gà 4p', seconds: 240 }],
              instructions: [
                `Phi thơm sả đập dập và hỗn hợp lá é + tỏi + ớt xiêm xanh giã dập với 1 thìa dầu ở mức 6. Cho ${formatQty(200*n)}g gà vào đảo săn 4 phút.`
              ],
              warning: 'Không xào lá é quá lâu kẻo mất mùi thơm tinh dầu.'
            },
            {
              id: 2, shortName: 'Nấu nước lẩu & nhúng', title: 'Nấu ngọt nước cùng măng nấm & nhúng lá é', durationLabel: '18 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '100°C', ledCount: 4, isOffHighlight: false, color: '#E8961E', tag: 'Sôi lẩu giữ nóng' },
              timers: [{ label: 'Nấu gà măng 15p', seconds: 900 }],
              instructions: [
                `Đổ ${formatQty(750*n)}ml nước lọc (pha 1/3 nước dừa càng ngọt), thả ${formatQty(80*n)}g măng tươi vào đun sôi, hớt bọt rồi hạ mức 4 nấu 15 phút cho gà mềm.`,
                `Nêm nước mắm, hạt nêm, chút đường phèn vừa miệng. Thả nấm bào ngư vào sôi lại, hạ bếp từ về mức 3 nhúng lá é tươi ăn nóng cùng bún và muối ớt xanh.`
              ],
              warning: 'Lá é chỉ nhúng chín tái 15 giây ăn mới giòn và thơm nhất.'
            }
          ]
        },
        {
          id: 'vit-om-sau-khoai-mon-1-noi',
          kcal: 610,
          costVnd: 54000,
          title: 'Vịt Om Sấu Khoai Môn Bùi Ngậy 1 Nồi',
          shortTitle: 'Vịt Om Sấu',
          category: 'braise',
          timeMin: 35,
          difficulty: 'Trung bình',
          flavor: 'Chua dịu béo bùi',
          hasSpiceControl: false,
          image: './images/vit-om-sau-khoai-mon-1-noi.webp',
          requiredPantry: ['meat'],
          optionalPantry: ['noodle'],
          heroDesc: 'Món ngon đặc trưng đất Bắc: thịt vịt mềm thơm không chút mùi hôi, nước dùng chua dịu từ quả sấu xanh quyện khoai môn bở tơi béo ngậy — ăn với bún hay cơm đều tuyệt.',
          onePotLogic: '<strong>Xào săn thịt vịt ướp sả gừng cho ra bớt mỡ</strong> → <strong>Đổ nước om mềm cùng sấu xanh 20 phút</strong> → <strong>Thả khoai môn nấu bở &amp; dầm sấu lấy vị chua</strong>.',
          goldenTip: 'Xát vịt với gừng giã + rượu trắng (hoặc giấm muối) rồi rửa sạch; dầm sấu ở cuối cùng khi khoai môn đã chín bở để khoai không bị sượng vì axit.',
          ingredientGroups: [
            {
              group: 'Thịt vịt & Khoai môn', icon: 'drumstick',
              items: [
                { id: 'vos_duck', name: 'Thịt vịt chặt miếng vừa ăn (đã khử mùi gừng rượu)', baseQty: 220, unit: 'g', badge: 'Bắt buộc', note: 'Ướp 15 phút với hành tỏi băm, sả băm, nước mắm, hạt nêm.' },
                { id: 'vos_taro', name: 'Khoai môn gọt vỏ, cắt khối vuông 3cm', baseQty: 120, unit: 'g', badge: 'Bắt buộc', note: 'Có thể áp chảo sơ hoặc thả thẳng khi vịt gần mềm.' }
              ]
            },
            {
              group: 'Sấu & Rau thơm', icon: 'flame',
              items: [
                { id: 'vos_sau', name: 'Quả sấu xanh cạo vỏ (hoặc sấu đông lạnh)', baseQty: 4, unit: 'quả', badge: 'Bắt buộc', note: 'Dầm 2–3 quả tùy độ chua nhà bạn thích.' },
                { id: 'vos_herb', name: 'Ngò gai (mùi tàu) + rau ngổ + hành lá + bún tươi ăn kèm', baseQty: 20, unit: 'g', badge: 'Bắt buộc', note: 'Mùi tàu và rau ngổ là linh hồn của vịt om sấu.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào săn vịt', title: 'Xào săn thịt vịt với sả gừng cho thơm', durationLabel: '7 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '165°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Xào săn thơm' },
              timers: [{ label: 'Xào vịt 6p', seconds: 360 }],
              instructions: [
                `Làm nóng nồi ở mức 6 với 1/2 thìa dầu ăn, cho ${formatQty(220*n)}g thịt vịt đã ướp vào đảo săn 6 phút cho da vịt xém nhẹ và tươm bớt mỡ (có thể chắt bớt mỡ thừa nếu vịt béo).`
              ],
              warning: 'Xào vịt đủ săn giúp thịt thơm ngọt và nước om không bị ngấy.'
            },
            {
              id: 2, shortName: 'Om sấu & khoai môn', title: 'Om mềm thịt vịt cùng sấu & khoai môn', durationLabel: '26 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '105°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Om liu riu' },
              timers: [{ label: 'Om vịt 15p', seconds: 900 }, { label: 'Nấu khoai 10p', seconds: 600 }],
              instructions: [
                `Đổ ${formatQty(450*n)}ml nước lọc (hoặc nước dừa tươi) và ${formatQty(4*n)} quả sấu vào, đun sôi hớt bọt rồi hạ mức 3 đậy nắp om 15 phút.`,
                `Thả ${formatQty(120*n)}g khoai môn vào nấu thêm 10 phút cho khoai chín bở. Dùng muôi dầm nhẹ sấu cho ra vị chua dịu, nêm lại vừa ăn, tắt bếp rắc ngò gai, rau ngổ và ăn nóng với bún.`
              ],
              warning: 'Không dầm sấu trước khi khoai môn chín vì vị chua làm khoai lâu mềm.'
            }
          ]
        },
        {
          id: 'ca-kho-to-ba-chi-1-noi',
          kcal: 540,
          costVnd: 45000,
          title: 'Cá Basa Kho Tộ Ba Chỉ Sánh Kẹo 1 Nồi',
          shortTitle: 'Cá Kho Tộ Ba Chỉ',
          category: 'braise',
          timeMin: 28,
          difficulty: 'Dễ',
          flavor: 'Mặn ngọt cay tiêu hao cơm',
          hasSpiceControl: true,
          image: './images/ca-kho-to-ba-chi-1-noi.webp',
          requiredPantry: ['fish', 'pork'],
          optionalPantry: [],
          heroDesc: 'Khúc cá basa béo ngậy kho cùng thịt ba chỉ xém cạnh trong nước màu cánh gián sánh bóng, dậy mùi tiêu đập dập và hành lá — chuẩn mâm cơm Việt cuối tuần.',
          onePotLogic: '<strong>Áp chảo xém thịt ba chỉ &amp; thắng nước màu ngay đáy nồi</strong> → <strong>Xếp cá đã ướp vào kho lửa nhỏ 20 phút</strong> → <strong>Rắc tiêu &amp; hành lá tắt bếp</strong>.',
          goldenTip: 'Không lật cá khi cá chưa săn cứng mặt dưới; chỉ nghiêng nhẹ nồi hoặc múc nước kho rưới lên mặt cá giúp miếng cá nguyên vẹn, bóng đẹp không nát.',
          ingredientGroups: [
            {
              group: 'Cá & Ba chỉ', icon: 'fish',
              items: [
                { id: 'ckt_fish', name: 'Cá basa (hoặc cá hú/cá lóc) cắt khoanh dày 2cm', baseQty: 200, unit: 'g', badge: 'Bắt buộc', note: 'Rửa muối chanh sạch nhớt, ướp 15 phút với nước mắm, đường, hành tím.' },
                { id: 'ckt_pork', name: 'Thịt ba chỉ thái miếng dày 0,7cm', baseQty: 80, unit: 'g', badge: 'Bắt buộc', note: 'Mỡ từ ba chỉ giúp khoanh cá bóng mượt thơm béo.' }
              ]
            },
            {
              group: 'Gia vị kho tộ', icon: 'flame',
              items: [
                { id: 'ckt_sauce', name: 'Nước mắm ngon (2 thìa canh) + đường (1,5 thìa canh) + nước màu dừa', baseQty: 2, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Dùng nước dừa tươi kho cá sẽ càng sánh ngọt.' },
                { id: 'ckt_pep', name: 'Tiêu đen đập dập + 1 trái ớt đỏ + hành lá', baseQty: 1, unit: 'muỗng cà phê', isSpice: true, badge: 'Bắt buộc', note: 'Tiêu đập dập thơm hơn tiêu xay mịn.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo ba chỉ', title: 'Áp chảo tươm mỡ ba chỉ & phi hành tím', durationLabel: '5 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '155°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo xém cạnh' },
              timers: [{ label: 'Áp chảo ba chỉ 4p', seconds: 240 }],
              instructions: [
                `Cho ${formatQty(80*n)}g thịt ba chỉ vào nồi ở mức 5 áp chảo 4 phút cho xém vàng và tươm mỡ thơm, thả hành tím băm vào đảo nhanh cho dậy mùi.`
              ],
              warning: 'Không cần thêm dầu ăn vì mỡ ba chỉ đã đủ béo thơm.'
            },
            {
              id: 2, shortName: 'Kho liu riu sánh kẹo', title: 'Kho cá lửa nhỏ đến khi nước sánh bóng', durationLabel: '22 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '105°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Kho tộ liu riu' },
              timers: [{ label: 'Kho cá 20p', seconds: 1200 }],
              instructions: [
                `Xếp ${formatQty(200*n)}g cá đã ướp nhẹ nhàng lên lớp ba chỉ, đổ thêm ${formatQty(120*n)}ml nước sôi (hoặc nước dừa) xâm xấp. Đun sôi mức 6 rồi hạ ngay mức 3, mở nắp hé kho liu riu 20 phút.`,
                `Khi nước kho keo sánh lại màu cánh gián, rắc tiêu đen đập dập, ớt lát và hành lá lên mặt rồi tắt bếp.`
              ],
              warning: 'Hạn chế đảo bằng đũa, chỉ múc nước kho rưới lên thân cá để cá không vỡ.'
            }
          ]
        },
        {
          id: 'hu-tieu-nam-vang-1-noi',
          kcal: 550,
          costVnd: 48000,
          title: 'Hủ Tiếu Nam Vang Tôm Thịt Thơm Tỏi Phi 1 Nồi',
          shortTitle: 'Hủ Tiếu Nam Vang',
          category: 'noodle',
          timeMin: 25,
          difficulty: 'Dễ',
          flavor: 'Ngọt thanh thơm tỏi phi',
          hasSpiceControl: false,
          image: './images/hu-tieu-nam-vang-1-noi.webp',
          requiredPantry: ['noodle', 'shrimp', 'pork', 'egg'],
          optionalPantry: [],
          heroDesc: 'Sợi hủ tiếu dai nhẹ trong nước dùng ngọt thanh từ củ cải trắng và thịt bằm, đầy đủ tôm tươi, thịt luộc, trứng cút, hẹ lá và tỏi phi vàng giòn.',
          onePotLogic: '<strong>Phi vàng tỏi băm &amp; xào thịt bằm múc riêng</strong> → <strong>Nấu nước dùng củ cải + luộc thịt &amp; tôm trong cùng nồi</strong> → <strong>Chan nóng lên tô hủ tiếu</strong>.',
          goldenTip: 'Cho 1 miếng củ cải trắng và 2 con tôm khô (nếu có) vào nồi nước dùng sẽ tạo vị ngọt thanh đặc trưng chuẩn tiệm Hủ tiếu Nam Vang mà không cần hầm xương nhiều giờ.',
          ingredientGroups: [
            {
              group: 'Hủ tiếu & Topping', icon: 'utensils',
              items: [
                { id: 'htnv_nood', name: 'Hủ tiếu dai (khô hoặc tươi đã trụng)', baseQty: 140, unit: 'g', badge: 'Bắt buộc', note: 'Trụng vừa mềm tới rồi trộn vài giọt dầu tỏi phi cho tơi.' },
                { id: 'htnv_pork', name: 'Thịt nạc thăn (80g thái lát) + Thịt bằm (50g)', baseQty: 130, unit: 'g', badge: 'Bắt buộc', note: 'Thịt bằm xào thơm giúp tô hủ tiếu ngọt đậm đà.' },
                { id: 'htnv_shr', name: 'Tôm tươi bóc vỏ (4 con) + Trứng cút luộc (3 quả)', baseQty: 60, unit: 'g', badge: 'Bắt buộc', note: 'Luộc tôm 2 phút cuối để tôm giòn ngọt.' }
              ]
            },
            {
              group: 'Nước dùng & Tỏi phi', icon: 'flame',
              items: [
                { id: 'htnv_rad', name: 'Củ cải trắng cắt khoanh (60g) + 3 tép tỏi băm phi vàng', baseQty: 60, unit: 'g', badge: 'Bắt buộc', note: 'Tỏi phi vàng giòn là điểm nhấn không thể thiếu.' },
                { id: 'htnv_herb', name: 'Cần tàu + lá hẹ cắt khúc + giá đỗ + chanh ớt', baseQty: 30, unit: 'g', badge: 'Bắt buộc', note: 'Cho rau cần và hẹ lên mặt khi chan nước nóng.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Phi tỏi & xào thịt', title: 'Phi vàng tỏi thơm & xào săn thịt bằm', durationLabel: '5 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Phi tỏi vàng giòn' },
              timers: [{ label: 'Phi tỏi xào thịt 4p', seconds: 240 }],
              instructions: [
                `Phi vàng tỏi băm với 1,5 thìa dầu ở mức 5 rồi vớt tỏi phi ra chén. Dùng ngay dầu thơm đó xào săn ${formatQty(50*n)}g thịt bằm với chút nước tương, tiêu rồi múc riêng.`
              ],
              warning: 'Vớt tỏi phi ngay khi vừa ngả vàng nhạt kẻo bị đắng.'
            },
            {
              id: 2, shortName: 'Nấu nước dùng ngọt', title: 'Nấu nước dùng củ cải, luộc thịt & tôm', durationLabel: '18 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '100°C', ledCount: 4, isOffHighlight: false, color: '#E8961E', tag: 'Sôi nhẹ lấy ngọt' },
              timers: [{ label: 'Nấu nước dùng 15p', seconds: 900 }],
              instructions: [
                `Đổ ${formatQty(650*n)}ml nước lọc, thả củ cải trắng và miếng thịt thăn vào đun sôi hớt bọt, hạ mức 4 nấu 15 phút cho thịt chín mềm (vớt ra thái lát).`,
                `Thả tôm tươi vào chần chín 2 phút rồi vớt ra. Nêm nước dùng với muối, đường phèn, hạt nêm cho thanh ngọt. Xếp hủ tiếu, thịt lát, thịt bằm, tôm, trứng cút, hẹ, cần tàu, rắc tỏi phi và chan nước sôi.`
              ],
              warning: 'Không luộc tôm quá 2 phút sẽ làm tôm teo khô.'
            }
          ]
        },
        {
          id: 'banh-canh-cua-gio-heo-1-noi',
          kcal: 580,
          costVnd: 56000,
          title: 'Bánh Canh Cua Tôm Chả Sánh Đậm 1 Nồi',
          shortTitle: 'Bánh Canh Cua 1 Nồi',
          category: 'noodle',
          timeMin: 20,
          difficulty: 'Dễ',
          flavor: 'Sánh ngọt đậm vị biển',
          hasSpiceControl: false,
          image: './images/banh-canh-cua-gio-heo-1-noi.webp',
          requiredPantry: ['noodle', 'shrimp', 'egg'],
          optionalPantry: ['sausage'],
          heroDesc: 'Sợi bánh canh bột lọc trong dai ngập trong nước dùng đỏ cam sánh mịn thơm gạch cua, đầy ắp thịt cua gỡ, tôm tươi, chả lụa và trứng cút béo bùi.',
          onePotLogic: '<strong>Xào thơm thịt cua &amp; tôm với dầu màu điều múc riêng</strong> → <strong>Nấu sợi bánh canh chín sánh trực tiếp trong nồi nước dùng</strong> → <strong>Xếp topping lên mặt</strong>.',
          goldenTip: 'Rửa nhanh sợi bánh canh bột lọc qua nước lạnh trước khi thả vào nồi để nước dùng có độ sánh mượt tự nhiên vừa đủ mà không bị quá đặc hay chua bột.',
          ingredientGroups: [
            {
              group: 'Bánh canh & Hải sản', icon: 'fish',
              items: [
                { id: 'bcc_nood', name: 'Sợi bánh canh bột lọc (hoặc bánh canh gạo)', baseQty: 160, unit: 'g', badge: 'Bắt buộc', note: 'Trụng sơ 30 giây nếu dùng sợi tươi đóng gói.' },
                { id: 'bcc_crab', name: 'Thịt cua gỡ (60g) + Tôm tươi bóc vỏ (60g)', baseQty: 120, unit: 'g', badge: 'Bắt buộc', note: 'Xào thơm với dầu điều cho đẹp màu.' },
                { id: 'bcc_top', name: 'Chả lụa thái lát (40g) + Trứng cút luộc (3 quả)', baseQty: 1, unit: 'bộ', badge: 'Nên có', note: 'Tạo tô bánh canh chuẩn vị Sài Gòn.' }
              ]
            },
            {
              group: 'Tạo màu & Độ sánh', icon: 'flame',
              items: [
                { id: 'bcc_st', name: 'Dầu màu điều (1 thìa canh) + Bột năng hòa nước (1,5 thìa canh)', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Giúp nước dùng đỏ cam bóng sánh.' },
                { id: 'bcc_herb', name: 'Hành phi + hành ngò + tiêu xay + chanh ớt', baseQty: 15, unit: 'g', badge: 'Bắt buộc', note: 'Rắc thật nhiều hành ngò và tiêu xay khi ăn nóng.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào cua tôm dầu điều', title: 'Xào thơm thịt cua & tôm với dầu màu điều', durationLabel: '4 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Xào thơm lên màu' },
              timers: [{ label: 'Xào cua tôm 3p', seconds: 180 }],
              instructions: [
                `Phi thơm hành tím với 1 thìa dầu màu điều ở mức 5, cho ${formatQty(60*n)}g tôm và ${formatQty(60*n)}g thịt cua vào đảo nhanh 2 phút cùng chút nước mắm, tiêu rồi múc riêng ra đĩa.`
              ],
              warning: 'Đảo nhẹ tay để thịt cua còn nguyên thớ đẹp mắt.'
            },
            {
              id: 2, shortName: 'Nấu nước sánh & bánh canh', title: 'Nấu nước dùng sánh mịn & hoàn thiện tô', durationLabel: '14 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '100°C', ledCount: 4, isOffHighlight: false, color: '#E8961E', tag: 'Sôi nhẹ tạo sánh' },
              timers: [{ label: 'Nấu bánh canh 8p', seconds: 480 }],
              instructions: [
                `Đổ ${formatQty(600*n)}ml nước lọc (hoặc nước dùng gà) vào nồi còn thơm dầu điều, đun sôi rồi nêm nước mắm, hạt nêm, chút đường phèn vừa đậm đà.`,
                `Hạ mức 3, rót từ từ nước bột năng khuấy đều cho nước sánh mượt, thả ${formatQty(160*n)}g bánh canh vào nấu sôi nhẹ 3 phút cho thấm. Múc ra tô, xếp tôm, cua, chả lụa, trứng cút, hành phi và ngò rí lên trên.`
              ],
              warning: 'Khuấy đều tay khi rót bột năng để nước dùng sánh mịn không vón cục.'
            }
          ]
        },
        // ============================================================
        // V7.4: +10 MÓN ĐÃI KHÁCH 1 NỒI SANG XỊN MÀ NHÀN
        // ============================================================
        {
          id: 'canh-ga-chien-nuoc-mam-1-noi',
          kcal: 590,
          costVnd: 48000,
          title: 'Cánh Gà Chiên Nước Mắm Bơ Tỏi 1 Nồi',
          shortTitle: 'Cánh Gà Chiên Mắm',
          category: 'braise',
          timeMin: 18,
          difficulty: 'Dễ',
          flavor: 'Giòn da mặn ngọt thơm tỏi bơ',
          hasSpiceControl: true,
          image: './images/canh-ga-chien-nuoc-mam-1-noi.webp',
          requiredPantry: ['chicken', 'butter'],
          optionalPantry: [],
          heroDesc: 'Cánh gà áp chảo ít dầu vàng giòn rụm, áo lớp sốt nước mắm đường bơ tỏi bóng lưỡng và tỏi phi giòn thơm — món đãi khách hay cuối tuần ai cũng gắp liền tay.',
          onePotLogic: '<strong>Áp chảo cánh gà ít dầu cho vàng giòn 2 mặt</strong> → <strong>Chắt bớt dầu thừa, phi thơm bơ tỏi ngay đáy nồi</strong> → <strong>Rưới sốt mắm đường đảo keo bóng</strong>.',
          goldenTip: 'Khứa nhẹ 2 đường mặt trong cánh gà và thấm thật khô trước khi áp chảo giúp da gà giòn rụm không bị bắn dầu trên bếp từ.',
          ingredientGroups: [
            {
              group: 'Cánh gà & Tỏi bơ', icon: 'drumstick',
              items: [
                { id: 'cgcm_chk', name: 'Cánh gà chặt khúc vừa ăn (thấm khô hoàn toàn)', baseQty: 260, unit: 'g', badge: 'Bắt buộc', note: 'Ướp xíu muối tiêu 10 phút trước khi chiên.' },
                { id: 'cgcm_but', name: 'Bơ lạt (15g) + 4 tép tỏi băm nhuyễn', baseQty: 15, unit: 'g', badge: 'Bắt buộc', note: 'Bơ giúp cánh gà thơm nức như ngoài quán.' }
              ]
            },
            {
              group: 'Sốt mắm đường cánh gián', icon: 'flame',
              items: [
                { id: 'cgcm_sau', name: 'Nước mắm ngon (1,5 thìa) + Đường (1,5 thìa) + Tương ớt (1 thìa)', baseQty: 1.5, unit: 'muỗng canh', isSpice: true, badge: 'Bắt buộc', note: 'Khuấy tan cùng 2 thìa nước lọc trước khi đổ vào nồi.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo vàng giòn', title: 'Áp chảo cánh gà vàng giòn ráo dầu', durationLabel: '12 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo giòn da' },
              timers: [{ label: 'Áp chảo gà 10p', seconds: 600 }],
              instructions: [
                `Làm nóng 2 thìa dầu ăn ở mức 6, xếp ${formatQty(260*n)}g cánh gà áp chảo mỗi mặt 5 phút cho da vàng giòn chín đều rồi chắt bớt dầu thừa ra chén.`
              ],
              warning: 'Đậy nắp hé lưới chắn dầu nếu cánh gà còn ẩm.'
            },
            {
              id: 2, shortName: 'Áo sốt mắm bơ tỏi', title: 'Phi bơ tỏi & đảo keo sốt nước mắm', durationLabel: '4 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '125°C', ledCount: 4, isOffHighlight: false, color: '#E8961E', tag: 'Rim keo bóng' },
              timers: [{ label: 'Áo sốt 3p', seconds: 180 }],
              instructions: [
                `Hạ mức 4, gạt cánh gà sang một bên, cho ${formatQty(15*n)}g bơ và tỏi băm vào phi vàng thơm.`,
                `Đổ chén sốt nước mắm đường tương ớt vào đảo nhanh 2 phút cho sốt keo bóng bám kín từng miếng cánh gà thì tắt bếp, bày ra đĩa cùng xà lách và chanh.`
              ],
              warning: 'Đảo liên tục khi sốt sệt để đường không bị cháy đắng.'
            }
          ]
        },
        {
          id: 'bo-sot-vang-ruou-do-1-noi',
          kcal: 640,
          costVnd: 62000,
          title: 'Bò Sốt Vang Rượu Đỏ Kiểu Hà Nội 1 Nồi',
          shortTitle: 'Bò Sốt Vang',
          category: 'braise',
          timeMin: 42,
          difficulty: 'Trung bình',
          flavor: 'Thơm vang đỏ béo đậm đà',
          hasSpiceControl: false,
          image: './images/bo-sot-vang-ruou-do-1-noi.webp',
          requiredPantry: ['meat', 'tomato'],
          optionalPantry: ['butter'],
          heroDesc: 'Dẻ sườn bò hầm mềm rục trong sốt cà chua và rượu vang đỏ sóng sánh, thơm mùi quế hồi, gừng tỏi — dọn cùng bánh mì nướng giòn cực sang trọng.',
          onePotLogic: '<strong>Áp chảo săn dẻ sườn bò + sốt cà chua</strong> → <strong>Đổ rượu vang đỏ cho bay cồn dậy hương</strong> → <strong>Hầm liu riu 32 phút cùng cà rốt</strong>.',
          goldenTip: 'Đun sôi mở nắp 2 phút ngay sau khi đổ rượu vang đỏ để bay hết vị hăng cồn, chỉ giữ lại hương thơm trái cây chín nồng nàn quyện vào thịt bò.',
          ingredientGroups: [
            {
              group: 'Thịt bò & Cà rốt', icon: 'beef',
              items: [
                { id: 'bsv_beef', name: 'Dẻ sườn bò (hoặc gầu bò có mỡ gân) cắt vuông 3cm', baseQty: 220, unit: 'g', badge: 'Bắt buộc', note: 'Ướp 15 phút với ngũ vị hương (1/3 thìa), tỏi gừng băm, nước mắm.' },
                { id: 'bsv_car', name: 'Cà rốt cắt khối vừa ăn + 2 quả cà chua băm nhỏ', baseQty: 120, unit: 'g', badge: 'Bắt buộc', note: 'Cà chua tạo màu đỏ ruby tự nhiên.' }
              ]
            },
            {
              group: 'Rượu vang & Gia vị', icon: 'flame',
              items: [
                { id: 'bsv_wine', name: 'Rượu vang đỏ nấu ăn (3 thìa canh) + 1 cánh hoa hồi + 1 mẩu quế', baseQty: 45, unit: 'ml', badge: 'Bắt buộc', note: 'Tạo độ sâu hương vị chuẩn vị Hà Nội.' },
                { id: 'bsv_brd', name: 'Bánh mì giòn ăn kèm + ngò rí, tiêu xay', baseQty: 1, unit: 'ổ', badge: 'Nên có', note: 'Hoặc ăn cùng cơm trắng nóng.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào bò & khử vang', title: 'Áp chảo săn bò, xào cà chua & khử mùi rượu vang', durationLabel: '8 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '165°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo dậy hương' },
              timers: [{ label: 'Xào bò 6p', seconds: 360 }],
              instructions: [
                `Làm nóng 1 thìa dầu (hoặc bơ) ở mức 6, cho ${formatQty(220*n)}g bò đã ướp vào đảo săn 4 phút cùng hoa hồi, quế.`,
                `Cho cà chua băm và ${formatQty(45*n)}ml rượu vang đỏ vào đun mở nắp 2 phút cho bay mùi cồn và sốt dậy thơm.`
              ],
              warning: 'Không đậy nắp khi vừa đổ rượu vang để hơi cồn thoát hết.'
            },
            {
              id: 2, shortName: 'Hầm mềm sốt sánh', title: 'Hầm mềm dẻ sườn bò cùng cà rốt', durationLabel: '34 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '105°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Hầm liu riu' },
              timers: [{ label: 'Hầm bò 25p', seconds: 1500 }, { label: 'Nấu cà rốt 8p', seconds: 480 }],
              instructions: [
                `Đổ ${formatQty(380*n)}ml nước lọc ngập thịt, đun sôi rồi hạ mức 3 đậy nắp hầm 25 phút.`,
                `Thả cà rốt vào hầm thêm 8 phút, nêm lại muối đường vừa đậm đà (có thể hòa 1 thìa cà phê bột năng tạo độ sánh bóng). Tắt bếp, rắc ngò rí và dọn kèm bánh mì.`
              ],
              warning: 'Bò sốt vang để nghỉ 10 phút sau khi tắt bếp sẽ càng đậm vị.'
            }
          ]
        },
        {
          id: 'ca-hoi-sot-cam-bo-toi-1-noi',
          kcal: 510,
          costVnd: 68000,
          title: 'Cá Hồi Áp Chảo Sốt Cam Bơ Tỏi 1 Nồi',
          shortTitle: 'Cá Hồi Sốt Cam',
          category: 'fusion',
          timeMin: 16,
          difficulty: 'Dễ',
          flavor: 'Chua ngọt thanh thơm bơ cam',
          hasSpiceControl: false,
          image: './images/ca-hoi-sot-cam-bo-toi-1-noi.webp',
          requiredPantry: ['salmon', 'butter'],
          optionalPantry: ['veggies'],
          heroDesc: 'Miếng phi lê cá hồi da giòn rụm, bên trong hồng mọng, rưới sốt cam tươi mật ong bơ tỏi óng ánh cùng măng tây xanh giòn — sang như nhà hàng 5 sao.',
          onePotLogic: '<strong>Áp chảo da cá hồi giòn rụm &amp; xào nhanh măng tây rồi gắp ra đĩa</strong> → <strong>Đổ nước cam tươi + mật ong + bơ nấu sánh ngay trong chảo</strong> → <strong>Rưới sốt lên cá</strong>.',
          goldenTip: 'Thấm thật khô miếng cá hồi, đặt mặt da xuống chảo trước ở mức 6 và ấn nhẹ 30 giây đầu để da giòn phẳng, sau đó chỉ lật áp mặt thịt 1 phút cho cá mềm mọng.',
          ingredientGroups: [
            {
              group: 'Cá hồi & Măng tây', icon: 'fish',
              items: [
                { id: 'chsc_sal', name: 'Phi lê cá hồi còn da (thấm thật khô)', baseQty: 160, unit: 'g', badge: 'Bắt buộc', note: 'Rắc nhẹ muối và tiêu đen lên hai mặt.' },
                { id: 'chsc_asp', name: 'Măng tây xanh (hoặc đậu que) bẻ bỏ gốc già', baseQty: 80, unit: 'g', badge: 'Nên có', note: 'Ăn kèm cực hợp vị sốt cam.' }
              ]
            },
            {
              group: 'Sốt cam bơ tỏi', icon: 'flame',
              items: [
                { id: 'chsc_org', name: 'Nước cam tươi vắt (100ml) + 1 thìa mật ong + 1/2 thìa nước tương', baseQty: 100, unit: 'ml', badge: 'Bắt buộc', note: 'Thêm chút vỏ cam bào mỏng càng thơm.' },
                { id: 'chsc_but', name: 'Bơ lạt (15g) + 2 tép tỏi băm + lá xạ hương (tùy chọn)', baseQty: 15, unit: 'g', badge: 'Bắt buộc', note: 'Bơ giúp sốt cam bóng mịn quyến rũ.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo cá & măng tây', title: 'Áp chảo giòn da cá hồi & xào nhanh măng tây', durationLabel: '7 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo giòn da' },
              timers: [{ label: 'Áp da cá 3p', seconds: 180 }],
              instructions: [
                `Làm nóng 1 thìa dầu ở mức 6, đặt ${formatQty(160*n)}g cá hồi úp mặt da xuống áp 3 phút cho da vàng giòn, lật mặt thịt áp thêm 1,5 phút rồi gắp ra đĩa.`,
                `Cho ${formatQty(80*n)}g măng tây vào chảo đảo nhanh 2 phút với chút muối tiêu rồi xếp cạnh cá hồi.`
              ],
              warning: 'Không áp chảo cá hồi quá chín kẻo thịt cá bị khô bở.'
            },
            {
              id: 2, shortName: 'Nấu sốt cam bơ', title: 'Nấu sánh sốt cam mật ong bơ tỏi & rưới nóng', durationLabel: '5 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '120°C', ledCount: 4, isOffHighlight: false, color: '#E8961E', tag: 'Cô sánh sốt cam' },
              timers: [{ label: 'Nấu sốt cam 3p', seconds: 180 }],
              instructions: [
                `Hạ mức 4, cho ${formatQty(15*n)}g bơ và tỏi băm vào phi thơm 30 giây, đổ ${formatQty(100*n)}ml nước cam, mật ong và nước tương vào đun sôi liu riu 3 phút cho sốt hơi sánh lại.`,
                `Tắt bếp, rưới sốt cam nóng bóng lên miếng cá hồi và măng tây, trang trí thêm lát cam tươi.`
              ],
              warning: 'Nêm lại độ chua ngọt tùy độ ngọt của quả cam.'
            }
          ]
        },
        {
          id: 'tom-sot-bo-toi-trung-muoi-1-noi',
          kcal: 540,
          costVnd: 66000,
          title: 'Tôm Sú Sốt Trứng Muối Bơ Tỏi 1 Nồi',
          shortTitle: 'Tôm Sốt Trứng Muối',
          category: 'fusion',
          timeMin: 14,
          difficulty: 'Dễ',
          flavor: 'Béo bùi mặn thơm nức mũi',
          hasSpiceControl: false,
          image: './images/tom-sot-bo-toi-trung-muoi-1-noi.webp',
          requiredPantry: ['shrimp', 'egg', 'butter'],
          optionalPantry: ['milk'],
          heroDesc: 'Tôm sú giòn ngọt áo lớp sốt trứng muối bơ tỏi sủi bọt béo bùi, thơm nức mùi tỏi phi và lá cà ri — món "vedette" trên mọi bàn tiệc gia đình.',
          onePotLogic: '<strong>Áp chảo chín giòn tôm sú rồi gắp ra đĩa</strong> → <strong>Đánh sủi bọt lòng đỏ trứng muối với bơ tỏi trong cùng chảo</strong> → <strong>Trút tôm vào đảo áo đều sốt</strong>.',
          goldenTip: 'Nghiền thật mịn lòng đỏ trứng muối chín với 2 thìa sữa tươi trước khi cho vào chảo bơ ở mức 4 để sốt sủi bọt tơ mịn bóng mượt mà không bị lợn cợn.',
          ingredientGroups: [
            {
              group: 'Tôm sú & Trứng muối', icon: 'fish',
              items: [
                { id: 'tstm_shr', name: 'Tôm sú tươi (bóc vỏ chừa đuôi, xẻ lưng rút chỉ)', baseQty: 200, unit: 'g', badge: 'Bắt buộc', note: 'Thấm khô và áo thật mỏng 1 thìa bột bắp để bám sốt.' },
                { id: 'tstm_egg', name: 'Lòng đỏ trứng muối chín (nghiền thật mịn)', baseQty: 2, unit: 'lòng đỏ', badge: 'Bắt buộc', note: 'Hấp nhanh 5 phút hoặc mua loại chín sẵn.' }
              ]
            },
            {
              group: 'Bơ tỏi & Gia vị', icon: 'flame',
              items: [
                { id: 'tstm_but', name: 'Bơ lạt (20g) + 2 thìa sữa tươi không đường + 1 thìa đường + tỏi băm', baseQty: 20, unit: 'g', badge: 'Bắt buộc', note: 'Chút đường cân bằng vị mặn của trứng muối.' },
                { id: 'tstm_cur', name: 'Lá cà ri tươi (hoặc hành lá) + ớt sừng thái lát', baseQty: 10, unit: 'g', badge: 'Nên có', note: 'Lá cà ri tạo hương thơm chuẩn nhà hàng Hoa.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo tôm giòn', title: 'Áp chảo tôm sú chín đỏ & gắp ra đĩa', durationLabel: '5 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo nhanh' },
              timers: [{ label: 'Áp chảo tôm 3p', seconds: 180 }],
              instructions: [
                `Làm nóng 1,5 thìa dầu ăn ở mức 6, cho ${formatQty(200*n)}g tôm đã áo bột mỏng vào áp chảo mỗi mặt 1,5 phút cho vỏ đỏ giòn rồi gắp ra đĩa.`
              ],
              warning: 'Không chiên tôm quá lâu làm thịt tôm bị cứng.'
            },
            {
              id: 2, shortName: 'Đánh sốt trứng muối', title: 'Làm sốt bơ trứng muối sủi bọt & áo tôm', durationLabel: '5 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '125°C', ledCount: 4, isOffHighlight: false, color: '#E8961E', tag: 'Sủi bọt sốt mịn' },
              timers: [{ label: 'Đảo sốt 3p', seconds: 180 }],
              instructions: [
                `Hạ mức 4, làm tan ${formatQty(20*n)}g bơ, phi thơm tỏi và lá cà ri. Trút lòng đỏ trứng muối nghiền, sữa tươi và đường vào khuấy đều tay 2 phút đến khi sốt sủi bọt vàng óng.`,
                `Đổ tôm vào đảo nhanh 45 giây cho sốt bám đều từng con tôm rồi tắt bếp dọn nóng ngay.`
              ],
              warning: 'Giữ lửa mức 4 để bơ và trứng muối không bị cháy đen.'
            }
          ]
        },
        {
          id: 'ga-nau-tieu-xanh-banh-mi-1-noi',
          kcal: 590,
          costVnd: 52000,
          title: 'Gà Nấu Tiêu Xanh Khoai Tây 1 Nồi',
          shortTitle: 'Gà Nấu Tiêu Xanh',
          category: 'braise',
          timeMin: 32,
          difficulty: 'Dễ',
          flavor: 'Cay ấm thơm nồng tiêu xanh',
          hasSpiceControl: true,
          image: './images/ga-nau-tieu-xanh-banh-mi-1-noi.webp',
          requiredPantry: ['chicken'],
          optionalPantry: ['veggies'],
          heroDesc: 'Đùi gà áp chảo vàng da hầm cùng chùm tiêu xanh tươi thơm nồng, khoai tây bở bùi và cà rốt ngọt thanh — chấm bánh mì hay ăn kèm bún đều mê ly.',
          onePotLogic: '<strong>Áp chảo vàng da gà &amp; khoai tây sơ trong nồi</strong> → <strong>Đổ nước dừa tươi + tiêu xanh hầm mềm 22 phút</strong> → <strong>Nêm sánh nhẹ &amp; dọn nóng</strong>.',
          goldenTip: 'Đập dập 1/3 số hạt tiêu xanh để ướp gà cho dậy vị cay thơm, còn 2/3 để nguyên nhánh thả vào nồi hầm giúp món ăn đẹp mắt và cay ấm dịu không gắt.',
          ingredientGroups: [
            {
              group: 'Gà & Rau củ', icon: 'drumstick',
              items: [
                { id: 'gntx_chk', name: 'Đùi gà chặt miếng lớn (ướp chút nước tương, tỏi, tiêu xanh đập dập)', baseQty: 220, unit: 'g', badge: 'Bắt buộc', note: 'Ướp 15 phút trước khi nấu.' },
                { id: 'gntx_pot', name: 'Khoai tây (100g) + Cà rốt (60g) cắt khối vuông + hành tím nguyên củ', baseQty: 160, unit: 'g', badge: 'Bắt buộc', note: 'Hành tím nguyên củ hầm lên ngọt mềm rất ngon.' }
              ]
            },
            {
              group: 'Tiêu xanh & Nước dùng', icon: 'flame',
              items: [
                { id: 'gntx_pep', name: 'Tiêu xanh tươi nguyên nhánh (2–3 nhánh)', baseQty: 15, unit: 'g', isSpice: true, badge: 'Bắt buộc', note: 'Rửa sạch, đập dập 1 phần nhỏ.' },
                { id: 'gntx_coco', name: 'Nước dừa tươi (hoặc nước lọc) + 1 thìa dầu hào + bánh mì ăn kèm', baseQty: 350, unit: 'ml', badge: 'Bắt buộc', note: 'Nước dừa giúp nước sốt ngọt thanh tự nhiên.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Áp chảo gà & khoai', title: 'Áp chảo vàng da gà & săn mặt khoai tây', durationLabel: '7 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '165°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Áp chảo vàng mặt' },
              timers: [{ label: 'Áp chảo gà 5p', seconds: 300 }],
              instructions: [
                `Làm nóng 1 thìa dầu ở mức 6, áp chảo ${formatQty(220*n)}g gà 4 phút cho vàng đều mặt da, thả hành tím nguyên củ và khoai tây vào đảo săn thêm 2 phút.`
              ],
              warning: 'Đảo khoai tây săn mặt giúp khi hầm khoai không bị vỡ nát.'
            },
            {
              id: 2, shortName: 'Hầm tiêu xanh', title: 'Hầm gà mềm thơm cùng tiêu xanh & cà rốt', durationLabel: '22 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '105°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Hầm liu riu' },
              timers: [{ label: 'Hầm gà 20p', seconds: 1200 }],
              instructions: [
                `Đổ ${formatQty(350*n)}ml nước dừa tươi, thả cà rốt và các nhánh tiêu xanh vào nồi, đun sôi hớt bọt rồi hạ mức 3 đậy nắp hầm 20 phút.`,
                `Nêm lại dầu hào, hạt nêm, chút muối cho vừa đậm đà. Tắt bếp rắc ngò rí, dọn nóng chấm bánh mì giòn.`
              ],
              warning: 'Có thể thêm 1 thìa bột năng hòa nước nếu thích nước sốt sánh đặc hơn.'
            }
          ]
        },
        {
          id: 'chan-gio-ham-nam-dong-co-1-noi',
          kcal: 680,
          costVnd: 58000,
          title: 'Chân Giò Hầm Nấm Đông Cô Táo Đỏ 1 Nồi',
          shortTitle: 'Chân Giò Hầm Nấm',
          category: 'soup',
          timeMin: 45,
          difficulty: 'Trung bình',
          flavor: 'Ngọt thanh bổ dưỡng mềm rục',
          hasSpiceControl: false,
          image: './images/chan-gio-ham-nam-dong-co-1-noi.webp',
          requiredPantry: ['pork', 'mushroom'],
          optionalPantry: [],
          heroDesc: 'Chân giò khoanh hầm mềm mượt tan da, nước dùng trong ngọt quyện hương nấm đông cô, táo đỏ và kỷ tử — món canh bổ dưỡng cực đẹp cho mâm cỗ cuối tuần.',
          onePotLogic: '<strong>Chần sạch chân giò với gừng rượu, đổ bỏ nước</strong> → <strong>Hầm chân giò lửa nhỏ 30 phút</strong> → <strong>Thả nấm đông cô, táo đỏ, kỷ tử nấu thêm 10 phút</strong>.',
          goldenTip: 'Giữ lại phần nước ngâm nấm đông cô (lọc bỏ cặn đáy) đổ vào nồi hầm sẽ giúp nước canh thơm ngọt sâu gấp đôi. (Lưu ý: chặt chân giò miếng nhỏ 3–4cm để mềm trong 30p; nếu để khoanh lớn cần hầm 45–50p).',
          ingredientGroups: [
            {
              group: 'Chân giò & Nấm', icon: 'beef',
              items: [
                { id: 'cjh_pork', name: 'Chân giò heo chặt khoanh vừa ăn (rửa sạch)', baseQty: 260, unit: 'g', badge: 'Bắt buộc', note: 'Chọn chân giò trước nhiều gân nạc, ít ngấy.' },
                { id: 'cjh_mush', name: 'Nấm đông cô khô (ngâm nở, cắt chân, khứa chữ thập)', baseQty: 30, unit: 'g', badge: 'Bắt buộc', note: 'Khứa hoa trên mũ nấm rất đẹp mắt khi đãi khách.' }
              ]
            },
            {
              group: 'Thảo mộc bổ dưỡng', icon: 'flame',
              items: [
                { id: 'cjh_juj', name: 'Táo đỏ khô (4 quả) + Kỷ tử (1 thìa cà phê) + 3 lát gừng', baseQty: 25, unit: 'g', badge: 'Bắt buộc', note: 'Kỷ tử chỉ thả 3 phút cuối để không bị chua nước.' },
                { id: 'cjh_sea', name: 'Muối hạt + hạt nêm + hành ngò', baseQty: 1, unit: 'muỗng cà phê', badge: 'Bắt buộc', note: 'Nêm thanh nhẹ để giữ vị ngọt tự nhiên.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Chần sạch & hầm giò', title: 'Chần sạch chân giò & hầm mềm lửa nhỏ', durationLabel: '33 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '100°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Hầm mềm nước trong' },
              timers: [{ label: 'Hầm chân giò 28p', seconds: 1680 }],
              instructions: [
                `Chần sôi ${formatQty(260*n)}g chân giò với 2 lát gừng trong 4 phút, xả sạch bọt rồi cho lại vào nồi sạch cùng ${formatQty(750*n)}ml nước lọc và chút muối.`,
                `Đun sôi mức 8, hớt sạch bọt rồi hạ ngay mức 3 đậy nắp hầm liu riu 28 phút cho chân giò mềm dẻo.`
              ],
              warning: 'Hầm lửa nhỏ mức 3 giúp nước canh trong veo, không bị đục mỡ.'
            },
            {
              id: 2, shortName: 'Thả nấm & táo đỏ', title: 'Nấu thấm nấm đông cô, táo đỏ & kỷ tử', durationLabel: '12 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '100°C', ledCount: 4, isOffHighlight: false, color: '#EA580C', tag: 'Sôi nhẹ dậy thơm' },
              timers: [{ label: 'Nấu nấm 10p', seconds: 600 }],
              instructions: [
                `Cho nấm đông cô và táo đỏ vào nấu thêm 10 phút cho nấm chín mềm tiết hương thơm.`,
                `Thả kỷ tử vào nấu thêm 2 phút, nêm lại vừa ăn rồi tắt bếp, rắc hành ngò múc nóng.`
              ],
              warning: 'Không nấu kỷ tử quá lâu làm nước bị sẫm màu và hơi chua.'
            }
          ]
        },
        {
          id: 'lau-rieu-cua-bap-bo-1-noi',
          kcal: 560,
          costVnd: 62000,
          title: 'Lẩu Riêu Cua Bắp Bò Đậu Hũ 1 Nồi',
          shortTitle: 'Lẩu Riêu Cua Bắp Bò',
          category: 'soup',
          timeMin: 26,
          difficulty: 'Dễ',
          flavor: 'Chua dịu thơm gạch cua ngọt bò',
          hasSpiceControl: false,
          image: './images/lau-rieu-cua-bap-bo-1-noi.webp',
          requiredPantry: ['meat', 'tomato', 'tofu'],
          optionalPantry: ['noodle', 'veggies'],
          heroDesc: 'Nồi lẩu riêu cua đỏ cam dậy mùi giấm bỗng và hành phi, gạch cua nổi tảng béo thơm, đậu hũ chiên giòn và bắp bò hoa thái mỏng nhúng tới đâu ngọt tới đó.',
          onePotLogic: '<strong>Phi hành tím &amp; xào cà chua múc riêng</strong> → <strong>Đun nước cua lửa nhỏ cho đóng tảng riêu</strong> → <strong>Đặt giữa bàn nhúng bắp bò &amp; rau ở mức 4</strong>.',
          goldenTip: 'Hạ bếp về mức 4 ngay khi nước cua sắp sôi và không khuấy mạnh tay để riêu cua đóng tảng dày đẹp; thả cà chua xào vào góc nồi để nước lẩu vừa đẹp màu vừa trong.',
          ingredientGroups: [
            {
              group: 'Riêu cua, Bắp bò & Đậu hũ', icon: 'beef',
              items: [
                { id: 'lrc_beef', name: 'Bắp bò hoa thái lát mỏng (ướp chút dầu ăn và gừng)', baseQty: 180, unit: 'g', badge: 'Bắt buộc', note: 'Nhúng tái 15 giây ăn mềm giòn sần sật.' },
                { id: 'lrc_crab', name: 'Riêu cua đồng xay lọc nước (hoặc riêu cua hũ + 1 trứng)', baseQty: 150, unit: 'g', badge: 'Bắt buộc', note: 'Giúp nồi lẩu có lớp riêu dày béo.' },
                { id: 'lrc_tofu', name: 'Đậu hũ chiên vàng cắt miếng + 2 quả cà chua bổ múi', baseQty: 120, unit: 'g', badge: 'Bắt buộc', note: 'Ăn kèm rau muống chẻ, hoa chuối và bún tươi.' }
              ]
            },
            {
              group: 'Gia vị chua thanh', icon: 'flame',
              items: [
                { id: 'lrc_vin', name: 'Giấm bỗng (3 thìa canh) + hành phi thơm + nước mắm, hạt nêm', baseQty: 3, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Giấm bỗng tạo hương vị lẩu riêu chuẩn Hà Nội.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào cà & đóng riêu', title: 'Xào màu cà chua & đun nhỏ lửa tạo tảng riêu cua', durationLabel: '14 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '100°C', ledCount: 4, isOffHighlight: false, color: '#EA580C', tag: 'Sôi nhẹ đóng riêu' },
              timers: [{ label: 'Nấu riêu 10p', seconds: 600 }],
              instructions: [
                `Xào thơm cà chua với hành tím trong 3 phút rồi múc riêng. Đổ ${formatQty(750*n)}ml nước lọc cua vào nồi, đun mức 6 đến khi riêu nổi thì hạ ngay mức 4, không khuấy.`,
                `Trút nhẹ cà chua, đậu hũ chiên và giấm bỗng vào góc nồi, nêm mắm muối đường vừa chua thanh đậm đà, rắc hành phi lên mặt.`
              ],
              warning: 'Không đun sôi trào mạnh kẻo vỡ tảng riêu cua.'
            },
            {
              id: 2, shortName: 'Nhúng bắp bò tại bàn', title: 'Giữ sôi lăn tăn nhúng bắp bò & rau sống', durationLabel: '10 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#E8961E', tag: 'Giữ sôi lẩu' },
              timers: [{ label: 'Giữ nóng & nhúng 10p', seconds: 600 }],
              instructions: [
                `Giữ bếp từ ở mức 4, lần lượt nhúng ${formatQty(180*n)}g bắp bò thái mỏng và rau muống, hoa chuối, ăn nóng cùng bún tươi và muối tiêu chanh ớt.`
              ],
              warning: 'Chỉ nhúng bắp bò vừa tái hồng để thịt giữ độ giòn ngọt.'
            }
          ]
        },
        {
          id: 'bo-nhung-giam-nuoc-dua-1-noi',
          kcal: 520,
          costVnd: 64000,
          title: 'Bò Nhúng Giấm Nước Dừa 1 Nồi Cuốn Bánh Tráng',
          shortTitle: 'Bò Nhúng Giấm',
          category: 'soup',
          timeMin: 18,
          difficulty: 'Rất dễ',
          flavor: 'Chua ngọt thanh mát không ngấy',
          hasSpiceControl: false,
          image: './images/bo-nhung-giam-nuoc-dua-1-noi.webp',
          requiredPantry: ['meat'],
          optionalPantry: ['veggies', 'noodle'],
          heroDesc: 'Nước nhúng chua ngọt thanh dịu từ nước dừa tươi, giấm gạo, sả thơm và dứa (thơm), nhúng lát thịt bò mềm ngọt cuốn bánh tráng rau sống chấm mắm nêm — đãi khách cực nhàn.',
          onePotLogic: '<strong>Phi thơm sả hành tây ngay trong nồi</strong> → <strong>Đổ nước dừa tươi + giấm gạo + dứa đun sôi</strong> → <strong>Đặt giữa bàn nhúng bò ở mức 3</strong>.',
          goldenTip: 'Thái thịt bò thật mỏng ngang thớ và ướp 1 thìa dầu ăn trước khi bày ra đĩa giúp thịt bò nhúng tái mềm tan, không bị dai hay dính vào nhau.',
          ingredientGroups: [
            {
              group: 'Thịt bò & Cuốn kèm', icon: 'beef',
              items: [
                { id: 'bng_beef', name: 'Thăn bò (hoặc bắp hoa bò) thái lát thật mỏng', baseQty: 200, unit: 'g', badge: 'Bắt buộc', note: 'Trộn 1 thìa dầu ăn và vài lát hành tây.' },
                { id: 'bng_wrap', name: 'Bánh tráng mỏng + rau sống, dưa leo, khế chua, bún tươi', baseQty: 1, unit: 'phần', badge: 'Bắt buộc', note: 'Chấm kèm mắm nêm pha dứa băm là đúng điệu.' }
              ]
            },
            {
              group: 'Nước nhúng giấm dừa', icon: 'flame',
              items: [
                { id: 'bng_coco', name: 'Nước dừa tươi (400ml) + 200ml nước lọc + 3 thìa canh giấm gạo', baseQty: 600, unit: 'ml', badge: 'Bắt buộc', note: 'Điều chỉnh giấm và đường phèn cho chua ngọt dịu.' },
                { id: 'bng_aro', name: '2 cây sả đập dập + 1/4 trái thơm (dứa) cắt lát + 1/2 củ hành tây', baseQty: 1, unit: 'bộ', badge: 'Bắt buộc', note: 'Dứa giúp nước dùng thơm ngọt tự nhiên.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Nấu nước giấm dừa', title: 'Phi thơm sả & đun nước dừa giấm gạo thanh ngọt', durationLabel: '10 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '100°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Đun sôi dậy mùi' },
              timers: [{ label: 'Đun nước nhúng 7p', seconds: 420 }],
              instructions: [
                `Phi sơ sả đập dập với 1/2 thìa dầu ở mức 5, đổ ${formatQty(400*n)}ml nước dừa tươi, ${formatQty(200*n)}ml nước lọc, dứa lát và hành tây vào đun sôi 6 phút.`,
                `Nêm 3 thìa giấm gạo, 1 thìa đường phèn và 1/2 thìa muối cho vị chua ngọt thanh nhẹ.`
              ],
              warning: 'Nếm thử nước nhúng sao cho hơi đậm chua ngọt một chút để nhúng bò vừa vị.'
            },
            {
              id: 2, shortName: 'Nhúng bò tại bàn', title: 'Giữ sôi lăn tăn nhúng thịt bò mềm ngọt', durationLabel: '8 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Giữ sôi nhẹ' },
              timers: [{ label: 'Nhúng bò tại bàn 8p', seconds: 480 }],
              instructions: [
                `Hạ bếp từ về mức 3 giữ sôi lăn tăn, gắp từng lát thịt bò nhúng 10–15 giây vừa chuyển hồng tái rồi cuốn cùng bánh tráng, bún, rau sống chấm mắm nêm.`
              ],
              warning: 'Không nhúng thịt bò quá lâu kẻo thịt bị chín kỹ và dai.'
            }
          ]
        },
        {
          id: 'bach-tuoc-xao-sa-te-1-noi',
          kcal: 390,
          costVnd: 58000,
          title: 'Bạch Tuộc Xào Sa Tế Rau Cần Giòn Sần Sật 1 Nồi',
          shortTitle: 'Bạch Tuộc Xào Sa Tế',
          category: 'home',
          timeMin: 12,
          difficulty: 'Dễ',
          flavor: 'Cay nồng giòn sần sật',
          hasSpiceControl: true,
          image: './images/bach-tuoc-xao-sa-te-1-noi.webp',
          requiredPantry: ['squid', 'veggies'],
          optionalPantry: [],
          heroDesc: 'Bạch tuộc baby giòn sần sật không hề ra nước hay dai, thấm đẫm sốt sa tế sả ớt đỏ óng, xào lửa lớn cùng cần tây và hành tây giòn ngọt.',
          onePotLogic: '<strong>Chần nhanh bạch tuộc 45 giây cho săn rồi vớt ráo</strong> → <strong>Phi sả tỏi &amp; sa tế lửa lớn</strong> → <strong>Xào tốc độ cao bạch tuộc &amp; rau cần trong 2 phút</strong>.',
          goldenTip: 'Chần sơ bạch tuộc trong nước sôi có vài lát gừng đúng 45 giây rồi ngâm nước lạnh giúp bạch tuộc giòn sần sật và khi xào không bị chảy nước lõng bõng.',
          ingredientGroups: [
            {
              group: 'Bạch tuộc & Rau giòn', icon: 'fish',
              items: [
                { id: 'btst_oct', name: 'Bạch tuộc baby làm sạch (bỏ mắt, răng, bóp muối chanh)', baseQty: 220, unit: 'g', badge: 'Bắt buộc', note: 'Nếu con to thì cắt miếng vừa ăn.' },
                { id: 'btst_veg', name: 'Cần tây cắt khúc + Hành tây bổ múi + Ớt chuông đỏ', baseQty: 120, unit: 'g', badge: 'Bắt buộc', note: 'Tạo độ giòn thanh cân bằng vị cay.' }
              ]
            },
            {
              group: 'Sốt sa tế cay thơm', icon: 'flame',
              items: [
                { id: 'btst_sate', name: 'Sa tế tôm sả ớt (1,5 thìa canh) + 1 thìa dầu hào + 1/2 thìa đường', baseQty: 1.5, unit: 'muỗng canh', isSpice: true, badge: 'Bắt buộc', note: 'Trộn sẵn thành chén sốt để xào cực nhanh.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Chần giòn bạch tuộc', title: 'Chần nhanh bạch tuộc 45 giây cho giòn ráo', durationLabel: '4 phút',
              heat: { level: 'Mức 8', watt: '1600W', temp: '200°C', ledCount: 8, isOffHighlight: false, color: '#DC2626', tag: 'Đun sôi chần nhanh giữ giòn' },
              timers: [{ label: 'Chần bạch tuộc 45s', seconds: 45 }],
              instructions: [
                `Đun sôi nồi nước với 3 lát gừng ở mức 8, thả ${formatQty(220*n)}g bạch tuộc vào chần nhanh 45 giây rồi vớt ngay ra rổ để thật ráo, đổ bỏ nước và lau khô nồi.`
              ],
              warning: 'Không luộc lâu hơn 1 phút kẻo bạch tuộc bị dai.'
            },
            {
              id: 2, shortName: 'Xào sa tế lửa lớn', title: 'Xào tốc độ cao bạch tuộc & rau cần sa tế', durationLabel: '4 phút',
              heat: { level: 'Mức 7', watt: '1600W', temp: '185°C', ledCount: 7, isOffHighlight: false, color: '#EA580C', tag: 'Xào lửa lớn giòn' },
              timers: [{ label: 'Xào nhanh 2p', seconds: 120 }],
              instructions: [
                `Làm nóng 1 thìa dầu ở mức 7, phi thơm tỏi băm và chén sốt sa tế, trút bạch tuộc vào đảo nhanh tay 1 phút.`,
                `Cho cần tây, hành tây, ớt chuông vào đảo thêm 1 phút cho rau vừa chín giòn rồi tắt bếp múc ngay ra đĩa.`
              ],
              warning: 'Xào nhanh trên lửa lớn để rau xanh giòn và đĩa xào khô ráo bóng đẹp.'
            }
          ]
        },
        {
          id: 'com-chien-hai-san-trai-thom-1-noi',
          kcal: 610,
          costVnd: 54000,
          title: 'Cơm Chiên Hải Sản Thơm (Dứa) Hạt Điều 1 Nồi',
          shortTitle: 'Cơm Chiên Hải Sản Dứa',
          category: 'rice',
          timeMin: 14,
          difficulty: 'Dễ',
          flavor: 'Chua ngọt thơm lừng hạt tơi',
          hasSpiceControl: false,
          image: './images/com-chien-hai-san-trai-thom-1-noi.webp',
          requiredPantry: ['rice', 'shrimp', 'squid', 'egg'],
          optionalPantry: ['veggies'],
          heroDesc: 'Hạt cơm chiên vàng ươm tơi ráo quyện tôm mực giòn ngọt, miếng dứa tươi chua thanh, đậu Hà Lan và hạt điều rang bùi béo — cực hút mắt trên bàn tiệc.',
          onePotLogic: '<strong>Xào săn tôm mực &amp; dứa cắt hạt lựu rồi múc riêng</strong> → <strong>Chiên tơi cơm trộn trứng trong cùng chảo</strong> → <strong>Trút hải sản &amp; hạt điều đảo đều</strong>.',
          goldenTip: 'Trộn 1 lòng đỏ trứng gà và 1/4 thìa bột cà ri (hoặc bột nghệ) vào cơm nguội trước khi chiên giúp từng hạt cơm rời bóng vàng ươm cực đẹp mà không bị ướt.',
          ingredientGroups: [
            {
              group: 'Cơm & Hải sản', icon: 'utensils',
              items: [
                { id: 'cchs_rice', name: 'Cơm nguội hạt ráo (để tủ lạnh qua đêm càng tơi)', baseQty: 220, unit: 'g', badge: 'Bắt buộc', note: 'Trộn trước với 1 lòng đỏ trứng gà.' },
                { id: 'cchs_sea', name: 'Tôm tươi bóc vỏ (70g) + Mực cắt miếng (60g)', baseQty: 130, unit: 'g', badge: 'Bắt buộc', note: 'Thấm khô để xào không ra nước.' }
              ]
            },
            {
              group: 'Dứa & Topping', icon: 'flame',
              items: [
                { id: 'cchs_pin', name: 'Dứa (thơm) tươi cắt miếng vuông nhỏ (60g) + Đậu Hà Lan (30g)', baseQty: 90, unit: 'g', badge: 'Bắt buộc', note: 'Vị chua ngọt của dứa làm món cơm không hề ngán.' },
                { id: 'cchs_cas', name: 'Hạt điều rang (20g) + nước mắm ngon + 1/4 thìa bột cà ri + hành ngò', baseQty: 20, unit: 'g', badge: 'Nên có', note: 'Cho hạt điều lúc cuối để giữ độ giòn.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Xào hải sản & dứa', title: 'Xào săn tôm mực & dứa tươi rồi múc riêng', durationLabel: '4 phút',
              heat: { level: 'Mức 7', watt: '1500W', temp: '180°C', ledCount: 7, isOffHighlight: false, color: '#EA580C', tag: 'Xào nhanh khô ráo' },
              timers: [{ label: 'Xào hải sản 3p', seconds: 180 }],
              instructions: [
                `Làm nóng 1 thìa dầu ở mức 7, phi thơm tỏi băm, xào nhanh ${formatQty(130*n)}g tôm mực cùng đậu Hà Lan 2 phút rồi cho dứa vào đảo thêm 30 giây, múc riêng ra đĩa.`
              ],
              warning: 'Không xào dứa quá lâu sẽ làm dứa mềm nhũn và ra nước.'
            },
            {
              id: 2, shortName: 'Chiên cơm tơi vàng', title: 'Chiên cơm trứng tơi hạt & trộn hải sản hạt điều', durationLabel: '6 phút',
              heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#E8961E', tag: 'Đảo tơi hạt cơm' },
              timers: [{ label: 'Chiên cơm 5p', seconds: 300 }],
              instructions: [
                `Cho thêm 1 thìa dầu, trút ${formatQty(220*n)}g cơm đã trộn lòng đỏ trứng và bột cà ri vào đảo đều tay 4 phút ở mức 6 cho hạt cơm săn tơi nhảy lách tách.`,
                `Nêm nước mắm quanh thành chảo cho dậy mùi, trút đĩa tôm mực dứa và hạt điều rang vào đảo đều 1 phút rồi tắt bếp, rắc hành ngò.`
              ],
              warning: 'Đảo nhẹ tay để không làm nát hạt cơm.'
            }
          ]
        },

        // ============================================================
        // V7.4: +10 MÓN CHÈ & TRÁNG MIỆNG VIỆT 1 NỒI
        // ============================================================
        {
          id: 'che-dau-xanh-nha-dam-1-noi',
          kcal: 240,
          costVnd: 16000,
          title: 'Chè Đậu Xanh Nha Đam Lá Dứa Thanh Mát 1 Nồi',
          shortTitle: 'Chè Đậu Xanh Nha Đam',
          category: 'dessert',
          timeMin: 22,
          difficulty: 'Rất dễ',
          flavor: 'Ngọt thanh giải nhiệt mát lạnh',
          hasSpiceControl: false,
          image: './images/che-dau-xanh-nha-dam-1-noi.webp',
          requiredPantry: [],
          optionalPantry: [],
          heroDesc: 'Đậu xanh cà vỏ nở mềm bùi nguyên hạt, quyện nha đam giòn sần sật không đắng và hương lá dứa dịu mát — giải nhiệt cực đã cho cả nhà ngày nắng.',
          onePotLogic: '<strong>Nấu đậu xanh cùng bó lá dứa ở mức 3 cho nở mềm nguyên hạt</strong> → <strong>Hòa đường phèn tan ngọt thanh</strong> → <strong>Tắt bếp thả nha đam giòn mát</strong>.',
          goldenTip: 'Gọt thật sạch vỏ xanh nha đam, cắt hạt lựu, bóp muối chanh rửa sạch nhớt rồi chần nhanh 30 giây ngâm nước đá đường để nha đam giòn tan và hoàn toàn hết đắng.',
          ingredientGroups: [
            {
              group: 'Đậu xanh & Nha đam', icon: 'utensils',
              items: [
                { id: 'cdx_bean', name: 'Đậu xanh cà vỏ (ngâm nước ấm 1 tiếng)', baseQty: 80, unit: 'g', badge: 'Bắt buộc', note: 'Ngâm trước giúp đậu chín nở đẹp chỉ sau 15 phút.' },
                { id: 'cdx_aloe', name: 'Thịt nha đam cắt hạt lựu (đã sơ chế sạch nhớt)', baseQty: 80, unit: 'g', badge: 'Bắt buộc', note: 'Cho vào sau khi tắt bếp để giữ độ giòn.' }
              ]
            },
            {
              group: 'Đường phèn & Hương thơm', icon: 'flame',
              items: [
                { id: 'cdx_sug', name: 'Đường phèn (45g) + 2 lá dứa thắt nút + 1 nhúm muối nhỏ', baseQty: 45, unit: 'g', badge: 'Bắt buộc', note: 'Đường phèn giúp chè ngọt thanh không gắt cổ.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Nấu mềm đậu xanh', title: 'Ninh đậu xanh lá dứa nở mềm nguyên hạt', durationLabel: '16 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '100°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Ninh liu riu không nát' },
              timers: [{ label: 'Nấu đậu xanh 15p', seconds: 900 }],
              instructions: [
                `Cho ${formatQty(80*n)}g đậu xanh đã ngâm, 2 lá dứa và ${formatQty(550*n)}ml nước lọc vào nồi. Đun sôi mức 7, hớt bọt rồi hạ ngay mức 3 nấu 15 phút cho hạt đậu nở mềm mà không bị vỡ nát.`
              ],
              warning: 'Không khuấy mạnh tay khi đậu đang chín kẻo chè bị đục.'
            },
            {
              id: 2, shortName: 'Thêm đường & nha đam', title: 'Hòa đường phèn & thả nha đam giòn mát', durationLabel: '4 phút',
              heat: { level: 'Mức 2', watt: '400W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#EA580C', tag: 'Tan đường thanh dịu' },
              timers: [{ label: 'Hòa đường 3p', seconds: 180 }],
              instructions: [
                `Vớt bỏ lá dứa, cho ${formatQty(45*n)}g đường phèn và 1 nhúm nhỏ muối vào khuấy nhẹ 3 phút cho tan hoàn toàn.`,
                `Tắt bếp, thả ${formatQty(80*n)}g nha đam đã sơ chế vào đảo đều. Ăn ấm hoặc để mát tủ lạnh thêm đá viên đều tuyệt ngon.`
              ],
              warning: 'Không đun sôi nha đam quá lâu vì nha đam sẽ bị mềm nhũn mất độ giòn.'
            }
          ]
        },
        {
          id: 'che-hat-sen-long-nhan-1-noi',
          kcal: 230,
          costVnd: 26000,
          title: 'Chè Hạt Sen Long Nhãn Đường Phèn 1 Nồi',
          shortTitle: 'Chè Hạt Sen Long Nhãn',
          category: 'dessert',
          timeMin: 25,
          difficulty: 'Rất dễ',
          flavor: 'Ngọt thanh an thần dễ ngủ',
          hasSpiceControl: false,
          image: './images/che-hat-sen-long-nhan-1-noi.webp',
          requiredPantry: [],
          optionalPantry: [],
          heroDesc: 'Hạt sen bùi bở nguyên hạt quyện cùng cùi nhãn lồng giòn ngọt trong nước đường phèn trong vắt thoảng hương hoa nhài — món tráng miệng thanh tao cực tốt cho giấc ngủ.',
          onePotLogic: '<strong>Ninh mềm hạt sen tươi trong 15 phút</strong> → <strong>Hòa đường phèn ngọt thanh</strong> → <strong>Thả long nhãn vào đun sôi nhẹ 2 phút cho nở căng</strong>.',
          goldenTip: 'Chỉ cho đường phèn vào SAU KHI hạt sen đã ninh chín bở; nếu cho đường sớm hạt sen sẽ bị sượng cứng mãi không mềm.',
          ingredientGroups: [
            {
              group: 'Hạt sen & Long nhãn', icon: 'utensils',
              items: [
                { id: 'chsl_lot', name: 'Hạt sen tươi (đã bỏ sạch tim sen)', baseQty: 80, unit: 'g', badge: 'Bắt buộc', note: 'Nếu dùng hạt sen khô thì ngâm nước ấm 2 tiếng trước.' },
                { id: 'chsl_lon', name: 'Long nhãn khô (hoặc nhãn tươi bóc hạt)', baseQty: 35, unit: 'g', badge: 'Bắt buộc', note: 'Rửa nhanh long nhãn khô qua nước sạch.' }
              ]
            },
            {
              group: 'Nước đường phèn', icon: 'flame',
              items: [
                { id: 'chsl_sug', name: 'Đường phèn (45g) + 2 lá dứa (hoặc vài bông hoa nhài tươi)', baseQty: 45, unit: 'g', badge: 'Bắt buộc', note: 'Hoa nhài thả sau khi tắt bếp để nước không đắng.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Ninh bở hạt sen', title: 'Ninh hạt sen tươi chín bở nguyên hạt', durationLabel: '18 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '100°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Ninh lửa nhỏ' },
              timers: [{ label: 'Ninh hạt sen 16p', seconds: 960 }],
              instructions: [
                `Cho ${formatQty(80*n)}g hạt sen tươi và ${formatQty(550*n)}ml nước lọc vào nồi, đun sôi mức 7 rồi hạ mức 3 đậy nắp hờ ninh 16 phút đến khi bóp thử hạt sen thấy bở mềm nhưng vẫn nguyên hạt.`
              ],
              warning: 'Nhớ hớt bọt nhẹ để nước chè trong đẹp.'
            },
            {
              id: 2, shortName: 'Hòa đường & long nhãn', title: 'Hòa đường phèn & thả long nhãn thơm ngọt', durationLabel: '5 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '95°C', ledCount: 3, isOffHighlight: false, color: '#EA580C', tag: 'Sôi nhẹ thấm ngọt' },
              timers: [{ label: 'Nấu long nhãn 3p', seconds: 180 }],
              instructions: [
                `Cho ${formatQty(45*n)}g đường phèn vào khuấy nhẹ cho tan, thả ${formatQty(35*n)}g long nhãn vào đun sôi lăn tăn thêm 2 phút cho cùi nhãn nở căng ngọt.`,
                `Tắt bếp, để nguội bớt rồi thả hoa nhài (nếu có). Ướp lạnh ăn cực kỳ thanh mát.`
              ],
              warning: 'Không đun long nhãn quá lâu kẻo cùi nhãn bị mềm nhũn.'
            }
          ]
        },
        {
          id: 'che-chuoi-chung-bot-bang-1-noi',
          kcal: 340,
          costVnd: 18000,
          title: 'Chè Chuối Chưng Nước Cốt Dừa Bột Báng 1 Nồi',
          shortTitle: 'Chè Chuối Chưng',
          category: 'dessert',
          timeMin: 20,
          difficulty: 'Rất dễ',
          flavor: 'Béo thơm ngậy mùi cốt dừa',
          hasSpiceControl: false,
          image: './images/che-chuoi-chung-bot-bang-1-noi.webp',
          requiredPantry: [],
          optionalPantry: [],
          heroDesc: 'Chuối sứ chín dẻo ngọt ninh cùng nước cốt dừa béo ngậy, hạt bột báng trong dai, thoảng mùi lá dứa và đậu phộng mè rang bùi thơm — ăn nóng hay lạnh đều ngon.',
          onePotLogic: '<strong>Nấu bột báng trong veo cùng lá dứa trong nồi</strong> → <strong>Thả chuối ướp đường nấu chín dẻo</strong> → <strong>Rót nước cốt dừa sánh béo ở lửa nhỏ</strong>.',
          goldenTip: 'Ướp chuối cắt khoanh với 1 thìa đường và 1 nhúm muối 10 phút trước khi nấu giúp miếng chuối dẻo bóng, không bị nát và không chát.',
          ingredientGroups: [
            {
              group: 'Chuối sứ & Bột báng', icon: 'utensils',
              items: [
                { id: 'ccc_ban', name: 'Chuối sứ (chuối tây) chín vừa, cắt khoanh dày 1,5cm', baseQty: 2, unit: 'quả', badge: 'Bắt buộc', note: 'Ướp trước 10 phút với đường và xíu muối.' },
                { id: 'ccc_tap', name: 'Bột báng (ngâm nước ấm 15 phút)', baseQty: 25, unit: 'g', badge: 'Bắt buộc', note: 'Giúp chè có độ sánh và vui miệng.' }
              ]
            },
            {
              group: 'Cốt dừa & Topping', icon: 'flame',
              items: [
                { id: 'ccc_coco', name: 'Nước cốt dừa lon (150ml) + 40g đường + 2 lá dứa + 1/4 thìa muối', baseQty: 150, unit: 'ml', badge: 'Bắt buộc', note: 'Chút muối làm vị béo cốt dừa dậy hẳn lên.' },
                { id: 'ccc_pea', name: 'Đậu phộng rang giã dập + mè trắng rang thơm', baseQty: 15, unit: 'g', badge: 'Nên có', note: 'Rắc đầy mặt chén chè khi thưởng thức.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Nấu trong bột báng', title: 'Nấu bột báng trong veo cùng lá dứa', durationLabel: '10 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '100°C', ledCount: 4, isOffHighlight: false, color: '#EA580C', tag: 'Sôi nhẹ nở hạt' },
              timers: [{ label: 'Nấu bột báng 8p', seconds: 480 }],
              instructions: [
                `Đun sôi ${formatQty(300*n)}ml nước lọc với lá dứa, thả ${formatQty(25*n)}g bột báng đã ngâm vào nấu 8 phút ở mức 4 (khuấy đều đáy nồi) đến khi hạt bột báng chuyển trong veo.`
              ],
              warning: 'Khuấy đều để bột báng không lắng dính đáy nồi.'
            },
            {
              id: 2, shortName: 'Chưng chuối & cốt dừa', title: 'Nấu chuối dẻo ngọt & rót nước cốt dừa béo', durationLabel: '8 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '95°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Lửa nhỏ không tách dầu' },
              timers: [{ label: 'Chưng chuối 6p', seconds: 360 }],
              instructions: [
                `Cho ${formatQty(2*n)} quả chuối đã ướp đường vào nấu nhẹ 4 phút cho chuối chín mềm.`,
                `Hạ mức 3, rót ${formatQty(150*n)}ml nước cốt dừa và chút muối vào khuấy nhẹ 2 phút cho vừa sôi lăn tăn thì tắt bếp. Múc ra chén rắc đậu phộng và mè rang.`
              ],
              warning: 'Không đun sôi bùng sau khi đổ cốt dừa kẻo cốt dừa bị tách dầu mất ngon.'
            }
          ]
        },
        {
          id: 'che-duong-nhan-tuyet-yen-1-noi',
          kcal: 195,
          costVnd: 28000,
          title: 'Chè Dưỡng Nhan Tuyết Yến Táo Đỏ 1 Nồi',
          shortTitle: 'Chè Dưỡng Nhan',
          category: 'dessert',
          timeMin: 20,
          difficulty: 'Rất dễ',
          flavor: 'Thanh mát đẹp da ít ngọt',
          hasSpiceControl: false,
          image: './images/che-duong-nhan-tuyet-yen-1-noi.webp',
          requiredPantry: [],
          optionalPantry: [],
          heroDesc: 'Món chè "chân ái" của chị em: nhựa đào dẻo trong, tuyết yến sợi mượt, táo đỏ, hạt sen, kỷ tử và hạt chia trong nước đường phèn thanh dịu — ít calo, mát lành đẹp da.',
          onePotLogic: '<strong>Nấu hạt sen &amp; táo đỏ trước cho mềm ngọt</strong> → <strong>Hòa đường phèn &amp; thả nhựa đào, tuyết yến</strong> → <strong>Tắt bếp thả kỷ tử &amp; hạt chia</strong>.',
          goldenTip: 'Tuyệt đối chỉ nấu tuyết yến ở lửa nhỏ đúng 3 phút cuối rồi tắt bếp; đun lâu tuyết yến sẽ tan chảy hết thành nước thay vì giữ dạng sợi trong mượt.',
          ingredientGroups: [
            {
              group: 'Set nguyên liệu dưỡng nhan', icon: 'utensils',
              items: [
                { id: 'cdn_gum', name: 'Nhựa đào + Tuyết yến (đã ngâm nở qua đêm, nhặt sạch tạp chất)', baseQty: 40, unit: 'g', badge: 'Bắt buộc', note: 'Chỉ cần 5g khô mỗi loại là nở đầy 1 chén lớn.' },
                { id: 'cdn_juj', name: 'Táo đỏ cắt lát (4 quả) + Hạt sen tươi (30g) + Kỷ tử (1 thìa) + Hạt chia', baseQty: 50, unit: 'g', badge: 'Bắt buộc', note: 'Có thể mua set dưỡng nhan đóng gói sẵn rất tiện.' }
              ]
            },
            {
              group: 'Đường phèn thanh nhẹ', icon: 'flame',
              items: [
                { id: 'cdn_sug', name: 'Đường phèn (40g) + 2 lá dứa thắt nút', baseQty: 40, unit: 'g', badge: 'Bắt buộc', note: 'Chè dưỡng nhan nấu ngọt thanh nhẹ mới dễ uống.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Nấu sen & táo đỏ', title: 'Nấu mềm hạt sen, táo đỏ cùng lá dứa', durationLabel: '14 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '100°C', ledCount: 4, isOffHighlight: false, color: '#EA580C', tag: 'Sôi nhẹ lấy ngọt' },
              timers: [{ label: 'Nấu sen táo 12p', seconds: 720 }],
              instructions: [
                `Cho ${formatQty(550*n)}ml nước lọc, hạt sen, táo đỏ cắt lát và lá dứa vào nấu sôi ở mức 6 rồi hạ mức 4 nấu 12 phút cho hạt sen mềm bùi.`
              ],
              warning: 'Vớt lá dứa ra sau 10 phút để nước chè trong và thơm dịu.'
            },
            {
              id: 2, shortName: 'Thả nhựa đào & tuyết yến', title: 'Hòa đường phèn, thả tuyết yến & hạt chia', durationLabel: '5 phút',
              heat: { level: 'Mức 2', watt: '400W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#E8961E', tag: 'Lửa thật nhỏ' },
              timers: [{ label: 'Nấu tuyết yến 3p', seconds: 180 }],
              instructions: [
                `Hạ mức 2, cho ${formatQty(40*n)}g đường phèn vào khuấy tan rồi thả nhựa đào và tuyết yến vào nấu liu riu đúng 3 phút.`,
                `Tắt bếp, thả kỷ tử và hạt chia vào khuấy nhẹ. Để nguội cất ngăn mát tủ lạnh uống cực kỳ sảng khoái.`
              ],
              warning: 'Không đun sôi mạnh sau khi thả tuyết yến kẻo mất sợi giòn mượt.'
            }
          ]
        },
        {
          id: 'che-troi-nuoc-gung-nong-1-noi',
          kcal: 360,
          costVnd: 20000,
          title: 'Chè Trôi Nước Gừng Nóng Mè Rang 1 Nồi',
          shortTitle: 'Chè Trôi Nước Gừng',
          category: 'dessert',
          timeMin: 20,
          difficulty: 'Trung bình',
          flavor: 'Dẻo bùi cay ấm mùi gừng',
          hasSpiceControl: false,
          image: './images/che-troi-nuoc-gung-nong-1-noi.webp',
          requiredPantry: [],
          optionalPantry: [],
          heroDesc: 'Viên bánh trôi bột nếp dẻo mềm bọc nhân đậu xanh béo bùi, nổi trong nước đường thốt nốt gừng nóng hổi, rưới cốt dừa và mè rang — ấm sực ngày se lạnh.',
          onePotLogic: '<strong>Luộc nổi viên trôi nước rồi vớt ra chén nước nguội</strong> → <strong>Đổ bỏ nước luộc, nấu nước đường gừng ngay trong nồi</strong> → <strong>Thả viên bánh vào rim thấm 3 phút</strong>.',
          goldenTip: 'Nhồi bột nếp bằng nước ấm khoảng 50°C giúp vỏ bánh dẻo mịn, dễ nặn không bị nứt và để nguội vẫn mềm ngon.',
          ingredientGroups: [
            {
              group: 'Vỏ nếp & Nhân đậu xanh', icon: 'utensils',
              items: [
                { id: 'ctn_flr', name: 'Bột nếp (100g) nhồi nước ấm (hoặc viên trôi nước làm sẵn)', baseQty: 100, unit: 'g', badge: 'Bắt buộc', note: 'Nặn thành 3–4 viên lớn và vài viên ỷ nhỏ.' },
                { id: 'ctn_bean', name: 'Nhân đậu xanh hấp chín sên ngọt với chút dừa nạo', baseQty: 50, unit: 'g', badge: 'Bắt buộc', note: 'Vo viên tròn nhỏ hơn vỏ bột.' }
              ]
            },
            {
              group: 'Nước đường gừng & Cốt dừa', icon: 'flame',
              items: [
                { id: 'ctn_sug', name: 'Đường thốt nốt / đường nâu (60g) + 1 nhánh gừng thái sợi + lá dứa', baseQty: 60, unit: 'g', badge: 'Bắt buộc', note: 'Đường thốt nốt tạo màu hổ phách rất thơm.' },
                { id: 'ctn_coco', name: 'Nước cốt dừa rưới mặt (2 thìa canh) + mè trắng rang', baseQty: 2, unit: 'muỗng canh', badge: 'Nên có', note: 'Rưới lúc nóng cực kỳ hấp dẫn.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Luộc nổi viên bánh', title: 'Luộc chín viên bánh trôi & vớt ngâm nước nguội', durationLabel: '8 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '100°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Sôi vừa không vỡ' },
              timers: [{ label: 'Luộc bánh 5p', seconds: 300 }],
              instructions: [
                `Đun sôi nước ở mức 6, thả các viên bánh trôi vào luộc ở mức 5. Khi bánh nổi hết lên mặt nước, nấu thêm 2 phút rồi vớt ra thả ngay vào tô nước lọc nguội để bánh không dính nhau.`
              ],
              warning: 'Không luộc nước sôi sùng sục quá mạnh kẻo rách vỏ bánh.'
            },
            {
              id: 2, shortName: 'Nấu nước đường gừng', title: 'Nấu nước đường thốt nốt gừng & rim thấm bánh', durationLabel: '8 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '95°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Rim thấm đường gừng' },
              timers: [{ label: 'Rim bánh 4p', seconds: 240 }],
              instructions: [
                `Đổ bỏ nước luộc, cho ${formatQty(300*n)}ml nước mới, ${formatQty(60*n)}g đường thốt nốt, gừng sợi và lá dứa vào đun sôi tan đường.`,
                `Hạ mức 3, vớt bánh trôi thả vào nồi nước đường nấu liu riu 4 phút cho bánh thấm vị gừng ngọt ấm. Múc ra chén rưới cốt dừa và rắc mè rang.`
              ],
              warning: 'Nếu thích ăn cay ấm rõ vị, đập dập thêm 1 lát gừng thả vào nước đường.'
            }
          ]
        },
        {
          id: 'che-bap-nuoc-cot-dua-1-noi',
          kcal: 290,
          costVnd: 16000,
          title: 'Chè Bắp (Ngô Nếp) Lá Dứa Nước Cốt Dừa 1 Nồi',
          shortTitle: 'Chè Bắp Cốt Dừa',
          category: 'dessert',
          timeMin: 20,
          difficulty: 'Rất dễ',
          flavor: 'Dẻo ngọt thơm nức mùi bắp',
          hasSpiceControl: false,
          image: './images/che-bap-nuoc-cot-dua-1-noi.webp',
          requiredPantry: [],
          optionalPantry: [],
          heroDesc: 'Bắp nếp bào mỏng nấu sánh trong mượt mà thơm lừng lá dứa, rưới nước cốt dừa béo mặn nhẹ và mè rang — món chè quê nhà ai ăn cũng thấy thân thương.',
          onePotLogic: '<strong>Luộc lõi bắp với lá dứa lấy nước ngọt thơm</strong> → <strong>Vớt lõi, nấu bắp bào mềm dẻo + đường</strong> → <strong>Xuống bột năng tạo sánh &amp; rưới cốt dừa</strong>.',
          goldenTip: 'Đừng vứt cùi (lõi) bắp! Luộc cùi bắp 8 phút trước khi nấu hạt bắp sẽ cho nước chè ngọt lịm và thơm đậm mùi bắp tươi gấp đôi.',
          ingredientGroups: [
            {
              group: 'Bắp nếp & Tạo sánh', icon: 'utensils',
              items: [
                { id: 'cb_corn', name: 'Bắp nếp tươi (1,5 trái) bào mỏng hạt, giữ lại cùi bắp', baseQty: 180, unit: 'g', badge: 'Bắt buộc', note: 'Bắp nếp non dẻo và thơm hơn bắp Mỹ.' },
                { id: 'cb_st', name: 'Bột năng (hoặc bột sắn dây) hòa tan với 3 thìa nước lạnh', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Tạo độ sánh bóng đẹp mắt.' }
              ]
            },
            {
              group: 'Đường & Cốt dừa', icon: 'flame',
              items: [
                { id: 'cb_sug', name: 'Đường cát/đường phèn (50g) + 2 lá dứa + 1 nhúm muối', baseQty: 50, unit: 'g', badge: 'Bắt buộc', note: 'Vị ngọt dịu quyện bắp.' },
                { id: 'cb_coco', name: 'Nước cốt dừa béo (3 thìa canh) + mè trắng rang', baseQty: 3, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Rưới lên mặt chén chè khi ăn.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Luộc cùi & nấu bắp', title: 'Lấy nước ngọt từ cùi bắp & nấu mềm hạt bắp', durationLabel: '15 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '100°C', ledCount: 4, isOffHighlight: false, color: '#EA580C', tag: 'Sôi nhẹ lấy ngọt' },
              timers: [{ label: 'Luộc cùi 7p', seconds: 420 }, { label: 'Nấu hạt bắp 7p', seconds: 420 }],
              instructions: [
                `Cho cùi bắp, lá dứa và ${formatQty(480*n)}ml nước lọc vào luộc sôi 7 phút rồi vớt bỏ cùi bắp và lá dứa.`,
                `Trút ${formatQty(180*n)}g hạt bắp bào vào nấu tiếp 7 phút ở mức 4 cho bắp chín mềm dẻo.`
              ],
              warning: 'Khuấy nhẹ để hạt bắp không bén đáy nồi.'
            },
            {
              id: 2, shortName: 'Tạo sánh & rưới dừa', title: 'Hòa đường, xuống bột năng sánh bóng', durationLabel: '4 phút',
              heat: { level: 'Mức 2', watt: '400W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#E8961E', tag: 'Lửa nhỏ tạo sánh' },
              timers: [{ label: 'Nấu sánh 3p', seconds: 180 }],
              instructions: [
                `Hạ mức 2, cho ${formatQty(50*n)}g đường và chút muối khuấy tan. Rót từ từ nước bột năng vào khuấy đều tay đến khi chè sánh trong mượt mà thì tắt bếp.`,
                `Múc chè ra chén, rưới nước cốt dừa béo và rắc mè rang lên trên.`
              ],
              warning: 'Khuấy đều tay khi rót bột năng để chè mượt không bị vón cục.'
            }
          ]
        },
        {
          id: 'che-dau-den-nuoc-cot-dua-1-noi',
          kcal: 310,
          costVnd: 18000,
          title: 'Chè Đậu Đen Bột Lọc Nước Cốt Dừa 1 Nồi',
          shortTitle: 'Chè Đậu Đen Cốt Dừa',
          category: 'dessert',
          timeMin: 35,
          difficulty: 'Dễ',
          flavor: 'Bùi thơm ngọt mát truyền thống',
          hasSpiceControl: false,
          image: './images/che-dau-den-nuoc-cot-dua-1-noi.webp',
          requiredPantry: [],
          optionalPantry: [],
          heroDesc: 'Hạt đậu đen xanh lòng ninh nhừ bùi tan nhưng vẫn còn nguyên hạt, thấm đường đậm đà, ăn cùng trân châu bột lọc dai giòn, cốt dừa và dừa nạo sợi.',
          onePotLogic: '<strong>Ninh mềm đậu đen đã ngâm ở mức 3</strong> → <strong>Sên nhanh hạt đậu với đường cho thấm đậm</strong> → <strong>Đổ lại nước đậu nấu sôi cùng bột lọc</strong>.',
          goldenTip: 'Ngâm đậu đen với nước ấm pha 1/4 thìa baking soda (hoặc ngâm qua đêm) giúp đậu chín nhừ siêu nhanh trên bếp từ mà không tốn điện. (Chuẩn bị trước: ngâm đậu đen 6–8 tiếng hoặc qua đêm để ninh 22p mềm bở không bị sượng).',
          ingredientGroups: [
            {
              group: 'Đậu đen & Trân châu', icon: 'utensils',
              items: [
                { id: 'cdd_bean', name: 'Đậu đen xanh lòng (ngâm nở 4 tiếng hoặc qua đêm)', baseQty: 90, unit: 'g', badge: 'Bắt buộc', note: 'Đậu xanh lòng thơm và bùi hơn đậu trắng lòng.' },
                { id: 'cdd_pear', name: 'Trân châu bột lọc (hoặc bột báng)', baseQty: 30, unit: 'g', badge: 'Nên có', note: 'Tăng độ dai vui miệng.' }
              ]
            },
            {
              group: 'Đường & Cốt dừa', icon: 'flame',
              items: [
                { id: 'cdd_sug', name: 'Đường cát/đường nâu (60g) + 1/4 thìa muối + chút vani (tùy chọn)', baseQty: 60, unit: 'g', badge: 'Bắt buộc', note: 'Đường nâu làm chè thơm hơn.' },
                { id: 'cdd_coco', name: 'Nước cốt dừa (3 thìa canh) + dừa nạo sợi (hoặc đậu phộng)', baseQty: 3, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Thêm đá bào ăn mùa hè hết ý.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Ninh nhừ đậu đen', title: 'Ninh đậu đen chín bùi nguyên hạt', durationLabel: '25 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '100°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Ninh mềm lửa nhỏ' },
              timers: [{ label: 'Ninh đậu đen 22p', seconds: 1320 }],
              instructions: [
                `Cho ${formatQty(90*n)}g đậu đen đã ngâm và ${formatQty(650*n)}ml nước lọc cùng xíu muối vào nồi. Đun sôi mức 8 rồi hạ mức 3 đậy nắp ninh 22 phút cho hạt đậu bóp nhẹ là mềm tan.`
              ],
              warning: 'Chỉ cho đường khi đậu đã thật mềm để đậu không bị sượng.'
            },
            {
              id: 2, shortName: 'Thấm đường & hoàn thiện', title: 'Nấu thấm đường cùng bột lọc & thưởng thức', durationLabel: '8 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '95°C', ledCount: 3, isOffHighlight: false, color: '#EA580C', tag: 'Sôi nhẹ thấm ngọt' },
              timers: [{ label: 'Nấu thấm 6p', seconds: 360 }],
              instructions: [
                `Cho ${formatQty(60*n)}g đường và trân châu bột lọc (đã luộc mềm hoặc bột báng) vào nồi đậu đen, nấu lửa nhỏ thêm 6 phút cho hạt đậu thấm ngọt đậm đà.`,
                `Tắt bếp, múc ra ly/chén rưới nước cốt dừa béo, dừa nạo sợi và thêm đá nếu thích ăn lạnh.`
              ],
              warning: 'Chè đậu đen ăn kèm đá nên nấu ngọt nhỉnh hơn một chút.'
            }
          ]
        },
        {
          id: 'tao-pho-duong-hoa-nhai-1-noi',
          kcal: 185,
          costVnd: 15000,
          title: 'Tào Phớ (Đậu Hũ) Nước Đường Gừng Hoa Nhài 1 Nồi',
          shortTitle: 'Tào Phớ Hoa Nhài',
          category: 'dessert',
          timeMin: 14,
          difficulty: 'Rất dễ',
          flavor: 'Mịn tan thơm gừng hoa nhài',
          hasSpiceControl: false,
          image: './images/tao-pho-duong-hoa-nhai-1-noi.webp',
          requiredPantry: ['milk'],
          optionalPantry: [],
          heroDesc: 'Tào phớ trắng mịn mướt làm siêu tốc từ sữa đậu nành và lá gelatin/bột rau câu dẻo trong 1 nồi, chan nước đường gừng vàng óng thơm dịu mùi hoa nhài.',
          onePotLogic: '<strong>Đun ấm sữa đậu nành hòa tan gelatin/rau câu rồi đổ ra tô để đông</strong> → <strong>Rửa nhanh nồi nấu nước đường gừng hoa nhài</strong> → <strong>Hớt tào phớ chan nước đường</strong>.',
          goldenTip: 'Dùng sữa đậu nành không đường nấu cùng bột rau câu dẻo (tỉ lệ 1g bột cho 250ml sữa) giúp tào phớ đông mềm mượt tan ngay trong miệng chỉ sau 30 phút làm mát. (Thời gian chờ thêm: để nguội và làm mát 1–2 tiếng cho tào phớ đông mịn hoàn toàn trước khi hớt lát).',
          ingredientGroups: [
            {
              group: 'Làm tào phớ siêu tốc', icon: 'milk',
              items: [
                { id: 'tp_soy', name: 'Sữa đậu nành không đường (loại tươi hoặc hộp)', baseQty: 350, unit: 'ml', badge: 'Bắt buộc', note: 'Sữa đậu nành tươi nguyên chất sẽ thơm béo nhất.' },
                { id: 'tp_jel', name: 'Bột rau câu dẻo (1/3 thìa cà phê ~1,5g) hoặc 1,5 lá gelatin', baseQty: 1.5, unit: 'g', badge: 'Bắt buộc', note: 'Không cho quá nhiều bột kẻo tào phớ bị cứng như thạch.' }
              ]
            },
            {
              group: 'Nước đường gừng hoa nhài', icon: 'flame',
              items: [
                { id: 'tp_sug', name: 'Đường vàng/đường thốt nốt (50g) + 4 lát gừng + vài bông hoa nhài', baseQty: 50, unit: 'g', badge: 'Bắt buộc', note: 'Thêm 150ml nước lọc nấu thành nước đường thơm.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Nấu tào phớ mịn', title: 'Đun ấm sữa đậu nành với bột rau câu dẻo', durationLabel: '6 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '85°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Khuấy ấm không trào' },
              timers: [{ label: 'Khuấy sữa 4p', seconds: 240 }],
              instructions: [
                `Hòa tan ${formatQty(1.5*n)}g bột rau câu dẻo với ${formatQty(350*n)}ml sữa đậu nành, khuấy đều trên mức 3 khoảng 4 phút cho vừa sôi lăn tăn, hớt sạch bọt rồi đổ ra tô để nguội và làm mát cho đông mịn.`
              ],
              warning: 'Vớt hết bọt khí trên mặt để lớp tào phớ mịn bóng như lụa.'
            },
            {
              id: 2, shortName: 'Nấu nước đường gừng', title: 'Nấu nước đường gừng hoa nhài & thưởng thức', durationLabel: '6 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '100°C', ledCount: 4, isOffHighlight: false, color: '#EA580C', tag: 'Sôi nhẹ dậy thơm' },
              timers: [{ label: 'Nấu nước đường 5p', seconds: 300 }],
              instructions: [
                `Cho ${formatQty(150*n)}ml nước, ${formatQty(50*n)}g đường vàng và gừng thái lát vào nồi đun sôi 5 phút cho thơm dịu rồi tắt bếp, thả hoa nhài vào ủ hương.`,
                `Dùng thìa dẹt hớt từng lát tào phớ mỏng vào chén, chan nước đường gừng hoa nhài (ăn nóng hay thêm đá đều cực ngon).`
              ],
              warning: 'Chỉ thả hoa nhài khi nước đường đã tắt bếp để hoa không bị nẫu đắng.'
            }
          ]
        },
        {
          id: 'banh-flan-caramel-hap-1-noi',
          kcal: 270,
          costVnd: 18000,
          title: 'Bánh Flan Caramel Mịn Màng Hấp 1 Nồi',
          shortTitle: 'Bánh Flan Caramel',
          category: 'dessert',
          timeMin: 25,
          difficulty: 'Dễ',
          flavor: 'Béo mịn ngọt đắng caramel',
          hasSpiceControl: false,
          image: './images/banh-flan-caramel-hap-1-noi.webp',
          requiredPantry: ['egg', 'milk'],
          optionalPantry: [],
          heroDesc: 'Bánh flan béo ngậy, mềm tan không một lỗ rỗ nhờ bí quyết hấp cách thủy lửa cực nhỏ trên bếp từ, phủ lớp caramel hổ phách ngọt thơm dịu nhẹ.',
          onePotLogic: '<strong>Thắng nhanh đường caramel đáy nồi rồi rót vào khuôn</strong> → <strong>Đun ấm sữa đặc + sữa tươi trộn trứng lược rây</strong> → <strong>Hấp cách thủy mức 2 đúng 18 phút</strong>.',
          goldenTip: 'Khuấy trứng sữa thật nhẹ tay theo 1 chiều, lược qua rây 2 lần và giữ bếp từ ở đúng mức 2 (400W–500W) khi hấp — đảm bảo mặt bánh flan mịn lì không bao giờ bị rỗ. (Thời gian chờ thêm: để nguội và làm lạnh ngăn mát 2 tiếng trước khi úp khuôn để bánh đứng mịn).',
          ingredientGroups: [
            {
              group: 'Hỗn hợp trứng sữa', icon: 'egg',
              items: [
                { id: 'bf_egg', name: 'Trứng gà tươi (2 quả nguyên + 1 lòng đỏ cho béo mịn)', baseQty: 2, unit: 'quả', badge: 'Bắt buộc', note: 'Không đánh bông trứng, chỉ khuấy tan nhẹ.' },
                { id: 'bf_milk', name: 'Sữa tươi không đường (220ml) + Sữa đặc (2,5 thìa canh) + chút vani', baseQty: 220, unit: 'ml', badge: 'Bắt buộc', note: 'Đun ấm 50°C giúp hòa quyện với trứng không tanh.' }
              ]
            },
            {
              group: 'Lớp Caramel hổ phách', icon: 'flame',
              items: [
                { id: 'bf_car', name: 'Đường cát (2 thìa canh) + 2 thìa nước lọc + 3 giọt nước cốt chanh', baseQty: 2, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Vài giọt chanh giúp caramel không bị lại đường.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Thắng caramel & pha flan', title: 'Thắng caramel hổ phách & khuấy hỗn hợp trứng sữa', durationLabel: '7 phút',
              heat: { level: 'Mức 4', watt: '800W', temp: '140°C', ledCount: 4, isOffHighlight: false, color: '#EA580C', tag: 'Thắng màu cánh gián' },
              timers: [{ label: 'Thắng caramel 4p', seconds: 240 }],
              instructions: [
                `Cho đường và nước vào nồi đun mức 4 (không khuấy, chỉ lắc nhẹ nồi) đến khi ngả màu cánh gián thì nhỏ vài giọt chanh, tắt bếp rót tráng đáy 2–3 khuôn flan.`,
                `Hâm ấm ${formatQty(220*n)}ml sữa tươi cùng sữa đặc đến 50°C, rót từ từ vào trứng gà đánh nhẹ, thêm vani, lược qua rây 2 lần rồi rót vào khuôn đã có caramel.`
              ],
              warning: 'Dùng khăn sạch bọc nắp nồi (hoặc đậy nắp từng khuôn) để nước không nhỏ xuống mặt bánh.'
            },
            {
              id: 2, shortName: 'Hấp lửa cực nhỏ', title: 'Hấp cách thủy mức 2 cho bánh mịn không rỗ', durationLabel: '18 phút',
              heat: { level: 'Mức 2', watt: '400W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#E8961E', tag: 'Hấp liu riu mịn lì' },
              timers: [{ label: 'Hấp flan 18p', seconds: 1080 }],
              instructions: [
                `Đổ 2cm nước vào nồi, kê xửng hấp và xếp khuôn flan vào. Đun sôi nhẹ rồi hạ ngay mức 2 đậy nắp hấp 18 phút.`,
                `Xiên tăm thấy khô ráo là chín. Lấy bánh ra để nguội, cho vào ngăn mát tủ lạnh 2 tiếng trước khi úp ra đĩa thưởng thức.`
              ],
              warning: 'Nước trong nồi hấp chỉ được sôi lăn tăn cực nhỏ ở mức 2; sôi mạnh bánh sẽ bị rỗ.'
            }
          ]
        },
        {
          id: 'che-khoai-deo-cot-dua-1-noi',
          kcal: 330,
          costVnd: 22000,
          title: 'Chè Khoai Dẻo Cốt Dừa Trân Châu Đường Đen 1 Nồi',
          shortTitle: 'Chè Khoai Dẻo',
          category: 'dessert',
          timeMin: 25,
          difficulty: 'Dễ',
          flavor: 'Dẻo dai béo ngậy cực cuốn',
          hasSpiceControl: false,
          image: './images/che-khoai-deo-cot-dua-1-noi.webp',
          requiredPantry: [],
          optionalPantry: ['milk'],
          heroDesc: 'Viên khoai lang tím và khoai vàng dẻo dai tự nhiên, kết hợp trân châu đường đen ngọt thơm và nước cốt dừa lá dứa béo mịn — món chè "hot trend" làm tại nhà siêu sạch.',
          onePotLogic: '<strong>Hấp chín khoai lang trong nồi, tán nhuyễn trộn bột năng cắt viên</strong> → <strong>Luộc nổi viên khoai dẻo ngay trong nồi</strong> → <strong>Nấu nước cốt dừa lá dứa béo mượt</strong>.',
          goldenTip: 'Trộn bột năng vào khoai lang lúc khoai còn nóng hổi theo tỉ lệ 2 khoai : 1 bột năng giúp khối bột dẻo mịn không bị bở vụn, luộc lên viên khoai dai ngon cực chuẩn.',
          ingredientGroups: [
            {
              group: 'Viên khoai dẻo 2 màu', icon: 'utensils',
              items: [
                { id: 'ckd_pot', name: 'Khoai lang vàng + Khoai lang tím (gọt vỏ cắt khúc)', baseQty: 160, unit: 'g', badge: 'Bắt buộc', note: 'Hoặc mua viên khoai dẻo đông lạnh để rút gọn còn 10 phút.' },
                { id: 'ckd_st', name: 'Bột năng (70g) + 2 thìa đường + Trân châu đen luộc sẵn (40g)', baseQty: 70, unit: 'g', badge: 'Bắt buộc', note: 'Nhồi lúc khoai còn nóng rồi cắt khúc vuông nhỏ.' }
              ]
            },
            {
              group: 'Nước cốt dừa lá dứa', icon: 'flame',
              items: [
                { id: 'ckd_coco', name: 'Nước cốt dừa (160ml) + 100ml sữa tươi + 40g đường + 2 lá dứa + xíu muối', baseQty: 160, unit: 'ml', badge: 'Bắt buộc', note: 'Pha thêm sữa tươi giúp nước chè thơm nhẹ không bị ngấy.' }
              ]
            }
          ],
          buildSteps: (n) => [
            {
              id: 1, shortName: 'Hấp khoai & luộc viên', title: 'Hấp mềm khoai, nhồi bột & luộc nổi viên khoai dẻo', durationLabel: '18 phút',
              heat: { level: 'Mức 5', watt: '1000W', temp: '100°C', ledCount: 5, isOffHighlight: false, color: '#EA580C', tag: 'Hấp mềm & luộc nổi' },
              timers: [{ label: 'Hấp khoai 10p', seconds: 600 }, { label: 'Luộc viên 4p', seconds: 240 }],
              instructions: [
                `Hấp chín ${formatQty(160*n)}g khoai lang 10 phút, nghiền nhuyễn lúc còn nóng với ${formatQty(70*n)}g bột năng và chút nước ấm thành khối dẻo, se dài cắt viên nhỏ.`,
                `Luộc các viên khoai trong nước sôi đến khi nổi lên thì nấu thêm 2 phút, vớt ra ngâm tô nước lạnh cho dai bóng.`
              ],
              warning: 'Nhồi riêng khoai vàng và khoai tím để giữ 2 màu đẹp mắt.'
            },
            {
              id: 2, shortName: 'Nấu cốt dừa & trộn chè', title: 'Nấu nước cốt dừa sữa tươi lá dứa béo mượt', durationLabel: '6 phút',
              heat: { level: 'Mức 3', watt: '600W', temp: '90°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Ấm béo không tách dầu' },
              timers: [{ label: 'Nấu cốt dừa 4p', seconds: 240 }],
              instructions: [
                `Đổ nước cốt dừa, sữa tươi, đường, xíu muối và lá dứa vào nồi khuấy nhẹ ở mức 3 khoảng 4 phút cho vừa sôi lăn tăn thì tắt bếp.`,
                `Múc viên khoai dẻo và trân châu ra chén, chan nước cốt dừa thơm béo, rắc mè rang và thêm đá bào nếu thích.`
              ],
              warning: 'Không đun sôi mạnh nước cốt dừa pha sữa tươi để giữ độ sánh mịn.'
            }
          ]
        }
      ];

      // --- V8.6 CANONICAL HEAT, SPICE & INDUCTION NORMALIZER ---
      const CANONICAL_HEAT_MAP = {
        0: { level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', ledCount: 0, isOffHighlight: true, color: '#16A34A' },
        1: { level: 'Mức 1', watt: '300W', temp: '70°C', ledCount: 1, isOffHighlight: false, color: '#0284C7' },
        2: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7' },
        3: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E' },
        4: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706' },
        5: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706' },
        6: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C' },
        7: { level: 'Mức 7', watt: '1400W', temp: '185°C', ledCount: 7, isOffHighlight: false, color: '#EA580C' },
        8: { level: 'Mức 8', watt: '1600W', temp: '200°C', ledCount: 8, isOffHighlight: false, color: '#DC2626' },
        9: { level: 'Mức 9', watt: '2000W', temp: '230°C', ledCount: 9, isOffHighlight: false, color: '#DC2626' }
      };

      function normalizeStepHeat(heat) {
        if (!heat) return CANONICAL_HEAT_MAP[0];
        const lvStr = String(heat.level || '').trim();
        // Single exact level like "Mức 4" -> snap to canonical W & °C table
        const mSingle = lvStr.match(/^Mức\s*(\d)$/);
        if (mSingle) {
          const lv = Number(mSingle[1]);
          const canon = CANONICAL_HEAT_MAP[lv];
          if (canon) {
            return {
              ...heat,
              level: canon.level,
              watt: canon.watt,
              temp: canon.temp,
              ledCount: canon.ledCount,
              isOffHighlight: canon.isOffHighlight
            };
          }
        }
        // If step ends with Tắt bếp / 0W, ensure ledCount=0 & isOffHighlight=true
        if (/tắt bếp|\(0\)|chưa bật/i.test(lvStr) && !/→\s*mức/i.test(lvStr)) {
          return { ...heat, ledCount: 0, isOffHighlight: true };
        }
        return heat;
      }

      function getSpiceGuidanceHtml(spice, n) {
        const mult = getSpiceMultiplier(spice);
        const label = getSpiceLabel(spice);
        if (spice === 'mild') {
          return `<strong>Chỉnh độ cay (${label}):</strong> Giảm 1/2 lượng ớt tươi/sa tế/tiêu cay (chỉ dùng khoảng ${formatQty(0.5 * n)} phần gia vị cay hoặc bỏ hạt ớt) để giữ vị thơm dịu.`;
        }
        if (spice === 'hot') {
          return `<strong>Chỉnh độ cay (${label}):</strong> Tăng gấp ${formatQty(mult)} lần lượng ớt tươi/sa tế/tiêu cay và thêm 1–2 lát ớt hiểm đập dập ở cuối bước cho vị cay bùng nổ.`;
        }
        return `<strong>Chỉnh độ cay (${label}):</strong> Giữ nguyên tỷ lệ ớt/sa tế/tiêu chuẩn của công thức cho độ cay ấm hài hòa.`;
      }

      // --- V9.1 PHASE 3 (30 RECIPES -> 3-STEP GRANULAR HEAT) & PHASE 4 (30 BESPOKE RESCUE PACKS) ---
      const V9_STEP_UPGRADES = {
        'banh-flan-caramel-hap-1-noi': (n) => [
          {
            id: 1, shortName: 'Thắng caramel', title: 'Thắng đường caramel cánh gián & tráng đáy khuôn', durationLabel: '4 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Thắng đường không khuấy' },
            timers: [{ label: 'Thắng caramel 4p', seconds: 240 }],
            instructions: [
              `Cho đường và chút nước vào nồi đun ở Mức 4 (tuyệt đối không dùng muỗng khuấy, chỉ nghiêng lắc nhẹ nồi) khoảng 4 phút đến khi đường chuyển màu cánh gián đẹp mắt.`,
              `Nhỏ 2–3 giọt nước cốt chanh, tắt bếp và rót nhanh tráng đều đáy ${formatQty(2 * n)}–${formatQty(3 * n)} khuôn flan.`
            ],
            warning: 'Tắt bếp ngay khi caramel vừa ngả màu cánh gián sáng vì nhiệt dư sẽ làm màu đậm thêm.'
          },
          {
            id: 2, shortName: 'Hâm sữa & lọc flan', title: 'Hâm sữa ấm 50°C, hòa trứng & rây mịn 2 lần', durationLabel: '4 phút',
            heat: { level: 'Mức 1', watt: '300W', temp: '70°C', ledCount: 1, isOffHighlight: false, color: '#0284C7', tag: 'Làm ấm nhẹ 50°C' },
            timers: [{ label: 'Hâm sữa ấm 2p', seconds: 120 }],
            instructions: [
              `Hâm ấm ${formatQty(220 * n)}ml sữa tươi cùng sữa đặc ở Mức 1 khoảng 2 phút cho vừa ấm tay (~50°C, không để sôi) rồi tắt bếp.`,
              `Đánh tan nhẹ trứng gà theo một chiều (tránh tạo bọt), rót từ từ sữa ấm vào khuấy nhẹ, thêm vani rồi lược qua rây mịn 2 lần trước khi rót vào khuôn caramel.`
            ],
            warning: 'Không đổ sữa quá nóng vào trứng kẻo trứng bị chín lợn cợn trước khi hấp.'
          },
          {
            id: 3, shortName: 'Hấp lửa cực nhỏ', title: 'Hấp cách thủy Mức 2 chống rỗ mặt & làm lạnh', durationLabel: '18 phút',
            heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Hấp liu riu mịn mặt' },
            timers: [{ label: 'Hấp flan 18p', seconds: 1080 }],
            instructions: [
              `Đổ 2cm nước vào nồi, kê xửng hấp và xếp khuôn flan đã bọc màng chịu nhiệt (hoặc lót khăn sạch dưới nắp nồi để chống nhỏ giọt).`,
              `Giữ Mức 2 hấp liu riu đúng 18 phút. Xiên tăm thấy khô ráo là chín; để nguội rồi làm lạnh ngăn mát 2 tiếng trước khi úp đĩa.`
            ],
            warning: 'Tuyệt đối không để nước hấp sôi sùng sục vì sẽ làm mặt bánh bị rỗ tổ ong.'
          }
        ],
        'bach-tuoc-xao-sa-te-1-noi': (n) => [
          {
            id: 1, shortName: 'Chần nhanh giữ giòn', title: 'Đun sôi nước gừng & chần bạch tuộc đúng 45 giây', durationLabel: '4 phút',
            heat: { level: 'Mức 8', watt: '1600W', temp: '200°C', ledCount: 8, isOffHighlight: false, color: '#DC2626', tag: 'Sôi bùng chần nhanh' },
            timers: [{ label: 'Chần bạch tuộc 45s', seconds: 45 }],
            instructions: [
              `Đun sôi nồi nước với 3 lát gừng đập dập ở Mức 8. Thả ${formatQty(220 * n)}g bạch tuộc vào chần nhanh đúng 45 giây rồi vớt ra rổ để thật ráo.`,
              `Đổ bỏ nước luộc và dùng giấy bếp lau khô lòng nồi.`
            ],
            warning: 'Không chần quá 1 phút kẻo bạch tuộc bị dai và ra nhiều nước khi xào.'
          },
          {
            id: 2, shortName: 'Phi thơm tỏi sa tế', title: 'Hạ Mức 4 phi thơm tỏi băm & chén sốt sa tế', durationLabel: '2 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Phi thơm không cháy' },
            timers: [{ label: 'Phi thơm sa tế 1p', seconds: 60 }],
            instructions: [
              `Làm nóng 1 thìa dầu ăn ở Mức 4, phi thơm tỏi băm 30 giây cho vừa dậy mùi rồi trút chén sốt sa tế vào đảo nhẹ 30 giây cho lên màu đỏ bóng.`
            ],
            warning: 'Luôn phi tỏi và sa tế ở Mức 4 để không bị cháy khét đắng trước khi xào lửa lớn.'
          },
          {
            id: 3, shortName: 'Xào lửa lớn', title: 'Tăng Mức 7 đảo nhanh bạch tuộc & rau cần giòn sần sật', durationLabel: '3 phút',
            heat: { level: 'Mức 7', watt: '1400W', temp: '185°C', ledCount: 7, isOffHighlight: false, color: '#EA580C', tag: 'Xào nhanh lửa lớn' },
            timers: [{ label: 'Xào lửa lớn 2p', seconds: 120 }],
            instructions: [
              `Tăng bếp lên Mức 7, trút bạch tuộc vào đảo nhanh tay 1 phút cho áo đều sốt sa tế.`,
              `Cho cần tây, hành tây, ớt chuông vào đảo mở nắp thêm 1 phút cho rau vừa chín giòn rồi tắt bếp múc ngay ra đĩa.`
            ],
            warning: 'Xào mở nắp và tắt bếp ngay khi rau vừa chín tới để bạch tuộc giòn sần sật.'
          }
        ],
        'com-chien-hai-san-trai-thom-1-noi': (n) => [
          {
            id: 1, shortName: 'Phi thơm & xào hải sản', title: 'Phi tỏi Mức 4 & xào săn tôm mực vừa chín tới', durationLabel: '4 phút',
            heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Xào săn không ra nước' },
            timers: [{ label: 'Xào hải sản 3p', seconds: 180 }],
            instructions: [
              `Phi thơm tỏi băm với 1 thìa dầu ăn, cho ${formatQty(140 * n)}g tôm mực ráo nước vào xào nhanh tay 2–3 phút với chút tiêu muối cho vừa săn rồi múc riêng ra chén.`
            ],
            warning: 'Thấm khô hải sản trước khi xào để không tiết nước làm nhão cơm.'
          },
          {
            id: 2, shortName: 'Chiên cơm săn hạt', title: 'Tăng Mức 7 đảo cơm nguội áo trứng vàng tơi', durationLabel: '5 phút',
            heat: { level: 'Mức 7', watt: '1400W', temp: '185°C', ledCount: 7, isOffHighlight: false, color: '#EA580C', tag: 'Chiên cơm tơi hạt' },
            timers: [{ label: 'Chiên cơm 4p', seconds: 240 }],
            instructions: [
              `Tăng Mức 7, trút ${formatQty(180 * n)}g cơm nguội (đã trộn sẵn lòng đỏ trứng) vào nồi đảo đều tay 4 phút đến khi từng hạt cơm nhảy tách rời khô ráo.`,
              `Nêm nước mắm, hạt nêm và chút bột cà ri (nếu thích) cho dậy mùi thơm.`
            ],
            warning: 'Dùng cơm để nguội tủ lạnh giúp hạt cơm tơi bóng không bị vón cục.'
          },
          {
            id: 3, shortName: 'Trộn dứa & hạt điều', title: 'Cho hải sản, dứa tươi & hạt điều đảo nhanh 1 phút', durationLabel: '2 phút',
            heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Đảo nhanh giữ giòn' },
            timers: [{ label: 'Trộn dứa 1p', seconds: 60 }],
            instructions: [
              `Trút lại phần hải sản đã xào, thêm dứa (thơm) cắt hạt lựu và hạt điều rang vào đảo nhanh 1 phút cho quyện hương chua ngọt.`,
              `Tắt bếp, rắc hành lá và tiêu xay, múc nóng ra đĩa.`
            ],
            warning: 'Chỉ cho dứa vào phút cuối để dứa không tiết nước làm ướt hạt cơm.'
          }
        ],
        'bo-kho-banh-mi-1-noi': (n) => [
          {
            id: 1, shortName: 'Phi thơm & xào bò', title: 'Phi sả quế hồi & đảo săn thịt bò đã ướp', durationLabel: '6 phút',
            heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Xào săn khóa nước thịt' },
            timers: [{ label: 'Xào săn bò 5p', seconds: 300 }],
            instructions: [
              `Phi thơm hành tỏi, sả đập dập và 1 cánh hoa hồi với 1 thìa dầu ăn. Trút ${formatQty(200 * n)}g thịt bò đã ướp gia vị bò kho và tương cà vào đảo săn 4–5 phút.`
            ],
            warning: 'Cắt bò miếng vuông nhỏ 2cm (chọn nạm hoặc dẻ sườn) để hầm nhanh mềm trên nồi thường.'
          },
          {
            id: 2, shortName: 'Hầm mềm bò liu riu', title: 'Đổ nước dừa/nước lọc & hầm liu riu Mức 3', durationLabel: '26 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Hầm liu riu mềm thớ' },
            timers: [{ label: 'Hầm bò 25p', seconds: 1500 }],
            instructions: [
              `Đổ ${formatQty(400 * n)}ml nước lọc (hoặc nước dừa tươi) ngập mặt thịt, đậy nắp đun sôi rồi hạ Mức 3 hầm liu riu 25 phút cho thịt bò mềm thấm vị.`
            ],
            warning: 'Nếu dùng bắp bò hoặc gân dày, hãy tăng thêm 15–20 phút hầm và châm thêm chút nước nóng.'
          },
          {
            id: 3, shortName: 'Cà rốt & tạo sánh', title: 'Nấu mềm cà rốt & rót bột năng tạo sốt sánh bóng', durationLabel: '9 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Sánh sốt chấm bánh mì' },
            timers: [{ label: 'Nấu cà rốt 8p', seconds: 480 }],
            instructions: [
              `Thả ${formatQty(100 * n)}g cà rốt cắt khúc vào nấu thêm 8 phút cho vừa chín bùi.`,
              `Hòa 1 thìa cà phê bột năng với 2 thìa nước lạnh rót từ từ vào khuấy đều 1 phút cho nước sốt sánh bóng rồi tắt bếp, rắc ngò gai ăn kèm bánh mì.`
            ],
            warning: 'Khuấy đều tay khi rót bột năng để sốt mịn bóng không bị vón cục.'
          }
        ],
        'bo-sot-vang-ruou-do-1-noi': (n) => [
          {
            id: 1, shortName: 'Xào bò & rượu vang', title: 'Xào săn thịt bò với cà chua & khử mùi bằng rượu vang đỏ', durationLabel: '6 phút',
            heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Xào săn & bay cồn' },
            timers: [{ label: 'Xào bò 5p', seconds: 300 }],
            instructions: [
              `Phi thơm hành tỏi, gừng và ngũ vị hương với chút bơ/dầu ăn. Trút ${formatQty(200 * n)}g thịt bò vào đảo săn 3 phút cùng cà chua bằm/tương cà.`,
              `Rưới rượu vang đỏ vào đảo mở nắp 1–2 phút cho cồn bay hơi chỉ còn hương thơm dịu.`
            ],
            warning: 'Đảo mở nắp khi mới rót rượu vang để bay hết mùi cồn hăng.'
          },
          {
            id: 2, shortName: 'Hầm mềm sốt vang', title: 'Hầm liu riu Mức 3 cho thịt bò mềm rục thấm vang', durationLabel: '28 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Hầm liu riu mềm sâu' },
            timers: [{ label: 'Hầm bò 28p', seconds: 1680 }],
            instructions: [
              `Châm ${formatQty(400 * n)}ml nước nóng ngập mặt thịt, đậy nắp hầm liu riu ở Mức 3 trong 28 phút đến khi thớ bò mềm tơi.`
            ],
            warning: 'Thỉnh thoảng kiểm tra mực nước; nếu cạn sớm hãy châm thêm nước sôi.'
          },
          {
            id: 3, shortName: 'Cà rốt & hoàn thiện', title: 'Nấu cà rốt, khoai tây & sánh sốt đỏ óng', durationLabel: '8 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Sánh sốt bóng mượt' },
            timers: [{ label: 'Nấu rau củ 7p', seconds: 420 }],
            instructions: [
              `Thả cà rốt/khoai tây vào nấu thêm 7 phút cho chín mềm, nêm lại muối tiêu vừa ăn.`,
              `Hòa 1 thìa bột năng với nước rót vào khuấy 1 phút cho sốt sánh đỏ đậm đà, tắt bếp rắc rau mùi.`
            ],
            warning: 'Không nấu khoai tây quá lâu kẻo bở nát làm đục màu sốt vang.'
          }
        ],
        'chan-gio-ham-nam-dong-co-1-noi': (n) => [
          {
            id: 1, shortName: 'Chần sạch chân giò', title: 'Chần sôi chân giò với gừng 4 phút & rửa sạch bọt', durationLabel: '5 phút',
            heat: { level: 'Mức 8', watt: '1600W', temp: '200°C', ledCount: 8, isOffHighlight: false, color: '#DC2626', tag: 'Chần sôi khử mùi' },
            timers: [{ label: 'Chần chân giò 4p', seconds: 240 }],
            instructions: [
              `Cho ${formatQty(260 * n)}g chân giò chặt miếng vừa ăn vào nồi nước lạnh cùng 2 lát gừng, đun sôi Mức 8 trong 4 phút rồi đổ bỏ nước, xả sạch bọt và tráng sạch nồi.`
            ],
            warning: 'Chần từ nước lạnh giúp kéo hết máu thừa và mùi hôi ra khỏi xương.'
          },
          {
            id: 2, shortName: 'Hầm mềm chân giò', title: 'Hầm liu riu Mức 3 cho da giò mềm dẻo', durationLabel: '28 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Hầm mềm giữ trong nước' },
            timers: [{ label: 'Hầm chân giò 28p', seconds: 1680 }],
            instructions: [
              `Cho chân giò vào nồi cùng ${formatQty(750 * n)}ml nước lọc và chút muối, hớt sạch bọt rồi đậy nắp hạ Mức 3 hầm liu riu 28 phút.`
            ],
            warning: 'Nếu chặt khoanh lớn, hãy tăng thêm 15 phút hầm để gân giò thật mềm dẻo.'
          },
          {
            id: 3, shortName: 'Nấu nấm & táo đỏ', title: 'Thả nấm đông cô, táo đỏ & kỷ tử dưỡng sinh', durationLabel: '12 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Tiết hương ngọt thanh' },
            timers: [{ label: 'Nấu nấm 10p', seconds: 600 }, { label: 'Ủ kỷ tử 2p', seconds: 120 }],
            instructions: [
              `Cho nấm đông cô và táo đỏ vào nấu 10 phút cho nấm chín mềm tiết hương thơm ngọt.`,
              `Thả kỷ tử vào nấu thêm 2 phút, nêm lại vừa miệng rồi tắt bếp rắc hành ngò.`
            ],
            warning: 'Chỉ thả kỷ tử 2 phút cuối để không bị nát và chua nước canh.'
          }
        ],
        'bun-bo-hue-1-noi': (n) => [
          {
            id: 1, shortName: 'Phi sả & màu điều', title: 'Phi thơm sả băm, hành tím & sa tế tạo màu đỏ chuẩn Huế', durationLabel: '5 phút',
            heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Phi thơm dậy mùi sả' },
            timers: [{ label: 'Phi sả sa tế 4p', seconds: 240 }],
            instructions: [
              `Làm nóng 1 thìa dầu điều ở Mức 5, phi thơm sả đập dập, sả băm và hành tím 2 phút rồi cho sa tế cùng ${formatQty(150 * n)}g thịt bò/giò vào đảo săn 2 phút.`
            ],
            warning: 'Không phi dầu điều ở lửa quá to kẻo sậm màu và mất mùi thơm.'
          },
          {
            id: 2, shortName: 'Hầm nước dùng Huế', title: 'Hầm nước dùng sả mắm ruốc liu riu Mức 3', durationLabel: '22 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Ninh thấm mắm ruốc' },
            timers: [{ label: 'Hầm nước dùng 20p', seconds: 1200 }],
            instructions: [
              `Đổ ${formatQty(650 * n)}ml nước lọc vào nồi, đậy nắp đun sôi hớt bọt rồi hạ Mức 3 hầm 20 phút.`,
              `Hòa mắm ruốc Huế với chút nước ấm để lắng cặn rồi chắt lấy phần nước trong rót vào nồi.`
            ],
            warning: 'Luôn lắng bỏ cặn mắm ruốc trước khi đổ vào để nước dùng trong đẹp.'
          },
          {
            id: 3, shortName: 'Trụng bún & hoàn thiện', title: 'Tăng Mức 6 thả chả, trụng bún & chan nóng', durationLabel: '6 phút',
            heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Sôi bùng chan tô' },
            timers: [{ label: 'Nấu chả & bún 4p', seconds: 240 }],
            instructions: [
              `Tăng Mức 6 cho nước sôi trở lại, thả chả Huế/giò vào nấu nóng 3 phút, nêm đường phèn và nước mắm vừa đậm đà.`,
              `Trụng nhanh bún tươi trong nồi (hoặc chan nước sôi trực tiếp vào tô bún), xếp rau thơm hành tây và thưởng thức nóng.`
            ],
            warning: 'Vắt thêm chanh và ăn kèm rau muống bào, bắp chuối để tròn vị Huế.'
          }
        ],
        'pho-ga-ta-1-noi': (n) => [
          {
            id: 1, shortName: 'Áp chảo gừng hành', title: 'Áp chảo thơm gừng, hành tây & gói gia vị phở trực tiếp trong nồi', durationLabel: '4 phút',
            heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Nướng khô dậy hương' },
            timers: [{ label: 'Áp chảo hương liệu 3p', seconds: 180 }],
            instructions: [
              `Đặt nồi khô lên bếp ở Mức 5, áp chảo trực tiếp gừng cắt lát, hành tím/hành tây bổ đôi và thảo quả, hoa hồi, quế trong 3 phút đến khi xém thơm nức.`
            ],
            warning: 'Không cần dầu ăn khi áp chảo gừng hành để nước phở giữ vị trong thanh.'
          },
          {
            id: 2, shortName: 'Luộc gà lấy nước phở', title: 'Hạ Mức 3 luộc liu riu gà ta chín ngọt không nứt da', durationLabel: '20 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Luộc liu riu trong nước' },
            timers: [{ label: 'Luộc gà 18p', seconds: 1080 }],
            instructions: [
              `Đổ ${formatQty(750 * n)}ml nước lọc, thêm ${formatQty(200 * n)}g đùi/ức gà ta và chút muối, hớt sạch bọt rồi hạ Mức 3 luộc liu riu 18 phút.`,
              `Vớt gà ra ngâm tô nước lạnh 2 phút cho da giòn rồi xé/thái miếng vừa ăn.`
            ],
            warning: 'Không đun sôi sùng sục kẻo da gà bị rách và nước phở bị đục.'
          },
          {
            id: 3, shortName: 'Nêm nước & chan phở', title: 'Nêm đường phèn, nước mắm & trụng bánh phở nóng hổi', durationLabel: '5 phút',
            heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Sôi nóng chan tô' },
            timers: [{ label: 'Hoàn thiện 3p', seconds: 180 }],
            instructions: [
              `Vớt bỏ xác gia vị phở, tăng Mức 6 nêm nước mắm ngon, đường phèn và hạt nêm cho vị ngọt thanh.`,
              `Trụng bánh phở qua nước sôi, xếp thịt gà, hành lá, lá chanh thái chỉ rồi chan nước phở thật nóng.`
            ],
            warning: 'Nêm nước mắm ở bước cuối để nước phở thơm mà không bị chua.'
          }
        ],
        'hu-tieu-nam-vang-1-noi': (n) => [
          {
            id: 1, shortName: 'Phi tỏi & xào thịt bằm', title: 'Phi tỏi vàng giòn Mức 4 & xào thơm thịt bằm tôm khô', durationLabel: '5 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Phi tỏi vàng giòn' },
            timers: [{ label: 'Phi tỏi & xào 4p', seconds: 240 }],
            instructions: [
              `Phi thơm tỏi băm với 1,5 thìa dầu ăn ở Mức 4 đến khi vừa vàng nhạt, vớt riêng 2/3 lượng tỏi phi.`,
              `Cho thịt bằm và tôm khô ngâm mềm vào đảo săn 2 phút với chút nước tương và tiêu.`
            ],
            warning: 'Vớt tỏi phi ngay khi vừa vàng rơm để không bị cháy đắng.'
          },
          {
            id: 2, shortName: 'Ninh nước dùng củ cải', title: 'Ninh củ cải trắng & mực/tôm khô lấy vị ngọt thanh', durationLabel: '14 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Ninh ngọt trong nước' },
            timers: [{ label: 'Ninh nước dùng 12p', seconds: 720 }],
            instructions: [
              `Đổ ${formatQty(650 * n)}ml nước lọc cùng củ cải trắng thái khoanh vào nồi, hớt bọt rồi hạ Mức 3 nấu liu riu 12 phút cho củ cải tiết ngọt.`
            ],
            warning: 'Hớt bọt kỹ sau khi nước vừa sôi để nước hủ tiếu trong vắt.'
          },
          {
            id: 3, shortName: 'Chần tôm & trụng hủ tiếu', title: 'Thả tôm tươi, trứng cút & hoàn thiện tô hủ tiếu', durationLabel: '5 phút',
            heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Sôi nhẹ chín tôm' },
            timers: [{ label: 'Chín tôm & trụng 3p', seconds: 180 }],
            instructions: [
              `Tăng Mức 6, thả tôm tươi và trứng cút luộc vào nấu 2 phút cho tôm vừa đỏ cong, nêm đường phèn và nước mắm vừa ăn.`,
              `Trụng sợi hủ tiếu, xếp cần tàu, hẹ, giá đỗ, rưới dầu tỏi phi rồi chan nước dùng nóng.`
            ],
            warning: 'Không trụng hủ tiếu quá 30 giây kẻo sợi bị bở nát.'
          }
        ],
        'banh-canh-cua-gio-heo-1-noi': (n) => [
          {
            id: 1, shortName: 'Xào màu cua tôm', title: 'Phi dầu điều, xào thơm thịt cua, tôm & chả', durationLabel: '5 phút',
            heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Xào thơm lên màu' },
            timers: [{ label: 'Xào cua tôm 4p', seconds: 240 }],
            instructions: [
              `Phi thơm hành tỏi với dầu màu điều ở Mức 5, cho thịt cua, tôm tươi và chả cá vào đảo nhẹ 3 phút với chút hạt nêm rồi múc riêng 1/2 phần topping đẹp mắt.`
            ],
            warning: 'Đảo nhẹ tay để thịt cua giữ nguyên thớ đẹp không bị nát vụn.'
          },
          {
            id: 2, shortName: 'Nấu nước dùng & thả bánh', title: 'Nấu sôi nước dùng & thả sợi bánh canh bột lọc/gạo', durationLabel: '9 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Sôi vừa chín sợi' },
            timers: [{ label: 'Nấu bánh canh 7p', seconds: 420 }],
            instructions: [
              `Đổ ${formatQty(600 * n)}ml nước dùng/nước lọc vào nồi đun sôi, thả sợi bánh canh và trứng cút vào nấu ở Mức 4 khoảng 6–7 phút cho sợi trong dẻo.`
            ],
            warning: 'Khuấy nhẹ sát đáy nồi để sợi bánh canh không dính đáy.'
          },
          {
            id: 3, shortName: 'Tạo độ sánh sệt', title: 'Rót bột năng tạo sánh mượt & rắc hành ngò tiêu', durationLabel: '5 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Khuấy sánh mịn' },
            timers: [{ label: 'Khuấy sánh 3p', seconds: 180 }],
            instructions: [
              `Hạ Mức 3, hòa tan bột năng với nước lạnh rót từ từ vào nồi vừa rót vừa khuấy đều tay 2–3 phút đến khi nước sánh sệt bóng mượt.`,
              `Tắt bếp, múc ra tô xếp phần cua tôm chả lên trên, rắc hành ngò và tiêu xay.`
            ],
            warning: 'Rót bột năng từ từ từng chút một để kiểm soát độ sệt theo ý thích.'
          }
        ],
        'vit-om-sau-khoai-mon-1-noi': (n) => [
          {
            id: 1, shortName: 'Xào săn thịt vịt', title: 'Phi sả gừng & xào săn thịt vịt khử mùi hôi', durationLabel: '6 phút',
            heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Xào săn ráo mỡ' },
            timers: [{ label: 'Xào săn vịt 5p', seconds: 300 }],
            instructions: [
              `Phi thơm hành tỏi, gừng và sả đập dập ở Mức 6. Trút ${formatQty(250 * n)}g thịt vịt đã ướp vào đảo săn 5 phút cho tiết bớt mỡ và thịt săn chắc.`
            ],
            warning: 'Chà muối gừng rửa sạch vịt trước khi ướp để thịt thơm hoàn toàn không hôi.'
          },
          {
            id: 2, shortName: 'Om vịt với sấu', title: 'Đổ nước dừa & om liu riu vịt cùng sấu Mức 3', durationLabel: '18 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Om mềm thấm vị chua' },
            timers: [{ label: 'Om vịt & sấu 18p', seconds: 1080 }],
            instructions: [
              `Đổ ${formatQty(450 * n)}ml nước dừa tươi (hoặc nước lọc) và thả sấu vào nồi, đậy nắp hạ Mức 3 om liu riu 18 phút cho vịt mềm và sấu chín bở.`
            ],
            warning: 'Không đun lửa to kẻo nước cạn nhanh mà thịt vịt chưa kịp mềm.'
          },
          {
            id: 3, shortName: 'Nấu khoai môn & dầm sấu', title: 'Thả khoai môn chín bùi & dầm sấu tạo vị chua thanh', durationLabel: '10 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Khoai bùi không nát' },
            timers: [{ label: 'Nấu khoai môn 8p', seconds: 480 }],
            instructions: [
              `Thả khoai môn vào nấu 8 phút ở Mức 4 cho chín bùi (không khuấy mạnh tránh nát khoai).`,
              `Dầm nhẹ 2–3 quả sấu tùy khẩu vị chua, nêm lại vừa ăn, thả rau ngổ mùi tàu rồi tắt bếp.`
            ],
            warning: 'Nên dầm từng quả sấu và nếm thử để tránh nồi canh bị quá chua.'
          }
        ],
        'ca-kho-to-ba-chi-1-noi': (n) => [
          {
            id: 1, shortName: 'Thắng màu & áp ba chỉ', title: 'Thắng đường cánh gián & đảo xém thịt ba chỉ', durationLabel: '5 phút',
            heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Thắng màu & săn thịt' },
            timers: [{ label: 'Áp chảo ba chỉ 4p', seconds: 240 }],
            instructions: [
              `Thắng 1 thìa đường với chút dầu ở Mức 5 đến khi ngả màu cánh gián thì cho thịt ba chỉ và hành tím vào đảo xém cạnh 3 phút.`
            ],
            warning: 'Xếp lớp ba chỉ xuống dưới đáy nồi giúp lót cá chống sát đáy rất hiệu quả.'
          },
          {
            id: 2, shortName: 'Kho cá liu riu thấm vị', title: 'Xếp cá basa, đổ nước màu mắm & kho liu riu Mức 3', durationLabel: '17 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Kho liu riu không nát' },
            timers: [{ label: 'Kho cá 16p', seconds: 960 }],
            instructions: [
              `Xếp ${formatQty(200 * n)}g cá basa đã ướp lên trên lớp ba chỉ, châm nước dừa/nước sôi xâm xấp mặt cá, đậy hé nắp kho liu riu ở Mức 3 đúng 16 phút.`
            ],
            warning: 'Không dùng đũa đảo mạnh cá khi đang kho kẻo nát khứa cá.'
          },
          {
            id: 3, shortName: 'Keo sốt & rắc tiêu', title: 'Mở nắp hạ Mức 2 cho nước kho sánh kẹo bóng đẹp', durationLabel: '5 phút',
            heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Keo sốt sánh bóng' },
            timers: [{ label: 'Keo sốt 4p', seconds: 240 }],
            instructions: [
              `Mở nắp hạ Mức 2 rưới nhẹ nước kho lên mặt cá khoảng 4 phút cho sốt keo sánh lại.`,
              `Rắc nhiều tiêu đen xay, hành lá và vài lát ớt rồi tắt bếp.`
            ],
            warning: 'Rưới thêm 1 thìa mỡ hành hoặc dầu ăn lúc gần tắt bếp giúp cá bóng mướt hấp dẫn.'
          }
        ],
        'ga-nau-tieu-xanh-banh-mi-1-noi': (n) => [
          {
            id: 1, shortName: 'Áp chảo gà & tiêu xanh', title: 'Áp chảo vàng da gà & phi thơm 1/2 nhánh tiêu xanh', durationLabel: '6 phút',
            heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Vàng da thơm tiêu' },
            timers: [{ label: 'Áp chảo gà 5p', seconds: 300 }],
            instructions: [
              `Làm nóng 1 thìa dầu ở Mức 6, áp chảo ${formatQty(220 * n)}g đùi gà đã ướp cho vàng xém 2 mặt (4 phút), thêm tỏi và 1/2 nhánh tiêu xanh đập dập đảo thơm 1 phút.`
            ],
            warning: 'Áp chảo vàng da giúp thịt gà săn chắc, không bị bở khi hầm.'
          },
          {
            id: 2, shortName: 'Hầm gà nước dừa', title: 'Hạ Mức 3 hầm mềm gà với nước dừa tươi', durationLabel: '16 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Hầm thấm hương tiêu' },
            timers: [{ label: 'Hầm gà 15p', seconds: 900 }],
            instructions: [
              `Đổ ${formatQty(400 * n)}ml nước dừa tươi/nước lọc ngập gà, đậy nắp hạ Mức 3 hầm liu riu 15 phút cho thịt gà mềm ngọt.`
            ],
            warning: 'Hớt bọt nhẹ lúc nước vừa sôi để nước dùng trong ngọt.'
          },
          {
            id: 3, shortName: 'Khoai tây & sánh sốt', title: 'Nấu mềm khoai tây, cà rốt & phần tiêu xanh còn lại', durationLabel: '9 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Sốt sánh chấm bánh mì' },
            timers: [{ label: 'Nấu khoai tây 8p', seconds: 480 }],
            instructions: [
              `Thả khoai tây, cà rốt và phần tiêu xanh còn lại vào nấu 8 phút ở Mức 4.`,
              `Hòa 1 thìa bột năng rót vào khuấy 1 phút cho nước sánh nhẹ chấm bánh mì, nêm vừa ăn rồi tắt bếp.`
            ],
            warning: 'Không đập nát toàn bộ tiêu xanh để giữ vị cay thơm dịu không quá nồng.'
          }
        ],
        'lau-ga-la-e-1-noi': (n) => [
          {
            id: 1, shortName: 'Phi sả ớt & xào gà', title: 'Xào săn gà với sả, tỏi & ớt xiêm xanh', durationLabel: '5 phút',
            heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Xào săn dậy mùi' },
            timers: [{ label: 'Xào gà 4p', seconds: 240 }],
            instructions: [
              `Phi thơm tỏi, sả đập dập và ớt xiêm xanh đập nhẹ ở Mức 6, cho ${formatQty(220 * n)}g thịt gà vào đảo săn 4 phút cho thơm lừng.`
            ],
            warning: 'Vò sơ 1/3 phần lá é thả vào lúc xào giúp nước lẩu thơm sâu chuẩn Đà Lạt.'
          },
          {
            id: 2, shortName: 'Nấu nước lẩu & măng', title: 'Nấu mềm gà cùng măng tươi & nấm ở Mức 4', durationLabel: '14 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Nấu ngọt nước lẩu' },
            timers: [{ label: 'Nấu nước lẩu 12p', seconds: 720 }],
            instructions: [
              `Đổ ${formatQty(650 * n)}ml nước lọc, thêm măng tươi luộc sẵn và nấm bào ngư vào đun sôi hớt bọt rồi giữ Mức 4 nấu 12 phút, nêm muối, đường phèn, hạt nêm đậm đà.`
            ],
            warning: 'Nhớ luộc sơ măng tươi trước để loại bỏ vị đắng chát.'
          },
          {
            id: 3, shortName: 'Giữ nóng & nhúng lá é', title: 'Hạ Mức 3 giữ sôi lăn tăn nhúng lá é tươi tại bàn', durationLabel: '6 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Nhúng lá é tươi' },
            timers: [{ label: 'Thưởng thức 5p', seconds: 300 }],
            instructions: [
              `Hạ bếp về Mức 3 giữ sôi nhẹ, thả phần lá é tươi còn lại vào nhúng vừa chín tới là ăn ngay cùng bún tươi và muối tiêu chanh ớt xiêm xanh.`
            ],
            warning: 'Chỉ nhúng lá é khoảng 15–20 giây để giữ trọn hương thơm the mát và màu xanh.'
          }
        ],
        'ca-hoi-sot-cam-bo-toi-1-noi': (n) => [
          {
            id: 1, shortName: 'Áp chảo giòn da cá', title: 'Áp chảo cá hồi Mức 6 giòn da, trong mềm ẩm', durationLabel: '6 phút',
            heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Giòn da mềm thịt' },
            timers: [{ label: 'Áp chảo mặt da 3p', seconds: 180 }, { label: 'Áp mặt thịt 2p', seconds: 120 }],
            instructions: [
              `Thấm thật khô ${formatQty(160 * n)}g phi lê cá hồi, đặt mặt da xuống trước ở Mức 6 áp chảo 3 phút cho da giòn vàng.`,
              `Lật mặt thịt áp thêm 2 phút rồi gắp riêng cá ra đĩa.`
            ],
            warning: 'Không di chuyển miếng cá trong 2 phút đầu để da không bị rách dính đáy.'
          },
          {
            id: 2, shortName: 'Nấu sốt cam bơ tỏi', title: 'Hạ Mức 4 phi bơ tỏi & rút sánh nước cam tươi', durationLabel: '4 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Sánh sốt bóng vàng' },
            timers: [{ label: 'Nấu sốt cam 3p', seconds: 180 }],
            instructions: [
              `Hạ Mức 4, cho bơ lạt và tỏi băm đảo thơm 30 giây, rót nước cam tươi, mật ong và chút nước tương vào đun sôi nhẹ 3 phút đến khi sốt hơi sánh lại.`
            ],
            warning: 'Không đun sốt cam quá lửa kẻo mật ong cháy sậm làm đắng sốt.'
          },
          {
            id: 3, shortName: 'Rưới sốt & nghỉ cá', title: 'Hạ Mức 2 cho cá vào áo sốt 30 giây rồi dọn đĩa', durationLabel: '2 phút',
            heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Áo sốt không khô cá' },
            timers: [{ label: 'Áo sốt 45s', seconds: 45 }],
            instructions: [
              `Hạ Mức 2, đặt cá hồi trở lại nồi rưới đều sốt cam lên mặt cá 30–45 giây rồi tắt bếp, xếp ra đĩa cùng lát cam và tiêu đen.`
            ],
            warning: 'Không nấu lại cá quá 1 phút kẻo thịt cá bị chín quá tay và khô.'
          }
        ],
        'canh-rong-bien-dau-hu-tom': (n) => [
          {
            id: 1, shortName: 'Xào thơm tôm & rong biển', title: 'Xào thơm tôm tươi với dầu mè & rong biển ngâm nở', durationLabel: '3 phút',
            heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Khử tanh dậy mùi mè' },
            timers: [{ label: 'Xào tôm 2p', seconds: 120 }],
            instructions: [
              `Phi thơm tỏi băm với 1 thìa dầu mè ở Mức 5, cho ${formatQty(100 * n)}g tôm tươi và rong biển đã ngâm nở vào đảo đều 2 phút với chút nước tương.`
            ],
            warning: 'Xào sơ rong biển với dầu mè giúp canh thơm béo và hoàn toàn không bị tanh.'
          },
          {
            id: 2, shortName: 'Đun sôi nước canh', title: 'Tăng Mức 7 đun sôi nước canh ngọt thanh', durationLabel: '5 phút',
            heat: { level: 'Mức 7', watt: '1400W', temp: '185°C', ledCount: 7, isOffHighlight: false, color: '#EA580C', tag: 'Đun sôi nhanh' },
            timers: [{ label: 'Đun sôi 4p', seconds: 240 }],
            instructions: [
              `Đổ ${formatQty(500 * n)}ml nước lọc vào nồi, đậy nắp đun sôi ở Mức 7 khoảng 4 phút rồi hớt sạch bọt.`
            ],
            warning: 'Hớt bọt ngay khi sôi để nước canh trong.'
          },
          {
            id: 3, shortName: 'Thả đậu hũ & hoàn thiện', title: 'Hạ Mức 4 thả đậu hũ non nấu nhẹ 2 phút', durationLabel: '3 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Sôi nhẹ giữ đậu nguyên' },
            timers: [{ label: 'Nấu đậu hũ 2p', seconds: 120 }],
            instructions: [
              `Hạ Mức 4, thả nhẹ đậu hũ non cắt vuông vào nấu 2 phút, nêm lại vừa thanh rồi tắt bếp, thêm vài lát gừng sợi và hành lá.`
            ],
            warning: 'Không khuấy mạnh tay sau khi cho đậu hũ non vào.'
          }
        ],
        'canh-nam-rong-bien-dau-hu-chay': (n) => [
          {
            id: 1, shortName: 'Xào thơm nấm & rong biển', title: 'Xào nấm với dầu mè & hành boa-rô tạo nền ngọt chay', durationLabel: '3 phút',
            heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Dậy mùi nấm & mè' },
            timers: [{ label: 'Xào nấm 2p', seconds: 120 }],
            instructions: [
              `Phi thơm hành boa-rô với 1 thìa dầu mè ở Mức 5, cho nấm và rong biển ngâm nở vào đảo đều 2 phút với 1/2 thìa hạt nêm chay.`
            ],
            warning: 'Đảo nấm nhanh tay cho dậy mùi thơm trước khi châm nước.'
          },
          {
            id: 2, shortName: 'Đun sôi lấy nước ngọt', title: 'Tăng Mức 7 đun sôi nước canh thanh mát', durationLabel: '5 phút',
            heat: { level: 'Mức 7', watt: '1400W', temp: '185°C', ledCount: 7, isOffHighlight: false, color: '#EA580C', tag: 'Sôi bùng tiết ngọt' },
            timers: [{ label: 'Đun sôi 4p', seconds: 240 }],
            instructions: [
              `Đổ ${formatQty(500 * n)}ml nước lọc vào nồi, đun sôi ở Mức 7 khoảng 4 phút cho nấm tiết hết vị ngọt tự nhiên.`
            ],
            warning: 'Nếm thử độ ngọt nấm trước khi nêm thêm gia vị.'
          },
          {
            id: 3, shortName: 'Thả đậu hũ non', title: 'Hạ Mức 4 thả đậu hũ non nấu 2 phút & tắt bếp', durationLabel: '3 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Sôi nhẹ mịn đậu' },
            timers: [{ label: 'Nấu đậu hũ 2p', seconds: 120 }],
            instructions: [
              `Hạ Mức 4, thả nhẹ đậu hũ non vào nấu 2 phút, nêm vừa miệng rồi tắt bếp rắc gừng sợi và tiêu xay.`
            ],
            warning: 'Tránh khuấy mạnh để giữ khối đậu hũ vuông đẹp.'
          }
        ],
        'ca-ri-rau-cu-cot-dua-chay': (n) => [
          {
            id: 1, shortName: 'Phi sả & đảo rau củ', title: 'Phi thơm sả, bột cà ri & đảo săn khoai lang, cà rốt', durationLabel: '5 phút',
            heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Thơm bột cà ri' },
            timers: [{ label: 'Xào cà ri 4p', seconds: 240 }],
            instructions: [
              `Phi thơm sả đập dập và bột cà ri ở Mức 5 trong 30 giây, cho khoai lang, cà rốt và đậu hũ chiên vào đảo áo gia vị 3–4 phút.`
            ],
            warning: 'Chỉ đảo bột cà ri 30 giây ở Mức 5 để thơm nồng mà không cháy đắng.'
          },
          {
            id: 2, shortName: 'Ninh mềm rau củ', title: 'Đổ nước lọc ninh mềm khoai & cà rốt ở Mức 4', durationLabel: '12 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Ninh bùi rau củ' },
            timers: [{ label: 'Ninh rau củ 11p', seconds: 660 }],
            instructions: [
              `Châm ${formatQty(280 * n)}ml nước lọc ngập mặt rau củ, đậy nắp giữ Mức 4 ninh 11 phút cho khoai và cà rốt chín bùi.`
            ],
            warning: 'Chọc thử đũa qua khoai thấy mềm bở mới sang bước đổ cốt dừa.'
          },
          {
            id: 3, shortName: 'Rót cốt dừa béo mịn', title: 'Hạ Mức 2 rót nước cốt dừa đun sôi lăn tăn 3 phút', durationLabel: '4 phút',
            heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Béo mịn không tách dầu' },
            timers: [{ label: 'Nấu cốt dừa 3p', seconds: 180 }],
            instructions: [
              `Hạ Mức 2, rót ${formatQty(120 * n)}ml nước cốt dừa vào khuấy nhẹ 3 phút cho sôi lăn tăn, nêm lại vừa ăn rồi tắt bếp rắc lá húng quế.`
            ],
            warning: 'Tuyệt đối không đun sôi mạnh sau khi đổ nước cốt dừa kẻo bị tách dầu.'
          }
        ],
        'com-ca-ri-ga-nhat': (n) => [
          {
            id: 1, shortName: 'Xào thơm gà & rau củ', title: 'Xào săn thịt gà, hành tây, cà rốt & khoai tây', durationLabel: '5 phút',
            heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Xào săn khóa ngọt' },
            timers: [{ label: 'Xào gà rau củ 4p', seconds: 240 }],
            instructions: [
              `Làm nóng 1 thìa dầu ở Mức 6, xào hành tây múi cau 1 phút cho trong rồi cho ${formatQty(180 * n)}g thịt gà, khoai tây và cà rốt vào đảo săn 3 phút.`
            ],
            warning: 'Cắt khoai tây và cà rốt kích thước đều nhau để chín cùng lúc.'
          },
          {
            id: 2, shortName: 'Ninh mềm nước dùng', title: 'Hạ Mức 4 ninh mềm gà & khoai tây trong 12 phút', durationLabel: '13 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Ninh mềm rau củ' },
            timers: [{ label: 'Ninh mềm 12p', seconds: 720 }],
            instructions: [
              `Đổ ${formatQty(350 * n)}ml nước lọc ngập nguyên liệu, đun sôi hớt bọt rồi đậy nắp giữ Mức 4 ninh 12 phút cho khoai mềm bùi.`
            ],
            warning: 'Chỉ thả viên cà ri Nhật sau khi khoai đã chín mềm.'
          },
          {
            id: 3, shortName: 'Hòa viên cà ri sánh mượt', title: 'Tắt bếp thả viên cà ri rồi bật Mức 2 khuấy sánh 4 phút', durationLabel: '5 phút',
            heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Khuấy sánh chống khét' },
            timers: [{ label: 'Khuấy sánh 4p', seconds: 240 }],
            instructions: [
              `Tắt bếp thả viên cà ri Nhật vào khuấy tan hoàn toàn, sau đó bật Mức 2 khuấy đều sát đáy 4 phút cho sốt sánh nâu bóng mượt rồi chan lên cơm nóng.`
            ],
            warning: 'Luôn khuấy liên tục sát đáy ở Mức 2 vì sốt cà ri đặc rất dễ bén đáy nồi bếp từ.'
          }
        ],
        'chao-ca-hoi-cai-bo-xoi': (n) => [
          {
            id: 1, shortName: 'Áp chảo & dằm cá hồi', title: 'Áp chảo chín cá hồi với chút gừng & xé nhỏ bỏ xương', durationLabel: '4 phút',
            heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Chín thơm không tanh' },
            timers: [{ label: 'Áp chảo cá 3p', seconds: 180 }],
            instructions: [
              `Làm nóng 1/2 thìa dầu ô liu với 1 lát gừng ở Mức 5, áp chảo ${formatQty(100 * n)}g cá hồi 3 phút cho chín thơm rồi gắp ra dĩa dằm tơi, kiểm tra kỹ xương dăm.`
            ],
            warning: 'Vớt bỏ lát gừng trước khi nấu cháo để vị cháo dịu nhẹ.'
          },
          {
            id: 2, shortName: 'Ninh nhừ cháo trắng', title: 'Ninh cháo liu riu Mức 3 cho hạt gạo nở sánh mịn', durationLabel: '13 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Ninh nhừ chống trào' },
            timers: [{ label: 'Ninh cháo 12p', seconds: 720 }],
            instructions: [
              `Cho cơm nguội/gạo đã vo và ${formatQty(500 * n)}ml nước vào nồi, đun sôi rồi hạ Mức 3 đậy hé nắp nấu 12 phút, khuấy nhẹ vài lần cho cháo sánh mịn.`
            ],
            warning: 'Đậy hé nắp và giữ Mức 3 để cháo không bị trào bọt ra mặt bếp từ.'
          },
          {
            id: 3, shortName: 'Trộn cá, rau & dầu ô liu', title: 'Hạ Mức 2 thả cải bó xôi, cá hồi & rưới dầu ô liu', durationLabel: '3 phút',
            heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Giữ vitamin rau xanh' },
            timers: [{ label: 'Chín rau 2p', seconds: 120 }],
            instructions: [
              `Hạ Mức 2, cho cải bó xôi băm nhỏ và cá hồi dằm vào khuấy đều 2 phút cho rau vừa chín xanh, nêm nhạt vừa ăn.`,
              `Tắt bếp, rưới 1 thìa dầu ô liu nguyên chất trộn đều múc nóng.`
            ],
            warning: 'Chỉ rưới dầu ô liu sau khi tắt bếp để giữ trọn dưỡng chất Omega-3.'
          }
        ],
        'dau-hu-non-hap-tom-thit': (n) => [
          {
            id: 1, shortName: 'Xếp đậu & tạo nhân', title: 'Cắt đậu hũ non, xếp nhân tôm thịt & rưới nước tương', durationLabel: '4 phút',
            heat: { level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', ledCount: 0, isOffHighlight: true, color: '#16A34A', tag: 'Chuẩn bị không bật bếp' },
            timers: [],
            instructions: [
              `Cắt đậu hũ non thành khoanh dày xếp vào đĩa sâu lòng chịu nhiệt, phết đều hỗn hợp ${formatQty(100 * n)}g tôm thịt bằm đã ướp gừng tiêu lên mặt đậu.`
            ],
            warning: 'Dùng đĩa sâu lòng vì đậu hũ non sẽ tiết ra nước ngọt khi hấp.'
          },
          {
            id: 2, shortName: 'Đun sôi nước hấp', title: 'Đun sôi bùng nước dưới xửng ở Mức 8 trước khi đặt đĩa', durationLabel: '2 phút',
            heat: { level: 'Mức 8', watt: '1600W', temp: '200°C', ledCount: 8, isOffHighlight: false, color: '#DC2626', tag: 'Tạo hơi nước mạnh' },
            timers: [{ label: 'Đun sôi nước 2p', seconds: 120 }],
            instructions: [
              `Đổ 2–3cm nước vào nồi, đặt xửng hấp và bật Mức 8 đun sôi bùng hơi nước trong 2 phút.`
            ],
            warning: 'Nước phải sôi có hơi trước khi cho đĩa vào để nhân tôm thịt chín nhanh giữ độ ngọt.'
          },
          {
            id: 3, shortName: 'Hấp chín Mức 4', title: 'Hạ Mức 4 đậy nắp hấp 8–10 phút & rưới dầu hành', durationLabel: '10 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Hấp chín mịn đậu' },
            timers: [{ label: 'Hấp đậu tôm thịt 9p', seconds: 540 }],
            instructions: [
              `Đặt đĩa đậu vào xửng, hạ Mức 4 đậy kín nắp hấp 9 phút cho tôm thịt chín mọng.`,
              `Rưới nước tương pha nhẹ, rắc hành lá ngò rí, đậy nắp thêm 30 giây rồi tắt bếp.`
            ],
            warning: 'Không hấp quá 12 phút kẻo đậu hũ non bị rỗ mặt và thịt bằm bị khô.'
          }
        ],
        'che-dau-xanh-nha-dam-1-noi': (n) => [
          {
            id: 1, shortName: 'Đun sôi & hớt bọt đậu', title: 'Đun sôi đậu xanh lá dứa Mức 7 & hớt sạch bọt', durationLabel: '4 phút',
            heat: { level: 'Mức 7', watt: '1400W', temp: '185°C', ledCount: 7, isOffHighlight: false, color: '#EA580C', tag: 'Sôi nhanh hớt bọt' },
            timers: [{ label: 'Đun sôi hớt bọt 3p', seconds: 180 }],
            instructions: [
              `Cho ${formatQty(90 * n)}g đậu xanh đã ngâm mềm cùng ${formatQty(600 * n)}ml nước và bó lá dứa vào nồi, đun sôi Mức 7 khoảng 3 phút rồi hớt sạch bọt.`
            ],
            warning: 'Hớt sạch bọt ngay lúc đầu giúp nồi chè trong và thơm mùi lá dứa.'
          },
          {
            id: 2, shortName: 'Ninh mềm đậu xanh', title: 'Hạ Mức 3 ninh liu riu 13 phút cho hạt đậu nở bở', durationLabel: '14 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Ninh nở không nát' },
            timers: [{ label: 'Ninh đậu xanh 13p', seconds: 780 }],
            instructions: [
              `Hạ Mức 3 đậy hé nắp ninh liu riu 13 phút đến khi hạt đậu xanh nở bung mềm bở.`
            ],
            warning: 'Tuyệt đối không cho đường vào trước khi hạt đậu chín mềm kẻo bị sượng.'
          },
          {
            id: 3, shortName: 'Hòa đường & thả nha đam', title: 'Hòa đường phèn & thả nha đam giòn ở Mức 2', durationLabel: '4 phút',
            heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Giữ nha đam giòn mát' },
            timers: [{ label: 'Tan đường 3p', seconds: 180 }],
            instructions: [
              `Hạ Mức 2, vớt bỏ lá dứa, thêm đường phèn và xíu muối khuấy tan 2 phút.`,
              `Thả nha đam đã chần ráo nhớt vào đảo nhẹ 1 phút rồi tắt bếp ngay để nha đam giữ độ giòn sần sật.`
            ],
            warning: 'Không nấu nha đam quá lâu trên lửa lớn vì sẽ bị mềm nhũn và tiết nhớt.'
          }
        ],
        'che-hat-sen-long-nhan-1-noi': (n) => [
          {
            id: 1, shortName: 'Đun sôi hạt sen', title: 'Đun sôi hạt sen tươi/khô đã ngâm & hớt sạch bọt', durationLabel: '4 phút',
            heat: { level: 'Mức 7', watt: '1400W', temp: '185°C', ledCount: 7, isOffHighlight: false, color: '#EA580C', tag: 'Sôi nhanh trong nước' },
            timers: [{ label: 'Đun sôi 3p', seconds: 180 }],
            instructions: [
              `Cho ${formatQty(80 * n)}g hạt sen đã bỏ tim sen cùng ${formatQty(650 * n)}ml nước vào nồi đun sôi Mức 7, hớt sạch bọt.`
            ],
            warning: 'Kiểm tra kỹ để loại bỏ hết tim sen xanh tránh làm đắng nồi chè.'
          },
          {
            id: 2, shortName: 'Ninh bở hạt sen', title: 'Hạ Mức 3 ninh liu riu 15 phút cho sen bở tơi nguyên hạt', durationLabel: '16 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Ninh bở nguyên hạt' },
            timers: [{ label: 'Ninh hạt sen 15p', seconds: 900 }],
            instructions: [
              `Hạ Mức 3 đậy nắp ninh liu riu 15 phút đến khi bóp nhẹ hạt sen thấy mềm bở nhưng vẫn giữ nguyên hình đẹp mắt.`
            ],
            warning: 'Không khuấy mạnh khi hạt sen đã mềm để nước chè trong veo.'
          },
          {
            id: 3, shortName: 'Đường phèn & long nhãn', title: 'Hòa đường phèn & thả nhãn tươi/long nhãn ở Mức 2', durationLabel: '4 phút',
            heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Thơm thanh không nát nhãn' },
            timers: [{ label: 'Hòa đường & nhãn 3p', seconds: 180 }],
            instructions: [
              `Hạ Mức 2 cho đường phèn vào khuấy tan nhẹ 2 phút, thả long nhãn (hoặc cùi nhãn tươi) vào nấu đúng 1 phút rồi tắt bếp.`
            ],
            warning: 'Tắt bếp ngay sau khi thả nhãn tươi 1 phút để cùi nhãn giữ độ giòn ngọt.'
          }
        ],
        'che-chuoi-chung-bot-bang-1-noi': (n) => [
          {
            id: 1, shortName: 'Nấu trong bột báng', title: 'Luộc bột báng Mức 5 đến khi hạt trong suốt', durationLabel: '8 phút',
            heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Nấu nở trong hạt' },
            timers: [{ label: 'Nấu bột báng 7p', seconds: 420 }],
            instructions: [
              `Cho bột báng đã ngâm nở cùng nước lọc và lá dứa vào nấu ở Mức 5 khoảng 7 phút, khuấy nhẹ đều tay cho hạt bột báng chuyển trong.`
            ],
            warning: 'Ngâm bột báng trước 15 phút để nấu nhanh trong không bị lõi trắng.'
          },
          {
            id: 2, shortName: 'Nấu chuối chín dẻo', title: 'Hạ Mức 4 thả chuối sứ đã ướp đường nấu thấm 6 phút', durationLabel: '7 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Chuối dẻo thơm ngọt' },
            timers: [{ label: 'Nấu chuối 6p', seconds: 360 }],
            instructions: [
              `Hạ Mức 4, thả ${formatQty(150 * n)}g chuối sứ cắt khoanh (đã ướp chút đường và muối) vào nấu 6 phút cho miếng chuối dẻo trong và ngọt đậm.`
            ],
            warning: 'Chọn chuối sứ chín tới (vỏ lốm đốm nhẹ) sẽ dẻo thơm và không bị chát.'
          },
          {
            id: 3, shortName: 'Rót cốt dừa béo sánh', title: 'Hạ Mức 2 rót nước cốt dừa đun sôi lăn tăn & rắc đậu phộng', durationLabel: '4 phút',
            heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Béo mịn không tách dầu' },
            timers: [{ label: 'Nấu cốt dừa 3p', seconds: 180 }],
            instructions: [
              `Hạ Mức 2, rót nước cốt dừa và chút muối vào khuấy nhẹ 3 phút cho vừa sôi lăn tăn rồi tắt bếp, múc ra chén rắc đậu phộng và mè rang.`
            ],
            warning: 'Không đun sôi bùng sau khi cho nước cốt dừa.'
          }
        ],
        'che-troi-nuoc-gung-nong-1-noi': (n) => [
          {
            id: 1, shortName: 'Luộc nổi viên trôi nước', title: 'Luộc viên bánh Mức 6 đến khi nổi phồng trên mặt nước', durationLabel: '7 phút',
            heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Luộc chín dẻo' },
            timers: [{ label: 'Luộc viên nổi 5p', seconds: 300 }],
            instructions: [
              `Đun sôi nồi nước ở Mức 6, thả nhẹ các viên trôi nước nhân đậu xanh vào luộc đến khi viên nổi lên mặt thì nấu thêm 1 phút, vớt ra ngâm tô nước lạnh cho dẻo mịn không dính.`
            ],
            warning: 'Nặn vỏ bột dày vừa phải và miết kín mép để nhân đậu xanh không bị bung khi luộc.'
          },
          {
            id: 2, shortName: 'Nấu nước đường gừng', title: 'Đun đường thốt nốt/đường vàng cùng gừng sợi thơm cay', durationLabel: '6 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Thơm cay ấm bụng' },
            timers: [{ label: 'Nấu nước đường 5p', seconds: 300 }],
            instructions: [
              `Đổ bỏ nước luộc, cho ${formatQty(300 * n)}ml nước mới, đường vàng/thốt nốt, gừng thái sợi và lá dứa vào nấu ở Mức 4 khoảng 5 phút cho thơm nồng.`
            ],
            warning: 'Cho 1 nhúm thật nhỏ muối tinh giúp vị ngọt đường thốt nốt đậm đà sâu hơn.'
          },
          {
            id: 3, shortName: 'Áo đường & rưới cốt dừa', title: 'Hạ Mức 2 thả viên bánh vào thấm đường gừng 3 phút', durationLabel: '4 phút',
            heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Thấm ngọt dẻo mềm' },
            timers: [{ label: 'Thấm đường gừng 3p', seconds: 180 }],
            instructions: [
              `Hạ Mức 2, vớt viên trôi nước thả vào nồi nước đường gừng đun liu riu 3 phút cho bánh thấm vị rồi tắt bếp, chan nước cốt dừa và rắc mè rang.`
            ],
            warning: 'Không đun quá lâu ở bước cuối kẻo vỏ bột nếp bị nhũn mất độ dẻo.'
          }
        ],
        'che-dau-den-nuoc-cot-dua-1-noi': (n) => [
          {
            id: 1, shortName: 'Đun sôi đậu đen', title: 'Đun sôi đậu đen đã ngâm Mức 8 & hớt sạch bọt', durationLabel: '4 phút',
            heat: { level: 'Mức 8', watt: '1600W', temp: '200°C', ledCount: 8, isOffHighlight: false, color: '#DC2626', tag: 'Đun sôi nhanh' },
            timers: [{ label: 'Đun sôi 3p', seconds: 180 }],
            instructions: [
              `Cho ${formatQty(90 * n)}g đậu đen đã ngâm mềm (6–8 tiếng) cùng ${formatQty(650 * n)}ml nước và xíu muối vào nồi, đun sôi bùng ở Mức 8 rồi hớt bọt.`
            ],
            warning: 'Thêm 1 nhúm muối nhỏ giúp hạt đậu đen nhanh bở và bùi hơn.'
          },
          {
            id: 2, shortName: 'Ninh nhừ đậu đen', title: 'Hạ Mức 3 đậy nắp ninh liu riu 22 phút cho đậu bở tan', durationLabel: '23 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Ninh bở không sượng' },
            timers: [{ label: 'Ninh đậu đen 22p', seconds: 1320 }],
            instructions: [
              `Hạ Mức 3 đậy kín nắp ninh liu riu 22 phút đến khi bóp nhẹ hạt đậu thấy mềm tan.`
            ],
            warning: 'Không cho đường trước khi đậu thật mềm kẻo hạt đậu bị sượng cứng.'
          },
          {
            id: 3, shortName: 'Rim thấm đường & thưởng thức', title: 'Hòa đường & trân châu bột lọc ở Mức 2 trong 6 phút', durationLabel: '7 phút',
            heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Thấm ngọt đậm đà' },
            timers: [{ label: 'Nấu thấm đường 6p', seconds: 360 }],
            instructions: [
              `Hạ Mức 2, cho ${formatQty(60 * n)}g đường và trân châu bột lọc vào nấu thêm 6 phút cho hạt đậu thấm ngọt.`,
              `Tắt bếp, múc ra ly rưới nước cốt dừa béo, dừa nạo sợi và thêm đá bào nếu thích.`
            ],
            warning: 'Chè đậu đen sẽ ngọt đậm hơn khi nguội và thơm nhất khi ăn kèm đá bào.'
          }
        ],
        'tao-pho-duong-hoa-nhai-1-noi': (n) => [
          {
            id: 1, shortName: 'Nấu sữa đậu nành rau câu', title: 'Khuấy tan bột rau câu dẻo trong sữa đậu nành ở Mức 3', durationLabel: '5 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Khuấy mịn không khét' },
            timers: [{ label: 'Khuấy sữa 4p', seconds: 240 }],
            instructions: [
              `Hòa tan thật kỹ ${formatQty(1.5 * n)}g bột rau câu dẻo với ${formatQty(350 * n)}ml sữa đậu nành trước khi bật bếp, sau đó khuấy đều ở Mức 3 khoảng 4 phút đến khi vừa sôi lăn tăn.`,
              `Hớt sạch bọt trên mặt rồi rót ra tô để nguội hẳn và làm mát 1–2 tiếng cho đông mịn.`
            ],
            warning: 'Hớt thật sạch bọt khí để mặt tào phớ láng mịn như lụa.'
          },
          {
            id: 2, shortName: 'Nấu nước đường gừng', title: 'Đun đường vàng & gừng lát ở Mức 4 cho thơm ấm', durationLabel: '5 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Nước đường thơm gừng' },
            timers: [{ label: 'Nấu nước đường 4p', seconds: 240 }],
            instructions: [
              `Rửa sạch nồi, cho ${formatQty(150 * n)}ml nước, đường vàng và gừng thái lát vào đun sôi nhẹ ở Mức 4 khoảng 4 phút cho sánh thơm dịu.`
            ],
            warning: 'Không đun cạn quá đặc sẽ làm gắt cổ khi chan tào phớ.'
          },
          {
            id: 3, shortName: 'Ủ hoa nhài & hớt tào phớ', title: 'Tắt bếp ủ hoa nhài thơm thanh & hớt lát mỏng thưởng thức', durationLabel: '3 phút',
            heat: { level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', ledCount: 0, isOffHighlight: true, color: '#16A34A', tag: 'Ủ hương hoa nhài' },
            timers: [{ label: 'Ủ hoa nhài 2p', seconds: 120 }],
            instructions: [
              `Tắt bếp thả hoa nhài khô/tươi vào ủ 2 phút cho nước đường dậy hương thanh tao.`,
              `Dùng thìa dẹt hớt từng lát tào phớ mỏng vào chén, chan nước đường gừng hoa nhài (ăn nóng hoặc thêm đá đều tuyệt ngon).`
            ],
            warning: 'Chỉ thả hoa nhài khi đã tắt bếp để hoa không bị nồng đắng.'
          }
        ],
        'thit-kho-trung-cut': (n) => [
          {
            id: 1, shortName: 'Thắng màu & đảo săn thịt', title: 'Thắng đường cánh gián & đảo săn thịt ba chỉ', durationLabel: '5 phút',
            heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Lên màu & săn thịt' },
            timers: [{ label: 'Đảo săn ba chỉ 4p', seconds: 240 }],
            instructions: [
              `Thắng 1 thìa cà phê đường với chút dầu ăn ở Mức 5 đến màu cánh gián, cho hành tỏi và ${formatQty(180 * n)}g thịt ba chỉ vào đảo săn 4 phút cho xém cạnh.`
            ],
            warning: 'Đảo săn thịt trước giúp miếng mỡ trong bóng và không bị ngấy.'
          },
          {
            id: 2, shortName: 'Kho mềm thịt liu riu', title: 'Đổ nước dừa/nước lọc & kho liu riu Mức 3 trong 15 phút', durationLabel: '16 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Kho liu riu mềm mỡ' },
            timers: [{ label: 'Kho thịt 15p', seconds: 900 }],
            instructions: [
              `Nêm nước mắm ngon, đổ nước dừa tươi/nước lọc xâm xấp mặt thịt, đậy nắp hạ Mức 3 kho liu riu 15 phút cho thịt mềm rục.`
            ],
            warning: 'Hớt bọt lúc nước vừa sôi để nước kho trong đẹp.'
          },
          {
            id: 3, shortName: 'Thả trứng cút & keo sốt', title: 'Thả trứng cút bóc vỏ kho mở nắp 6 phút cho sốt sánh bóng', durationLabel: '7 phút',
            heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Keo sốt đậm đà' },
            timers: [{ label: 'Kho trứng cút 6p', seconds: 360 }],
            instructions: [
              `Hạ Mức 2 mở nắp, thả trứng cút đã luộc bóc vỏ vào kho thêm 6 phút cho trứng thấm màu nâu óng và nước sốt hơi sánh lại, rắc tiêu hành rồi tắt bếp.`
            ],
            warning: 'Thả trứng cút ở bước cuối để lòng trắng không bị dai cứng.'
          }
        ],
        'bun-rieu-cua-1-noi': (n) => [
          {
            id: 1, shortName: 'Xào cà chua tạo màu', title: 'Phi hành tím, xào mềm cà chua với gạch cua & múc riêng', durationLabel: '4 phút',
            heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Lên màu đỏ đẹp' },
            timers: [{ label: 'Xào cà chua 3p', seconds: 180 }],
            instructions: [
              `Phi thơm hành tím với 1 thìa dầu ở Mức 5, xào cà chua bổ múi cau cùng gạch cua 3 phút cho lên màu đỏ cam đẹp mắt rồi múc riêng ra chén.`
            ],
            warning: 'Xào cà chua trước giúp nước bún riêu lên màu đỏ tự nhiên cực hấp dẫn.'
          },
          {
            id: 2, shortName: 'Đun nhẹ đóng tảng riêu', title: 'Đun nước cua ở Mức 4 không khuấy để riêu nổi đóng tảng dày', durationLabel: '12 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Sôi nhẹ đóng tảng riêu' },
            timers: [{ label: 'Đóng riêu cua 10p', seconds: 600 }],
            instructions: [
              `Đổ ${formatQty(650 * n)}ml nước lọc cua vào nồi, thêm xíu muối, bật Mức 4 đun từ từ (không khuấy mạnh) đến khi thịt cua nổi lên đóng thành tảng dày thì nhẹ tay gạt sang một góc nồi.`
            ],
            warning: 'Tuyệt đối không đun sôi trào mạnh kẻo tảng riêu cua bị vỡ vụn.'
          },
          {
            id: 3, shortName: 'Hoàn thiện & chan bún', title: 'Trút cà chua, đậu hũ, giấm bỗng & nêm chua thanh ở Mức 3', durationLabel: '6 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Sôi lăn tăn giữ riêu' },
            timers: [{ label: 'Nấu thấm vị 5p', seconds: 300 }],
            instructions: [
              `Hạ Mức 3, thả nhẹ cà chua xào, đậu hũ chiên và giấm bỗng (hoặc me) vào góc nồi nấu 5 phút, nêm mắm tôm/nước mắm vừa ăn rồi tắt bếp chan lên bún tươi và rau sống.`
            ],
            warning: 'Rót cà chua vào mép nồi nhẹ tay để giữ nguyên tảng riêu cua đẹp mắt.'
          }
        ],
        'sup-bi-do-kem-tuoi': (n) => [
          {
            id: 1, shortName: 'Xào bơ & bí đỏ', title: 'Xào thơm hành tây & bí đỏ với bơ lạt (không tỏi – dịu nhẹ)', durationLabel: '4 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Dịu ngọt không cháy bơ' },
            timers: [{ label: 'Xào bí đỏ 3p', seconds: 180 }],
            instructions: [
              `Làm tan chảy ${formatQty(10 * n)}g bơ lạt ở Mức 4, cho hành tây và ${formatQty(220 * n)}g bí đỏ cắt lát mỏng vào đảo đều 3 phút cho dậy mùi thơm ngọt dịu.`
            ],
            warning: 'Không dùng tỏi giúp vị súp thanh dịu, rất hợp cho bé ăn dặm hoặc bữa tối nhẹ bụng.'
          },
          {
            id: 2, shortName: 'Ninh nhừ & xay mịn', title: 'Ninh mềm bí đỏ ở Mức 3 rồi xay/tán mịn mượt', durationLabel: '12 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Ninh nhừ mịn mượt' },
            timers: [{ label: 'Ninh bí 11p', seconds: 660 }],
            instructions: [
              `Đổ ${formatQty(250 * n)}ml nước lọc ngập bí, đậy nắp ninh ở Mức 3 đúng 11 phút cho bí chín nhừ hoàn toàn, sau đó tắt bếp dùng máy xay cầm tay (hoặc rây/muôi) tán thật mịn.`
            ],
            warning: 'Lọc qua rây 1 lần nếu muốn kết cấu súp mịn mượt chuẩn nhà hàng.'
          },
          {
            id: 3, shortName: 'Hòa kem sữa & phô mai', title: 'Hạ Mức 2 khuấy ấm kem tươi/sữa tươi không để sôi bùng', durationLabel: '3 phút',
            heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Khuấy ấm béo mượt' },
            timers: [{ label: 'Khuấy kem sữa 2p', seconds: 120 }],
            instructions: [
              `Bật Mức 2, rót ${formatQty(100 * n)}ml kem tươi/sữa tươi vào khuấy nhẹ 2 phút cho súp vừa bốc hơi ấm mịn, nêm chút muối rồi tắt bếp thưởng thức ngay.`
            ],
            warning: 'Không đun sôi bùng sau khi rót kem sữa để tránh tách béo.'
          }
        ]
      };

      // Differentiate sup-bi-do-kem-tuoi from pumpkin-cream-soup cleanly
      const supBiDo = RECIPES.find(r => r.id === 'sup-bi-do-kem-tuoi');
      if (supBiDo) {
        supBiDo.title = 'Súp Bí Đỏ Kem Sữa Mịn Dịu (Không Tỏi – Dễ Tiêu)';
        supBiDo.shortTitle = 'Súp Bí Đỏ Kem Sữa Dịu';
        supBiDo.heroDesc = 'Phiên bản súp bí đỏ kem sữa thanh dịu, không tỏi – lý tưởng cho bữa tối nhẹ bụng, người mới ốm dậy hoặc bé tập ăn.';
      }

      // Apply V9 3-step upgrades
      RECIPES.forEach((r) => {
        if (V9_STEP_UPGRADES[r.id]) {
          r.buildSteps = V9_STEP_UPGRADES[r.id];
        }
      });

      // Phase 4: 30 Bespoke Rescue Cases for flagship / tricky dishes
      const V9_BESPOKE_RESCUE = {
        'bo-kho-banh-mi-1-noi': [
          { id: 'bk-tough', label: 'Thịt bò kho còn dai, chưa mềm', icon: 'flame', cause: 'Miếng bò cắt quá dày hoặc thời gian hầm dưới 30 phút.', fixes: ['Châm thêm 100ml nước sôi (hoặc nước dừa), đậy kín nắp hạ <strong>Mức 3 (600W)</strong> hầm thêm 15–20 phút.'], dont: 'Không tăng lửa lớn ép cạn nước khi thịt còn dai.' },
          { id: 'bk-thin', label: 'Nước bò kho bị loãng, kém bóng', icon: 'droplets', cause: 'Cho nhiều nước hoặc chưa tạo độ sánh.', fixes: ['Hòa 1 thìa cà phê bột năng với 2 thìa nước lạnh rót từ từ vào nồi đang sôi nhẹ ở Mức 4, khuấy đều 1 phút.'], dont: 'Không đổ bột năng khô trực tiếp vào nồi nóng kẻo vón cục.' }
        ],
        'bo-sot-vang-ruou-do-1-noi': [
          { id: 'bsv-alcohol', label: 'Sốt còn mùi cồn hăng của rượu vang', icon: 'wind', cause: 'Đậy nắp ngay sau khi rót rượu khiến cồn chưa kịp bay hơi.', fixes: ['Mở nắp đun ở Mức 5 khoảng 3–4 phút cho cồn bay hết, thêm 1/2 thìa đường phèn hoặc 1 thìa tương cà để dịu vị.'], dont: 'Không đổ thêm rượu vang sống vào bước cuối.' },
          { id: 'bsv-sour', label: 'Sốt hơi chua gắt do rượu & cà chua', icon: 'sparkles', cause: 'Vang đỏ chua kết hợp cà chua nhiều axit.', fixes: ['Thêm 1/2 thìa bơ lạt và 1/2 thìa cà phê đường nâu đảo tan ở Mức 3 để sốt tròn vị béo dịu.'], dont: 'Không dùng quá nhiều đường làm mất vị vang.' }
        ],
        'vit-om-sau-khoai-mon-1-noi': [
          { id: 'vos-sour', label: 'Nước om bị quá chua do dầm nhiều sấu', icon: 'droplets', cause: 'Dầm quá nhiều quả sấu cùng lúc.', fixes: ['Vớt bỏ xác sấu, châm thêm 100ml nước dừa tươi (hoặc nước sôi) + 1/2 thìa đường phèn đun sôi nhẹ 2 phút.'], dont: 'Không thêm nhiều muối để át chua.' },
          { id: 'vos-mushy', label: 'Khoai môn bị bở nát làm đục nước', icon: 'flame', cause: 'Khuấy mạnh tay hoặc cho khoai vào quá sớm.', fixes: ['Hạ ngay Mức 2, không khuấy nữa — phần tinh bột khoai sẽ tự tạo độ sánh bùi rất ngon khi ăn kèm bún.'], dont: 'Không dùng vá đảo mạnh từ đáy nồi.' }
        ],
        'ca-kho-to-ba-chi-1-noi': [
          { id: 'ckt-broken', label: 'Khứa cá bị nát khi kho', icon: 'alert-triangle', cause: 'Trở mặt cá nhiều lần hoặc đun sôi quá mạnh.', fixes: ['Không lật cá nữa; chỉ nghiêng nồi dùng muôi múc nước kho rưới đều lên mặt cá ở Mức 2 (450W).'], dont: 'Không dùng đũa gắp lật cá đang mềm nóng.' },
          { id: 'ckt-salty', label: 'Nước cá kho bị mặn gắt', icon: 'droplets', cause: 'Kho cạn nước quá nhanh làm muối cô đặc.', fixes: ['Châm thêm 60–80ml nước dừa tươi (hoặc nước nóng + 1/2 thìa đường) đun liu riu 2 phút rồi tắt bếp.'], dont: 'Không đổ nước lạnh vào nồi cá kho đang sôi kẻo cá bị tanh.' }
        ],
        'thit-kho-trung-cut': [
          { id: 'tktc-pale', label: 'Màu thịt kho bị nhạt, kém bóng', icon: 'sparkles', cause: 'Thắng đường chưa tới màu cánh gián.', fixes: ['Thêm 1/2 thìa nước màu dừa (hoặc 1 thìa hắc xì dầu) + mở nắp đun Mức 3 khoảng 3 phút cho sốt sánh bóng.'], dont: 'Không thắng đường cháy đen đổ vào làm đắng cả nồi.' },
          { id: 'tktc-egg', label: 'Trứng cút bị dai cứng vỏ', icon: 'flame', cause: 'Thả trứng cút vào kho từ đầu quá lâu.', fixes: ['Vớt trứng ra trước nếu thịt cần kho thêm, chỉ cho trứng vào lại 3 phút cuối cho nóng thấm.'], dont: 'Không đun trứng cút lửa lớn quá 10 phút.' }
        ],
        'thit-rang-chay-canh': [
          { id: 'trcc-hard', label: 'Thịt rang bị khô cứng', icon: 'wind', cause: 'Rang lửa quá cao làm kiệt sạch nước thịt trước khi nêm.', fixes: ['Thêm 2–3 thìa nước nóng + 1 thìa nước mắm đường, đậy nắp om nhanh 2 phút ở Mức 3 cho thịt mềm bóng lại.'], dont: 'Không rang tiếp trên chảo khô nóng.' },
          { id: 'trcc-burn', label: 'Đường mắm bị cháy khét đen chảo', icon: 'flame', cause: 'Đổ hỗn hợp mắm đường khi chảo đang ở Mức 7–8.', fixes: ['Tắt bếp ngay, gắp thịt sang chén khác, bỏ phần sốt cháy đáy rồi pha nhanh 1 thìa mắm đường đảo lại ở Mức 3.'], dont: 'Không đảo tiếp phần đường đã khét đắng.' }
        ],
        'suon-non-rim-chua-ngot': [
          { id: 'sn-tough', label: 'Sườn non còn dai chưa róc xương', icon: 'flame', cause: 'Chưa ninh sơ sườn đủ thời gian trước khi rim sốt.', fixes: ['Châm 80ml nước sôi, đậy nắp hạ Mức 3 om thêm 12 phút rồi mở nắp rim kẹo lại.'], dont: 'Không cố rim khô khi thịt sườn còn dai.' },
          { id: 'sn-sour', label: 'Sốt rim quá chua hoặc quá ngọt', icon: 'droplets', cause: 'Tỷ lệ giấm/chanh và đường chưa cân bằng.', fixes: ['Quá chua: thêm 1/2 thìa đường + 1/2 thìa tương cà. Quá ngọt: vắt thêm 1/2 thìa nước cốt chanh/giấm và chút nước mắm.'], dont: 'Không nêm giấm khi tắt bếp hoàn toàn sẽ còn mùi hăng.' }
        ],
        'canh-ga-chien-nuoc-mam-1-noi': [
          { id: 'cg-soggy', label: 'Da cánh gà bị ỉu, hết giòn sau khi áo sốt', icon: 'wind', cause: 'Sốt mắm còn quá loãng hoặc đảo quá lâu trong nồi.', fixes: ['Cô đặc sốt mắm đường tỏi ở Mức 4 cho sệt kẹo trước, sau đó tắt bếp mới trút cánh gà vào xóc nhanh 15 giây.'], dont: 'Không đậy nắp sau khi đã áo sốt nước mắm.' }
        ],
        'ga-nau-tieu-xanh-banh-mi-1-noi': [
          { id: 'gntx-spicy', label: 'Nước hầm bị quá cay nồng mùi tiêu', icon: 'flame', cause: 'Đập nát quá nhiều hạt tiêu xanh từ đầu.', fixes: ['Vớt bớt nhánh tiêu xanh ra, thêm 80ml nước dừa tươi (hoặc 2 thìa sữa tươi không đường) đun nhẹ 2 phút để dịu vị cay.'], dont: 'Không đun sôi quá lâu làm tinh dầu tiêu bị đắng.' }
        ],
        'chan-gio-ham-nam-dong-co-1-noi': [
          { id: 'cg-cloudy', label: 'Nước hầm chân giò bị đục hoặc hôi', icon: 'droplets', cause: 'Chưa chần kỹ hoặc đun sôi quá mạnh làm vỡ mỡ.', fixes: ['Hạ ngay Mức 2, vớt thật sạch bọt mỡ trên mặt, thả thêm 2 lát gừng nướng và 1 nhánh hành lá để khử mùi.'], dont: 'Không đậy kín nắp đun Mức 7–8 khi hầm xương.' }
        ],
        'ga-rim-mam-toi': [
          { id: 'grmt-burn', label: 'Tỏi phi bị cháy đắng khi rim', icon: 'flame', cause: 'Cho tỏi băm vào rim chung quá sớm ở lửa cao.', fixes: ['Tắt bếp vớt bỏ tỏi cháy, châm 2 thìa nước nóng làm dịu sốt rồi rắc tỏi phi vàng mới vào bước cuối.'], dont: 'Không để tỏi sống rim quá 5 phút trên lửa lớn.' }
        ],
        'tom-rim-thit-ba-chi': [
          { id: 'trtb-dry', label: 'Tôm bị khô cứng vỏ', icon: 'wind', cause: 'Cho tôm vào rim từ đầu quá lâu cùng thịt.', fixes: ['Gắp tôm ra trước khi rim thịt kẹo, hoặc thêm 2 thìa nước nóng đảo nhẹ ở Mức 3 cho lớp sốt bóng áo mềm vỏ tôm.'], dont: 'Không rim tôm quá 8 phút trên lửa lớn.' }
        ],
        'bun-bo-hue-1-noi': [
          { id: 'bbh-gritty', label: 'Nước dùng bị cặn hoặc mùi mắm ruốc quá nồng', icon: 'droplets', cause: 'Đổ thẳng mắm ruốc chưa lắng cặn vào nồi.', fixes: ['Để nồi lắng 1 phút rồi múc phần nước trong ở trên, thêm 1 lát dứa tươi hoặc 1 thìa đường phèn nấu 3 phút để dịu mùi.'], dont: 'Không khuấy mạnh đáy nồi nếu có cặn mắm ruốc.' },
          { id: 'bbh-spicy', label: 'Nước lẩu/bún quá cay sa tế', icon: 'flame', cause: 'Cho nhiều sa tế ớt.', fixes: ['Vớt bớt lớp váng dầu ớt đỏ nổi trên mặt nồi và châm thêm 100ml nước sôi + chút đường phèn.'], dont: 'Không đổ nước lạnh trực tiếp làm mất độ nóng thơm.' }
        ],
        'bun-rieu-cua-1-noi': [
          { id: 'brc-broken', label: 'Riêu cua bị vỡ vụn không đóng tảng', icon: 'alert-triangle', cause: 'Khuấy mạnh hoặc đun lửa quá to khi nước cua mới bắt đầu nóng.', fixes: ['Đánh tan 1 quả trứng gà rưới nhẹ vòng tròn lên mặt nồi ở Mức 3 rồi đậy nắp 1 phút để kết dính mảng riêu mới.'], dont: 'Không khuấy nồi khi riêu vừa mới nổi.' }
        ],
        'pho-ga-ta-1-noi': [
          { id: 'pg-overpower', label: 'Nước phở nồng mùi hồi quế quá gắt', icon: 'wind', cause: 'Ngâm túi gia vị phở trong nồi quá lâu.', fixes: ['Vớt ngay túi thảo mộc ra, châm thêm 150ml nước sôi và 1/2 thìa đường phèn nấu nhẹ 2 phút để cân bằng lại hương gà.'], dont: 'Không để nguyên hoa hồi, quế ngâm suốt bữa ăn.' }
        ],
        'hu-tieu-nam-vang-1-noi': [
          { id: 'htnv-mushy', label: 'Sợi hủ tiếu bị bở nát, dính chùm', icon: 'wind', cause: 'Trụng sợi hủ tiếu quá lâu trong nước sôi.', fixes: ['Xả nhanh sợi hủ tiếu qua nước lọc mát 5 giây rồi xóc ngay với 1/2 thìa dầu tỏi phi để sợi tơi bóng lại.'], dont: 'Không thả hủ tiếu vào đun chung trong nồi nước dùng quá 1 phút.' }
        ],
        'banh-canh-cua-gio-heo-1-noi': [
          { id: 'bcc-thick', label: 'Nước bánh canh quá đặc sệt như hồ', icon: 'droplets', cause: 'Cho quá nhiều bột năng hoặc sợi bánh canh nhả tinh bột.', fixes: ['Châm từng 80ml nước sôi nóng khuấy đều ở Mức 3 cho loãng mượt vừa ý, nêm thêm 1/2 thìa nước mắm.'], dont: 'Không đổ thêm nước lạnh làm tách lớp bột năng.' }
        ],
        'lau-rieu-cua-bap-bo-1-noi': [
          { id: 'lrc-salty', label: 'Nước lẩu càng nhúng càng mặn', icon: 'droplets', cause: 'Nước lẩu bốc hơi liên tục khi đun tại bàn.', fixes: ['Châm thêm nước lọc nóng (hoặc nước dừa tươi) mỗi 10 phút thay vì để cạn đặc, thả thêm cà chua và đậu phụ để hút bớt mặn.'], dont: 'Không nêm thêm hạt nêm khi nước lẩu đã cạn quá 1/3.' }
        ],
        'lau-ga-la-e-1-noi': [
          { id: 'lgle-bitter', label: 'Nước lẩu hơi đắng chát do măng hoặc lá é', icon: 'sparkles', cause: 'Măng chưa luộc kỹ hoặc nấu lá é quá lâu trong nồi.', fixes: ['Vớt bỏ lá é cũ đã úa, thêm 1/2 thìa đường phèn và 100ml nước sôi đun nhẹ 2 phút rồi chỉ nhúng lá é tươi lúc ăn.'], dont: 'Không ninh toàn bộ lá é từ đầu nồi lẩu.' }
        ],
        'bo-nhung-giam-nuoc-dua-1-noi': [
          { id: 'bng-sour', label: 'Nước nhúng bị quá chua gắt mùi giấm', icon: 'droplets', cause: 'Cho nhiều giấm gạo mà thiếu nước dừa ngọt.', fixes: ['Thêm 100ml nước dừa tươi + 1 thìa đường phèn + 2 lát dứa tươi đun sôi nhẹ 2 phút để vị chua dịu ngọt ngay.'], dont: 'Không đun sôi quá mạnh làm bay hết hương thơm dừa.' }
        ],
        'bach-tuoc-xao-sa-te-1-noi': [
          { id: 'bt-watery', label: 'Bạch tuộc xào bị ra nhiều nước và dai', icon: 'droplets', cause: 'Chưa chần ráo nước hoặc xào ở lửa nhỏ quá lâu.', fixes: ['Chắt nhanh phần nước thừa trong chảo, tăng Mức 7 đảo mở nắp 30 giây với 1/2 thìa sa tế rồi tắt bếp ngay.'], dont: 'Không đậy nắp hay tiếp tục xào lâu hơn 2 phút.' }
        ],
        'tom-sot-bo-toi-trung-muoi-1-noi': [
          { id: 'tstm-clump', label: 'Sốt trứng muối bị vón cục hoặc quá khô', icon: 'wind', cause: 'Lòng đỏ trứng muối tán chưa nhuyễn hoặc đun bơ lửa quá cao.', fixes: ['Hạ Mức 2, thêm 2 thìa sữa tươi không đường + 1/2 thìa bơ lạt miết đều tay cho sốt trứng muối sủi bọt mịn mượt trở lại.'], dont: 'Không bật Mức 6–8 khi đang làm sốt trứng muối.' }
        ],
        'banh-flan-caramel-hap-1-noi': [
          { id: 'flan-pitted', label: 'Mặt bánh flan bị rỗ tổ ong', icon: 'flame', cause: 'Hấp lửa quá mạnh (>95°C) hoặc nước đọng trên nắp nhỏ xuống.', fixes: ['Hạ ngay về Mức 1–2 (300–450W), lót khăn sạch dưới nắp nồi; khi ăn rưới thêm chút sữa đặc/cà phê che mặt rỗ vẫn rất ngon.'], dont: 'Không để nước hấp sôi sùng sục.' },
          { id: 'flan-bitter', label: 'Caramel bị đắng hoặc đóng cứng đáy', icon: 'alert-triangle', cause: 'Thắng đường quá sậm màu.', fixes: ['Khi ăn thêm 1 thìa sữa đặc hoặc đá bào cà phê để cân bằng vị đắng dịu kiểu flan quán.'], dont: 'Không khuấy đường khi đang thắng caramel.' }
        ],
        'tao-pho-duong-hoa-nhai-1-noi': [
          { id: 'tp-liquid', label: 'Tào phớ bị lỏng, không đông mịn', icon: 'droplets', cause: 'Bột rau câu chưa tan kỹ hoặc thiếu định lượng.', fixes: ['Đổ lại sữa vào nồi, hòa thêm 1g bột rau câu dẻo với 2 thìa nước lạnh khuấy đều ở Mức 3 đến khi sôi lăn tăn, hớt bọt rồi làm mát lại.'], dont: 'Không khuấy hay di chuyển tô khi tào phớ đang nguội.' }
        ],
        'che-troi-nuoc-gung-nong-1-noi': [
          { id: 'ctn-burst', label: 'Viên trôi nước bị nứt vỡ nhân khi luộc', icon: 'alert-triangle', cause: 'Bột nhồi hơi khô hoặc nước luộc sôi trào quá mạnh.', fixes: ['Hạ xuống Mức 4 giữ sôi êm; với viên chưa luộc hãy thêm 1 thìa nước ấm nhồi lại cho vỏ dẻo mịn trước khi bọc nhân.'], dont: 'Không thả viên bánh vào nước đang sôi bùng Mức 9.' }
        ],
        'che-dau-den-nuoc-cot-dua-1-noi': [
          { id: 'cdd-hard', label: 'Đậu đen ninh 22p vẫn còn sượng cứng', icon: 'flame', cause: 'Đậu đen cũ hoặc chưa ngâm đủ 6–8 tiếng trước khi nấu.', fixes: ['Châm thêm 200ml nước sôi + 1 nhúm cực nhỏ baking soda (cỡ 1/4 hạt đậu), đậy kín nắp ninh Mức 3 thêm 15 phút.'], dont: 'Tuyệt đối không cho đường khi hạt đậu chưa mềm bở.' }
        ],
        'che-dau-xanh-nha-dam-1-noi': [
          { id: 'cdx-slimy', label: 'Nha đam bị nhớt hoặc hơi đắng', icon: 'droplets', cause: 'Chưa rửa sạch nhựa vàng dưới vỏ xanh của lá nha đam.', fixes: ['Vớt nha đam ra xả nhanh qua nước đá có vài giọt chanh rồi trộn lại với chút đường phèn trước khi cho vào chè nguội.'], dont: 'Không nấu nha đam sôi lâu trong nồi chè nóng.' }
        ],
        'che-hat-sen-long-nhan-1-noi': [
          { id: 'chsl-bitter', label: 'Chè hạt sen có vị hơi đắng hậu', icon: 'sparkles', cause: 'Sót 1–2 tim sen xanh trong hạt.', fixes: ['Vớt bỏ hạt có tim xanh, thêm 1/2 thìa đường phèn và vài bông hoa nhài ủ ấm để át vị đắng nhẹ.'], dont: 'Không dầm nát hạt sen trong nồi.' }
        ],
        'che-khoai-deo-cot-dua-1-noi': [
          { id: 'ckd-hard', label: 'Viên khoai dẻo bị cứng khi để nguội', icon: 'wind', cause: 'Cho quá nhiều bột năng so với khoai lang.', fixes: ['Đun ấm lại trong nước cốt dừa Mức 2 khoảng 2 phút và ăn lúc ấm hoặc chỉ cho ít đá.'], dont: 'Không ngâm viên khoai dẻo trong nước đá lạnh quá 5 phút.' }
        ],
        'com-ga-hai-nam-1-noi': [
          { id: 'cghn-wet', label: 'Cơm nấu nước luộc gà bị hơi nhão', icon: 'droplets', cause: 'Đổ quá nhiều nước dùng gà hoặc gạo mới hút ít nước.', fixes: ['Mở nắp bật Mức 2 đảo nhẹ tơi cơm 2–3 phút cho bay bớt hơi ẩm rồi đậy nắp ủ tắt bếp 3 phút.'], dont: 'Không đè nén cơm khi còn ướt.' }
        ]
      };

      RECIPES.forEach((r) => {
        if (V9_BESPOKE_RESCUE[r.id]) {
          r.rescueCases = V9_BESPOKE_RESCUE[r.id];
        }
      });

      // --- V9.2 STAGE 1: 6 SPLIT 3-STEP RECIPES + 28 BESPOKE RESCUE PACKS (TOTAL 70/100 BESPOKE) ---
      const V92_STEP_UPGRADES = {
        'ga-rim-mam-toi': (n) => [
          {
            id: 1, shortName: 'Chiên vàng da gà', title: 'Áp chảo má đùi/cánh gà Mức 6 cho vàng xém 2 mặt', durationLabel: '9 phút',
            heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Vàng giòn mặt da' },
            timers: [{ label: 'Chiên vàng da 8p', seconds: 480 }],
            instructions: [
              `Thấm khô ${formatQty(250 * n)}g má đùi/cánh gà đã khứa nhẹ, đặt mặt da xuống nồi có 1 thìa dầu ở Mức 6 chiên xém vàng đều 2 mặt (khoảng 8 phút). Chắt bớt mỡ thừa nếu nhiều.`
            ],
            warning: 'Thấm thật khô mặt da gà trước khi cho vào chảo để dầu không bị bắn.'
          },
          {
            id: 2, shortName: 'Rim thấm sốt mắm', title: 'Hạ Mức 3 đổ chén sốt mắm đường tương ớt rim thấm sâu', durationLabel: '8 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Rim liu riu thấm thịt' },
            timers: [{ label: 'Rim thấm sốt 7p', seconds: 420 }],
            instructions: [
              `Hạ Mức 3, đổ hỗn hợp ${formatQty(3 * n)} muỗng canh sốt (nước mắm : đường : tương ớt tỷ lệ 1:1:1) cùng 2 thìa nước lọc vào nồi.`,
              `Đậy hé nắp rim liu riu 7 phút, trở mặt gà giữa chừng cho chín mềm thấm đậm tận xương.`
            ],
            warning: 'Không rim ở lửa cao kẻo đường cháy khét trước khi thịt gà chín đều.'
          },
          {
            id: 3, shortName: 'Keo bóng & áo tỏi phi', title: 'Mở nắp Mức 2 cô sốt sánh kẹo & đảo tỏi phi thơm lừng', durationLabel: '4 phút',
            heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Keo bóng áo tỏi' },
            timers: [{ label: 'Keo sốt tỏi 3p', seconds: 180 }],
            instructions: [
              `Mở nắp hạ Mức 2, cho ${formatQty(15 * n)}g tỏi băm/tỏi lát phi thơm vào đảo đều 2–3 phút đến khi sốt kẹo bóng bám quanh miếng gà.`,
              `Rắc hành lá, ớt sừng cắt lát rồi tắt bếp dọn nóng cùng cơm trắng.`
            ],
            warning: 'Cho tỏi phi ở bước cuối giúp tỏi giòn thơm, tuyệt đối không bị đắng.'
          }
        ],
        'suon-non-rim-chua-ngot': (n) => [
          {
            id: 1, shortName: 'Rán xém sườn non', title: 'Áp chảo sườn non Mức 6 cho xém cạnh khóa nước ngọt', durationLabel: '6 phút',
            heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Xém cạnh thơm thịt' },
            timers: [{ label: 'Rán xém sườn 5p', seconds: 300 }],
            instructions: [
              `Thấm thật khô ${formatQty(260 * n)}g sườn non chặt miếng 3–4cm, làm nóng 1 thìa dầu ở Mức 6 rồi rán xém vàng các mặt khoảng 5 phút.`
            ],
            warning: 'Chần sơ sườn trước 2 phút nếu muốn sạch hoàn toàn bọt xương trước khi rán.'
          },
          {
            id: 2, shortName: 'Om mềm sườn non', title: 'Châm nước sôi & đậy nắp om liu riu Mức 3 cho thịt róc xương', durationLabel: '13 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Om mềm róc xương' },
            timers: [{ label: 'Om mềm sườn 12p', seconds: 720 }],
            instructions: [
              `Châm ${formatQty(150 * n)}ml nước sôi xâm xấp sườn, đậy kín nắp hạ Mức 3 om liu riu 12 phút đến khi nước rút gần cạn và thịt sườn mềm tơi.`
            ],
            warning: 'Om mềm trước khi đổ sốt giúp sườn không bị dai cứng bên trong.'
          },
          {
            id: 3, shortName: 'Rim sốt chua ngọt', title: 'Tăng Mức 4 phi tỏi & rim sốt cánh gián bóng mượt', durationLabel: '6 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Sốt cánh gián keo bóng' },
            timers: [{ label: 'Rim keo sốt 5p', seconds: 300 }],
            instructions: [
              `Đẩy sườn sang một góc nồi, phi thơm ${formatQty(15 * n)}g hành tỏi băm rồi đổ ${formatQty(4 * n)} muỗng canh sốt chua ngọt (mắm, đường, giấm, tương cà mỗi thứ 1 muỗng) vào đảo đều.`,
              `Rim mở nắp ở Mức 4 khoảng 5 phút cho sốt keo đỏ bóng ôm trọn từng miếng sườn, tắt bếp rắc mè rang và hành lá.`
            ],
            warning: 'Đảo đều tay ở phút cuối để lớp sốt chua ngọt bóng đều không bị cháy đường.'
          }
        ],
        'uc-ga-ap-chao-bong-cai': (n) => [
          {
            id: 1, shortName: 'Áp chảo ức gà mọng', title: 'Áp chảo ức gà cắt mỏng Mức 5 vàng thơm hai mặt', durationLabel: '7 phút',
            heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Vàng ngoài mọng trong' },
            timers: [{ label: 'Áp chảo mặt 1 (3p)', seconds: 180 }, { label: 'Áp chảo mặt 2 (3p)', seconds: 180 }],
            instructions: [
              `Ướp ${formatQty(180 * n)}g ức gà phi lê (dày ~1,5cm) với muối tiêu. Làm nóng 1/2 thìa dầu ô liu ở Mức 5, áp chảo mỗi mặt đúng 3 phút cùng tỏi đập dập và lá hương thảo.`,
              `Gắp ức gà ra đĩa cho thịt nghỉ 2 phút để giữ trọn nước ngọt bên trong.`
            ],
            warning: 'Không cắt ức gà ngay khi vừa nhấc khỏi chảo kẻo chảy hết nước làm khô thịt.'
          },
          {
            id: 2, shortName: 'Xào tỏi bông cải xanh', title: 'Hạ Mức 4 áp chảo nhanh bông cải xanh với 2 thìa nước', durationLabel: '5 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Chín giòn giữ màu xanh' },
            timers: [{ label: 'Chín bông cải 4p', seconds: 240 }],
            instructions: [
              `Tận dụng dầu tỏi thơm trong nồi ở Mức 4, cho ${formatQty(150 * n)}g bông cải xanh cùng 2–3 thìa nước lọc vào đậy nắp hấp nhanh 2 phút, sau đó mở nắp đảo thêm 2 phút cho ráo giòn.`
            ],
            warning: 'Mở nắp ngay sau 2 phút hấp để bông cải giữ màu xanh mướt, không bị úa vàng.'
          },
          {
            id: 3, shortName: 'Cắt lát & hoàn thiện', title: 'Tắt bếp thái lát ức gà ngang thớ & rưới nước sốt tỏi tiêu', durationLabel: '2 phút',
            heat: { level: 'Tắt bếp (0)', watt: '0W (Tắt)', temp: 'Tắt bếp', ledCount: 0, isOffHighlight: true, color: '#16A34A', tag: 'Nghỉ thịt & trình bày' },
            timers: [{ label: 'Nghỉ thịt 1p', seconds: 60 }],
            instructions: [
              `Thái ức gà lát xéo ngang thớ dày 1cm, xếp cạnh bông cải xanh, rưới phần dầu tỏi thơm từ chảo cùng chút tiêu đen xay mới và vài giọt chanh tươi.`
            ],
            warning: 'Thái ngang thớ giúp từng lát ức gà mềm tan, không bị xơ.'
          }
        ],
        'ca-hoi-sot-bo-chanh': (n) => [
          {
            id: 1, shortName: 'Áp chảo giòn da cá', title: 'Áp chảo cá hồi Mức 6 từ mặt da cho giòn vàng, thịt mềm ẩm', durationLabel: '6 phút',
            heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Giòn da mềm lõi' },
            timers: [{ label: 'Mặt da 3p', seconds: 180 }, { label: 'Mặt thịt 2p', seconds: 120 }],
            instructions: [
              `Thấm thật khô ${formatQty(160 * n)}g phi lê cá hồi, rắc muối tiêu. Đặt mặt da xuống nồi nóng ở Mức 6 áp chảo 3 phút không xê dịch, sau đó lật mặt thịt áp thêm 2 phút rồi gắp riêng ra đĩa.`
            ],
            warning: 'Chỉ dùng lớp dầu cực mỏng vì da cá hồi sẽ tự tiết ra lượng mỡ rất thơm.'
          },
          {
            id: 2, shortName: 'Áp chảo măng tây', title: 'Đảo nhanh măng tây Mức 5 trong mỡ cá hồi 2 phút', durationLabel: '3 phút',
            heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Giòn ngọt giữ xanh' },
            timers: [{ label: 'Áp chảo măng tây 2p', seconds: 120 }],
            instructions: [
              `Cho ${formatQty(100 * n)}g măng tây (đã bỏ gốc già) vào nồi đảo nhanh 2 phút ở Mức 5 với chút muối tiêu cho vừa chín giòn rồi xếp ra đĩa cạnh cá hồi.`
            ],
            warning: 'Không xào măng tây quá 3 phút kẻo bị mềm nhũn.'
          },
          {
            id: 3, shortName: 'Nấu sốt bơ chanh tỏi', title: 'Hạ Mức 2 đun chảy bơ lạt, phi tỏi & vắt chanh không tách dầu', durationLabel: '3 phút',
            heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Bơ chanh mịn bóng' },
            timers: [{ label: 'Nấu sốt bơ chanh 2p', seconds: 120 }],
            instructions: [
              `Hạ ngay Mức 2, cho ${formatQty(12 * n)}g bơ lạt và tỏi băm đảo thơm 45 giây cho bơ sủi bọt nhẹ.`,
              `Tắt bếp rồi mới rót ${formatQty(1 * n)} muỗng canh nước cốt chanh tươi và rau mùi băm khuấy đều, rưới trực tiếp lên cá hồi và măng tây.`
            ],
            warning: 'Luôn tắt bếp trước khi rót nước cốt chanh vào bơ để sốt mịn bóng không bị tách dầu.'
          }
        ],
        'che-bap-nuoc-cot-dua-1-noi': (n) => [
          {
            id: 1, shortName: 'Luộc cùi bắp lấy nước', title: 'Đun sôi cùi bắp & lá dứa Mức 6 lấy nền nước ngọt thanh', durationLabel: '7 phút',
            heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Tiết ngọt tự nhiên' },
            timers: [{ label: 'Luộc cùi bắp 6p', seconds: 360 }],
            instructions: [
              `Cho cùi bắp nếp cùng bó lá dứa và ${formatQty(450 * n)}ml nước lọc vào nồi đun sôi ở Mức 6 khoảng 6 phút cho tiết hết vị ngọt thơm rồi vớt bỏ cùi và lá dứa.`
            ],
            warning: 'Đừng bỏ cùi bắp vì đây là bí quyết giúp nước chè ngọt sâu tự nhiên mà ít cần đường.'
          },
          {
            id: 2, shortName: 'Nấu bắp bào & sánh bột', title: 'Hạ Mức 4 nấu mềm hạt bắp bào & rót bột năng sánh trong', durationLabel: '9 phút',
            heat: { level: 'Mức 4', watt: '800W', temp: '130°C', ledCount: 4, isOffHighlight: false, color: '#D97706', tag: 'Sánh trong dẻo hạt' },
            timers: [{ label: 'Nấu bắp 6p', seconds: 360 }, { label: 'Khuấy sánh 2p', seconds: 120 }],
            instructions: [
              `Hạ Mức 4, cho ${formatQty(180 * n)}g hạt bắp nếp bào mỏng vào nấu 6 phút cho bắp chín dẻo, thêm ${formatQty(50 * n)}g đường và 1 nhúm muối khuấy tan.`,
              `Rót từ từ ${formatQty(1.5 * n)} muỗng canh bột năng đã hòa nước lạnh vào, vừa rót vừa khuấy đều tay 2 phút đến khi chè sánh trong bóng mượt thì tắt bếp.`
            ],
            warning: 'Khuấy liên tục sát đáy nồi khi rót bột năng để chè không bị vón hay khét đáy.'
          },
          {
            id: 3, shortName: 'Chan cốt dừa & mè rang', title: 'Hâm ấm nước cốt dừa Mức 2 rưới mặt chè béo thơm', durationLabel: '3 phút',
            heat: { level: 'Mức 2', watt: '450W', temp: '90°C', ledCount: 2, isOffHighlight: false, color: '#0284C7', tag: 'Cốt dừa béo mịn' },
            timers: [{ label: 'Hâm cốt dừa 2p', seconds: 120 }],
            instructions: [
              `Múc chè bắp ra chén. Nếu dùng cốt dừa sống, hâm ấm nhanh ${formatQty(3 * n)} muỗng canh nước cốt dừa với xíu muối ở Mức 2 trong 1–2 phút (không đun sôi mạnh) rồi chan lên mặt chè, rắc mè trắng rang.`
            ],
            warning: 'Chè bắp ăn nóng ấm hay để mát thêm đá đều dẻo thơm.'
          }
        ],
        'che-khoai-deo-cot-dua-1-noi': (n) => [
          {
            id: 1, shortName: 'Hấp khoai & nhồi viên', title: 'Hấp mềm khoai lang Mức 5, nghiền nhuyễn & nhồi bột năng', durationLabel: '12 phút',
            heat: { level: 'Mức 5', watt: '1000W', temp: '150°C', ledCount: 5, isOffHighlight: false, color: '#D97706', tag: 'Hấp chín bở khoai' },
            timers: [{ label: 'Hấp khoai 10p', seconds: 600 }],
            instructions: [
              `Hấp chín ${formatQty(160 * n)}g khoai lang vàng và tím ở Mức 5 trong 10 phút đến khi xiên đũa xuyên qua dễ dàng.`,
              `Nghiền nhuyễn khoai lúc còn nóng (tách riêng 2 màu) với ${formatQty(70 * n)}g bột năng, 2 thìa đường và chút nước ấm thành khối dẻo mịn, se dài cắt viên vuông nhỏ.`
            ],
            warning: 'Nhồi bột lúc khoai còn nóng giúp viên khoai dẻo dai không bị bở nát.'
          },
          {
            id: 2, shortName: 'Luộc nổi viên khoai dẻo', title: 'Luộc viên khoai Mức 6 đến khi nổi & ngâm nước lạnh cho dai', durationLabel: '6 phút',
            heat: { level: 'Mức 6', watt: '1200W', temp: '170°C', ledCount: 6, isOffHighlight: false, color: '#EA580C', tag: 'Luộc chín bóng dai' },
            timers: [{ label: 'Luộc viên khoai 4p', seconds: 240 }],
            instructions: [
              `Đun sôi nước ở Mức 6, thả các viên khoai vào luộc đến khi nổi hết lên mặt nước thì nấu thêm 2 phút.`,
              `Vớt ngay ra tô nước lạnh ngâm 2 phút cho viên khoai săn bóng, không dính chùm rồi đổ bỏ nước luộc.`
            ],
            warning: 'Khuấy nhẹ khi vừa thả viên khoai để không dính xuống đáy nồi.'
          },
          {
            id: 3, shortName: 'Nấu cốt dừa lá dứa', title: 'Hạ Mức 3 nấu nước cốt dừa sữa tươi lá dứa béo mượt', durationLabel: '6 phút',
            heat: { level: 'Mức 3', watt: '600W', temp: '110°C', ledCount: 3, isOffHighlight: false, color: '#E8961E', tag: 'Ấm béo không tách dầu' },
            timers: [{ label: 'Nấu cốt dừa 4p', seconds: 240 }],
            instructions: [
              `Cho ${formatQty(160 * n)}ml nước cốt dừa, sữa tươi, đường, xíu muối và lá dứa vào nồi khuấy nhẹ ở Mức 3 khoảng 4 phút đến khi vừa sôi lăn tăn thì tắt bếp.`,
              `Múc viên khoai dẻo và trân châu đen ra chén, chan nước cốt dừa lá dứa thơm béo, rắc mè rang và thêm đá bào nếu thích.`
            ],
            warning: 'Không đun sôi mạnh hỗn hợp cốt dừa pha sữa tươi để giữ độ sánh mịn.'
          }
        ]
      };

      RECIPES.forEach((r) => {
        if (V92_STEP_UPGRADES[r.id]) {
          r.buildSteps = V92_STEP_UPGRADES[r.id];
        }
      });

      const V92_BESPOKE_RESCUE = {
        // --- SOUP (13 dishes) ---
        'canh-chua-ca-basa': [
          { id: 'cccb-fish', label: 'Cá basa bị tanh hoặc nát thịt', icon: 'alert-triangle', cause: 'Cho cá vào khi nước chưa sôi bùng hoặc khuấy mạnh tay.', fixes: ['Không khuấy nồi nữa; thêm 2 lát gừng mỏng, chút rau om ngò gai và 1 thìa nước mắm ngon vào mép nồi để khử tanh.'], dont: 'Không thả cá vào nước nguội hay đun sôi trào mạnh.' },
          { id: 'cccb-sour', label: 'Nước canh bị quá chua gắt vị me', icon: 'droplets', cause: 'Cho quá nhiều nước cốt me so với đường.', fixes: ['Thêm từng 1/2 thìa đường phèn/đường cát và 1/2 thìa nước mắm ngon khuấy nhẹ ở Mức 3 để cân bằng vị chua ngọt miền Nam.'], dont: 'Không đổ quá nhiều nước lọc làm loãng mùi thơm rau om.' }
        ],
        'canh-bi-do-thit-bam': [
          { id: 'cbdtb-mushy', label: 'Bí đỏ bị nát nhừ làm đục nước canh', icon: 'flame', cause: 'Nấu bí quá lâu trên lửa lớn.', fixes: ['Hạ Mức 2 tắt bếp ngay, rắc thêm hành ngò và tiêu xay — nước bí sánh nhẹ tự nhiên ăn với cơm vẫn rất ngọt béo.'], dont: 'Không đun tiếp hoặc khuấy mạnh làm bí nát hoàn toàn.' }
        ],
        'lau-thai-tomyum-mini': [
          { id: 'lt-bitter', label: 'Nước lẩu Tomyum bị đắng hậu', icon: 'sparkles', cause: 'Vắt nước cốt chanh lúc nước đang sôi bùng hoặc đun lá chanh quá lâu.', fixes: ['Vớt bỏ lá chanh cũ, thêm 1/2 thìa đường phèn + 2 thìa sữa tươi không đường (hoặc nước cốt dừa) ở Mức 2 để làm dịu vị đắng.'], dont: 'Không vắt chanh khi nước lẩu đang sôi sùng sục.' },
          { id: 'lt-spicy', label: 'Lẩu quá cay nồng sa tế', icon: 'flame', cause: 'Cho nhiều gói sốt Tomyum/sa tế.', fixes: ['Vớt bớt lớp dầu ớt nổi trên mặt nồi và châm thêm 100ml nước sôi + vài lát nấm/đậu hũ để hút bớt độ cay.'], dont: 'Không đổ nước lạnh trực tiếp làm mất độ nóng thơm.' }
        ],
        'lau-nam-bo-my-mini': [
          { id: 'lnbm-tough', label: 'Thịt bò Mỹ nhúng bị dai xác', icon: 'wind', cause: 'Nhúng bò quá lâu (trên 30 giây) trong nước sôi mạnh.', fixes: ['Hạ lẩu về Mức 3 giữ sôi lăn tăn, chỉ nhúng từng lát bò 10–15 giây vừa chuyển màu hồng tái là vớt ra ngay.'], dont: 'Không đổ cả đĩa bò vào nồi cùng lúc.' }
        ],
        'canh-cai-thao-thit-bam': [
          { id: 'cct-break', label: 'Thịt viên bị vỡ vụn trong nồi canh', icon: 'alert-triangle', cause: 'Nước sôi quá mạnh khi thả viên thịt hoặc chưa quết dẻo thịt.', fixes: ['Hạ Mức 3 giữ sôi êm, vớt sạch bọt để nước canh vẫn trong ngọt; lần sau thêm 1/2 thìa bột năng vào thịt bằm giúp viên dai chắc.'], dont: 'Không thả viên thịt vào nước đang sôi bùng Mức 8–9.' }
        ],
        'sup-hoanh-thanh-tom-thit': [
          { id: 'sht-torn', label: 'Vỏ hoành thánh bị rách bục nhân', icon: 'alert-triangle', cause: 'Luộc lửa quá mạnh hoặc nấu quá 4 phút.', fixes: ['Hạ ngay xuống Mức 3 giữ sôi nhẹ, vớt hoành thánh ra tô trước rồi mới chan nước dùng nóng lên.'], dont: 'Không đậy kín nắp đun sôi trào khi đã thả hoành thánh.' }
        ],
        'chao-thit-bam-bi-do': [
          { id: 'ctbbd-thick', label: 'Cháo bí đỏ quá đặc hoặc dễ bén đáy', icon: 'flame', cause: 'Tinh bột bí đỏ và gạo lắng đáy nhanh trên bếp từ.', fixes: ['Châm thêm 80–100ml nước sôi nóng, hạ Mức 2 khuấy nhẹ vòng tròn sát đáy 1 phút cho cháo sánh mượt lại.'], dont: 'Không để cháo sôi ở Mức 5–6 mà không khuấy.' }
        ],
        'chao-ca-hoi-cai-bo-xoi': [
          { id: 'cch-fishy', label: 'Cháo cá hồi hơi tanh hoặc rau ngả vàng', icon: 'sparkles', cause: 'Áp chảo cá thiếu gừng hoặc nấu cải bó xôi quá lâu.', fixes: ['Thêm 1 lát gừng đập dập vào nồi ủ 1 phút rồi vớt bỏ, rắc chút hành lá băm nhỏ và rưới 1/2 thìa dầu ô liu khi tắt bếp.'], dont: 'Không đậy nắp kín sau khi thả rau xanh vào cháo nóng.' }
        ],
        'chao-ga-hat-sen-nam-huong': [
          { id: 'cghs-hard', label: 'Hạt sen trong cháo vẫn còn sượng', icon: 'flame', cause: 'Hạt sen khô chưa ngâm đủ mềm trước khi nấu cùng cháo.', fixes: ['Châm thêm 120ml nước sôi, đậy kín nắp giữ Mức 2–3 ninh thêm 10 phút cho hạt sen bở tơi mà không cháy đáy.'], dont: 'Không đun lửa lớn làm cạn cháo khi hạt sen chưa bở.' }
        ],
        'chao-tom-rau-ngot': [
          { id: 'ctrn-tough', label: 'Tôm bị khô cứng hoặc rau ngót còn sượng', icon: 'wind', cause: 'Cho tôm vào quá sớm hoặc chưa vò dập lá rau ngót.', fixes: ['Nếu rau còn cứng: nấu thêm 2 phút ở Mức 3; luôn thả tôm băm ở 2 phút cuối để tôm giữ trọn độ ngọt mềm.'], dont: 'Không đun sôi rau ngót quá 5 phút kẻo mất màu xanh.' }
        ],
        'sup-ga-ngo-non-trung-cut': [
          { id: 'sgn-egg', label: 'Vân trứng bị vón cục thay vì kéo tơ mịn', icon: 'wind', cause: 'Đổ trứng quá nhanh một chỗ khi nước chưa tạo dòng xoáy.', fixes: ['Tắt bếp, dùng muôi khuấy nhẹ để tách nhỏ mảng trứng; lần sau rót trứng qua rây thật chậm theo vòng tròn ở Mức 3.'], dont: 'Không đổ trứng khi nồi đang tắt nguội hoàn toàn.' }
        ],
        'sup-cua-nam-tuyet': [
          { id: 'scnt-watery', label: 'Súp cua bị vữa nước, mất độ sánh', icon: 'droplets', cause: 'Khuấy quá nhiều bằng đũa/muỗng dính nước bọt hoặc bột năng chưa chín kỹ.', fixes: ['Đun sôi nhẹ lại ở Mức 4, hòa thêm 1 thìa cà phê bột năng với 2 thìa nước lạnh rót từ từ khuấy chín trong 1 phút.'], dont: 'Không dùng muỗng đã nếm trực tiếp khuấy lại vào nồi súp.' }
        ],
        'sup-bi-do-kem-tuoi': [
          { id: 'sbdkt-split', label: 'Súp bí đỏ bị tách kem lợn cợn', icon: 'droplets', cause: 'Đun sôi bùng sau khi rót kem tươi/sữa tươi.', fixes: ['Tắt bếp ngay, dùng phới lồng (hoặc máy xay cầm tay) đánh mịn lại 15 giây cùng 1/2 thìa bơ lạt là mượt bóng trở lại.'], dont: 'Không đun sôi mạnh sau khi đã cho kem sữa.' }
        ],

        // --- FUSION (7 dishes) ---
        'com-ca-ri-ga-nhat': [
          { id: 'ccrgn-burn', label: 'Sốt cà ri đặc nhanh và bén đáy nồi', icon: 'flame', cause: 'Bật lửa trên Mức 3 sau khi thả viên cà ri Nhật.', fixes: ['Tắt bếp ngay, châm 60–80ml nước sôi khuấy nhẹ phần trên (không cạo đáy cháy), giữ Mức 2 khuấy liên tục đến khi sánh.'], dont: 'Không thả viên cà ri khi nồi đang sôi mạnh.' }
        ],
        'pad-thai-tom-trung-1-chao': [
          { id: 'pt-sticky', label: 'Sợi phở khô bị dính bết thành cục', icon: 'wind', cause: 'Ngâm phở nước quá nóng hoặc thiếu nước sốt khi xào.', fixes: ['Rưới 2–3 thìa nước ấm + 1/2 thìa dầu ăn vào chảo ở Mức 4, dùng 2 chiếc đũa nâng tơi nhẹ sợi phở ra.'], dont: 'Không luộc chín nhừ bánh phở trước khi xào Pad Thái.' },
          { id: 'pt-sour', label: 'Sốt me Pad Thái bị quá chua', icon: 'droplets', cause: 'Cốt me đặc hơn khẩu vị.', fixes: ['Thêm 1/2 thìa đường thốt nốt/đường nâu + 1/2 thìa nước mắm đảo nhanh 20 giây, rắc nhiều đậu phộng rang để dịu vị.'], dont: 'Không thêm chanh tươi khi sốt đã đủ chua.' }
        ],
        'com-bo-gyudon-hanh-tay': [
          { id: 'gyu-tough', label: 'Thịt bò ba chỉ bị dai khô', icon: 'wind', cause: 'Đun thịt bò quá 3 phút trong nước sốt.', fixes: ['Tắt bếp ngay, chan đẫm nước sốt hành tây ngọt lên cơm và đặt thêm 1 lòng đỏ trứng gà/trứng chần để trộn mềm béo.'], dont: 'Không ninh thịt bò thái lát mỏng quá 2–3 phút.' }
        ],
        'ga-sot-kem-nam-tuscan': [
          { id: 'tusc-split', label: 'Sốt kem Tuscan bị tách dầu loãng', icon: 'droplets', cause: 'Đun sốt kem tươi ở Mức 5–6 quá lâu.', fixes: ['Hạ Mức 2, thêm 1 thìa phô mai bào (hoặc 2 thìa sữa tươi không đường) khuấy tròn đều tay cho sốt sánh mịn trở lại.'], dont: 'Không đun sôi bùng sốt kem nấm.' }
        ],
        'mien-xao-tom-kieu-hoa': [
          { id: 'mxt-clump', label: 'Miến dong bị dính chùm hoặc nát', icon: 'wind', cause: 'Ngâm miến bằng nước sôi quá lâu trước khi xào.', fixes: ['Tắt bếp, rưới 1 thìa dầu mè + 2 thìa nước ấm rồi dùng đũa đánh tơi sợi miến ngay trên chảo.'], dont: 'Không ngâm miến nước sôi quá 3 phút trước khi xào.' }
        ],
        'com-chien-kim-chi-pho-mai': [
          { id: 'cckc-wet', label: 'Cơm chiên kim chi bị ướt nhão', icon: 'droplets', cause: 'Đổ quá nhiều nước kim chi vào khi chảo chưa đủ nóng.', fixes: ['Tăng Mức 7 dàn mỏng cơm khắp đáy nồi, để yên 30 giây cho bay hơi bớt ẩm rồi mới đảo tiếp, sau đó mới rắc phô mai.'], dont: 'Không đậy nắp khi đang chiên cơm kim chi.' }
        ],
        'ca-hoi-sot-cam-bo-toi-1-noi': [
          { id: 'chsc-bitter', label: 'Sốt cam bị đắng nhẹ', icon: 'sparkles', cause: 'Vắt lẫn tinh dầu vỏ cam hoặc đun mật ong quá lửa.', fixes: ['Hạ Mức 2, thêm 1/2 thìa bơ lạt + 1/2 thìa mật ong và 1 thìa nước lọc khuấy tan để làm dịu ngay vị đắng.'], dont: 'Không đun sốt cam ở Mức 6–8 làm cháy đường.' }
        ],

        // --- HOME (5 dishes) ---
        'ca-thu-sot-ca-chua': [
          { id: 'ctsc-dry', label: 'Khứa cá thu bị khô bã, chưa thấm sốt', icon: 'wind', cause: 'Chiên cá quá lâu hoặc sốt cà quá đặc.', fixes: ['Thêm 40ml nước sôi vào sốt cà, đậy nắp hạ Mức 3 om nhẹ thêm 4 phút để cá hút ẩm mềm ngọt trở lại.'], dont: 'Không chiên cá thu ở lửa nhỏ quá 8 phút.' }
        ],
        'bo-xao-hanh-can': [
          { id: 'bxhc-watery', label: 'Thịt bò xào bị dai và ra nhiều nước', icon: 'droplets', cause: 'Xào lửa nhỏ hoặc cho quá nhiều thịt vào chảo cùng lúc.', fixes: ['Chắt nhanh phần nước ra chén, tăng Mức 8 đảo lửa lớn đúng 30 giây với hành cần rồi tắt bếp ngay.'], dont: 'Không xào thịt bò ở Mức 3–4.' }
        ],
        'trung-chung-thit-mam-tep': [
          { id: 'tctmt-salty', label: 'Mắm tép chưng thịt bị mặn gắt', icon: 'droplets', cause: 'Mắm tép vốn có độ mặn rất cao khi cô cạn.', fixes: ['Đập thêm 1 quả trứng gà đánh tan đổ vào đảo chung ở Mức 3 cùng 1/2 thìa đường để trung hòa độ mặn tức thì.'], dont: 'Không nêm thêm muối hay nước mắm khi đã dùng mắm tép.' }
        ],
        'muc-xao-sa-te-hanh-tay': [
          { id: 'mxst-watery', label: 'Mực tiết nhiều nước, bị teo dai', icon: 'droplets', cause: 'Chưa chần sơ hoặc không thấm khô mực trước khi xào.', fixes: ['Chắt bỏ phần nước tiết ra, tăng Mức 7 đảo nhanh 30 giây với hành tây và 1/2 thìa sa tế rồi tắt bếp ngay.'], dont: 'Không xào mực quá 3 phút trên bếp.' }
        ],
        'trung-hap-thit-bam-nam-meo': [
          { id: 'thtb-pitted', label: 'Mặt trứng hấp bị rỗ hoặc giữa còn sống', icon: 'flame', cause: 'Hấp lửa quá to làm trứng rỗ, hoặc tô sâu quá nên lõi chậm chín.', fixes: ['Hạ Mức 3, phủ khăn/giấy bạc lên miệng tô và hấp thêm 5 phút; xiên tăm giữa tô thấy không dính nước đục là chín.'], dont: 'Không để nước hấp sôi bùng Mức 7–8.' }
        ],

        // --- DESSERT (3 dishes) ---
        'che-chuoi-chung-bot-bang-1-noi': [
          { id: 'ccbb-whitecore', label: 'Hạt bột báng vẫn còn lõi trắng đục', icon: 'flame', cause: 'Chưa ngâm bột báng trước hoặc nấu chưa đủ thời gian.', fixes: ['Tắt bếp đậy kín nắp ủ nóng thêm 5–7 phút — nhiệt dư sẽ làm hạt bột báng chín trong hoàn toàn mà không bị nát chuối.'], dont: 'Không khuấy mạnh làm nát khoanh chuối chín.' }
        ],
        'che-duong-nhan-tuyet-yen-1-noi': [
          { id: 'cdn-melt', label: 'Tuyết yến bị tan mất sợi, nước chè quá nhớt', icon: 'droplets', cause: 'Nấu tuyết yến quá lâu (trên 10 phút) trên bếp sôi.', fixes: ['Tắt bếp ngay, châm thêm 100ml nước sôi để loãng nhẹ độ nhớt; lần sau chỉ thả tuyết yến ở 3 phút cuối trước khi tắt bếp.'], dont: 'Không ninh tuyết yến từ đầu cùng táo đỏ.' }
        ],
        'che-bap-nuoc-cot-dua-1-noi': [
          { id: 'cb-clump', label: 'Bột năng bị vón cục hoặc chè quá đặc', icon: 'wind', cause: 'Rót bột năng quá nhanh khi nước đang sôi bùng.', fixes: ['Hạ Mức 2, châm thêm 60–80ml nước sôi nóng, dùng phới/muôi khuấy tròn đều tay 1 phút để chè sánh mịn lại.'], dont: 'Không đổ bột năng khô trực tiếp vào nồi chè nóng.' }
        ]
      };

      RECIPES.forEach((r) => {
        if (V92_BESPOKE_RESCUE[r.id]) {
          r.rescueCases = V92_BESPOKE_RESCUE[r.id];
        }
      });

      // --- V9.5 STAGE 2: 30 REMAINING BESPOKE RESCUE PACKS (100/100 BESPOKE COVERAGE) ---
      const V95_BESPOKE_RESCUE = {
        // --- EATCLEAN (6 dishes) ---
        'uc-ga-ap-chao-bong-cai': [
          { id: 'ugbc-dry', label: 'Ức gà áp chảo bị khô xơ bên trong', icon: 'wind', cause: 'Áp chảo lửa quá lớn hoặc cắt lát ngay khi vừa nhấc khỏi chảo.', fixes: ['Thái lát mỏng ngang thớ, rưới 1 thìa nước ấm pha chút dầu ô liu, chanh tươi và tiêu đen lên đĩa rồi đậy nắp ủ 1 phút cho thịt dịu mềm lại.'], dont: 'Không áp chảo tiếp trên bếp nóng vì ức gà sẽ càng xác khô.' },
          { id: 'ugbc-yellow', label: 'Bông cải xanh bị úa vàng hoặc còn sượng', icon: 'droplets', cause: 'Đậy nắp hấp quá 3 phút làm mất màu xanh, hoặc thiếu nước nên cuống còn cứng.', fixes: ['Nếu cuống còn sượng: thêm 2 thìa nước nóng, đậy nắp đúng 1 phút ở Mức 5 rồi mở nắp ngay lập tức để giữ màu xanh mướt.'], dont: 'Không om bông cải kín nắp quá 3 phút.' }
        ],
        'canh-rong-bien-dau-hu-tom': [
          { id: 'crb-fishy', label: 'Canh rong biển còn mùi tanh nhẹ', icon: 'sparkles', cause: 'Chưa xào sơ rong biển với dầu mè hoặc thiếu gừng.', fixes: ['Thả thêm 2–3 lát gừng thái chỉ vào nồi đang nóng, rưới 1/2 thìa dầu mè và chút tiêu xay, ủ 1 phút sẽ thơm dịu ngay.'], dont: 'Không đun sôi quá lâu sau khi thả rong biển khiến rong bị nhũn nhớt.' },
          { id: 'crb-broken', label: 'Đậu hũ non bị vỡ nát trong canh', icon: 'alert-triangle', cause: 'Khuấy mạnh sau khi thả đậu hũ.', fixes: ['Hạ Mức 2 không khuấy nữa, múc nhẹ bằng muôi to từ thành nồi để giữ nguyên các khối đậu còn lại.'], dont: 'Không đun sôi bùng Mức 8 sau khi cho đậu hũ non.' }
        ],
        'mien-tron-uc-ga-nam': [
          { id: 'mtug-clump', label: 'Miến trộn bị dính chùm, trương nở', icon: 'wind', cause: 'Luộc miến quá lâu hoặc chưa áo dầu mè ngay sau khi vớt.', fixes: ['Rưới 1 thìa nước ấm + 1/2 thìa dầu mè vào tô miến, dùng đũa tơi nhẹ sợi rồi mới trộn phần ức gà và nấm.'], dont: 'Không để miến nóng khô lâu trong rổ mà không xả nhanh nước mát.' },
          { id: 'mtug-bland', label: 'Sốt trộn ức gà hơi nhạt vị', icon: 'droplets', cause: 'Nấm và miến hút khá nhiều gia vị.', fixes: ['Pha nhanh 1/2 thìa nước tương + 1/4 thìa mật ong + vài giọt chanh tươi rưới đều và rắc thêm tiêu xay.'], dont: 'Không cho muối tinh trực tiếp vào miến khô khó tan đều.' }
        ],
        'ca-hoi-sot-bo-chanh': [
          { id: 'chbc-split', label: 'Sốt bơ chanh bị tách dầu lợn cợn', icon: 'droplets', cause: 'Vắt chanh vào khi bơ đang sôi nóng ở lửa cao.', fixes: ['Tắt bếp hẳn, thêm 1/2 thìa bơ lạt lạnh + 1 thìa nước ấm đánh tròn nhanh tay để nhũ hóa sốt mịn bóng trở lại.'], dont: 'Không đun sôi lại sốt sau khi đã cho nước cốt chanh.' },
          { id: 'chbc-stick', label: 'Da cá hồi dính đáy chảo bị rách', icon: 'flame', cause: 'Lật cá quá sớm khi da chưa kịp giòn tự nhả.', fixes: ['Tắt bếp chờ 20 giây, nghiêng chảo lách nhẹ sạn mỏng dọc đáy để tách nguyên miếng cá không bị nát thịt.'], dont: 'Không dùng đũa cậy mạnh khi da đang bám chặt.' }
        ],
        'dau-hu-non-hap-tom-thit': [
          { id: 'dhht-watery', label: 'Đậu hũ tiết nhiều nước làm loãng nước tương', icon: 'droplets', cause: 'Đậu hũ non chứa nhiều nước tự nhiên khi gặp hơi nóng.', fixes: ['Chắt bớt 1/2 phần nước trong đĩa ra chén rồi mới rưới nước tương pha dầu hành nóng lên mặt đậu cho đậm vị.'], dont: 'Không đổ nước tương vào hấp từ đầu kẻo bị loãng nhạt.' },
          { id: 'dhht-pitted', label: 'Mặt đậu bị rỗ hoặc nhân thịt bị khô', icon: 'flame', cause: 'Hấp ở Mức 7–8 quá lâu trên 12 phút.', fixes: ['Tắt bếp ngay, rưới 1/2 thìa dầu hành nóng và ít nước tương lên mặt nhân tôm thịt để tăng độ bóng mềm.'], dont: 'Không hấp đậu hũ non lửa lớn quá 10 phút.' }
        ],
        'ca-loc-hap-bau-gung-hanh': [
          { id: 'clhb-fishy', label: 'Cá lóc hấp còn hơi tanh mùi bùn', icon: 'sparkles', cause: 'Thiếu gừng sả lót đáy hoặc chưa cạo sạch nhớt da cá.', fixes: ['Rưới 1 thìa nước tương gừng nóng (đun nhanh 15 giây với gừng sợi và hành lá) lên mình cá, ăn kèm nước mắm gừng ớt sẽ hết tanh ngay.'], dont: 'Không đặt cá vào hấp khi nước dưới xửng chưa sôi có hơi.' },
          { id: 'clhb-mushy', label: 'Bầu hấp bị mềm nhũn ra nhiều nước', icon: 'droplets', cause: 'Thái bầu quá mỏng hoặc hấp quá lâu.', fixes: ['Gắp cá và bầu sang đĩa ráo, chắt phần nước ngọt từ bầu pha chút tiêu làm nước canh uống kèm rất thanh.'], dont: 'Không hấp tiếp quá 15 phút khi thịt cá đã chuyển trắng đục.' }
        ],

        // --- EXPRESS (6 dishes) ---
        'trung-bac-ca-chua-kieu-hoa': [
          { id: 'tbcc-dry', label: 'Trứng bác bị khô xác, không mềm mượt', icon: 'wind', cause: 'Đảo trứng quá lâu ở lửa cao đến khi khô kiệt.', fixes: ['Hạ Mức 2, thêm 2 thìa nước lọc + 1/2 thìa tương cà vào phần cà chua tạo sốt sệt rồi đảo nhẹ trứng vào tắt bếp ngay.'], dont: 'Không chiên trứng chín kỹ hoàn toàn trước khi trộn cà chua.' },
          { id: 'tbcc-sour', label: 'Cà chua tách nước và hơi chua gắt', icon: 'droplets', cause: 'Cà chua xanh/chưa chín mềm đã tắt bếp.', fixes: ['Thêm 1/2 thìa đường và 1/2 thìa bột năng hòa nước (nếu muốn sốt sánh) đun nhẹ 45 giây cho sốt cà ôm mượt lấy trứng.'], dont: 'Không dùng lửa nhỏ liu riu làm cà chua chảy nước mà không sánh.' }
        ],
        'com-tron-ca-ngu-mayo-rong-bien': [
          { id: 'ctcn-rich', label: 'Cơm trộn bị ngấy béo hoặc hơi tanh cá ngừ', icon: 'sparkles', cause: 'Chưa chắt ráo dầu/nước trong hộp cá ngừ hoặc cho nhiều mayo.', fixes: ['Vắt thêm 4–5 giọt nước cốt chanh, rắc thêm rong biển vụn, dưa leo cắt hạt lựu và 1/2 thìa tương ớt để cắt ngấy tức thì.'], dont: 'Không đổ nguyên phần nước ngâm trong hộp cá ngừ vào cơm.' },
          { id: 'ctcn-wet', label: 'Cơm bị ướt nhão khi trộn', icon: 'droplets', cause: 'Trộn lúc cơm còn quá nóng bốc hơi hoặc cơm nấu nhiều nước.', fixes: ['Tản cơm ra tô rộng 1 phút cho bay bớt hơi ẩm, thêm ít mè rang và rong biển khô để hút bớt ẩm.'], dont: 'Không đậy nắp kín hộp cơm khi cơm còn nóng hổi.' }
        ],
        'mi-tron-bo-dau-phong-cay': [
          { id: 'mtbdp-clump', label: 'Sốt bơ đậu phộng bị vón cục đặc quánh', icon: 'wind', cause: 'Pha bơ đậu phộng với nước nguội hoặc nước tương lạnh.', fixes: ['Thêm từng 1–2 thìa <strong>nước luộc mì đang nóng</strong> khuấy tròn đều tay đến khi sốt chảy mịn như kem rồi mới trộn mì.'], dont: 'Không đổ nước lạnh vào bơ đậu phộng.' },
          { id: 'mtbdp-heavy', label: 'Mì trộn ăn nhanh ngấy', icon: 'sparkles', cause: 'Vị béo đậu phộng đậm thiếu điểm chua thanh.', fixes: ['Thêm 1/2 thìa giấm gạo/nước cốt tắc, vài lát dưa leo và chút ớt sa tế để món mì thanh bùng vị ngay.'], dont: 'Không thêm thêm dầu ăn hay bơ.' }
        ],
        'pad-kra-pao-thit-bam': [
          { id: 'pkp-watery', label: 'Thịt bằm xào ra nhiều nước, không thơm cháy cạnh', icon: 'droplets', cause: 'Xào thịt bằm ở lửa nhỏ Mức 3–4.', fixes: ['Tăng ngay Mức 7–8 đảo mở nắp 1 phút cho bay hơi cạn nước đến khi thịt hơi xém cạnh mới tắt bếp thả lá húng quế.'], dont: 'Không đậy nắp khi xào thịt bằm.' },
          { id: 'pkp-basil', label: 'Lá húng quế bị thâm đen, mất mùi thơm', icon: 'flame', cause: 'Cho lá húng quế vào đảo quá lâu trên lửa lớn.', fixes: ['Lần sau tắt bếp hoàn toàn rồi mới trút lá húng quế vào đảo 10 giây bằng nhiệt dư để lá xanh mướt dậy hương.'], dont: 'Không xào lá húng quế trên 30 giây.' }
        ],
        'uc-ga-sot-teriyaki-meal-prep': [
          { id: 'ugt-burnt', label: 'Sốt Teriyaki bị cháy đường đắng đáy nồi', icon: 'flame', cause: 'Sốt chứa nhiều mật ong/đường nên cháy rất nhanh ở Mức 6–7.', fixes: ['Tắt bếp ngay, gắp thịt gà sang đĩa sạch; pha nhanh 1 thìa nước tương + 1 thìa nước nóng + 1/2 thìa mật ong đun Mức 2 rưới lại.'], dont: 'Không rim sốt Teriyaki quá Mức 4.' },
          { id: 'ugt-thin', label: 'Sốt Teriyaki loãng, không bám bóng thịt', icon: 'droplets', cause: 'Cho nhiều nước lọc mà chưa cô sốt.', fixes: ['Gắp thịt ra trước, bật Mức 4 đun mở nắp phần sốt 1–2 phút cho sánh keo lại rồi rưới lên thịt và rắc mè rang.'], dont: 'Không để thịt gà trong nồi nấu quá lâu chỉ để chờ sốt cạn kẻo khô thịt.' }
        ],
        'bo-ham-rau-cu-kieu-au': [
          { id: 'bhrc-tough', label: 'Thịt bò hầm 28 phút vẫn còn dai', icon: 'flame', cause: 'Thái miếng bò to hoặc dùng phần bắp/gân dày.', fixes: ['Châm thêm 100ml nước sôi, đậy kín nắp hạ Mức 3 hầm thêm 15–20 phút cho thịt mềm rục.'], dont: 'Không mở nắp đun lửa to làm cạn sốt khi bò chưa mềm.' },
          { id: 'bhrc-sour', label: 'Sốt cà chua kiểu Âu hơi chua gắt', icon: 'sparkles', cause: 'Cà chua nhiều axit.', fixes: ['Thêm 1/2 thìa bơ lạt (hoặc 1/2 thìa đường nâu) khuấy tan ở Mức 2 để vị sốt tròn béo dịu ngay.'], dont: 'Không thêm quá nhiều muối khi sốt đã cô đặc.' }
        ],

        // --- VEGAN (6 dishes) ---
        'dau-hu-kho-nam-rom-tieu-xanh': [
          { id: 'dhkn-broken', label: 'Đậu hũ kho bị vỡ nát hoặc nấm ra nhiều nước', icon: 'alert-triangle', cause: 'Chiên đậu chưa vàng vỏ hoặc đảo mạnh tay.', fixes: ['Mở nắp tăng Mức 5 đun 2 phút cho bay bớt nước nấm (không dùng đũa đảo, chỉ lắc nhẹ nồi) rồi rưới 1/2 thìa dầu hào chay.'], dont: 'Không đảo mạnh đậu hũ đang thấm sốt nóng.' },
          { id: 'dhkn-spicy', label: 'Vị tiêu xanh quá nồng cay', icon: 'flame', cause: 'Đập dập quá nhiều hạt tiêu xanh.', fixes: ['Vớt bớt nhánh tiêu xanh, thêm 2 thìa nước dừa tươi/nước lọc + 1/2 thìa đường đun nhẹ 1 phút cho dịu vị.'], dont: 'Không đun tiêu xanh quá lâu ở lửa lớn.' }
        ],
        'ca-ri-rau-cu-cot-dua-chay': [
          { id: 'crrc-split', label: 'Nước cốt dừa bị tách dầu lợn cợn', icon: 'droplets', cause: 'Đun sôi mạnh sau khi đổ nước cốt dừa.', fixes: ['Tắt bếp ngay, thêm 2 thìa nước ấm khuấy đều nhẹ tay trên nhiệt dư để nước cà ri mịn béo trở lại.'], dont: 'Không bật trên Mức 3 sau khi đã rót cốt dừa.' },
          { id: 'crrc-mushy', label: 'Khoai lang bị bở nát', icon: 'flame', cause: 'Ninh khoai quá lâu hoặc cắt miếng quá nhỏ.', fixes: ['Không khuấy nữa; phần khoai bở hòa vào nước cà ri giúp sốt sánh béo chấm bánh mì rất ngon.'], dont: 'Không đảo mạnh từ đáy nồi khi khoai đã mềm.' }
        ],
        'com-chien-dua-hat-dieu-chay': [
          { id: 'ccdh-wet', label: 'Cơm chiên bị ướt do nước dứa tiết ra', icon: 'droplets', cause: 'Cho dứa vào quá sớm lúc cơm chưa săn hạt.', fixes: ['Tăng Mức 7 dàn mỏng cơm ra lòng nồi, đảo mở nắp thêm 1–2 phút cho bay hơi ẩm rồi rắc hạt điều giòn lên trên.'], dont: 'Không để dứa tươi ngấm nước mà không thấm ráo trước khi xào.' },
          { id: 'ccdh-bland', label: 'Cơm chiên chay hơi nhạt vị', icon: 'sparkles', cause: 'Thiếu độ mặn nền cân bằng vị ngọt của dứa.', fixes: ['Rưới 1 thìa nước tương ngon vào mép chảo nóng cho dậy mùi thơm rồi đảo nhanh 20 giây, rắc thêm tiêu xay.'], dont: 'Không đổ nước tương vào giữa đống cơm làm cơm dễ vón.' }
        ],
        'bun-xao-nghe-nam-chay': [
          { id: 'bxn-bitter', label: 'Bún xào bị nồng hoặc hơi đắng mùi nghệ', icon: 'sparkles', cause: 'Cho nhiều bột nghệ hoặc phi nghệ cháy ở lửa cao.', fixes: ['Thêm 1/2 thìa đường + 1 thìa nước tương + 2 thìa nước ấm đảo nhẹ ở Mức 4, ăn kèm rau răm/giá sống để dịu mùi nghệ.'], dont: 'Không phi bột nghệ ở Mức 7–8.' },
          { id: 'bxn-broken', label: 'Sợi bún bị gãy nát, dính đáy', icon: 'wind', cause: 'Bún quá ướt hoặc đảo bằng sạn sắt quá mạnh.', fixes: ['Rưới 1 thìa dầu ăn quanh mép nồi ở Mức 5, dùng 2 chiếc đũa nâng tơi nhẹ sợi bún thay vì dầm nén.'], dont: 'Không xào bún quá lâu trên 4 phút.' }
        ],
        'canh-nam-rong-bien-dau-hu-chay': [
          { id: 'cnrb-bland', label: 'Canh chay bị nhạt, thiếu vị ngọt sâu', icon: 'sparkles', cause: 'Chưa xào nấm trước để tiết vị ngọt tự nhiên.', fixes: ['Thêm 1/2 thìa hạt nêm nấm hương + 1/2 thìa nước tương ngon và 1/2 thìa dầu mè ở bước cuối sẽ dậy vị umami ngay.'], dont: 'Không nêm quá nhiều muối tinh làm canh bị mặn chát.' },
          { id: 'cnrb-slimy', label: 'Rong biển bị mềm nhớt', icon: 'droplets', cause: 'Đun sôi rong biển quá lâu trên 5 phút.', fixes: ['Tắt bếp ngay, thêm vài lát gừng sợi và hành boa-rô để giữ hương thanh mát.'], dont: 'Không ninh rong biển cùng nấm ngay từ đầu.' }
        ],
        'dau-hu-non-hap-tuong-gung': [
          { id: 'dhhtg-watery', label: 'Đĩa đậu ra nhiều nước làm loãng nước tương gừng', icon: 'droplets', cause: 'Đậu hũ non tiết nước khi hấp nóng.', fixes: ['Nghiêng đĩa chắt sạch phần nước trong tiết ra trước khi chan sốt tương gừng nóng lên mặt đậu.'], dont: 'Không chan sốt tương trước khi chắt nước hấp.' },
          { id: 'dhhtg-cold', label: 'Đậu bên ngoài nóng nhưng lõi bên trong còn lạnh', icon: 'flame', cause: 'Đặt cả hộp đậu lạnh từ tủ lạnh vào hấp thời gian ngắn.', fixes: ['Đậy nắp hấp thêm 3 phút ở Mức 4; lần sau cắt đậu thành lát dày 1,5cm để hơi nóng thấm đều nhanh hơn.'], dont: 'Không để nguyên khối đậu quá dày khi hấp nhanh 6 phút.' }
        ],

        // --- BREAKFAST (4 dishes) ---
        'trung-chan-shakshuka': [
          { id: 'shk-egg', label: 'Lòng trắng chưa chín mà lòng đỏ đã cứng', icon: 'flame', cause: 'Không đậy nắp khi chần trứng nên hơi nóng không phủ mặt trên.', fixes: ['Đậy kín nắp hạ Mức 2 thêm 1 phút (có thể nhỏ 1 thìa nước vào rìa chảo tạo hơi) để lòng trắng chín trắng mịn mà lòng đỏ vẫn chảy.'], dont: 'Không bật Mức 6–7 khi đã đập trứng vào sốt cà.' },
          { id: 'shk-burn', label: 'Sốt cà chua Shakshuka bị cạn cháy đáy', icon: 'alert-triangle', cause: 'Nấu sốt quá đặc trước khi đập trứng.', fixes: ['Rót 3–4 thìa nước nóng vào rìa chảo ở Mức 2 để làm lỏng sốt lại ngay.'], dont: 'Không cạo lớp cháy đáy trộn lên trứng.' }
        ],
        'chao-yen-mach-trung-nam': [
          { id: 'cym-thick', label: 'Cháo yến mạch đặc quánh hoặc trào bọt', icon: 'droplets', cause: 'Yến mạch nở hút nước rất nhanh và dễ tạo bọt trào khi đậy nắp.', fixes: ['Mở nắp hạ Mức 2, châm thêm 50–80ml nước nóng khuấy nhẹ 30 giây là sánh mượt trở lại.'], dont: 'Không đậy kín nắp đun Mức 6–8 khi nấu yến mạch.' },
          { id: 'cym-bland', label: 'Cháo yến mạch mặn hơi nhạt hoặc ngán', icon: 'sparkles', cause: 'Yến mạch cần điểm nhấn thơm từ nấm và tiêu.', fixes: ['Thêm 1/2 thìa nước tương + 1/2 thìa dầu mè, hành lá và nhiều tiêu đen xay sẽ thơm ngon như cháo gạo.'], dont: 'Không cho quá nhiều nước lọc sau khi đã tắt bếp.' }
        ],
        'mi-trung-dau-hanh': [
          { id: 'mtdh-clump', label: 'Sợi mì trứng bị dính bết vào nhau', icon: 'wind', cause: 'Luộc mì quá mềm hoặc để lâu không áo dầu hành.', fixes: ['Rưới thêm 1 thìa dầu hành nóng + 1 thìa nước luộc mì ấm rồi dùng đũa đánh tơi ngay.'], dont: 'Không luộc mì trứng quá 3 phút.' },
          { id: 'mtdh-dark', label: 'Mì bị quá mặn hoặc quá ngọt do tương đen', icon: 'droplets', cause: 'Mỗi loại hắc xì dầu/tương đen có độ mặn ngọt khác nhau.', fixes: ['Nếu mặn: thêm 1/2 thìa đường + chút mỡ hành. Nếu ngọt: thêm 1/2 thìa nước tương thường + vài giọt giấm ớt.'], dont: 'Không đổ hết tương đen cùng lúc mà hãy rưới từ từ.' }
        ],
        'banh-mi-chao-trung-xuc-xich': [
          { id: 'bmc-burn', label: 'Pate và sốt cà bám cháy đáy chảo', icon: 'flame', cause: 'Pate nhiều chất béo và tinh bột dễ xém trên bếp từ.', fixes: ['Tắt bếp ngay, châm 2–3 thìa nước nóng quanh rìa chảo để làm mềm phần sốt ngon ở trên, rắc thêm tiêu và hành ngò.'], dont: 'Không bật trên Mức 5 sau khi đã cho pate và sốt cà vào.' },
          { id: 'bmc-splatter', label: 'Xúc xích và trứng bắn dầu mạnh', icon: 'alert-triangle', cause: 'Xúc xích còn ướt nước hoặc chảo quá nóng.', fixes: ['Khứa nhẹ thân xúc xích, thấm khô bằng giấy bếp và hạ Mức 4 trước khi đập trứng vào.'], dont: 'Không đập trứng vào dầu đang bốc khói Mức 8.' }
        ],

        // --- PASTA (4 dishes: 3 bespoke cards each for tomato-only dishes to guarantee 0 cheese-powder mismatch) ---
        'spicy-combo': [
          { id: 'sc-spicy', label: 'Sốt mì quá cay so với khẩu vị', icon: 'flame', cause: 'Lỡ tay cho nhiều tương ớt hoặc ớt bột.', fixes: ['Tắt bếp, thêm 2–3 thìa sữa tươi không đường (hoặc 1/2 thìa bơ lạt) + trộn vỡ lòng đỏ trứng ốp la để bọc dịu vị cay tức thì.'], dont: 'Không đổ nhiều nước lọc làm loãng sốt.' },
          { id: 'sc-clump', label: 'Bột phô mai lắc bị vón cục khi trộn', icon: 'wind', cause: 'Rắc bột phô mai lúc nồi vẫn đang bật lửa cao.', fixes: ['Tắt bếp hoàn toàn, thêm 2 thìa nước luộc mì nóng, miết nhẹ phần bột vón vào thành nồi và đảo nhanh tay.'], dont: 'Không bật lửa lớn sau khi đã rắc bột phô mai.' }
        ],
        'napolitan': [
          { id: 'nap-burn', label: 'Tương cà (ketchup) bị cháy sậm, đắng đáy nồi', icon: 'flame', cause: 'Tương cà Nhật nhiều đường nên xào ở Mức 6–7 rất dễ cháy.', fixes: ['Hạ ngay Mức 3, thêm 3 thìa nước luộc mì nóng + 1/2 thìa bơ lạt đảo đều để hòa tan lớp sốt bám bóng mượt.'], dont: 'Không xào tương cà ở lửa lớn trên 1 phút mà thiếu nước luộc mì.' },
          { id: 'nap-sour', label: 'Mì Napolitan hơi chua gắt vị tương cà', icon: 'sparkles', cause: 'Chưa cô nhẹ tương cà trước khi cho mì vào.', fixes: ['Thêm 1/2 thìa bơ lạt + 2 thìa sữa tươi không đường đảo ở Mức 2 trong 20 giây để dịu hẳn vị chua gắt.'], dont: 'Không thêm nhiều đường làm mì bị ngọt lợ.' },
          { id: 'nap-dry', label: 'Sợi mì bị khô, không bóng sốt', icon: 'droplets', cause: 'Mì hút hết nước sốt sau khi tắt bếp.', fixes: ['Rưới thêm 2–3 thìa nước luộc mì nóng + 1/2 thìa bơ lạt đảo nhanh 15 giây ở Mức 2.'], dont: 'Không dùng nước lạnh cứu mì khô.' }
        ],
        'bolognese': [
          { id: 'bol-clump', label: 'Thịt bò bằm bị vón thành cục to', icon: 'wind', cause: 'Không đánh tơi thịt ngay khi mới cho vào chảo.', fixes: ['Dùng sạn gỗ hoặc phới dằm tơi nhẹ thịt khi đã đổ sốt cà chua và nước luộc mì ở Mức 4 để thịt tơi quyện đều sốt.'], dont: 'Không xào thịt bò bằm quá lâu ở lửa cao trước khi đổ sốt.' },
          { id: 'bol-sour', label: 'Sốt bò bằm bị quá chua gắt', icon: 'sparkles', cause: 'Sốt cà chua đóng chai có độ axit cao.', fixes: ['Thêm 1/2 thìa bơ lạt hoặc 2 thìa sữa tươi không đường (bí quyết chuẩn Ý) ninh nhẹ 1 phút ở Mức 3 để sốt béo mịn hết chua.'], dont: 'Không thêm nhiều đường làm mất vị bò hầm.' },
          { id: 'bol-dry', label: 'Sốt bị khô đặc, không bám đều sợi mì', icon: 'droplets', cause: 'Hầm cạn nước trước khi trộn mì.', fixes: ['Châm thêm 3–4 thìa nước luộc mì nóng đảo đều ở Mức 3 trong 30 giây cho sốt bóng mượt ôm sát sợi mì.'], dont: 'Không đổ nước lọc nguội vào sốt đang nóng.' }
        ],
        'pomodoro': [
          { id: 'pom-watery', label: 'Sốt cà chua tươi bị tách nước loãng', icon: 'droplets', cause: 'Chưa đun đủ thời gian cho cà chua sánh lại hoặc thiếu tinh bột từ nước luộc mì.', fixes: ['Mở nắp tăng Mức 5 đun thêm 2 phút cho bay bớt nước, thêm 1/2 thìa bơ lạt + 2 thìa nước luộc mì lắc mạnh tay cho sốt nhũ hóa sánh đỏ.'], dont: 'Không đậy kín nắp khi đang cô sốt Pomodoro.' },
          { id: 'pom-garlic', label: 'Tỏi phi bị cháy đắng làm hỏng vị thanh', icon: 'flame', cause: 'Phi tỏi quá Mức 4.', fixes: ['Vớt bỏ ngay phần tỏi cháy trước khi đổ cà chua, thêm 1/2 thìa dầu ô liu/bơ mới để giữ vị ngọt thanh chuẩn Ý.'], dont: 'Không phi tỏi chung lửa lớn.' },
          { id: 'pom-sour', label: 'Vị cà chua tươi hơi chua gắt', icon: 'sparkles', cause: 'Cà chua chưa chín đỏ hẳn.', fixes: ['Thêm 1/2 thìa bơ lạt và 1 nhúm thật nhỏ đường (hoặc baking soda cỡ đầu tăm) khuấy tan 15 giây sẽ dịu ngay.'], dont: 'Không cho quá nhiều muối để át chua.' }
        ],

        // --- NOODLE (2 dishes) ---
        'nui-xao-bo': [
          { id: 'nxb-stick', label: 'Nui luộc bị dính đáy nồi khi xào', icon: 'flame', cause: 'Chưa trộn chút dầu ăn vào nui sau khi vớt hoặc chảo khô.', fixes: ['Rưới 2 thìa nước luộc nui ấm + 1/2 thìa dầu ăn quanh mép nồi, hạ Mức 4 đảo nhẹ cho nui tơi bóng lại.'], dont: 'Không để nui luộc ráo lâu bị dính cục trước khi xào.' },
          { id: 'nxb-tough', label: 'Thịt bò xào bị dai', icon: 'wind', cause: 'Để thịt bò trong nồi xào chung với nui quá lâu.', fixes: ['Luôn xào bò tái trước rồi múc riêng, chỉ trút lại đảo 20 giây cuối cùng với nui và sốt cà chua.'], dont: 'Không xào thịt bò ở lửa nhỏ Mức 3–4.' }
        ],
        'mi-quang-ga-1-noi': [
          { id: 'mqg-thin', label: 'Nước nhưn Mì Quảng bị loãng, không đậm đà', icon: 'droplets', cause: 'Cho quá nhiều nước như nấu phở/bún.', fixes: ['Mở nắp tăng Mức 5 đun cạn bớt nước 3–4 phút cho nước nhưn sánh đậm màu nghệ điều — Mì Quảng chuẩn chỉ chan xâm xấp đáy tô.'], dont: 'Không chan đầy ngập tô như bún nước.' },
          { id: 'mqg-bitter', label: 'Nước nhưn hơi nồng mùi bột nghệ', icon: 'sparkles', cause: 'Phi bột nghệ quá lâu hoặc cho quá tay.', fixes: ['Thêm 1/2 thìa đường phèn + 1/2 thìa nước mắm ngon, khi ăn vắt chanh và rắc nhiều đậu phộng rang, bánh tráng nướng sẽ thơm hài hòa.'], dont: 'Không phi bột nghệ ở Mức 7–8.' }
        ],

        // --- BRAISE (1 dish) ---
        'dau-hu-sot-ca-chua': [
          { id: 'dhsc-broken', label: 'Miếng đậu hũ bị nát khi sốt cà', icon: 'alert-triangle', cause: 'Đảo mạnh tay hoặc dùng đậu non chưa rán vàng cạnh.', fixes: ['Không dùng đũa khuấy; chỉ cầm quai nồi lắc nhẹ xoay tròn để sốt cà phủ đều quanh miếng đậu ở Mức 3.'], dont: 'Không đảo mạnh đậu hũ trắng mềm.' },
          { id: 'dhsc-sour', label: 'Sốt cà chua bị chua gắt hoặc tách nước', icon: 'droplets', cause: 'Cà chua chưa chín nhừ hoặc thiếu nước tạo độ sánh.', fixes: ['Thêm 1/2 thìa đường + 1/2 thìa nước mắm + 2 thìa nước lọc đun sôi nhẹ Mức 4 khoảng 2 phút cho sốt sệt đỏ mượt.'], dont: 'Không tắt bếp khi cà chua còn nguyên vỏ cứng chưa nhuyễn.' }
        ],

        // --- RICE (1 dish) ---
        'com-chien-hai-san-trai-thom-1-noi': [
          { id: 'cchs-wet', label: 'Cơm chiên bị ướt do hải sản & dứa tiết nước', icon: 'droplets', cause: 'Chưa thấm khô tôm mực hoặc cho dứa vào quá sớm.', fixes: ['Tăng Mức 7 dàn mỏng cơm khắp lòng nồi, đảo mở nắp 1–2 phút cho hạt cơm khô ráo nhảy tơi rồi mới rắc hành lá và hạt điều.'], dont: 'Không đậy nắp khi chiên cơm hải sản.' },
          { id: 'cchs-clump', label: 'Hạt cơm vón cục, không vàng đều trứng', icon: 'wind', cause: 'Dùng cơm mới nấu còn nóng ẩm.', fixes: ['Dùng lưng muôi ấn nhẹ tản các cục cơm ở Mức 6 cùng 1/2 thìa dầu ăn, đảo đều tay 2 phút sẽ tơi ngay.'], dont: 'Không đổ thêm nước hay dầu hào lỏng khi cơm đang vón.' }
        ]
      };

      RECIPES.forEach((r) => {
        if (V95_BESPOKE_RESCUE[r.id]) {
          r.rescueCases = V95_BESPOKE_RESCUE[r.id];
        }
      });

      // --- V10.0 STAGE 3: 47 BESPOKE SUBSTITUTIONS (100/100) + PREP BADGES ---
      const V10_SUBSTITUTIONS = {
        'spicy-combo': [
          'Không có <strong>bột phô mai lắc</strong>: thay bằng 1 lát phô mai cheddar/con bò cười dằm tan ở trạng thái tắt bếp.',
          'Không có <strong>xúc xích</strong>: thay bằng thịt ba chỉ cắt nhỏ, thịt nguội hoặc chả lụa áp chảo.'
        ],
        'rose-korean': [
          'Không có <strong>kem tươi (whipping cream)</strong>: thay bằng 100ml sữa tươi không đường + 1 viên phô mai con bò cười.',
          'Không có <strong>tương ớt Hàn Quốc (Gochujang)</strong>: thay bằng 1 thìa tương ớt thường + 1/2 thìa tương cà + 1/2 thìa đường.'
        ],
        'napolitan': [
          'Không có <strong>ớt chuông xanh</strong>: thay bằng đậu que cắt lát xéo hoặc hành tây tăng thêm 1/2 củ.',
          'Không có <strong>xúc xích Đức</strong>: dùng xúc xích thường hoặc thịt nguội (ham) cắt sợi đều rất chuẩn vị Nhật.'
        ],
        'bolognese': [
          'Không có <strong>thịt bò bằm</strong>: thay bằng thịt heo xay (hoặc trộn 50% bò + 50% heo cho mềm béo hơn).',
          'Không có <strong>sốt cà chua đóng chai</strong>: dùng 2 quả cà chua chín băm nhuyễn + 2 thìa tương cà + 1/2 thìa bơ lạt.'
        ],
        'pomodoro': [
          'Không có <strong>lá húng quế Tây (basil)</strong>: thay bằng húng quế Việt hoặc chút ngò rí rắc lúc tắt bếp.',
          'Không có <strong>dầu ô liu</strong>: dùng bơ lạt hoặc dầu ăn thường phi thơm tỏi ở Mức 4.'
        ],
        'fried-rice': [
          'Không có <strong>cơm nguội qua đêm</strong>: dùng cơm mới nấu tản ra đĩa rộng quạt nguội 10 phút cho ráo mặt.',
          'Không có <strong>bột phô mai lắc</strong>: thay bằng 1 thìa bơ lạt + tiêu đen xay và chà bông (ruốc) rắc mặt.'
        ],
        'com-ga-hai-nam-1-noi': [
          'Không có <strong>lá dứa tươi</strong>: bỏ qua lá dứa, tăng thêm 2 lát gừng đập dập và 1 tép tỏi khi nấu cơm.',
          'Không có <strong>gà ta nguyên đùi</strong>: dùng má đùi gà công nghiệp bỏ xương, rút ngắn thời gian luộc còn 12 phút.'
        ],
        'chao-thit-bam-bi-do': [
          'Không có <strong>phô mai tách muối/con bò cười</strong>: thay bằng 1 thìa dầu ô liu hoặc 1/2 thìa bơ lạt cho bé/người lớn.',
          'Không có <strong>gạo tẻ nấu từ đầu</strong>: dùng cơm nguội bóp tơi nấu với nước sôi rút gọn thời gian còn 10 phút.'
        ],
        'chao-ca-hoi-cai-bo-xoi': [
          'Không có <strong>cải bó xôi (rau bina)</strong>: thay bằng cải ngọt, rau mồng tơi hoặc bông cải xanh băm nhỏ.',
          'Không có <strong>dầu ô liu</strong>: thay bằng dầu mè hoặc dầu hạt cải ép lạnh.'
        ],
        'chao-ga-hat-sen-nam-huong': [
          'Không có <strong>hạt sen tươi</strong>: dùng hạt sen khô ngâm nước ấm 2 tiếng trước khi nấu.',
          'Không có <strong>nấm hương khô</strong>: dùng nấm đông cô tươi hoặc nấm rơm rửa sạch thái lát.'
        ],
        'chao-tom-rau-ngot': [
          'Không có <strong>rau ngót</strong>: thay bằng cải ngọt, mồng tơi hoặc bí xanh băm nhỏ đều rất ngọt thanh.',
          'Không có <strong>tôm sú tươi</strong>: dùng tôm thẻ bóc vỏ đông lạnh rã đông thấm khô.'
        ],
        'sup-ga-ngo-non-trung-cut': [
          'Không có <strong>ngô non đóng hộp</strong>: dùng bắp Mỹ tươi tách hạt luộc trước 5 phút.',
          'Không có <strong>bột năng</strong>: thay bằng bột bắp (cornstarch) theo tỷ lệ 1:1 giúp súp trong và ít vữa hơn.'
        ],
        'sup-cua-nam-tuyet': [
          'Không có <strong>thịt cua tươi gỡ sẵn</strong>: thay bằng thanh cua (surimi) xé sợi hoặc tôm tươi băm nhỏ.',
          'Không có <strong>nấm tuyết</strong>: thay bằng nấm kim châm hoặc nấm đông cô thái sợi mỏng.'
        ],
        'sup-bi-do-kem-tuoi': [
          'Không có <strong>kem tươi (whipping cream)</strong>: thay bằng sữa tươi không đường + 1 viên phô mai con bò cười.',
          'Không có <strong>máy xay cầm tay</strong>: dùng muôi ép nhuyễn bí đỏ chín nhừ rồi lọc qua rây mắt mịn.'
        ],
        'trung-hap-thit-bam-nam-meo': [
          'Không có <strong>nấm mèo (mộc nhĩ)</strong>: thay bằng nấm hương thái hạt lựu hoặc bún tàu cắt ngắn 1cm.',
          'Không có <strong>thịt heo xay</strong>: thay bằng ức gà băm hoặc tôm băm nhỏ.'
        ],
        'dau-hu-non-hap-tom-thit': [
          'Không có <strong>đậu hũ non ống</strong>: thay bằng đậu hũ trắng mềm cắt miếng dày 1,5cm.',
          'Không có <strong>tôm tươi</strong>: dùng 100% thịt nạc vai băm trộn chút nấm hương.'
        ],
        'ca-loc-hap-bau-gung-hanh': [
          'Không có <strong>cá lóc (cá quả)</strong>: thay bằng cá diêu hồng, cá rô phi phi lê hoặc cá chẽm.',
          'Không có <strong>trái bầu</strong>: thay bằng bí xanh (bí đao) cắt lát hoặc mướp hương.'
        ],
        'bun-bo-hue-1-noi': [
          'Không có <strong>mắm ruốc Huế</strong>: thay bằng 1/2 thìa mắm tôm pha loãng lắng cặn (hoặc tăng nước mắm + sả ớt).',
          'Không có <strong>giò heo</strong>: dùng 100% thịt bắp bò/nạm bò và chả lụa cắt lát để nấu nhanh trong 30 phút.'
        ],
        'bun-rieu-cua-1-noi': [
          'Không có <strong>cua đồng xay tươi</strong>: dùng cua đồng xay đóng gói siêu thị hoặc riêu cua hộp đóng sẵn.',
          'Không có <strong>giấm bỗng</strong>: thay bằng nước cốt me chua hoặc 1,5 thìa giấm gạo + 2 quả cà chua chín.'
        ],
        'mi-quang-ga-1-noi': [
          'Không có <strong>sợi Mì Quảng tươi</strong>: thay bằng sợi phở bản to hoặc hủ tiếu bản lớn trụng nhanh.',
          'Không có <strong>củ nén (hành tăm)</strong>: thay bằng hành tím băm + tỏi băm phi thơm với dầu điều và bột nghệ.'
        ],
        'bo-kho-banh-mi-1-noi': [
          'Không có <strong>nước dừa tươi</strong>: dùng nước lọc + 1/2 thìa đường phèn để tạo vị ngọt thanh.',
          'Không có <strong>gói gia vị bò kho</strong>: dùng 1/2 thìa ngũ vị hương + 1 cánh hoa hồi + sả đập dập + 2 thìa tương cà.'
        ],
        'pho-ga-ta-1-noi': [
          'Không có <strong>gà ta</strong>: dùng đùi gà công nghiệp (bớt 5 phút luộc) và thêm 1/2 củ hành tây nướng cho ngọt nước.',
          'Không có <strong>bánh phở tươi</strong>: dùng bánh phở khô ngâm nước ấm 10 phút rồi trụng sôi 1 phút.'
        ],
        'lau-ga-la-e-1-noi': [
          'Không có <strong>lá é tươi</strong>: thay bằng lá húng quế kết hợp thêm 2 lá chanh thái chỉ để giữ hương the dịu.',
          'Không có <strong>ớt xiêm xanh</strong>: thay bằng ớt hiểm xanh hoặc ớt sừng xanh đập dập.'
        ],
        'vit-om-sau-khoai-mon-1-noi': [
          'Không có <strong>quả sấu tươi/đông lạnh</strong>: thay bằng nước cốt me chua hoặc tai chua/khế chua.',
          'Không có <strong>khoai môn</strong>: thay bằng khoai sọ gọt vỏ (bùi dẻo và ít nát hơn khoai môn).'
        ],
        'ca-kho-to-ba-chi-1-noi': [
          'Không có <strong>cá basa</strong>: thay bằng cá hú, cá lóc cắt khúc hoặc cá trắm.',
          'Không có <strong>nước dừa tươi</strong>: dùng nước sôi nóng + 1 thìa nước màu dừa để tạo độ bóng đẹp.'
        ],
        'hu-tieu-nam-vang-1-noi': [
          'Không có <strong>tôm khô</strong>: thay bằng 1 miếng mực khô nướng hoặc dùng nước hầm xương/hạt nêm nấm.',
          'Không có <strong>cần tàu & lá hẹ</strong>: thay bằng hành lá, ngò rí và giá đỗ trụng.'
        ],
        'banh-canh-cua-gio-heo-1-noi': [
          'Không có <strong>sợi bánh canh bột lọc</strong>: thay bằng sợi bánh canh bột gạo hoặc mì udon tươi siêu thị.',
          'Không có <strong>thịt cua gỡ</strong>: thay bằng tôm tươi bóc vỏ + chả cá thác lác/chả lụa.'
        ],
        'canh-ga-chien-nuoc-mam-1-noi': [
          'Không có <strong>cánh gà</strong>: thay bằng má đùi gà chặt miếng vừa ăn hoặc tỏi gà khứa sâu.',
          'Không có <strong>bơ lạt</strong>: dùng dầu phi tỏi + 1/2 thìa đường nâu cho nước mắm vẫn thơm bóng.'
        ],
        'bo-sot-vang-ruou-do-1-noi': [
          'Không có <strong>rượu vang đỏ</strong>: thay bằng 2 thìa rượu nấu ăn (hoặc rượu trắng) + 1 thìa nước cốt nho/tương cà.',
          'Không có <strong>thịt dẻ sườn bò</strong>: dùng thịt nạm bò hoặc bắp bò cắt vuông nhỏ 2cm.'
        ],
        'ca-hoi-sot-cam-bo-toi-1-noi': [
          'Không có <strong>cam vàng (cam Navel)</strong>: dùng cam sành vắt nước (thêm 1/2 thìa mật ong vì cam sành chua hơn).',
          'Không có <strong>bơ lạt</strong>: dùng dầu ô liu + 1/2 thìa bột bắp hòa nước để tạo độ sánh cho sốt cam.'
        ],
        'tom-sot-bo-toi-trung-muoi-1-noi': [
          'Không có <strong>trứng muối tươi tự tách</strong>: dùng bột sốt trứng muối đóng gói hoặc lòng đỏ trứng muối hút chân không.',
          'Không có <strong>tôm sú</strong>: dùng tôm thẻ tươi bóc vỏ giữ đuôi hoặc mực ống cắt khoanh.'
        ],
        'ga-nau-tieu-xanh-banh-mi-1-noi': [
          'Không có <strong>tiêu xanh tươi nguyên nhánh</strong>: thay bằng tiêu xanh ngâm dấm/muối (rửa sơ giảm mặn) hoặc tiêu đen đập dập.',
          'Không có <strong>khoai tây</strong>: thay bằng khoai lang bí hoặc cà rốt tăng thêm.'
        ],
        'chan-gio-ham-nam-dong-co-1-noi': [
          'Không có <strong>táo đỏ & kỷ tử</strong>: thay bằng cà rốt cắt khúc và hạt sen giúp nước canh vẫn ngọt thanh.',
          'Không có <strong>chân giò heo</strong>: thay bằng sườn sụn hoặc đuôi heo hầm rất nhanh mềm.'
        ],
        'lau-rieu-cua-bap-bo-1-noi': [
          'Không có <strong>bắp bò hoa</strong>: thay bằng ba chỉ bò Mỹ thái mỏng cuộn sẵn trong siêu thị.',
          'Không có <strong>giấm bỗng</strong>: thay bằng nước cốt me chua hoặc cà chua xào tăng gấp đôi.'
        ],
        'bo-nhung-giam-nuoc-dua-1-noi': [
          'Không có <strong>mắm nêm pha sẵn</strong>: thay bằng nước mắm tỏi ớt chanh hoặc tương bần.',
          'Không có <strong>nước dừa tươi</strong>: dùng nước lọc + 2 thìa đường phèn + 3 lát dứa (thơm) đun sôi lấy ngọt.'
        ],
        'bach-tuoc-xao-sa-te-1-noi': [
          'Không có <strong>bạch tuộc tươi</strong>: thay bằng mực nang/mực ống cắt miếng khứa vảy rồng.',
          'Không có <strong>cần tây</strong>: thay bằng hành tây + ớt chuông + hành lá cắt khúc.'
        ],
        'com-chien-hai-san-trai-thom-1-noi': [
          'Không có <strong>hạt điều rang</strong>: thay bằng đậu phộng rang giã dập hoặc chà bông rắc mặt.',
          'Không có <strong>dứa (thơm) tươi</strong>: dùng dứa đóng hộp cắt miếng (nhớ chắt thật ráo nước đường).'
        ],
        'che-dau-xanh-nha-dam-1-noi': [
          'Không có <strong>nha đam tươi tự gọt</strong>: mua nha đam cắt hạt lựu đóng túi siêu thị (rửa sơ giảm đường).',
          'Không có <strong>đậu xanh cà vỏ</strong>: dùng đậu xanh nguyên vỏ (ngâm lâu hơn 4 tiếng để dễ chín bở).'
        ],
        'che-hat-sen-long-nhan-1-noi': [
          'Không có <strong>nhãn tươi</strong>: dùng long nhãn khô ngâm nước ấm 10 phút rồi thả vào bước cuối.',
          'Không có <strong>đường phèn</strong>: thay bằng đường cát trắng (giảm 10% lượng vì đường cát ngọt sắc hơn).'
        ],
        'che-chuoi-chung-bot-bang-1-noi': [
          'Không có <strong>bột báng</strong>: thay bằng bột khoai cắt sợi hoặc trân châu trắng luộc sẵn.',
          'Không có <strong>chuối sứ (chuối tây)</strong>: dùng chuối ngự chín tới (không dùng chuối tiêu dễ bị chát khi nấu).'
        ],
        'che-duong-nhan-tuyet-yen-1-noi': [
          'Không có <strong>tuyết yến / nhựa đào</strong>: mua set chè dưỡng nhan đóng sẵn hoặc thay bằng nấm tuyết + nha đam.',
          'Không có <strong>táo đỏ Tân Cương</strong>: dùng táo đỏ thường cắt lát bỏ hạt và long nhãn khô.'
        ],
        'che-troi-nuoc-gung-nong-1-noi': [
          'Không có <strong>bột nếp tự nhồi</strong>: mua viên chè trôi nước cấp đông siêu thị để rút gọn thời gian còn 10 phút.',
          'Không có <strong>đường thốt nốt</strong>: dùng đường nâu hoặc đường vàng kết hợp gừng sợi vẫn rất thơm ấm.'
        ],
        'che-bap-nuoc-cot-dua-1-noi': [
          'Không có <strong>bắp nếp tươi</strong>: dùng bắp Mỹ tươi (giảm 1/3 đường vì bắp Mỹ ngọt hơn, tăng thêm 1/2 thìa bột năng).',
          'Không có <strong>bột năng</strong>: thay bằng bột sắn dây hòa nước lạnh giúp chè trong và mát hơn.'
        ],
        'che-dau-den-nuoc-cot-dua-1-noi': [
          'Không có <strong>đậu đen xanh lòng</strong>: dùng đậu đen thường (ngâm đủ 8 tiếng) hoặc đậu đen đóng lon hầm sẵn.',
          'Không có <strong>trân châu bột lọc</strong>: thay bằng thạch đen (sương sáo) cắt hạt lựu hoặc dừa khô.'
        ],
        'tao-pho-duong-hoa-nhai-1-noi': [
          'Không có <strong>bột rau câu dẻo (Jelly)</strong>: dùng gelatin lá/bột (tỷ lệ 10g gelatin cho 700ml sữa đậu nành, làm mát tủ lạnh).',
          'Không có <strong>hoa nhài</strong>: thay bằng 1 lá dứa tươi hoặc 1 giọt tinh dầu hoa bưởi khi tắt bếp.'
        ],
        'banh-flan-caramel-hap-1-noi': [
          'Không có <strong>khuôn flan chuyên dụng</strong>: dùng chén sứ nhỏ ăn cơm hoặc hũ thủy tinh chịu nhiệt.',
          'Không có <strong>tinh chất vani</strong>: dùng 1/2 ống bột vani hoặc vài giọt nước cốt cà phê hòa tan.'
        ],
        'canh-nam-rong-bien-dau-hu-chay': [
          'Không có <strong>rong biển khô Hàn Quốc</strong>: thay bằng tảo biển nấu canh hoặc nấm đông cô tăng thêm cho nước ngọt thanh.',
          'Không có <strong>hành boa-rô</strong>: thay bằng 2 lát gừng thái chỉ + chút dầu mè để khử mùi rong biển (vẫn thuần chay).'
        ],
        'dau-hu-non-hap-tuong-gung': [
          'Không có <strong>đậu hũ non ống</strong>: thay bằng đậu hũ trắng mềm cắt lát dày 1,5cm.',
          'Không có <strong>dầu mè</strong>: thay bằng dầu ăn phi thơm vài lát gừng sợi rưới nóng lên mặt đậu.'
        ],
        'trung-bac-ca-chua-kieu-hoa': [
          'Không có <strong>tương cà (ketchup)</strong>: thay bằng 1/2 thìa đường + 1/2 thìa giấm gạo và dằm nhuyễn thêm 1/2 quả cà chua chín.',
          'Không có <strong>hành lá</strong>: thay bằng ngò rí (rau mùi) hoặc ít tiêu đen xay rắc mặt.'
        ],
        'che-khoai-deo-cot-dua-1-noi': [
          'Không có <strong>khoai lang tím</strong>: dùng hoàn toàn khoai lang vàng hoặc khoai môn hấp chín nhồi bột năng.',
          'Không có <strong>trân châu đen</strong>: thay bằng thạch dừa, sương sáo hoặc đậu phộng rang.'
        ]
      };

      const V10_PREP_BADGES = {
        'che-dau-den-nuoc-cot-dua-1-noi': 'Ngâm đậu 6–8h',
        'che-dau-xanh-nha-dam-1-noi': 'Ngâm đậu 2h',
        'che-hat-sen-long-nhan-1-noi': 'Ngâm sen khô 2h',
        'che-duong-nhan-tuyet-yen-1-noi': 'Ngâm tuyết yến 8h',
        'banh-flan-caramel-hap-1-noi': 'Làm lạnh 2h',
        'tao-pho-duong-hoa-nhai-1-noi': 'Làm mát đông 1–2h',
        'bo-kho-banh-mi-1-noi': 'Hầm nồi thường ~40p',
        'bo-sot-vang-ruou-do-1-noi': 'Hầm nồi thường ~45p',
        'bo-ham-rau-cu-kieu-au': 'Thái nhỏ 2cm',
        'chan-gio-ham-nam-dong-co-1-noi': 'Hầm nồi thường ~45p'
      };

      RECIPES.forEach((r) => {
        if (V10_SUBSTITUTIONS[r.id]) {
          r.substitutions = V10_SUBSTITUTIONS[r.id];
        }
        if (V10_PREP_BADGES[r.id]) {
          r.prepBadge = V10_PREP_BADGES[r.id];
        }
      });

      // --- V10.1 STEP 1: SYNC MISSING INGREDIENTS FROM STEPS INTO INGREDIENT GROUPS (33 DISHES) ---
      const V101_MISSING_INGREDIENTS = {
        'bibimbap': [
          { id: 'v101_bb_dm', name: 'Dầu mè thơm', baseQty: 1, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Rưới khi trộn cơm giúp dậy mùi chuẩn Hàn.' }
        ],
        'chicken-soy-rice': [
          { id: 'v101_csr_da', name: 'Dầu ăn', baseQty: 1, unit: 'muỗng canh', badge: 'Gia vị', note: 'Áp chảo thịt gà vàng thơm.' },
          { id: 'v101_csr_td', name: 'Tiêu đen xay', baseQty: 0.25, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Rắc hoàn thiện tăng hương thơm.' }
        ],
        'century-egg-congee': [
          { id: 'v101_cec_da', name: 'Dầu ăn', baseQty: 1, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Xào thơm thịt bằm.' }
        ],
        'com-ga-hai-nam-1-noi': [
          { id: 'v101_cghn_hn', name: 'Hạt nêm', baseQty: 1, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Nêm nước luộc gà ngọt thanh.' },
          { id: 'v101_cghn_toi', name: 'Tỏi băm', baseQty: 2, unit: 'tép', badge: 'Gia vị', note: 'Phi thơm trước khi đảo gạo.' }
        ],
        'nui-xao-bo': [
          { id: 'v101_nxb_m', name: 'Muối tinh (luộc nui)', baseQty: 0.5, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Cho vào nước luộc giúp sợi nui đậm vị.' }
        ],
        'kimchi-soup': [
          { id: 'v101_kc_toi', name: 'Tỏi băm', baseQty: 2, unit: 'tép', badge: 'Gia vị', note: 'Phi thơm cùng thịt ba chỉ và kim chi.' }
        ],
        'thit-kho-trung-cut': [
          { id: 'v101_tktc_toi', name: 'Tỏi băm', baseQty: 2, unit: 'tép', badge: 'Gia vị', note: 'Phi thơm sau khi thắng màu đường.' }
        ],
        'ga-rim-mam-toi': [
          { id: 'v101_grmt_da', name: 'Dầu ăn', baseQty: 1, unit: 'muỗng canh', badge: 'Gia vị', note: 'Áp chảo vàng mặt da gà.' }
        ],
        'dau-hu-sot-ca-chua': [
          { id: 'v101_dhsc_toi', name: 'Tỏi băm', baseQty: 2, unit: 'tép', badge: 'Gia vị', note: 'Phi thơm làm nền sốt cà chua.' },
          { id: 'v101_dhsc_td', name: 'Tiêu đen xay', baseQty: 0.25, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Rắc hoàn thiện món ăn.' }
        ],
        'mi-trung-dau-hanh': [
          { id: 'v101_mtdh_da', name: 'Dầu ăn (làm dầu hành)', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Đun nóng rưới lên hành lá băm.' }
        ],
        'canh-cai-thao-thit-bam': [
          { id: 'v101_cct_nm', name: 'Nước mắm ngon', baseQty: 1, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Nêm cuối bước giúp canh dậy mùi.' }
        ],
        'suon-non-rim-chua-ngot': [
          { id: 'v101_sn_da', name: 'Dầu ăn', baseQty: 1, unit: 'muỗng canh', badge: 'Gia vị', note: 'Rán xém cạnh sườn non.' }
        ],
        'muc-xao-sa-te-hanh-tay': [
          { id: 'v101_mxst_g', name: 'Gừng đập dập (chần khử tanh)', baseQty: 3, unit: 'lát', badge: 'Gia vị', note: 'Cho vào nước sôi chần sơ mực.' }
        ],
        'canh-nam-rong-bien-dau-hu-chay': [
          { id: 'v101_cnrb_td', name: 'Tiêu đen xay', baseQty: 0.25, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Rắc nhẹ lúc tắt bếp.' }
        ],
        'com-ca-ri-ga-nhat': [
          { id: 'v101_ccrg_da', name: 'Dầu ăn', baseQty: 1, unit: 'muỗng canh', badge: 'Gia vị', note: 'Xào săn gà, hành tây và rau củ.' }
        ],
        'pad-thai-tom-trung-1-chao': [
          { id: 'v101_pt_ht', name: 'Hành tím băm', baseQty: 1, unit: 'củ', badge: 'Gia vị', note: 'Phi thơm cùng tỏi trước khi xào tôm.' }
        ],
        'sup-bi-do-kem-tuoi': [
          { id: 'v101_sbd_nl', name: 'Nước lọc', baseQty: 250, unit: 'ml', badge: 'Bắt buộc', note: 'Ninh nhừ bí đỏ trước khi xay mịn.' }
        ],
        'trung-hap-thit-bam-nam-meo': [
          { id: 'v101_thtb_nt', name: 'Nước tương', baseQty: 1, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Rưới mặt trứng hấp khi gần chín.' },
          { id: 'v101_thtb_dm', name: 'Dầu mè thơm', baseQty: 0.5, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Tăng độ bóng và hương thơm dịu.' }
        ],
        'bun-bo-hue-1-noi': [
          { id: 'v101_bbh_nm', name: 'Nước mắm ngon', baseQty: 1, unit: 'muỗng canh', badge: 'Gia vị', note: 'Nêm đậm đà nước dùng Huế.' },
          { id: 'v101_bbh_dp', name: 'Đường phèn', baseQty: 1, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Làm dịu vị mặn mắm ruốc.' },
          { id: 'v101_bbh_dd', name: 'Dầu màu điều / dầu ăn', baseQty: 1, unit: 'muỗng canh', badge: 'Gia vị', note: 'Phi thơm sả băm tạo màu đỏ óng.' }
        ],
        'bun-rieu-cua-1-noi': [
          { id: 'v101_brc_nm', name: 'Nước mắm ngon', baseQty: 1, unit: 'muỗng canh', badge: 'Gia vị', note: 'Nêm tròn vị nước dùng riêu cua.' },
          { id: 'v101_brc_m', name: 'Muối tinh', baseQty: 0.5, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Cho vào nước cua trước khi đun giúp riêu kết tảng.' }
        ],
        'mi-quang-ga-1-noi': [
          { id: 'v101_mqg_da', name: 'Dầu ăn / dầu phộng', baseQty: 1, unit: 'muỗng canh', badge: 'Gia vị', note: 'Phi thơm hành nén, nghệ và xào gà.' }
        ],
        'bo-kho-banh-mi-1-noi': [
          { id: 'v101_bk_nl', name: 'Nước lọc (hoặc nước dừa tươi)', baseQty: 400, unit: 'ml', badge: 'Bắt buộc', note: 'Hầm mềm thịt bò và cà rốt.' },
          { id: 'v101_bk_da', name: 'Dầu ăn', baseQty: 1, unit: 'muỗng canh', badge: 'Gia vị', note: 'Phi thơm sả hồi và xào săn bò.' },
          { id: 'v101_bk_bn', name: 'Bột năng (tạo sánh)', baseQty: 1, unit: 'thìa cà phê', badge: 'Tùy chọn', note: 'Hòa 2 thìa nước lạnh tạo độ sánh chấm bánh mì.' }
        ],
        'pho-ga-ta-1-noi': [
          { id: 'v101_pg_nm', name: 'Nước mắm ngon', baseQty: 1, unit: 'muỗng canh', badge: 'Gia vị', note: 'Nêm cuối bước giữ hương phở thanh.' },
          { id: 'v101_pg_dp', name: 'Đường phèn', baseQty: 1, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Tạo độ ngọt thanh tự nhiên.' },
          { id: 'v101_pg_m', name: 'Muối tinh', baseQty: 0.5, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Nêm lúc luộc gà.' },
          { id: 'v101_pg_hn', name: 'Hạt nêm', baseQty: 1, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Cân bằng vị ngọt nước dùng.' }
        ],
        'lau-ga-la-e-1-noi': [
          { id: 'v101_lgle_m', name: 'Muối tinh', baseQty: 0.5, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Nêm nền nước lẩu.' },
          { id: 'v101_lgle_dp', name: 'Đường phèn', baseQty: 1, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Tạo vị ngọt dịu cân bằng cay.' },
          { id: 'v101_lgle_hn', name: 'Hạt nêm', baseQty: 1, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Nêm nước lẩu đậm đà.' },
          { id: 'v101_lgle_toi', name: 'Tỏi băm', baseQty: 2, unit: 'tép', badge: 'Gia vị', note: 'Phi thơm cùng sả ớt trước khi xào gà.' }
        ],
        'hu-tieu-nam-vang-1-noi': [
          { id: 'v101_htnv_nm', name: 'Nước mắm ngon', baseQty: 1, unit: 'muỗng canh', badge: 'Gia vị', note: 'Nêm nước dùng ngọt đậm.' },
          { id: 'v101_htnv_nt', name: 'Nước tương', baseQty: 1, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Ướp và xào thịt bằm thơm đậm.' },
          { id: 'v101_htnv_dp', name: 'Đường phèn', baseQty: 1, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Đặc trưng vị ngọt thanh Nam Vang.' },
          { id: 'v101_htnv_da', name: 'Dầu ăn (phi tỏi)', baseQty: 1.5, unit: 'muỗng canh', badge: 'Bắt buộc', note: 'Phi tỏi vàng giòn rưới tô hủ tiếu.' }
        ],
        'banh-canh-cua-gio-heo-1-noi': [
          { id: 'v101_bcc_hn', name: 'Hạt nêm', baseQty: 1, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Xào cua tôm và nêm nước dùng.' },
          { id: 'v101_bcc_toi', name: 'Tỏi băm', baseQty: 2, unit: 'tép', badge: 'Gia vị', note: 'Phi thơm với dầu màu điều.' }
        ],
        'bo-sot-vang-ruou-do-1-noi': [
          { id: 'v101_bsv_m', name: 'Muối tinh', baseQty: 0.5, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Nêm cân bằng độ đậm sốt vang.' },
          { id: 'v101_bsv_bn', name: 'Bột năng (tạo sánh)', baseQty: 1, unit: 'thìa cà phê', badge: 'Tùy chọn', note: 'Tạo độ sánh đỏ bóng mượt.' }
        ],
        'ga-nau-tieu-xanh-banh-mi-1-noi': [
          { id: 'v101_gntx_bn', name: 'Bột năng (tạo sánh)', baseQty: 1, unit: 'thìa cà phê', badge: 'Tùy chọn', note: 'Làm sánh nhẹ nước sốt chấm bánh mì.' },
          { id: 'v101_gntx_da', name: 'Dầu ăn', baseQty: 1, unit: 'muỗng canh', badge: 'Gia vị', note: 'Áp chảo vàng da gà trước khi hầm.' }
        ],
        'lau-rieu-cua-bap-bo-1-noi': [
          { id: 'v101_lrc_ht', name: 'Hành tím băm', baseQty: 2, unit: 'củ', badge: 'Gia vị', note: 'Phi thơm xào cà chua tạo màu.' }
        ],
        'bo-nhung-giam-nuoc-dua-1-noi': [
          { id: 'v101_bng_m', name: 'Muối tinh', baseQty: 0.5, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Cân bằng vị chua ngọt nước giấm dừa.' }
        ],
        'bach-tuoc-xao-sa-te-1-noi': [
          { id: 'v101_bt_da', name: 'Dầu ăn', baseQty: 1, unit: 'muỗng canh', badge: 'Gia vị', note: 'Phi thơm tỏi và sốt sa tế.' },
          { id: 'v101_bt_g', name: 'Gừng đập dập (chần)', baseQty: 3, unit: 'lát', badge: 'Gia vị', note: 'Chần bạch tuộc 45 giây khử tanh.' },
          { id: 'v101_bt_toi', name: 'Tỏi băm', baseQty: 2, unit: 'tép', badge: 'Gia vị', note: 'Phi thơm ở Mức 4 trước khi xào.' }
        ],
        'com-chien-hai-san-trai-thom-1-noi': [
          { id: 'v101_cchs_da', name: 'Dầu ăn', baseQty: 1.5, unit: 'muỗng canh', badge: 'Gia vị', note: 'Xào hải sản và chiên cơm tơi hạt.' },
          { id: 'v101_cchs_toi', name: 'Tỏi băm', baseQty: 2, unit: 'tép', badge: 'Gia vị', note: 'Phi thơm dậy mùi hải sản.' },
          { id: 'v101_cchs_hn', name: 'Hạt nêm', baseQty: 1, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Nêm cơm chiên vừa đậm đà.' },
          { id: 'v101_cchs_m', name: 'Muối tinh', baseQty: 0.25, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Ướp nhanh tôm mực.' },
          { id: 'v101_cchs_td', name: 'Tiêu đen xay', baseQty: 0.25, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Rắc hoàn thiện thơm nồng.' }
        ],
        'che-duong-nhan-tuyet-yen-1-noi': [
          { id: 'v101_cdn_nl', name: 'Nước lọc', baseQty: 500, unit: 'ml', badge: 'Bắt buộc', note: 'Nấu nước chè thanh mát.' }
        ]
      };

      RECIPES.forEach((r) => {
        const extras = V101_MISSING_INGREDIENTS[r.id];
        if (!extras || !Array.isArray(r.ingredientGroups) || r.ingredientGroups.length === 0) return;
        const targetGroup = r.ingredientGroups[r.ingredientGroups.length - 1];
        targetGroup.items = [...(targetGroup.items || []), ...extras];
      });

      // --- V10.2 STEP 2: STANDARDIZE 46 BUNDLED + 30 VAGUE SEASONINGS & EXPAND 12 <=3-ITEM DISHES ---
      const V102_ITEM_UPDATES = {
        'bibimbap': {
          'pepper': { name: 'Nước tương + 1/2 thìa cà phê đường + 1/4 thìa cà phê tiêu đen' }
        },
        'tom-rim-thit-ba-chi': {
          'trt_sauce': { name: 'Nước mắm ngon + 1 muỗng canh đường + 1/4 thìa cà phê tiêu xay + 2 củ hành tím băm' },
          'trt_scallion': { name: 'Hành lá cắt nhỏ + 2 lát ớt tươi' }
        },
        'dau-hu-sot-ca-chua': {
          'dhc_season': { name: 'Nước mắm ngon + 1 thìa cà phê đường + 1/2 thìa cà phê hạt nêm + 10g hành ngò' }
        },
        'trung-chan-shakshuka': {
          'shk_sp': { name: 'Dầu ô liu/dầu ăn + 2 tép tỏi băm + 1/4 thìa cà phê tiêu + 1/4 thìa cà phê muối' }
        },
        'chao-yen-mach-trung-nam': {
          'cym_season': { name: 'Nước tương + 1 thìa cà phê dầu mè + 5g gừng sợi + hành lá, 1 thìa cà phê mè rang' }
        },
        'mi-trung-dau-hanh': {
          'mdh_sauce': { name: 'Nước tương + 1/2 muỗng canh hắc xì dầu (hoặc dầu hào) + 1 thìa cà phê đường' }
        },
        'banh-mi-chao-trung-xuc-xich': {
          'bmc_tom': { name: 'Sốt cà chua + 1 muỗng canh tương ớt + 30ml nước lọc' }
        },
        'uc-ga-ap-chao-bong-cai': {
          'ugb_salt': { name: 'Muối hồng/muối tinh + 1/2 thìa cà phê lá hương thảo (hoặc 1 thìa cà phê cốt chanh)' }
        },
        'canh-rong-bien-dau-hu-tom': {
          'crb_oil': { name: 'Dầu mè + 2 tép tỏi băm + 1 muỗng canh nước tương + 1/4 thìa cà phê muối + 3 lát gừng' }
        },
        'mien-tron-uc-ga-nam': {
          'mug_sauce': { name: 'Nước tương + 1 thìa cà phê dầu mè + 2 tép tỏi băm + 1/2 muỗng canh mật ong' }
        },
        'ca-hoi-sot-bo-chanh': {
          'chb_lem': { name: 'Nước cốt chanh tươi + 1/4 thìa cà phê muối + 1/4 thìa cà phê tiêu + 5g rau mùi' }
        },
        'canh-chua-ca-basa': {
          'ccc_season': { name: 'Nước mắm ngon + 1 muỗng canh đường + 2 tép tỏi băm + ngò gai, rau om, 2 lát ớt' }
        },
        'canh-bi-do-thit-bam': {
          'cbd_herb': { name: 'Hành tím băm + 10g hành lá, ngò rí + 1 muỗng canh nước mắm + 1/4 thìa cà phê tiêu' }
        },
        'lau-nam-bo-my-mini': {
          'lnb_broth': { name: 'Nước lọc + 1 muỗng canh nước tương + 1 thìa cà phê hạt nêm + 3 lát gừng' }
        },
        'canh-cai-thao-thit-bam': {
          'cct_meat': { name: 'Thịt heo bằm (ướp 1 củ hành tím băm, 1/4 thìa cà phê tiêu, 1/2 thìa cà phê hạt nêm)' }
        },
        'sup-hoanh-thanh-tom-thit': {
          'sht_top': { name: 'Hành phi + 10g hẹ/hành lá cắt nhỏ + 1/2 thìa cà phê dầu mè + 1/4 thìa cà phê tiêu' }
        },
        'ca-thu-sot-ca-chua': {
          'ctc_sauce': { name: 'Nước mắm ngon + 1 muỗng canh đường + 2 củ hành tím băm + 60ml nước lọc' },
          'ctc_dill': { name: 'Rau thì là, hành lá + 2 lát ớt tươi' }
        },
        'bo-xao-hanh-can': {
          'bxh_sauce': [
            { id: 'bxh_sauce', name: 'Dầu hào + 1 thìa cà phê nước tương', baseQty: 1, unit: 'muỗng canh', badge: 'Gia vị', note: 'Nêm nhanh tay trên lửa lớn.' },
            { id: 'v102_bxh_arom', name: 'Tỏi đập dập + 1/4 thìa cà phê tiêu đen xay + 1 muỗng canh dầu ăn', baseQty: 3, unit: 'tép', badge: 'Gia vị', note: 'Phi thơm trước khi xào bò.' }
          ]
        },
        'trung-chung-thit-mam-tep': {
          'tct_meat': { name: 'Thịt heo bằm (nạc vai có 20% mỡ)' }
        },
        'muc-xao-sa-te-hanh-tay': {
          'mxs_satay': { name: 'Sa tế tôm + 1 muỗng canh dầu hào + 2 tép tỏi, 1 nhánh sả băm + hành lá' }
        },
        'thit-rang-chay-canh': {
          'trc_sauce': [
            { id: 'trc_sauce', name: 'Nước mắm ngon + 1/2 muỗng canh đường + 1/4 thìa cà phê tiêu đen', baseQty: 1, unit: 'muỗng canh', badge: 'Gia vị', note: 'Tỷ lệ 1 mắm : 0,5 đường giúp thịt bóng đẹp.' },
            { id: 'v102_trc_shl', name: 'Hành tím băm nhỏ', baseQty: 2, unit: 'củ', badge: 'Gia vị', note: 'Phi thơm cùng mỡ thịt tiết ra.' }
          ],
          'trc_scal': { name: 'Hành lá cắt khúc 3cm + 2 lát ớt tươi' }
        },
        'dau-hu-kho-nam-rom-tieu-xanh': {
          'dhn_sauce': { name: 'Nước tương + 1 muỗng canh dầu hào chay + 1 thìa cà phê đường + 80ml nước lọc' }
        },
        'ca-ri-rau-cu-cot-dua-chay': {
          'crc_curry': { name: 'Bột cà ri (1 muỗng) + 1 nhánh sả đập dập + 1 thìa cà phê hạt nêm chay + lá húng quế' }
        },
        'com-chien-dua-hat-dieu-chay': {
          'ccd_season': { name: 'Nước tương + 1 thìa cà phê hạt nêm chay + 1/4 thìa cà phê tiêu + 10g hành ngò' }
        },
        'bun-xao-nghe-nam-chay': {
          'bxn_turm': { name: 'Bột nghệ (1/2 thìa cà phê) + 1,5 muỗng canh nước tương + 1 muỗng canh dầu hào chay' }
        },
        'canh-nam-rong-bien-dau-hu-chay': {
          'cnr_water': { name: 'Nước lọc + 1 thìa cà phê dầu mè + 5g gừng sợi + 1 thìa cà phê hạt nêm chay + 1 thìa cà phê mè rang' }
        },
        'dau-hu-non-hap-tuong-gung': {
          'dht_sauce': [
            { id: 'dht_sauce', name: 'Nước tương ngon + 1 thìa cà phê đường + 2 muỗng canh nước lọc', baseQty: 1.5, unit: 'muỗng canh', badge: 'Gia vị', note: 'Đun ấm cho sánh vị trước khi rưới.' },
            { id: 'v102_dht_oil', name: 'Dầu mè thơm', baseQty: 1, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Rưới sau cùng để dậy mùi thơm.' }
          ]
        },
        'pad-thai-tom-trung-1-chao': {
          'pth_sauce': { name: 'Sốt me Pad Thái (1,5 muỗng canh cốt me + 1 muỗng canh nước mắm + 1 muỗng canh đường + 2 muỗng canh nước lọc)' }
        },
        'com-bo-gyudon-hanh-tay': {
          'gyu_sauce': { name: 'Nước tương + 1 muỗng canh đường + 1 thìa cà phê gừng băm + 120ml nước lọc (thêm 1 muỗng canh Mirin nếu có)' }
        },
        'ga-sot-kem-nam-tuscan': {
          'tus_cheese': { name: 'Bột phô mai lắc / Parmesan + 1/4 thìa cà phê tiêu đen + 1/4 thìa cà phê muối' }
        },
        'mien-xao-tom-kieu-hoa': {
          'mxt_sauce': { name: 'Dầu hào + 1 muỗng canh nước tương + 1 thìa cà phê đường + 40ml nước lọc' }
        },
        'com-chien-kim-chi-pho-mai': {
          'ckp_sauce': { name: 'Tương ớt Hàn Gochujang (hoặc tương ớt) + 1 thìa cà phê dầu mè + 5g rong biển vụn' }
        },
        'trung-bac-ca-chua-kieu-hoa': {
          'tbc_egg': { name: 'Trứng gà tươi (đánh tan với 1 muỗng canh nước lọc + 1/4 thìa cà phê muối)' },
          'tbc_season': [
            { id: 'tbc_season', name: 'Đường cát + 1/2 thìa cà phê nước mắm + 1/4 thìa cà phê muối', baseQty: 1, unit: 'thìa cà phê', badge: 'Gia vị', note: 'Đường giúp dịu vị chua gắt của cà chua.' },
            { id: 'v102_tbc_scal', name: 'Hành lá cắt nhỏ + 1 muỗng canh dầu ăn', baseQty: 15, unit: 'g', badge: 'Gia vị', note: 'Phi đầu hành và rắc hoàn thiện.' }
          ]
        },
        'dau-hu-non-hap-tom-thit': {
          'dhn_soy': [
            { id: 'dhn_soy', name: 'Nước tương ngon + 1/2 thìa cà phê đường + 1 muỗng canh nước lọc', baseQty: 1.5, unit: 'muỗng canh', badge: 'Gia vị', note: 'Hòa tan cho vị thanh dịu rồi rưới lên đậu.' },
            { id: 'v102_dhn_arom', name: 'Gừng thái sợi + hành lá chẻ sợi + 1 thìa cà phê dầu hào (ướp nhân)', baseQty: 15, unit: 'g', badge: 'Gia vị', note: 'Khử tanh và tăng hương thơm khi hấp.' }
          ]
        },
        'ca-loc-hap-bau-gung-hanh': {
          'clb_ging': [
            { id: 'clb_ging', name: 'Gừng thái sợi + 2 nhánh đầu hành lá', baseQty: 15, unit: 'g', badge: 'Gia vị', note: 'Xếp lên mình cá khử tanh hiệu quả.' },
            { id: 'v102_clb_sea', name: 'Nước mắm ngon + 1/2 thìa cà phê hạt nêm + 1/4 thìa cà phê tiêu xay', baseQty: 1, unit: 'muỗng canh', badge: 'Gia vị', note: 'Ướp cá 10 phút trước khi hấp.' }
          ]
        },
        'canh-ga-chien-nuoc-mam-1-noi': {
          'cgcm_sau': [
            { id: 'cgcm_sau', name: 'Nước mắm ngon + 1,5 muỗng canh đường + 1 muỗng canh tương ớt', baseQty: 1.5, unit: 'muỗng canh', badge: 'Gia vị', note: 'Khuấy tan trước khi đổ vào nồi rim.' },
            { id: 'v102_cgcm_oil', name: 'Nước lọc (pha sốt) + 2 muỗng canh dầu ăn (chiên gà)', baseQty: 2, unit: 'muỗng canh', badge: 'Gia vị', note: 'Giúp cánh gà vàng giòn và sốt không cháy.' }
          ]
        },
        'mi-tron-bo-dau-phong-cay': {
          'mbd_sauce': { name: 'Nước tương + 1 muỗng canh dầu ớt/sa tế + 1/2 muỗng canh giấm/chanh + 2 tép tỏi băm' }
        },
        'pad-kra-pao-thit-bam': {
          'pkp_sauce': { name: 'Dầu hào + 1 muỗng canh nước mắm + 1 thìa cà phê hắc xì dầu/nước tương + 1 thìa cà phê đường' }
        },
        'uc-ga-sot-teriyaki-meal-prep': {
          'ter_sauce': { name: 'Nước tương + 1 muỗng canh mật ong/đường + 1 thìa cà phê gừng tỏi băm + 2 muỗng canh nước lọc' }
        },
        'bo-ham-rau-cu-kieu-au': {
          'bha_herb': { name: 'Bơ lạt + 2 nhánh lá xạ hương/nguyệt quế + 1/4 thìa cà phê tiêu đen + 1/2 thìa cà phê muối' }
        },
        'chao-thit-bam-bi-do': {
          'ctb_season': { name: 'Nước mắm ngon (1/2 thìa cà phê) + 5g hành lá băm + 1 thìa cà phê dầu ăn dặm' }
        },
        'chao-ca-hoi-cai-bo-xoi': {
          'cch_oil': { name: 'Dầu ô liu nguyên chất + 2 lát gừng + 1/2 thìa cà phê nước mắm' }
        },
        'chao-ga-hat-sen-nam-huong': {
          'cgh_rice': { name: 'Gạo tẻ pha 15g gạo nếp (tỷ lệ 4:1)' },
          'cgh_ging': { name: 'Gừng thái sợi + 10g hành lá, ngò rí + 1 muỗng canh nước mắm + 1/4 thìa cà phê tiêu' }
        },
        'chao-tom-rau-ngot': {
          'ctr_sea': { name: 'Hành tím băm + 1 thìa cà phê dầu ăn + 1 thìa cà phê nước mắm ngon' }
        },
        'sup-ga-ngo-non-trung-cut': {
          'sgn_sea': { name: 'Hạt nêm dịu + 1/4 thìa cà phê muối + 1/2 thìa cà phê dầu mè + 5g ngò rí' }
        },
        'sup-cua-nam-tuyet': {
          'scn_sea': { name: 'Hành tím băm + 1 thìa cà phê nước mắm + 1/2 thìa cà phê dầu mè + 5g ngò rí' }
        },
        'mi-quang-ga-1-noi': {
          'mqg_tur': { name: 'Bột nghệ (1/2 thìa cà phê) + 1 muỗng canh dầu phộng + 1 muỗng canh nước mắm + 2 lát ớt thái' }
        },
        'bo-kho-banh-mi-1-noi': {
          'bkh_beef': { name: 'Nạm bò (hoặc bắp bò có gân mỏng) cắt vuông 3cm' },
          'bkh_brd': { name: 'Bánh mì nóng giòn (hoặc hủ tiếu) + 20g rau quế, ngò gai + 1 thìa cà phê muối tiêu chanh' }
        },
        'ga-nau-tieu-xanh-banh-mi-1-noi': {
          'gntx_chk': { name: 'Đùi gà chặt miếng lớn (ướp 1 muỗng canh nước tương, 2 tép tỏi, 1 nhánh tiêu xanh đập dập)' }
        },
        'chan-gio-ham-nam-dong-co-1-noi': {
          'cjh_sea': { name: 'Muối hạt + 1 thìa cà phê hạt nêm + 10g hành ngò' }
        },
        'lau-rieu-cua-bap-bo-1-noi': {
          'lrc_beef': { name: 'Bắp bò hoa thái lát mỏng (ướp 1 thìa cà phê dầu ăn và 3 lát gừng đập dập)' },
          'lrc_vin': { name: 'Giấm bỗng (3 thìa canh) + 1 muỗng canh hành phi + 1 muỗng canh nước mắm + 1 thìa cà phê hạt nêm' }
        },
        'com-chien-hai-san-trai-thom-1-noi': {
          'cchs_cas': { name: 'Hạt điều rang + 1 muỗng canh nước mắm ngon + 1/4 thìa cà phê bột cà ri + 10g hành ngò' }
        },
        'che-dau-xanh-nha-dam-1-noi': {
          'cdx_sug': [
            { id: 'cdx_sug', name: 'Đường phèn + 2 lá dứa thắt nút + 1/4 thìa cà phê muối', baseQty: 45, unit: 'g', badge: 'Gia vị', note: 'Đường phèn giúp chè ngọt thanh không gắt cổ.' },
            { id: 'v102_cdx_w', name: 'Nước lọc (nấu chè)', baseQty: 500, unit: 'ml', badge: 'Bắt buộc', note: 'Đun sôi nhẹ cho đậu xanh nở mềm.' }
          ]
        },
        'che-hat-sen-long-nhan-1-noi': {
          'chsl_sug': [
            { id: 'chsl_sug', name: 'Đường phèn + 2 lá dứa (hoặc 5 bông hoa nhài tươi)', baseQty: 45, unit: 'g', badge: 'Gia vị', note: 'Hoa nhài thả sau khi tắt bếp để nước không đắng.' },
            { id: 'v102_chsl_w', name: 'Nước lọc (nấu chè)', baseQty: 500, unit: 'ml', badge: 'Bắt buộc', note: 'Hầm hạt sen chín bở rồi hòa đường phèn.' }
          ]
        },
        'che-troi-nuoc-gung-nong-1-noi': {
          'ctn_bean': { name: 'Nhân đậu xanh hấp chín sên ngọt với 10g dừa nạo' }
        },
        'che-dau-den-nuoc-cot-dua-1-noi': {
          'cdd_sug': { name: 'Đường cát/đường nâu + 1/4 thìa cà phê muối + 1/2 thìa cà phê vani (tùy chọn)' }
        },
        'tao-pho-duong-hoa-nhai-1-noi': {
          'tp_sug': [
            { id: 'tp_sug', name: 'Đường vàng/đường thốt nốt + 4 lát gừng + 5 bông hoa nhài tươi', baseQty: 50, unit: 'g', badge: 'Gia vị', note: 'Nấu thành nước đường gừng thơm dịu.' },
            { id: 'v102_tp_w', name: 'Nước lọc (nấu nước đường)', baseQty: 150, unit: 'ml', badge: 'Bắt buộc', note: 'Đun tan đường cùng gừng thái lát.' }
          ]
        },
        'banh-flan-caramel-hap-1-noi': {
          'bf_milk': { name: 'Sữa tươi không đường + 2,5 muỗng canh sữa đặc + 1/2 thìa cà phê vani' },
          'bf_car': [
            { id: 'bf_car', name: 'Đường cát + 2 muỗng canh nước lọc + 3 giọt nước cốt chanh', baseQty: 2, unit: 'muỗng canh', badge: 'Gia vị', note: 'Nước cốt chanh giúp caramel không bị lại đường.' },
            { id: 'v102_bf_w', name: 'Nước lọc (đổ đáy nồi hấp cách thủy)', baseQty: 200, unit: 'ml', badge: 'Bắt buộc', note: 'Giữ nước sôi lăn tăn Mức 2 để mặt bánh mịn không rỗ.' }
          ]
        },
        'che-khoai-deo-cot-dua-1-noi': {
          'ckd_coco': [
            { id: 'ckd_coco', name: 'Nước cốt dừa + 100ml sữa tươi không đường', baseQty: 160, unit: 'ml', badge: 'Bắt buộc', note: 'Pha thêm sữa tươi giúp nước chè thơm nhẹ không bị ngấy.' },
            { id: 'v102_ckd_sug', name: 'Đường cát + 2 lá dứa thắt nút + 1/4 thìa cà phê muối', baseQty: 40, unit: 'g', badge: 'Gia vị', note: 'Hòa tan ở lửa nhỏ để nước cốt dừa không tách dầu.' }
          ]
        }
      };

      RECIPES.forEach((r) => {
        const patchMap = V102_ITEM_UPDATES[r.id];
        if (!patchMap || !Array.isArray(r.ingredientGroups)) return;
        r.ingredientGroups.forEach((g) => {
          if (!Array.isArray(g.items)) return;
          const nextItems = [];
          g.items.forEach((it) => {
            const upd = patchMap[it.id];
            if (!upd) {
              nextItems.push(it);
            } else if (Array.isArray(upd)) {
              nextItems.push(...upd);
            } else {
              nextItems.push({ ...it, ...upd });
            }
          });
          g.items = nextItems;
        });
      });

      // --- V10.3 STEP 3: FIX 16 DUPLICATE QUANTITIES + STANDARDIZE UNITS & SPOON VOCABULARY ---
      const V103_ITEM_FIXES = {
        // A. 16 duplicateQtyInName fixes
        'lau-thai-tomyum-mini': {
          'ltt_arom': { name: 'Nước lọc + 1 nhánh sả đập dập + 1 quả cà chua + 3 lá chanh + 1/2 quả chanh tươi' }
        },
        'bo-ham-rau-cu-kieu-au': {
          'bha_tom': { name: 'Nước lọc + 4 muỗng canh sốt cà chua + 2 tép tỏi băm' }
        },
        'chao-ga-hat-sen-nam-huong': {
          'cgh_ging': { name: 'Gừng thái sợi + 2 nhánh hành lá, ngò rí + 1 muỗng canh nước mắm + 1/4 muỗng cà phê tiêu' }
        },
        'dau-hu-non-hap-tom-thit': {
          'dhn_tofu': { name: 'Đậu hũ non (loại 1 hộp vừa)' }
        },
        'hu-tieu-nam-vang-1-noi': {
          'htnv_rad': { name: 'Củ cải trắng cắt khoanh + 3 tép tỏi băm phi vàng' }
        },
        'canh-ga-chien-nuoc-mam-1-noi': {
          'cgcm_but': { name: 'Bơ lạt + 4 tép tỏi băm nhuyễn' }
        },
        'ca-hoi-sot-cam-bo-toi-1-noi': {
          'chsc_org': { name: 'Nước cam tươi vắt + 1 muỗng canh mật ong + 1/2 muỗng canh nước tương' },
          'chsc_but': { name: 'Bơ lạt + 2 tép tỏi băm + 1 nhánh lá xạ hương (tùy chọn)' }
        },
        'tom-sot-bo-toi-trung-muoi-1-noi': {
          'tstm_but': { name: 'Bơ lạt + 2 muỗng canh sữa tươi không đường + 1 muỗng cà phê đường + 2 tép tỏi băm' }
        },
        'che-chuoi-chung-bot-bang-1-noi': {
          'ccc_coco': { name: 'Nước cốt dừa lon + 40g đường + 2 lá dứa + 1/4 muỗng cà phê muối' }
        },
        'che-duong-nhan-tuyet-yen-1-noi': {
          'cdn_sug': { name: 'Đường phèn + 2 lá dứa thắt nút' },
          'cdn_juj': { name: 'Táo đỏ cắt lát (4 quả) + 30g hạt sen tươi + 1 muỗng canh kỷ tử + 1 muỗng cà phê hạt chia' }
        },
        'che-troi-nuoc-gung-nong-1-noi': {
          'ctn_flr': { name: 'Bột nếp nhồi nước ấm (hoặc viên trôi nước làm sẵn)' },
          'ctn_sug': { name: 'Đường thốt nốt / đường nâu + 1 nhánh gừng thái sợi + 2 lá dứa' }
        },
        'che-bap-nuoc-cot-dua-1-noi': {
          'cb_sug': { name: 'Đường cát/đường phèn + 2 lá dứa + 1/4 muỗng cà phê muối' },
          'cb_st': { name: 'Bột năng (hoặc bột sắn dây) hòa tan với 3 muỗng canh nước lạnh' }
        },
        'tao-pho-duong-hoa-nhai-1-noi': {
          'tp_jel': { name: 'Bột rau câu dẻo (khoảng 1/3 muỗng cà phê) hoặc 1,5 lá gelatin' }
        },
        'che-khoai-deo-cot-dua-1-noi': {
          'ckd_st': { name: 'Bột năng + 2 muỗng canh đường + 40g trân châu đen luộc sẵn' }
        },

        // B. Odd units cleanup
        'rose-korean': {
          'pepper': { unit: 'muỗng cà phê', name: 'Tiêu đen xay + 1 muỗng canh dầu ăn' }
        },
        'fried-rice': {
          'pepper': { unit: 'muỗng cà phê', name: 'Tiêu đen xay + 10g hành lá' }
        },
        'korean-ramen': {
          'garlic': { unit: 'tép', name: 'Tỏi băm + 10g hành lá' }
        },
        'bibimbap': {
          'garlic': { unit: 'tép', name: 'Tỏi băm + 10g hành lá' },
          'pepper': { unit: 'muỗng canh', name: 'Nước tương + 1/2 muỗng cà phê đường + 1/4 muỗng cà phê tiêu đen' }
        },
        'century-egg-congee': {
          'cec_ginger': { baseQty: 10, unit: 'g', name: 'Gừng thái sợi + 15g hành lá + 1/4 muỗng cà phê tiêu đen' },
          'cec_season': { name: 'Hạt nêm + 1/2 muỗng canh nước mắm ngon' }
        },
        'nui-xao-bo': {
          'nxb_water': { baseQty: 1000, unit: 'ml' }
        },

        // C. Remaining bare "thìa"/"muỗng" disambiguation (explicit muỗng canh / muỗng cà phê)
        'chicken-soy-rice': {
          'csr_oyster': { name: 'Dầu hào + 1/2 muỗng canh đường' }
        },
        'com-ga-hai-nam-1-noi': {
          'cghn_ging': { name: 'Gừng băm + hành lá băm + 1,5 muỗng canh dầu nóng + 1/3 muỗng cà phê muối' },
          'cghn_cuc': { name: 'Dưa leo cắt lát + ngò rí + 2 lá dứa + 1/4 muỗng cà phê bột nghệ' }
        },
        'mi-tron-top-mo': {
          'mtm_sugar': { name: 'Đường + 1/2 muỗng canh nước cốt tắc (quất) + 10g hành lá' }
        },
        'dau-hu-sot-ca-chua': {
          'dhc_tom': { name: 'Cà chua chín thái hạt lựu (hoặc 4 muỗng canh sốt cà chua)' }
        },
        'canh-chua-ca-basa': {
          'ccc_water': { name: 'Nước lọc + 2 muỗng canh nước cốt me chua' }
        },
        'sup-hoanh-thanh-tom-thit': {
          'sht_water': { name: 'Nước lọc + 1 muỗng cà phê hạt nêm/nước dùng + 1/2 muỗng canh nước tương' }
        },
        'trung-chung-thit-mam-tep': {
          'tct_sauce': { name: 'Nước mắm ngon (hoặc 1/2 muỗng canh mắm tép) + 1/4 muỗng cà phê tiêu + 1 củ hành tím' }
        },
        'ca-ri-rau-cu-cot-dua-chay': {
          'crc_curry': { name: 'Bột cà ri (1 muỗng canh) + 1 nhánh sả đập dập + 1 muỗng cà phê hạt nêm chay + lá húng quế' }
        },
        'mien-xao-tom-kieu-hoa': {
          'mxt_nood': { name: 'Miến dong (ngâm nước lạnh 10p, cắt khúc, trộn 1 muỗng cà phê dầu ăn)' }
        },
        'com-chien-kim-chi-pho-mai': {
          'ckp_kim': { name: 'Kim chi cải thảo cắt nhỏ (giữ lại 2 muỗng canh nước kim chi)' }
        },
        'com-tron-ca-ngu-mayo-rong-bien': {
          'cnm_mayo': { name: 'Sốt Mayonnaise + 1 muỗng canh nước tương + 1/2 muỗng cà phê dầu mè' }
        },
        'sup-ga-ngo-non-trung-cut': {
          'sgn_starch': { name: 'Bột năng (hoặc bột bắp) hòa tan với 3 muỗng canh nước lạnh' }
        },
        'sup-cua-nam-tuyet': {
          'scn_st': { name: 'Bột năng hòa tan với 3 muỗng canh nước lọc' }
        },
        'bun-bo-hue-1-noi': {
          'bbh_sate': { name: 'Sa tế tôm cay (hoặc ớt chưng) + 1/2 muỗng canh mắm ruốc lọc trong' }
        },
        'bun-rieu-cua-1-noi': {
          'brc_vin': { name: 'Giấm bỗng (hoặc me chua) + 1/2 muỗng cà phê mắm tôm (tùy chọn) + 10g hành ngò' }
        },
        'ga-nau-tieu-xanh-banh-mi-1-noi': {
          'gntx_coco': { name: 'Nước dừa tươi (hoặc nước lọc) + 1 muỗng canh dầu hào + 1 ổ bánh mì ăn kèm' }
        },
        'bach-tuoc-xao-sa-te-1-noi': {
          'btst_sate': { name: 'Sa tế tôm sả ớt + 1 muỗng canh dầu hào + 1/2 muỗng canh đường' }
        }
      };

      RECIPES.forEach((r) => {
        const fixes = V103_ITEM_FIXES[r.id] || {};
        if (!Array.isArray(r.ingredientGroups)) return;
        r.ingredientGroups.forEach((g) => {
          if (!Array.isArray(g.items)) return;
          g.items = g.items.map((it) => {
            const patched = fixes[it.id] ? { ...it, ...fixes[it.id] } : { ...it };
            // Standardize spoon units across entire app: thìa cà phê -> muỗng cà phê, thìa canh -> muỗng canh
            if (patched.unit === 'thìa cà phê') patched.unit = 'muỗng cà phê';
            if (patched.unit === 'thìa canh') patched.unit = 'muỗng canh';
            if (typeof patched.name === 'string') {
              patched.name = patched.name
                .replace(/thìa cà phê/gi, 'muỗng cà phê')
                .replace(/thìa canh/gi, 'muỗng canh');
            }
            return patched;
          });
        });
      });

      // Wrap all built-in RECIPES once at startup:
      // 1) Normalize heat to canonical Mức->W->°C table
      // 2) Ensure every hasSpiceControl recipe actually adapts to spice ('mild'|'medium'|'hot')
      RECIPES.forEach((r) => {
        if (typeof r.buildSteps !== 'function') return;
        const origBuild = r.buildSteps;
        let ignoresSpice = false;
        if (r.hasSpiceControl) {
          try {
            const sMild = JSON.stringify(origBuild(2, 'mild'));
            const sHot = JSON.stringify(origBuild(2, 'hot'));
            ignoresSpice = (sMild === sHot);
          } catch (e) { ignoresSpice = false; }
        }
        r.buildSteps = (n, spice = 'medium') => {
          const steps = origBuild(n, spice) || [];
          return steps.map((st, idx) => {
            const normHeat = normalizeStepHeat(st.heat);
            let instrs = Array.isArray(st.instructions) ? [...st.instructions] : [];
            if (ignoresSpice && idx === steps.length - 1) {
              instrs.push(getSpiceGuidanceHtml(spice, n));
            }
            return { ...st, heat: normHeat, instructions: instrs };
          });
        };
      });

      function scaleEmbeddedQuantitiesInName(name, servings) {
        const n = Number(servings) || 1;
        if (!name || n === 1) return name;
        // Scale standalone fractions (1/2, 1/3, 1/4, 2/3, 3/4) or numbers directly followed by culinary units
        const rx = /(\d+\/\d+|\d+(?:[.,]\d+)?)(\s*)(g|gr|kg|ml|lít|l|thìa|muỗng|quả|trứng|hũ|củ|nhánh|tép|lá|miếng|khúc|lát|chén|bát|trái|cánh|viên|lòng đỏ|khoanh|túi|gói|hộp|lon|cây|que|bó)(?![a-zA-ZÀ-ỹ])/gi;
        return name.replace(rx, (match, numStr, sp, unit, offset, fullStr) => {
          // Do not scale percentages, temperatures, or package-size specs like "loại hộp 300g"
          const prevChar = offset > 0 ? fullStr[offset - 1] : '';
          if (prevChar === '/' || prevChar === '°') return match;
          const beforeText = fullStr.slice(Math.max(0, offset - 18), offset).toLowerCase();
          if (/(loại hộp|loại gói|cỡ|chai|hộp)\s*$/.test(beforeText)) return match;
          let val;
          if (numStr.includes('/')) {
            const [a, b] = numStr.split('/').map(Number);
            val = b ? (a / b) : 0;
          } else {
            val = parseFloat(numStr.replace(',', '.'));
          }
          if (!val || isNaN(val)) return match;
          const scaled = val * n;
          return formatQty(scaled) + sp + unit;
        });
      }


  root.BEP_DATA = {
    PANTRY_GROUPS,
    PANTRY_PRESETS,
    PANTRY_ITEMS,
    escapeHtml,
    formatVnd,
    formatK,
    RECIPE_MACROS,
    getRecipeMacros,
    formatIngredientAmount,
    formatQty,
    getBoilingWaterLiters,
    getSpiceMultiplier,
    getSpiceLabel,
    COMMON_PASTA_RESCUE,
    RECIPES,
    CANONICAL_HEAT_MAP,
    normalizeStepHeat,
    getSpiceGuidanceHtml,
    scaleEmbeddedQuantitiesInName
  };
})(typeof window !== 'undefined' ? window : globalThis);
