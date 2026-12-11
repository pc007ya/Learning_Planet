// Match the experiment planets' right-hand ruby and reuse their reviewed character readings.
import {readingTokens,extendReviewedReadings} from '../../../modules/math-foundations/zhuyin.mjs';
const pairs=`一 ㄧ 上 ㄕㄤˋ 下 ㄒㄧㄚˋ 不 ㄅㄨˋ 並 ㄅㄧㄥˋ 中 ㄓㄨㄥ 主 ㄓㄨˇ 之 ㄓ 也 ㄧㄝˇ 乾 ㄍㄢ 了 ㄌㄜ˙ 二 ㄦˋ 五 ㄨˇ 交 ㄐㄧㄠ 亮 ㄌㄧㄤˋ 什 ㄕㄣˊ 仍 ㄖㄥˊ 他 ㄊㄚ 代 ㄉㄞˋ 以 ㄧˇ 件 ㄐㄧㄢˋ 但 ㄉㄢˋ 位 ㄨㄟˋ 低 ㄉㄧ 住 ㄓㄨˋ 作 ㄗㄨㄛˋ 你 ㄋㄧˇ 使 ㄕˇ 來 ㄌㄞˊ 保 ㄅㄠˇ 個 ㄍㄜ˙ 值 ㄓˊ 做 ㄗㄨㄛˋ 停 ㄊㄧㄥˊ 側 ㄘㄜˋ 備 ㄅㄟˋ 僅 ㄐㄧㄣˇ 先 ㄒㄧㄢ 克 ㄎㄜˋ 入 ㄖㄨˋ 內 ㄋㄟˋ 全 ㄑㄩㄢˊ 兩 ㄌㄧㄤˇ 公 ㄍㄨㄥ 共 ㄍㄨㄥˋ 其 ㄑㄧˊ 具 ㄐㄩˋ 再 ㄗㄞˋ 出 ㄔㄨ 分 ㄈㄣ 切 ㄑㄧㄝ 判 ㄆㄢˋ 別 ㄅㄧㄝˊ 到 ㄉㄠˋ 刻 ㄎㄜˋ 則 ㄗㄜˊ 剛 ㄍㄤ 剩 ㄕㄥˋ 力 ㄌㄧˋ 加 ㄐㄧㄚ 動 ㄉㄨㄥˋ 區 ㄑㄩ 升 ㄕㄥ 厚 ㄏㄡˋ 原 ㄩㄢˊ 去 ㄑㄩˋ 反 ㄈㄢˇ 取 ㄑㄩˇ 口 ㄎㄡˇ 另 ㄌㄧㄥˋ 只 ㄓˇ 可 ㄎㄜˇ 台 ㄊㄞˊ 右 ㄧㄡˋ 各 ㄍㄜˋ 同 ㄊㄨㄥˊ 向 ㄒㄧㄤˋ 否 ㄈㄡˇ 含 ㄏㄢˊ 吸 ㄒㄧ 脫 ㄊㄨㄛ 破 ㄆㄛˋ 和 ㄏㄢˋ 哪 ㄋㄚˇ 啟 ㄑㄧˇ 單 ㄉㄢ 嗎 ㄇㄚ˙ 器 ㄑㄧˋ 回 ㄏㄨㄟˊ 固 ㄍㄨˋ 圖 ㄊㄨˊ 在 ㄗㄞˋ 垂 ㄔㄨㄟˊ 型 ㄒㄧㄥˊ 塊 ㄎㄨㄞˋ 壓 ㄧㄚ 外 ㄨㄞˋ 多 ㄉㄨㄛ 大 ㄉㄚˋ 失 ㄕ 好 ㄏㄠˇ 如 ㄖㄨˊ 始 ㄕˇ 子 ㄗ˙ 字 ㄗˋ 學 ㄒㄩㄝˊ 它 ㄊㄚ 安 ㄢ 完 ㄨㄢˊ 定 ㄉㄧㄥˋ 室 ㄕˋ 容 ㄖㄨㄥˊ 密 ㄇㄧˋ 察 ㄔㄚˊ 實 ㄕˊ 寫 ㄒㄧㄝˇ 封 ㄈㄥ 對 ㄉㄨㄟˋ 導 ㄉㄠˇ 小 ㄒㄧㄠˇ 少 ㄕㄠˇ 就 ㄐㄧㄡˋ 尼 ㄋㄧˊ 左 ㄗㄨㄛˇ 差 ㄔㄚ 己 ㄐㄧˇ 已 ㄧˇ 幅 ㄈㄨˊ 平 ㄆㄧㄥˊ 底 ㄉㄧˇ 度 ㄉㄨˋ 座 ㄗㄨㄛˋ 弦 ㄒㄧㄢˊ 張 ㄓㄤ 形 ㄒㄧㄥˊ 影 ㄧㄥˇ 往 ㄨㄤˇ 待 ㄉㄞˋ 後 ㄏㄡˋ 徑 ㄐㄧㄥˋ 得 ㄉㄜˊ 從 ㄘㄨㄥˊ 微 ㄨㄟˊ 快 ㄎㄨㄞˋ 怎 ㄗㄣˇ 想 ㄒㄧㄤˇ 意 ㄧˋ 慢 ㄇㄢˋ 應 ㄧㄥˋ 成 ㄔㄥˊ 或 ㄏㄨㄛˋ 戰 ㄓㄢˋ 所 ㄙㄨㄛˇ 手 ㄕㄡˇ 才 ㄘㄞˊ 找 ㄓㄠˇ 把 ㄅㄚˇ 拉 ㄌㄚ 拖 ㄊㄨㄛ 持 ㄔˊ 按 ㄢˋ 挑 ㄊㄧㄠˇ 掉 ㄉㄧㄠˋ 排 ㄆㄞˊ 接 ㄐㄧㄝ 提 ㄊㄧˊ 換 ㄏㄨㄢˋ 摩 ㄇㄛˊ 播 ㄅㄛ 操 ㄘㄠ 據 ㄐㄩˋ 擦 ㄘㄚ 擬 ㄋㄧˇ 擺 ㄅㄞˇ 支 ㄓ 收 ㄕㄡ 改 ㄍㄞˇ 放 ㄈㄤˋ 效 ㄒㄧㄠˋ 教 ㄐㄧㄠˋ 整 ㄓㄥˇ 數 ㄕㄨˋ 斜 ㄒㄧㄝˊ 新 ㄒㄧㄣ 斷 ㄉㄨㄢˋ 於 ㄩˊ 明 ㄇㄧㄥˊ 星 ㄒㄧㄥ 是 ㄕˋ 時 ㄕˊ 暫 ㄓㄢˋ 曳 ㄧㄝˋ 更 ㄍㄥˋ 替 ㄊㄧˋ 最 ㄗㄨㄟˋ 會 ㄏㄨㄟˋ 有 ㄧㄡˇ 未 ㄨㄟˋ 本 ㄅㄣˇ 材 ㄘㄞˊ 杯 ㄅㄟ 果 ㄍㄨㄛˇ 根 ㄍㄣ 案 ㄢˋ 桌 ㄓㄨㄛ 條 ㄊㄧㄠˊ 極 ㄐㄧˊ 模 ㄇㄛˊ 樣 ㄧㄤˋ 橘 ㄐㄩˊ 檢 ㄐㄧㄢˇ 次 ㄘˋ 止 ㄓˇ 正 ㄓㄥˋ 步 ㄅㄨˋ 段 ㄉㄨㄢˋ 每 ㄇㄟˇ 比 ㄅㄧˇ 毫 ㄏㄠˊ 氣 ㄑㄧˋ 水 ㄕㄨㄟˇ 沒 ㄇㄟˊ 法 ㄈㄚˇ 波 ㄅㄛ 流 ㄌㄧㄡˊ 消 ㄒㄧㄠ 淨 ㄐㄧㄥˋ 測 ㄘㄜˋ 準 ㄓㄨㄣˇ 瀏 ㄌㄧㄡˊ 灣 ㄨㄢ 為 ㄨㄟˊ 無 ㄨˊ 然 ㄖㄢˊ 物 ㄨˋ 猜 ㄘㄞ 玩 ㄨㄢˊ 玻 ㄅㄛ 現 ㄒㄧㄢˋ 球 ㄑㄧㄡˊ 璃 ㄌㄧˊ 生 ㄕㄥ 用 ㄩㄥˋ 留 ㄌㄧㄡˊ 的 ㄉㄜ˙ 盤 ㄆㄢˊ 直 ㄓˊ 相 ㄒㄧㄤ 看 ㄎㄢˋ 真 ㄓㄣ 知 ㄓ 短 ㄉㄨㄢˇ 砝 ㄈㄚˇ 確 ㄑㄩㄝˋ 碼 ㄇㄚˇ 示 ㄕˋ 秒 ㄇㄧㄠˇ 移 ㄧˊ 程 ㄔㄥˊ 種 ㄓㄨㄥˇ 空 ㄎㄨㄥ 站 ㄓㄢˋ 端 ㄉㄨㄢ 第 ㄉㄧˋ 等 ㄉㄥˇ 答 ㄉㄚˊ 箭 ㄐㄧㄢˋ 粒 ㄌㄧˋ 紙 ㄓˇ 索 ㄙㄨㄛˇ 組 ㄗㄨˇ 結 ㄐㄧㄝˊ 給 ㄍㄟˇ 經 ㄐㄧㄥ 線 ㄒㄧㄢˋ 縮 ㄙㄨㄛ 繼 ㄐㄧˋ 續 ㄒㄩˋ 置 ㄓˋ 習 ㄒㄧˊ 而 ㄦˊ 聲 ㄕㄥ 聽 ㄊㄧㄥ 能 ㄋㄥˊ 膠 ㄐㄧㄠ 自 ㄗˋ 與 ㄩˇ 色 ㄙㄜˋ 落 ㄌㄨㄛˋ 著 ㄓㄜ˙ 藍 ㄌㄢˊ 虛 ㄒㄩ 號 ㄏㄠˋ 表 ㄅㄧㄠˇ 裝 ㄓㄨㄤ 裡 ㄌㄧˇ 要 ㄧㄠˋ 見 ㄐㄧㄢˋ 親 ㄑㄧㄣ 覽 ㄌㄢˇ 觀 ㄍㄨㄢ 解 ㄐㄧㄝˇ 計 ㄐㄧˋ 記 ㄐㄧˋ 設 ㄕㄜˋ 試 ㄕˋ 認 ㄖㄣˋ 語 ㄩˇ 誰 ㄕㄟˊ 請 ㄑㄧㄥˇ 證 ㄓㄥˋ 讀 ㄉㄨˊ 變 ㄅㄧㄢˋ 讓 ㄖㄤˋ 貼 ㄊㄧㄝ 質 ㄓˊ 起 ㄑㄧˇ 跟 ㄍㄣ 路 ㄌㄨˋ 蹤 ㄗㄨㄥ 身 ㄕㄣ 較 ㄐㄧㄠˋ 載 ㄗㄞˋ 輕 ㄑㄧㄥ 輪 ㄌㄨㄣˊ 近 ㄐㄧㄣˋ 返 ㄈㄢˇ 追 ㄓㄨㄟ 透 ㄊㄡˋ 這 ㄓㄜˋ 通 ㄊㄨㄥ 速 ㄙㄨˋ 造 ㄗㄠˋ 進 ㄐㄧㄣˋ 過 ㄍㄨㄛˋ 道 ㄉㄠˋ 遠 ㄩㄢˇ 選 ㄒㄩㄢˇ 還 ㄏㄞˊ 邊 ㄅㄧㄢ 都 ㄉㄡ 重 ㄓㄨㄥˋ 量 ㄌㄧㄤˋ 鐘 ㄓㄨㄥ 長 ㄔㄤˊ 閉 ㄅㄧˋ 開 ㄎㄞ 間 ㄐㄧㄢ 關 ㄍㄨㄢ 阻 ㄗㄨˇ 離 ㄌㄧˊ 電 ㄉㄧㄢˋ 需 ㄒㄩ 非 ㄈㄟ 靠 ㄎㄠˋ 面 ㄇㄧㄢˋ 音 ㄧㄣ 頂 ㄉㄧㄥˇ 項 ㄒㄧㄤˋ 預 ㄩˋ 頭 ㄊㄡˊ 題 ㄊㄧˊ 額 ㄜˊ 顏 ㄧㄢˊ 類 ㄌㄟˋ 驗 ㄧㄢˋ 驟 ㄓㄡˋ 高 ㄍㄠ 麼 ㄇㄜ˙ 點 ㄉㄧㄢˇ 且 ㄑㄧㄝˇ 串 ㄔㄨㄢˋ 久 ㄐㄧㄡˇ 伸 ㄕㄣ 係 ㄒㄧˋ 叉 ㄔㄚ 品 ㄆㄧㄣˇ 喝 ㄏㄜ 國 ㄍㄨㄛˊ 坊 ㄈㄤ 奏 ㄗㄡˋ 孔 ㄎㄨㄥˇ 家 ㄐㄧㄚ 屋 ㄨ 層 ㄘㄥˊ 峰 ㄈㄥ 工 ㄍㄨㄥ 師 ㄕ 幫 ㄅㄤ 延 ㄧㄢˊ 建 ㄐㄧㄢˋ 房 ㄈㄤˊ 打 ㄉㄚˇ 批 ㄆㄧ 承 ㄔㄥˊ 抗 ㄎㄤˋ 拔 ㄅㄚˊ 振 ㄓㄣˋ 掛 ㄍㄨㄚˋ 插 ㄔㄚ 搖 ㄧㄠˊ 撐 ㄔㄥ 撥 ㄅㄛ 擇 ㄗㄜˊ 斗 ㄉㄡˇ 易 ㄧˋ 晃 ㄏㄨㄤˋ 東 ㄉㄨㄥ 板 ㄅㄢˇ 校 ㄒㄧㄠˋ 棟 ㄉㄨㄥˋ 橋 ㄑㄧㄠˊ 此 ㄘˇ 永 ㄩㄥˇ 池 ㄔˊ 沙 ㄕㄚ 泥 ㄋㄧˊ 混 ㄏㄨㄣˋ 清 ㄑㄧㄥ 溶 ㄖㄨㄥˊ 澈 ㄔㄜˋ 濁 ㄓㄨㄛˊ 濾 ㄌㄩˋ 熄 ㄒㄧ 燈 ㄉㄥ 牆 ㄑㄧㄤˊ 牢 ㄌㄠˊ 率 ㄌㄩˋ 琴 ㄑㄧㄣˊ 產 ㄔㄢˇ 畫 ㄏㄨㄚˋ 登 ㄉㄥ 盞 ㄓㄢˇ 眼 ㄧㄢˇ 睛 ㄐㄧㄥ 砂 ㄕㄚ 穿 ㄔㄨㄢ 節 ㄐㄧㄝˊ 築 ㄓㄨˊ 編 ㄅㄧㄢ 美 ㄇㄟˇ 聯 ㄌㄧㄢˊ 臺 ㄊㄞˊ 舍 ㄕㄜˋ 華 ㄏㄨㄚˊ 薄 ㄅㄛˊ 西 ㄒㄧ 討 ㄊㄠˇ 說 ㄕㄨㄛ 課 ㄎㄜˋ 論 ㄌㄨㄣˋ 議 ㄧˋ 貝 ㄅㄟˋ 負 ㄈㄨˋ 那 ㄋㄚˋ 鑑 ㄐㄧㄢˋ 集 ㄐㄧˊ 震 ㄓㄣˋ 響 ㄒㄧㄤˇ 頻 ㄆㄧㄣˊ 飲 ㄧㄣˇ 饋 ㄎㄨㄟˋ 鹽 ㄧㄢˊ 黏 ㄋㄧㄢˊ 隱 ㄧㄣˇ`.trim().split(/\s+/);
const extra=Object.fromEntries(Array.from({length:pairs.length/2},(_,i)=>pairs.slice(i*2,i*2+2)));
const phrases=Object.fromEntries(Object.entries({
 '數誰':'ㄕㄨˇ ㄕㄟˊ','量的是':'ㄌㄧㄤˊ ㄉㄜ˙ ㄕˋ',
 '為什麼':'ㄨㄟˋ ㄕㄣˊ ㄇㄜ˙','量測':'ㄌㄧㄤˊ ㄘㄜˋ','先量':'ㄒㄧㄢ ㄌㄧㄤˊ','量屋頂':'ㄌㄧㄤˊ ㄨ ㄉㄧㄥˇ','量到':'ㄌㄧㄤˊ ㄉㄠˋ','量杯':'ㄌㄧㄤˊ ㄅㄟ','幾個':'ㄐㄧˇ ㄍㄜ˙','一樣':'ㄧˊ ㄧㄤˋ','長度':'ㄔㄤˊ ㄉㄨˋ','弦長':'ㄒㄧㄢˊ ㄔㄤˊ','空氣':'ㄎㄨㄥ ㄑㄧˋ','透明':'ㄊㄡˋ ㄇㄧㄥˊ','澄清':'ㄔㄥˊ ㄑㄧㄥ','重新':'ㄔㄨㄥˊ ㄒㄧㄣ','重聽':'ㄔㄨㄥˊ ㄊㄧㄥ','重玩':'ㄔㄨㄥˊ ㄨㄢˊ','重設':'ㄔㄨㄥˊ ㄕㄜˋ','重量':'ㄓㄨㄥˋ ㄌㄧㄤˋ','得到':'ㄉㄜˊ ㄉㄠˋ','搖得':'ㄧㄠˊ ㄉㄜ˙','分貝':'ㄈㄣ ㄅㄟˋ','教室':'ㄐㄧㄠˋ ㄕˋ','薄砂':'ㄅㄛˊ ㄕㄚ','薄層':'ㄅㄛˊ ㄘㄥˊ','只要':'ㄓˇ ㄧㄠˋ','模型':'ㄇㄛˊ ㄒㄧㄥˊ'
}).map(([word,reading])=>[word,reading.split(' ')]));
extendReviewedReadings(extra,phrases);
export function plainText(el){
 const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let out='';
 while(w.nextNode())if(!w.currentNode.parentElement?.closest('rt'))out+=w.currentNode.data;
 return out;
}
export function setupReading(root,button){
 const key='lp:planet:reading:measurement-lab';let enabled=false;
 try{enabled=localStorage.getItem(key)==='true';}catch{}
 const observer=new MutationObserver(render);
 function render(){
  observer.disconnect();
  if(!enabled)return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
  while(w.nextNode()){
   const n=w.currentNode;
   if(/[\u3400-\u9fff]/.test(n.data)&&!n.parentElement?.closest('ruby,svg,style,script,.lab-header,.lab-phases,[aria-hidden=true]'))nodes.push(n);
  }
  for(const n of nodes){
   const f=document.createDocumentFragment();
   for(const {char,reading} of readingTokens(n.data)){
    if(!reading){f.append(char);continue;}
    const ruby=document.createElement('ruby'),rt=document.createElement('rt'),base=document.createElement('span');
    base.className='lab-ruby-base';base.textContent=char;rt.setAttribute('aria-hidden','true');
    for(const symbol of reading.replace(/[ˊˇˋ˙]/g,'')){const s=document.createElement('span');s.textContent=symbol;rt.append(s);}
    const tone=reading.match(/[ˊˇˋ˙]/)?.[0];
    if(tone){const t=document.createElement('b');t.className=tone==='˙'?'neutral':'';t.textContent=tone;rt.append(t);}
    ruby.className='lab-ruby';ruby.append(base,rt);f.append(ruby);
   }
   n.replaceWith(f);
  }
  observer.observe(root,{subtree:true,childList:true,characterData:true});
 }
 function update(){
  observer.disconnect();
  if(!enabled){root.querySelectorAll('ruby.lab-ruby').forEach(r=>r.replaceWith(r.querySelector('.lab-ruby-base').textContent));root.normalize();}
  root.dataset.reading=String(enabled);
  button.setAttribute('aria-pressed',String(enabled));button.setAttribute('aria-label',enabled?'隱藏注音':'顯示注音');
  button.title=button.getAttribute('aria-label');render();
 }
 button.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem(key,String(enabled));}catch{}update();});
 update();
}
