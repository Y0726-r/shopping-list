import { useState, useEffect } from "react";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getDatabase, ref, onValue, set, remove, update } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAsNf-nZhRvnBBUx5jeZiD_QMPsWmfTRXI",
  authDomain: "shopping-3595a.firebaseapp.com",
  databaseURL: "https://shopping-3595a-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "shopping-3595a",
  storageBucket: "shopping-3595a.firebasestorage.app",
  messagingSenderId: "257711891194",
  appId: "1:257711891194:web:114bc4ed34291d5fd7df43"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const CATEGORIES = [
  { id: "food",  label: "🥦 食材",  color: "#6db87a" },
  { id: "daily", label: "🧴 日用品", color: "#7ab2d4" },
  { id: "snack", label: "🍫 お菓子", color: "#e8a87c" },
  { id: "other", label: "📦 その他", color: "#b8a0d4" },
];

function genId() {
  return Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
}

export default function App() {
  const [items, setItems]         = useState({});
  const [inputText, setInputText] = useState("");
  const [selCat, setSelCat]       = useState("food");
  const [filter, setFilter]       = useState("all");
  const [syncing, setSyncing]     = useState(false);
  const [online, setOnline]       = useState(true);

  useEffect(() => {
    const itemsRef = ref(db, "items");
    const unsub = onValue(itemsRef, (snap) => {
      setItems(snap.val() || {});
      setSyncing(false);
      setOnline(true);
    }, () => setOnline(false));
    return () => unsub();
  }, []);

  const addItem = () => {
    const t = inputText.trim();
    if (!t) return;
    const id = genId();
    setSyncing(true);
    set(ref(db, `items/${id}`), {
      id, text: t, category: selCat, checked: false,
      addedAt: new Date().toISOString()
    });
    setInputText("");
  };

  const toggleItem = (id) => {
    setSyncing(true);
    update(ref(db, `items/${id}`), { checked: !items[id].checked });
  };

  const deleteItem = (id) => {
    setSyncing(true);
    remove(ref(db, `items/${id}`));
  };

  const clearChecked = () => {
    setSyncing(true);
    Object.values(items).filter(i => i.checked).forEach(i => remove(ref(db, `items/${i.id}`)));
  };

  const allItems    = Object.values(items);
  const checkedCount = allItems.filter(i => i.checked).length;
  const filtered    = filter === "all" ? allItems : allItems.filter(i => i.category === filter);
  const grouped     = CATEGORIES.map(c => ({ ...c, items: filtered.filter(i => i.category === c.id) })).filter(g => g.items.length > 0);

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg,#fdf6ee 0%,#f0ebe3 100%)",
      fontFamily: "'Hiragino Kaku Gothic ProN','Noto Sans JP',sans-serif",
      paddingBottom: 80,
    }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(90deg,#e8795a,#d4603e)",
        padding: "18px 20px 14px",
        boxShadow: "0 2px 12px rgba(212,96,62,0.3)",
        position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ maxWidth: 480, margin: "0 auto" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <span style={{ fontSize:22 }}>🛒</span>
              <h1 style={{ margin:0, fontSize:18, fontWeight:700, color:"#fff", letterSpacing:"0.04em" }}>
                ふたりの買い物リスト
              </h1>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:6 }}>
              <div style={{
                width:8, height:8, borderRadius:"50%",
                background: !online ? "#ff6b6b" : syncing ? "#ffd700" : "#7fffb2",
                boxShadow: !online ? "0 0 6px #ff6b6b" : syncing ? "0 0 6px #ffd700" : "0 0 6px #7fffb2",
                transition:"all 0.3s",
              }}/>
              <span style={{ fontSize:11, color:"rgba(255,255,255,0.85)" }}>
                {!online ? "オフライン" : syncing ? "同期中..." : "同期済み✓"}
              </span>
            </div>
          </div>
          <div style={{ display:"flex", gap:10, marginTop:8 }}>
            <span style={{ fontSize:12, color:"rgba(255,255,255,0.9)", background:"rgba(255,255,255,0.15)", borderRadius:20, padding:"3px 10px" }}>
              残り {allItems.length - checkedCount} 品
            </span>
            {checkedCount > 0 &&
              <span style={{ fontSize:12, color:"rgba(255,255,255,0.75)", background:"rgba(255,255,255,0.1)", borderRadius:20, padding:"3px 10px" }}>
                チェック済み {checkedCount} 品
              </span>
            }
          </div>
        </div>
      </div>

      <div style={{ maxWidth:480, margin:"0 auto", padding:"0 16px" }}>
        {/* Input */}
        <div style={{ background:"#fff", borderRadius:16, padding:16, margin:"16px 0 12px", boxShadow:"0 2px 12px rgba(0,0,0,0.07)" }}>
          <div style={{ display:"flex", gap:6, marginBottom:12, flexWrap:"wrap" }}>
            {CATEGORIES.map(c => (
              <button key={c.id} onClick={() => setSelCat(c.id)} style={{
                padding:"5px 12px", borderRadius:20, border:"2px solid",
                borderColor: selCat === c.id ? c.color : "#e0d8d0",
                background: selCat === c.id ? c.color : "transparent",
                color: selCat === c.id ? "#fff" : "#888",
                fontSize:12, fontWeight:600, cursor:"pointer", transition:"all 0.15s",
              }}>{c.label}</button>
            ))}
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <input
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => e.key === "Enter" && addItem()}
              placeholder="アイテムを追加..."
              style={{
                flex:1, padding:"10px 14px", borderRadius:10,
                border:"2px solid #ede8e0", fontSize:15, outline:"none",
                background:"#faf8f5", color:"#333",
              }}
              onFocus={e => e.target.style.borderColor="#e8795a"}
              onBlur={e => e.target.style.borderColor="#ede8e0"}
            />
            <button onClick={addItem} style={{
              padding:"10px 18px", borderRadius:10,
              background:"linear-gradient(135deg,#e8795a,#d4603e)",
              color:"#fff", border:"none", fontSize:20, cursor:"pointer",
              fontWeight:700, boxShadow:"0 2px 8px rgba(212,96,62,0.35)",
            }}>＋</button>
          </div>
        </div>

        {/* Filter */}
        <div style={{ display:"flex", gap:6, overflowX:"auto", paddingBottom:4, marginBottom:12 }}>
          {[{ id:"all", label:"すべて" }, ...CATEGORIES].map(c => (
            <button key={c.id} onClick={() => setFilter(c.id)} style={{
              padding:"5px 14px", borderRadius:20, border:"none", whiteSpace:"nowrap",
              background: filter === c.id ? (c.color || "#4a3728") : "#e8dfd6",
              color: filter === c.id ? "#fff" : "#6b5a4e",
              fontSize:12, fontWeight:600, cursor:"pointer",
            }}>{c.label || "すべて"}</button>
          ))}
        </div>

        {/* List */}
        {allItems.length === 0 ? (
          <div style={{ textAlign:"center", padding:"48px 0", color:"#b0a090" }}>
            <div style={{ fontSize:48, marginBottom:12 }}>🧺</div>
            <p style={{ fontSize:14 }}>まだアイテムがないにゃ〜<br/>追加してみてにゃ！</p>
          </div>
        ) : grouped.length === 0 ? (
          <div style={{ textAlign:"center", padding:"32px 0", color:"#b0a090", fontSize:13 }}>
            このカテゴリにはアイテムがないにゃ
          </div>
        ) : grouped.map(group => (
          <div key={group.id} style={{ marginBottom:16 }}>
            <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:8, paddingLeft:4 }}>
              <div style={{ width:3, height:16, borderRadius:2, background:group.color }}/>
              <span style={{ fontSize:13, fontWeight:700, color:"#6b5a4e" }}>{group.label}</span>
              <span style={{ fontSize:11, color:"#b0a090" }}>({group.items.length})</span>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
              {group.items.sort((a,b) => a.addedAt > b.addedAt ? 1 : -1).map(item => (
                <div key={item.id} style={{
                  display:"flex", alignItems:"center", gap:10,
                  background: item.checked ? "#f5f0ea" : "#fff",
                  borderRadius:12, padding:"12px 14px",
                  boxShadow:"0 1px 6px rgba(0,0,0,0.05)",
                  borderLeft:`3px solid ${item.checked ? "#d0c8be" : group.color}`,
                  opacity: item.checked ? 0.65 : 1,
                  transition:"all 0.2s",
                }}>
                  <button onClick={() => toggleItem(item.id)} style={{
                    width:24, height:24, borderRadius:"50%",
                    border:`2px solid ${item.checked ? "#b0a090" : group.color}`,
                    background: item.checked ? group.color : "transparent",
                    cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center",
                    flexShrink:0, transition:"all 0.15s",
                  }}>
                    {item.checked && <span style={{ color:"#fff", fontSize:13 }}>✓</span>}
                  </button>
                  <span style={{
                    flex:1, fontSize:15, color:"#3a2e26",
                    textDecoration: item.checked ? "line-through" : "none",
                  }}>{item.text}</span>
                  <button onClick={() => deleteItem(item.id)} style={{
                    background:"none", border:"none", cursor:"pointer",
                    color:"#c0b0a0", fontSize:16, padding:"2px 4px", borderRadius:6,
                  }}>✕</button>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Clear checked */}
        {checkedCount > 0 && (
          <button onClick={clearChecked} style={{
            width:"100%", marginTop:8, padding:12,
            background:"transparent", border:"2px dashed #d0c8be",
            borderRadius:12, color:"#a09080", fontSize:13, cursor:"pointer",
          }}>
            チェック済み {checkedCount} 品を削除
          </button>
        )}

        {/* Share tip */}
        <div style={{
          marginTop:20, padding:"12px 16px",
          background:"rgba(232,121,90,0.08)", borderRadius:12,
          border:"1px solid rgba(232,121,90,0.2)",
        }}>
          <p style={{ margin:0, fontSize:12, color:"#a07060", lineHeight:1.6 }}>
            💡 このページのURLを旦那さんに送れば、リアルタイムで同じリストが使えるにゃ🐾<br/>
            Firebaseで自動同期されるにゃ！
          </p>
        </div>
      </div>
    </div>
  );
}
