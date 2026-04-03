import { useState, useEffect, useCallback } from "react";

const STORE = "ia-v9";
const COLORS = {
  hr: { bg: "#FFF3E0", txt: "#854F0B", bd: "#E8B86D" },
  leave: { bg: "#E8F5E9", txt: "#2E7D32", bd: "#81C784" },
  bid: { bg: "#E3F2FD", txt: "#1565C0", bd: "#64B5F6" },
  deploy: { bg: "#F3E5F5", txt: "#6A1B9A", bd: "#CE93D8" },
  pq: { bg: "#FCE4EC", txt: "#AD1457", bd: "#F48FB1" },
};

function uid() { return "u" + Math.random().toString(36).slice(2, 8); }

// Sub helpers
const mkE = (name, desc) => ({ id: uid(), name, type: "입력", on: true, desc: desc || "" });
const mkG = (name) => ({ id: uid(), name, type: "생성", on: true });
const mkV = (name, ref) => ({ id: uid(), name, type: "조회", on: true, ref: ref || "s1" });

// 입사등록 - from PDF
const regSubs = [
  mkE("이름*"), mkE("주민번호*", "000000-0000000"), mkG("나이"), mkG("성별"),
  mkE("휴대폰*", "010-0000-0000"), mkE("비상연락망"), mkE("이메일*"), mkE("로그인이메일", "@gmail.com"),
  mkE("주소*", "우편번호API"), mkE("상세주소*"), mkE("우편번호"),
  mkE("은행", "KB국민/NH농협/신한/우리/..."), mkE("계좌번호", "마스킹없음"),
  mkE("소속법인*", "진/진종합/서영"), mkE("소속*", "CM본부/설계본부/경영지원본부/특수사업본부/마케팅본부"),
  mkE("세부소속*", "CM본사/CM현장/설계1팀/설계2팀/PQ팀/관리팀/DX개발팀/마케팅팀"),
  mkE("태그", "총괄대표이사/대표/사장/.../사원"), mkE("직급*", "YYYMM-NNN"),
  mkE("사번", "000-0000-0000"), mkE("내선번호"),
  mkE("감리원등급", "초급/중급/고급/특급/기술사/건축사"), mkE("연구소", "체크해제(default)"),
  mkE("고용형태*", "정규직/계약직/파견직"), mkE("입사일*", "YYYY-MM-DD"),
  mkE("근태기준일*", "YYYY-MM-DD"), mkE("계약종료일", "근태기준일+1년"),
  mkE("장애유형해당자*", "해당없음/해당"), mkE("적용제외근로자*", "해당없음/해당"),
  mkE("근속기간"), mkE("비고", "메모"),
];

// 법인이동 - from PDF
const moveSubs = [
  mkE("이동사유"), mkE("이동이력", "이력있는 직원만 노출"), mkE("소속법인", "진/진종합/서영"),
  ...["이름","주민번호","나이","성별","휴대폰","비상연락망","이메일","로그인이메일","주소","상세주소","우편번호","은행","계좌번호","소속","세부소속","태그","직급","사번","내선번호","감리원등급","연구소","고용형태","입사일","근태기준일","계약종료일","장애유형해당자","적용제외근로자","근속기간","비고"].map(n => mkV(n)),
];

// 퇴사처리
const exitSubs = [
  mkE("퇴사일*"), mkE("상실일*"), mkE("퇴사유형*"), mkE("퇴사사유*"),
  ...["이름","주민번호","휴대폰","이메일","주소","소속","세부소속","태그","직급","사번","내선번호","감리원등급","연구소","고용형태","입사일","근태기준일","계약종료일","장애유형해당자","적용제외근로자","근속기간","비고"].map(n => mkV(n)),
];

// 전체명단
const listSubs = ["소속법인","이름","주민번호","나이","성별","휴대폰","비상연락망","이메일","로그인이메일","주소","상세주소","우편번호","은행","계좌번호","소속","세부소속","태그","직급","사번","내선번호","감리원등급","연구소","고용형태","입사일","근태기준일","계약종료일","장애유형해당자","적용제외근로자","근속기간","비고"].map(n => mkV(n));

// 증명서발급
const certSubs = [
  ...["소속법인","이름","주민번호","주소","소속","직급","근속기간"].map(n => mkV(n)),
  mkE("발급일"), mkE("발급번호"),
];

// 직원검색
const searchSubs = ["소속법인","이름","이메일","소속","세부소속","태그","직급","사번","내선번호","감리원등급","근태기준일"].map(n => mkV(n));

const HR_PROPS = ["이름","주민번호","나이","성별","휴대폰","비상연락망","이메일","로그인이메일","주소","상세주소","우편번호","은행","계좌번호","소속법인","소속","세부소속","태그","직급","사번","내선번호","감리원등급","연구소","고용형태","입사일","근태기준일","계약종료일","장애유형해당자","적용제외근로자","근속기간","비고"];

const INIT = {
  sys: [
    { id: "s1", name: "인사관리 시스템", c: "hr", x: 20, y: 20, w: 230, open: true,
      props: HR_PROPS,
      items: [
        { id: "a1", name: "입사등록", kind: "action", open: false, subs: regSubs },
        { id: "a2", name: "법인이동", kind: "action", open: false, subs: moveSubs },
        { id: "a3", name: "퇴사처리", kind: "action", open: false, subs: exitSubs },
        { id: "a4", name: "전체명단", kind: "view", open: false, subs: listSubs },
        { id: "a5", name: "증명서발급", kind: "action", open: false, subs: certSubs },
        { id: "a6", name: "직원검색", kind: "view", open: false, subs: searchSubs },
      ]
    },
    { id: "s2", name: "연차 시스템", c: "leave", x: 310, y: 20, w: 180, open: false,
      props: ["연차일수", "사용일수", "잔여일수", "신청일", "승인상태"],
      items: [
        { id: "b1", name: "캘린더", kind: "view", open: false, subs: [] },
        { id: "b2", name: "대시보드", kind: "view", open: false, subs: [] },
        { id: "b3", name: "결재", kind: "action", open: false, subs: [] },
      ]
    },
    { id: "s3", name: "입찰현황", c: "bid", x: 530, y: 20, w: 180, open: false,
      props: ["공고명", "발주처", "입찰일", "낙찰여부", "수주금액", "수금상태"],
      items: [
        { id: "d1", name: "입찰현황", kind: "view", open: false, subs: [] },
        { id: "d2", name: "수주현황", kind: "view", open: false, subs: [] },
        { id: "d3", name: "수금현황", kind: "view", open: false, subs: [] },
      ]
    },
    { id: "s4", name: "배치현황", c: "deploy", x: 750, y: 20, w: 180, open: false,
      props: ["배치현장", "배치시작일", "배치종료일", "투입상태"],
      items: [
        { id: "f1", name: "배치현황표", kind: "view", open: false, subs: [] },
      ]
    },
    { id: "s5", name: "PQ", c: "pq", x: 530, y: 320, w: 180, open: false,
      props: ["PQ점수", "자격항목", "경력점수", "중복여부"],
      items: [
        { id: "g1", name: "점수확인", kind: "view", open: false, subs: [] },
        { id: "g2", name: "중복배치확인", kind: "action", open: false, subs: [] },
      ]
    },
  ],
  conns: [
    { id: "c1", from: "s1", to: "s2", label: "인사→연차", desc: "입사일 기반 연차 자동 계산", sel: ["사번", "이름", "입사일", "고용형태"], exp: false },
    { id: "c2", from: "s1", to: "s3", label: "인사→입찰", desc: "제안서 작성 시 인적정보 추출", sel: ["사번", "이름", "자격증", "경력", "주민번호"], exp: false },
    { id: "c3", from: "s1", to: "s4", label: "인사→배치", desc: "법인이동·입퇴사 시 배치현황 갱신", sel: ["사번", "이름", "소속법인", "소속", "직급"], exp: false },
    { id: "c4", from: "s1", to: "s5", label: "인사→PQ", desc: "PQ 점수 자동 계산 기반 데이터", sel: ["사번", "이름", "감리원등급"], exp: false },
    { id: "c5", from: "s3", to: "s4", label: "수주→배치", desc: "수주 확정 프로젝트에 인력 배치", sel: ["공고명", "수주금액"], exp: false },
    { id: "c6", from: "s4", to: "s5", label: "배치→중복검증", desc: "동일 인력 다중 배치 여부 검증", sel: ["배치현장", "투입상태"], exp: false },
  ],
};

export default function App() {
  const [d, sd] = useState(null);
  const [drag, sDr] = useState(null);
  const [rsz, sRs] = useState(null);
  const [acFrom, sAF] = useState(null);
  const [picker, sPk] = useState(null);
  const [newConn, sNC] = useState(null); // {from:"s1",to:"",label:"",desc:""}

  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get(STORE);
        if (r !== null && r !== undefined && r.value) sd(JSON.parse(r.value));
        else sd(INIT);
      } catch (e) { sd(INIT); }
    })();
  }, []);

  const sv = useCallback(async (n) => { sd(n); try { await window.storage.set(STORE, JSON.stringify(n)); } catch (e) {} }, []);
  const gS = (id) => d ? d.sys.find((s) => s.id === id) : null;
  const gC = (c) => COLORS[c] || COLORS.hr;

  useEffect(() => {
    if (!drag && !rsz) return undefined;
    const mm = (e) => {
      if (drag) sd((p) => p ? { ...p, sys: p.sys.map((s) => s.id === drag.id ? { ...s, x: Math.max(0, e.clientX - drag.ox), y: Math.max(0, e.clientY - drag.oy) } : s) } : p);
      if (rsz) sd((p) => p ? { ...p, sys: p.sys.map((s) => s.id === rsz.id ? { ...s, w: Math.max(160, Math.min(500, rsz.sw + e.clientX - rsz.sx)) } : s) } : p);
    };
    const mu = () => { sd((cur) => { if (cur) try { window.storage.set(STORE, JSON.stringify(cur)); } catch (e) {} return cur; }); sDr(null); sRs(null); };
    window.addEventListener("mousemove", mm);
    window.addEventListener("mouseup", mu);
    return () => { window.removeEventListener("mousemove", mm); window.removeEventListener("mouseup", mu); };
  }, [drag, rsz]);

  if (!d) return <div style={{ padding: 40, textAlign: "center", color: "#aaa" }}>로딩...</div>;

  const uSys = (id, u) => sv({ ...d, sys: d.sys.map((s) => s.id === id ? { ...s, ...u } : s) });
  const uItem = (sid, iid, u) => sv({ ...d, sys: d.sys.map((s) => s.id === sid ? { ...s, items: s.items.map((it) => it.id === iid ? { ...it, ...u } : it) } : s) });
  const addItem = (sid, kind) => sv({ ...d, sys: d.sys.map((s) => s.id === sid ? { ...s, items: [...s.items, { id: uid(), name: "새 항목", kind, open: false, subs: [] }] } : s) });
  const delItem = (sid, iid) => sv({ ...d, sys: d.sys.map((s) => s.id === sid ? { ...s, items: s.items.filter((it) => it.id !== iid) } : s) });
  const toggleSub = (sid, iid, subId) => sv({ ...d, sys: d.sys.map((s) => s.id === sid ? { ...s, items: s.items.map((it) => it.id === iid ? { ...it, subs: it.subs.map((sb) => sb.id === subId ? { ...sb, on: !sb.on } : sb) } : it) } : s) });
  const addSubManual = (sid, iid) => sv({ ...d, sys: d.sys.map((s) => s.id === sid ? { ...s, items: s.items.map((it) => it.id === iid ? { ...it, subs: [...it.subs, { id: uid(), name: "새 필드", type: "입력", on: true }] } : it) } : s) });
  const addSubFromDB = (sid, iid, refId, fname) => { sv({ ...d, sys: d.sys.map((s) => s.id === sid ? { ...s, items: s.items.map((it) => it.id === iid ? { ...it, subs: [...it.subs, { id: uid(), name: fname, type: "조회", on: true, ref: refId }] } : it) } : s) }); sPk(null); };
  const delSub = (sid, iid, subId) => sv({ ...d, sys: d.sys.map((s) => s.id === sid ? { ...s, items: s.items.map((it) => it.id === iid ? { ...it, subs: it.subs.filter((sb) => sb.id !== subId) } : it) } : s) });
  const addSys = () => { const CK = Object.keys(COLORS); sv({ ...d, sys: [...d.sys, { id: uid(), name: "새 시스템", c: CK[d.sys.length % CK.length], x: 60 + d.sys.length * 30, y: 60 + d.sys.length * 30, w: 200, open: true, props: [], items: [] }] }); };
  const delSys = (id) => sv({ ...d, sys: d.sys.filter((s) => s.id !== id), conns: d.conns.filter((c) => c.from !== id && c.to !== id) });
  const createConn = () => { if (!newConn || !newConn.from || !newConn.to || newConn.from === newConn.to) return; sv({ ...d, conns: [...d.conns, { id: uid(), from: newConn.from, to: newConn.to, label: newConn.label || "", desc: newConn.desc || "", sel: [], exp: false }] }); sNC(null); };

  const getPt = (a, b) => { const dx = b.x + b.w / 2 - (a.x + a.w / 2); return dx > 0 ? { fx: a.x + a.w, fy: a.y + 18, tx: b.x, ty: b.y + 18 } : { fx: a.x, fy: a.y + 18, tx: b.x + b.w, ty: b.y + 18 }; };
  const TB = { "입력": { bg: "#FFF3E0", c: "#E65100" }, "조회": { bg: "#E3F2FD", c: "#1565C0" }, "생성": { bg: "#F3E5F5", c: "#6A1B9A" } };

  return (
    <div style={{ fontFamily: "-apple-system, sans-serif", width: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 8px", fontSize: 11, color: "#999", borderBottom: "0.5px solid #eee", marginBottom: 4, flexWrap: "wrap", gap: 4 }}>
        <span>헤더 드래그=이동 · 우측=너비 · 속성 체크=on/off</span>
        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={addSys} style={{ fontSize: 11, color: "#1565C0", background: "none", border: "1px solid #bbdefb", borderRadius: 6, padding: "2px 8px", cursor: "pointer" }}>+ 시스템</button>
          <button onClick={() => sNC({ from: "", to: "", label: "", desc: "" })} style={{ fontSize: 11, color: "#E65100", background: "none", border: "1px solid #FFCC80", borderRadius: 6, padding: "2px 8px", cursor: "pointer" }}>+ 연결</button>
          <button onClick={() => sv(INIT)} style={{ fontSize: 11, color: "#999", background: "none", border: "1px solid #ddd", borderRadius: 6, padding: "2px 8px", cursor: "pointer" }}>초기화</button>
        </div>
      </div>

      {/* New connection form */}
      {newConn && (
        <div style={{ margin: "0 8px 6px", padding: "10px 14px", background: "#fff", border: "1px solid #ddd", borderRadius: 8, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "flex-end", fontSize: 12 }}>
          <div>
            <div style={{ fontSize: 10, color: "#999", marginBottom: 3 }}>출발</div>
            <select value={newConn.from} onChange={(e) => sNC({ ...newConn, from: e.target.value })} style={{ fontSize: 12, padding: "4px 6px", borderRadius: 4, border: "1px solid #ddd" }}>
              <option value="">선택</option>
              {d.sys.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <span style={{ color: "#ccc", fontSize: 16, paddingBottom: 2 }}>→</span>
          <div>
            <div style={{ fontSize: 10, color: "#999", marginBottom: 3 }}>도착</div>
            <select value={newConn.to} onChange={(e) => sNC({ ...newConn, to: e.target.value })} style={{ fontSize: 12, padding: "4px 6px", borderRadius: 4, border: "1px solid #ddd" }}>
              <option value="">선택</option>
              {d.sys.filter((s) => s.id !== newConn.from).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div style={{ flex: 1, minWidth: 100 }}>
            <div style={{ fontSize: 10, color: "#999", marginBottom: 3 }}>라벨</div>
            <input value={newConn.label} onChange={(e) => sNC({ ...newConn, label: e.target.value })} placeholder="예: 인사→연차" style={{ width: "100%", fontSize: 12, padding: "4px 6px", borderRadius: 4, border: "1px solid #ddd", outline: "none" }} />
          </div>
          <div style={{ flex: 1, minWidth: 100 }}>
            <div style={{ fontSize: 10, color: "#999", marginBottom: 3 }}>설명</div>
            <input value={newConn.desc} onChange={(e) => sNC({ ...newConn, desc: e.target.value })} placeholder="어떤 데이터를 왜 가져오는지" style={{ width: "100%", fontSize: 12, padding: "4px 6px", borderRadius: 4, border: "1px solid #ddd", outline: "none" }} />
          </div>
          <button onClick={createConn} disabled={!newConn.from || !newConn.to || newConn.from === newConn.to} style={{ fontSize: 12, padding: "5px 14px", borderRadius: 6, border: "none", background: newConn.from && newConn.to && newConn.from !== newConn.to ? "#1565C0" : "#ccc", color: "#fff", cursor: "pointer" }}>추가</button>
          <button onClick={() => sNC(null)} style={{ fontSize: 12, padding: "5px 10px", borderRadius: 6, border: "1px solid #ddd", background: "none", color: "#999", cursor: "pointer" }}>취소</button>
        </div>
      )}

      <div style={{ width: "100%", height: 540, overflow: "auto", position: "relative", background: "#fafbfc", borderRadius: 8 }}>
        <div style={{ position: "relative", width: 1400, height: 1000 }}>
          <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
            <defs><marker id="arw" viewBox="0 0 10 8" refX="9" refY="4" markerWidth="7" markerHeight="6" orient="auto"><polygon points="0,0 10,4 0,8" fill="#aaa" /></marker></defs>
            {d.conns.map((cn) => { const a = gS(cn.from), b = gS(cn.to); if (!a || !b) return null; const p = getPt(a, b); return <line key={cn.id} x1={p.fx} y1={p.fy} x2={p.tx} y2={p.ty} stroke="#bbb" strokeWidth="1.5" markerEnd="url(#arw)" />; })}
          </svg>

          {/* Conn labels */}
          {d.conns.map((cn) => {
            const a = gS(cn.from), b = gS(cn.to); if (!a || !b) return null;
            const p = getPt(a, b); const mx = (p.fx + p.tx) / 2, my = (p.fy + p.ty) / 2;
            const srcP = a.props || []; const sel = cn.sel || [];
            return (
              <div key={"lbl" + cn.id} style={{ position: "absolute", left: mx - (cn.exp ? 110 : 45), top: my - 11, zIndex: cn.exp ? 20 : 2, width: cn.exp ? 220 : "auto" }}>
                <div onClick={() => sv({ ...d, conns: d.conns.map((c) => c.id === cn.id ? { ...c, exp: !c.exp } : c) })} style={{ background: "#fff", border: "0.5px solid #ddd", borderRadius: cn.exp ? "6px 6px 0 0" : 6, padding: "3px 8px", cursor: "pointer", textAlign: "center", fontSize: 10, color: "#666", fontWeight: 500, whiteSpace: "nowrap" }}>
                  {cn.label || "연결"} {cn.exp ? "▾" : "▸"}
                </div>
                {cn.exp && (
                  <div style={{ background: "#fff", border: "0.5px solid #ddd", borderTop: "none", borderRadius: "0 0 6px 6px", padding: 8, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}>
                    <div style={{ display: "flex", gap: 4, alignItems: "center", marginBottom: 4, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 9, padding: "2px 5px", borderRadius: 4, background: gC(a.c).bg, color: gC(a.c).txt, fontWeight: 600 }}>{a.name}</span>
                      <span style={{ color: "#ccc" }}>→</span>
                      <span style={{ fontSize: 9, padding: "2px 5px", borderRadius: 4, background: gC(b.c).bg, color: gC(b.c).txt, fontWeight: 600 }}>{b.name}</span>
                    </div>
                    {cn.desc && <div style={{ fontSize: 10, color: "#888", marginBottom: 6, padding: "3px 0", borderBottom: "0.5px solid #f0f0f0" }}>{cn.desc}</div>}
                    <div style={{ fontSize: 10, color: "#999", marginBottom: 4 }}>가져오는 필드</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                      {srcP.map((f, i) => {
                        const on = sel.includes(f);
                        return <button key={i} onClick={() => { const ns = on ? sel.filter((x) => x !== f) : [...sel, f]; sv({ ...d, conns: d.conns.map((c) => c.id === cn.id ? { ...c, sel: ns } : c) }); }} style={{ fontSize: 9, padding: "2px 6px", borderRadius: 3, border: on ? "1px solid #1565C0" : "1px solid #e0e0e0", background: on ? "#E3F2FD" : "#fff", color: on ? "#1565C0" : "#bbb", cursor: "pointer", fontWeight: on ? 600 : 400 }}>{f}</button>;
                      })}
                    </div>
                    <div style={{ marginTop: 6, textAlign: "right" }}>
                      <button onClick={() => sv({ ...d, conns: d.conns.filter((c) => c.id !== cn.id) })} style={{ fontSize: 9, color: "#e53935", background: "none", border: "1px solid #ffcdd2", borderRadius: 3, padding: "1px 5px", cursor: "pointer" }}>삭제</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* System cards */}
          {d.sys.map((sys) => {
            const c = gC(sys.c);
            return (
              <div key={sys.id} style={{ position: "absolute", left: sys.x, top: sys.y, width: sys.w, background: "#fff", borderRadius: 10, border: "1.5px solid " + c.bd, boxShadow: "0 1px 6px rgba(0,0,0,0.05)", userSelect: "none", zIndex: drag?.id === sys.id ? 10 : 1 }}>
                <div onMouseDown={(e) => { e.preventDefault(); sDr({ id: sys.id, ox: e.clientX - sys.x, oy: e.clientY - sys.y }); }} style={{ display: "flex", alignItems: "center", gap: 4, padding: "7px 9px", background: c.bg, borderRadius: "9px 9px 0 0", cursor: "grab" }}>
                  <span style={{ fontSize: 7, padding: "1px 3px", border: "1px solid " + c.txt, borderRadius: 3, color: c.txt, fontWeight: 700 }}>DB</span>
                  <span style={{ flex: 1, fontWeight: 600, fontSize: 12, color: c.txt }}>{sys.name}</span>
                  <span onClick={() => uSys(sys.id, { open: !sys.open })} style={{ fontSize: 8, color: c.txt, opacity: 0.5, cursor: "pointer", transform: sys.open ? "rotate(90deg)" : "none", transition: "transform 0.2s" }}>▶</span>
                  <span onClick={() => delSys(sys.id)} style={{ fontSize: 11, color: c.txt, opacity: 0.3, cursor: "pointer" }}>×</span>
                </div>
                <div onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); sRs({ id: sys.id, sx: e.clientX, sw: sys.w }); }} style={{ position: "absolute", right: -2, top: 0, bottom: 0, width: 5, cursor: "ew-resize" }} />

                {sys.open && (
                  <div>
                    {sys.items.map((item) => (
                      <div key={item.id}>
                        <div onClick={() => uItem(sys.id, item.id, { open: !item.open })} style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 9px", fontSize: 11, color: "#555", borderTop: "0.5px solid #f0f0f0", cursor: "pointer" }} onMouseEnter={(e) => e.currentTarget.style.background = "#fafafa"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                          <span style={{ fontSize: 7, color: "#ccc", transform: item.open ? "rotate(90deg)" : "none", transition: "transform 0.15s" }}>▶</span>
                          <span style={{ flex: 1 }}>{item.name}</span>
                          <span onClick={(e) => { e.stopPropagation(); uItem(sys.id, item.id, { kind: item.kind === "action" ? "view" : "action" }); }} style={{ fontSize: 8, padding: "1px 5px", borderRadius: 3, cursor: "pointer", fontWeight: 500, background: item.kind === "action" ? "#E3F2FD" : "#E8F5E9", color: item.kind === "action" ? "#1565C0" : "#2E7D32" }}>{item.kind === "action" ? "액션" : "열람"}</span>
                          <span onClick={(e) => { e.stopPropagation(); delItem(sys.id, item.id); }} style={{ fontSize: 10, opacity: 0.25, cursor: "pointer" }}>×</span>
                        </div>
                        {item.open && (
                          <div style={{ background: "#fafafa", borderTop: "0.5px solid #f0f0f0", padding: "4px 0" }}>
                            {(item.subs || []).map((sub) => {
                              const tb = TB[sub.type] || { bg: "#f0f0f0", c: "#666" };
                              return (
                                <div key={sub.id} style={{ display: "flex", alignItems: "center", gap: 4, padding: "2px 9px 2px 18px", fontSize: 10, opacity: sub.on ? 1 : 0.35 }}>
                                  <span onClick={() => toggleSub(sys.id, item.id, sub.id)} style={{ width: 13, height: 13, borderRadius: 3, border: sub.on ? "1px solid #1565C0" : "1px solid #ccc", background: sub.on ? "#E3F2FD" : "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, color: "#1565C0", flexShrink: 0 }}>{sub.on ? "✓" : ""}</span>
                                  <span style={{ flex: 1 }}>{sub.name}</span>
                                  {sub.desc && <span title={sub.desc} style={{ fontSize: 8, color: "#bbb", maxWidth: 60, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sub.desc}</span>}
                                  <span style={{ fontSize: 8, padding: "0 4px", borderRadius: 2, background: tb.bg, color: tb.c, flexShrink: 0 }}>{sub.type}</span>
                                  {sub.ref && <span style={{ fontSize: 7, color: "#aaa" }}>↗</span>}
                                  <span onClick={() => delSub(sys.id, item.id, sub.id)} style={{ fontSize: 9, opacity: 0.3, cursor: "pointer" }}>×</span>
                                </div>
                              );
                            })}
                            <div style={{ padding: "3px 9px 2px 18px", display: "flex", gap: 3 }}>
                              <button onClick={() => addSubManual(sys.id, item.id)} style={{ fontSize: 9, color: "#E65100", background: "none", border: "1px dashed #FFCC80", borderRadius: 3, padding: "1px 5px", cursor: "pointer" }}>+입력</button>
                              <button onClick={() => sPk(picker?.iid === item.id ? null : { sid: sys.id, iid: item.id })} style={{ fontSize: 9, color: "#1565C0", background: picker?.iid === item.id ? "#E3F2FD" : "none", border: "1px dashed #90CAF9", borderRadius: 3, padding: "1px 5px", cursor: "pointer" }}>+조회(DB선택)</button>
                            </div>
                            {picker?.iid === item.id && (
                              <div style={{ margin: "4px 9px 4px 18px", background: "#fff", border: "0.5px solid #ddd", borderRadius: 6, padding: 6 }}>
                                <div style={{ fontSize: 9, color: "#999", marginBottom: 4 }}>원본 DB 선택</div>
                                {d.sys.map((rs) => (
                                  <div key={rs.id} style={{ marginBottom: 4 }}>
                                    <div style={{ fontSize: 10, fontWeight: 600, color: gC(rs.c).txt, marginBottom: 2 }}>{rs.name}</div>
                                    <div style={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                                      {(rs.props || []).map((p, pi) => {
                                        const has = (item.subs || []).some((s) => s.ref === rs.id && s.name === p);
                                        return <button key={pi} disabled={has} onClick={() => addSubFromDB(sys.id, item.id, rs.id, p)} style={{ fontSize: 9, padding: "1px 5px", borderRadius: 3, border: has ? "1px solid #ddd" : "1px solid #90CAF9", background: has ? "#f5f5f5" : "#fff", color: has ? "#ccc" : "#1565C0", cursor: has ? "default" : "pointer" }}>{p}{has ? " ✓" : ""}</button>;
                                      })}
                                    </div>
                                  </div>
                                ))}
                                <button onClick={() => sPk(null)} style={{ fontSize: 9, marginTop: 4, color: "#999", background: "none", border: "1px solid #ddd", borderRadius: 3, padding: "1px 6px", cursor: "pointer" }}>닫기</button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                    <div style={{ padding: "4px 9px", borderTop: "0.5px solid #f0f0f0", display: "flex", gap: 4 }}>
                      <button onClick={() => addItem(sys.id, "action")} style={{ flex: 1, padding: 3, fontSize: 10, color: "#1565C0", background: "none", border: "1px dashed #bbdefb", borderRadius: 4, cursor: "pointer" }}>+액션</button>
                      <button onClick={() => addItem(sys.id, "view")} style={{ flex: 1, padding: 3, fontSize: 10, color: "#2E7D32", background: "none", border: "1px dashed #A5D6A7", borderRadius: 4, cursor: "pointer" }}>+열람</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ textAlign: "center", padding: 4, fontSize: 10, color: "#ccc" }}>자동 저장</div>
    </div>
  );
}
