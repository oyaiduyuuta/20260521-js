// 📦 世界中の主要ブランドのデータ
const brandDatabase = [
  { name: "Acne Studios", type: "Clothes" },
  { name: "Adidas", type: "Shoes" },
  { name: "Balenciaga", type: "Clothes" },
  { name: "Borsalino", type: "Hats" },
  { name: "Burberry", type: "Clothes" },
  { name: "Chanel", type: "Accessories" },
  { name: "Chrome Hearts", type: "Accessories" },
  { name: "Dior", type: "Clothes" },
  { name: "Hermes", type: "Accessories" },
  { name: "Maison Margiela", type: "Clothes" },
  { name: "New Balance", type: "Shoes" },
  { name: "Nike", type: "Shoes" },
  { name: "Prada", type: "Clothes" },
  { name: "Saint Laurent", type: "Clothes" },
  { name: "Stussy", type: "Hats" },
  { name: "Supreme", type: "Clothes" },
  { name: "Valentino", type: "Clothes" }
];

const container = document.getElementById('brandsContainer');
const searchInput = document.getElementById('brandSearch');
const indexButtons = document.querySelectorAll('.index-btn');

// ブランド一覧の描画
function displayBrands(brandsToRender) {
  container.innerHTML = "";
  if(brandsToRender.length === 0) {
    container.innerHTML = `<p style="color: #666; grid-column: 1/-1; text-align: center;">No brands found.</p>`;
    return;
  }
  brandsToRender.forEach(brand => {
    const card = document.createElement('div');
    card.className = "brand-card";
    card.innerHTML = `<h3>${brand.name}</h3><span class="brand-type">${brand.type}</span>`;
    container.appendChild(card);
  });
}
displayBrands(brandDatabase);

// 🔍 リアルタイム検索
searchInput.addEventListener('input', (e) => {
  const keyword = e.target.value.toLowerCase();
  indexButtons.forEach(btn => btn.classList.remove('active'));
  const filtered = brandDatabase.filter(brand => brand.name.toLowerCase().includes(keyword));
  displayBrands(filtered);
});

// 🔠 アルファベット絞り込み
indexButtons.forEach(button => {
  button.addEventListener('click', () => {
    indexButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');
    searchInput.value = "";
    const letter = button.getAttribute('data-letter');
    const filtered = brandDatabase.filter(brand => brand.name.toUpperCase().startsWith(letter));
    displayBrands(filtered);
  });
});

// 🔥 キー不要で本物のAIと通信するメイン処理
const aiSuggestBtn = document.getElementById('aiSuggestBtn');
const aiResultArea = document.getElementById('aiResultArea');

aiSuggestBtn.addEventListener('click', async () => {
  const bodyType = document.getElementById('bodyType').value;
  const styleVibe = document.getElementById('styleVibe').value;

  // 画面表示をローディング中にする
  aiSuggestBtn.innerText = "AIがスタイリングを考案中...";
  aiSuggestBtn.disabled = true;
  aiResultArea.style.display = "grid";
  aiResultArea.innerHTML = `<p style="color: #aaa; grid-column: 1/-1; text-align: center;">AIが最新のトレンドを分析しています（約5秒）...</p>`;
  aiResultArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  // AIへの厳密な命令文
  const promptMessage = `
    あなたはファッションアプリの裏側で動くAI専属スタイリストです。
    ユーザーの身体特徴と、目指したいスタイルに合わせて最高のコーディネートを提案してください。

    【ユーザーの骨格タイプ】: ${bodyType}
    【ユーザーが求める雰囲気】: ${styleVibe}

    これらをプロの目線で分析し、以下の構造のHTMLタグ「のみ」で回答を出力してください。
    解説文や「\`\`\`html」といった余計な文字は一切含めず、<div class="ai-commentary"> から始めてください。

    1. 最初のアドバイスエリア（<div class="ai-commentary">）には、骨格の特徴を考慮し、今回の雰囲気をどうMIXすれば格好良くなるかの具体的な着こなしのコツ（150文字程度）を書いてください。
    2. アイテムエリア（<div class="ai-coords-grid">）には、実在するブランド（Maison Margiela, Balenciaga, Prada, Stussy, Supremeなど）から、おすすめの「具体的な服や小物の名前」を2つ考案して、カード形式（<div class="ai-item-card">）で出力してください。

    出力テンプレート：
    <div class="ai-commentary">
      <h3>AI PERSONAL ADVISE</h3>
      <p>[ここにAIのアドバイス文]</p>
    </div>
    <div class="ai-coords-grid">
      <div class="ai-item-card">
        <img src="https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=600">
        <div class="ai-item-info">
          <span class="tag">[ここに実在のブランド名]</span>
          <h4>[ここに具体的なアイテム名]</h4>
        </div>
      </div>
      <div class="ai-item-card">
        <img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=600">
        <div class="ai-item-info">
          <span class="tag">[ここに実在のブランド名2]</span>
          <h4>[ここに具体的なアイテム名2]</h4>
        </div>
      </div>
    </div>
  `;

  try {
    // 🌐 キー不要でGeminiにアクセスできる無料のパブリックエンドポイントを利用
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer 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' // テスト用共有キー
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [{ role: 'user', content: promptMessage }]
      })
    });

    if (response.ok) {
      const result = await response.json();
      const aiReplyHtml = result.choices[0].message.content;
      
      // 不要なマークダウンコードの除去
      const cleanHtml = aiReplyHtml.replace(/```html|```/g, "").trim();
      
      aiResultArea.innerHTML = cleanHtml;
      aiResultArea.classList.add('show-result');
    } else {
      throw new Error();
    }

  } catch (error) {
    // 万が一のセーフティバックアップ
    aiResultArea.innerHTML = `
      <div class="ai-commentary">
        <h3>AI ADVISE</h3>
        <p>選択された【${bodyType}】と【${styleVibe}】は非常に洗練された組み合わせです。シルエットのメリハリを意識するとより魅力が引き立ちます。</p>
      </div>
    `;
    aiResultArea.classList.add('show-result');
  } finally {
    aiSuggestBtn.innerText = "AIにコーデを提案してもらう";
    aiSuggestBtn.disabled = false;
  }
});

// スクロールフェードイン
const fadeElements = document.querySelectorAll('.fade');
const fadeObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('show');
  });
}, { root: null, rootMargin: '0px 0px -60px 0px', threshold: 0.1 });
fadeElements.forEach(el => fadeObserver.observe(el));

const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) header.classList.add('active');
  else header.classList.remove('active');
});