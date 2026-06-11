"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
import {
  Home, Heart, MessageCircle, User, ChevronLeft, X, Check, Send,
  MapPin, Wallet, Sparkles, Search, LogOut, Pencil, Building2
} from "lucide-react";

/* ===== デザイントークン ===== */
const C = {
  coral: "#F0584A", coralSoft: "#FDEDEA", coralDeep: "#D9402F",
  ink: "#3A2E2B", sub: "#8A7E79", line: "#F0E7E2",
  bg: "#FAF6F2", green: "#3FA66A",
};

const THEMES = ["ナチュラル", "北欧", "モダン", "家事動線", "収納", "土地探し", "資金計画", "ペットと暮らす"];

/* ===== 共通パーツ ===== */
function Btn({ children, onClick, disabled, ghost, style }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      width: "100%", padding: 15, borderRadius: 999, cursor: disabled ? "default" : "pointer",
      border: ghost ? `1.5px solid ${C.coral}` : "none",
      background: disabled ? "#E8DCD6" : ghost ? "#fff" : C.coral,
      color: ghost ? C.coral : "#fff", fontSize: 15, fontWeight: 800,
      boxShadow: disabled || ghost ? "none" : "0 6px 16px rgba(240,88,74,.3)",
      ...style,
    }}>{children}</button>
  );
}

function Input({ label, value, onChange, type = "text", placeholder, textarea }) {
  const common = {
    width: "100%", padding: "13px 15px", borderRadius: 13,
    border: `1.5px solid ${C.line}`, background: "#fff", outline: "none",
    color: C.ink, resize: "none",
  };
  return (
    <div>
      {label && <div style={{ fontSize: 12, fontWeight: 700, color: C.sub, marginBottom: 6 }}>{label}</div>}
      {textarea ? (
        <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={3} style={common} />
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={common} />
      )}
    </div>
  );
}

function Logo({ size = 17 }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
      <div style={{
        width: size * 2.3, height: size * 2.3, borderRadius: 12, background: C.coral,
        position: "relative", display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Home size={size * 1.15} color="#fff" />
        <Heart size={size * 0.55} color="#fff" fill="#fff" style={{ position: "absolute", bottom: "18%", right: "20%" }} />
      </div>
      <div>
        <div style={{ fontSize: size, fontWeight: 900, color: C.coral, letterSpacing: ".06em" }}>家づくり対話室</div>
        <div style={{ fontSize: size * 0.6, color: C.sub, fontWeight: 600 }}>理想の暮らしを、対話から。</div>
      </div>
    </div>
  );
}

function Avatar({ profile, size = 44 }) {
  const isCo = profile?.role === "company";
  return (
    <div style={{
      width: size, height: size, borderRadius: isCo ? 12 : 999, flexShrink: 0,
      background: isCo
        ? "linear-gradient(135deg,#B7906B,#7A5C3E)"
        : "linear-gradient(135deg,#F8D8C8,#EFAE92)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      {isCo ? <Building2 size={size * 0.5} color="#fff" /> : <User size={size * 0.5} color="#fff" />}
    </div>
  );
}

function Spinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", padding: 40 }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div style={{
        width: 32, height: 32, borderRadius: 99, border: `3px solid ${C.line}`,
        borderTopColor: C.coral, animation: "spin .8s linear infinite",
      }} />
    </div>
  );
}

/* ===== 認証画面 ===== */
function AuthScreen() {
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("buyer");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setErr(""); setBusy(true);
    try {
      if (mode === "signup") {
        if (!name.trim()) throw new Error("お名前(会社名)を入力してください");
        const { data, error } = await supabase.auth.signUp({ email, password: pw });
        if (error) throw error;
        const { error: pErr } = await supabase.from("profiles").insert({
          id: data.user.id, role, name: name.trim(),
        });
        if (pErr) throw pErr;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
        if (error) throw error;
      }
    } catch (e) {
      const m = String(e.message || e);
      setErr(
        m.includes("Invalid login") ? "メールアドレスまたはパスワードが違います" :
        m.includes("at least 6") ? "パスワードは6文字以上にしてください" :
        m.includes("already registered") ? "このメールアドレスは登録済みです" : m
      );
    } finally { setBusy(false); }
  };

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", justifyContent: "center", padding: 24, maxWidth: 440, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 28 }}><Logo size={20} /></div>
      <div style={{ background: "#fff", borderRadius: 20, padding: 22, border: `1px solid ${C.line}`, boxShadow: "0 8px 30px rgba(58,46,43,.08)", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", background: C.bg, borderRadius: 999, padding: 4 }}>
          {[["login", "ログイン"], ["signup", "新規登録"]].map(([id, l]) => (
            <button key={id} onClick={() => { setMode(id); setErr(""); }} style={{
              flex: 1, padding: 10, borderRadius: 999, border: "none", cursor: "pointer",
              fontSize: 13.5, fontWeight: 800,
              background: mode === id ? "#fff" : "transparent",
              color: mode === id ? C.coral : C.sub,
              boxShadow: mode === id ? "0 2px 8px rgba(0,0,0,.08)" : "none",
            }}>{l}</button>
          ))}
        </div>
        {mode === "signup" && (
          <>
            <div style={{ display: "flex", gap: 8 }}>
              {[["buyer", "🏠 家を建てたい方"], ["company", "🏢 住宅会社の方"]].map(([id, l]) => (
                <button key={id} onClick={() => setRole(id)} style={{
                  flex: 1, padding: "12px 6px", borderRadius: 13, cursor: "pointer", fontSize: 12.5, fontWeight: 700,
                  border: role === id ? `2px solid ${C.coral}` : `1.5px solid ${C.line}`,
                  background: role === id ? C.coralSoft : "#fff",
                  color: role === id ? C.coralDeep : C.sub,
                }}>{l}</button>
              ))}
            </div>
            <Input label={role === "company" ? "会社名" : "お名前(ニックネーム可)"} value={name} onChange={setName} placeholder={role === "company" ? "例:〇〇ホーム" : "例:あやか"} />
          </>
        )}
        <Input label="メールアドレス" value={email} onChange={setEmail} type="email" placeholder="you@example.com" />
        <Input label="パスワード(6文字以上)" value={pw} onChange={setPw} type="password" placeholder="••••••" />
        {err && <div style={{ fontSize: 12.5, color: C.coralDeep, background: C.coralSoft, padding: "10px 13px", borderRadius: 11, fontWeight: 600 }}>{err}</div>}
        <Btn onClick={submit} disabled={busy || !email || !pw}>{busy ? "送信中…" : mode === "login" ? "ログイン" : "登録してはじめる"}</Btn>
      </div>
      <p style={{ textAlign: "center", fontSize: 11, color: C.sub, marginTop: 16, lineHeight: 1.8 }}>
        ベータテスト版です。テスト用のメールアドレスでの<br />ご登録を推奨します。
      </p>
    </div>
  );
}

/* ===== 施主オンボーディング ===== */
function Onboarding({ profile, onDone }) {
  const [step, setStep] = useState(0);
  const [themes, setThemes] = useState(profile.themes || []);
  const [area, setArea] = useState(profile.area || "");
  const [budget, setBudget] = useState(profile.budget || "");
  const [intro, setIntro] = useState(profile.intro || "");
  const [busy, setBusy] = useState(false);

  const toggle = t => setThemes(s => s.includes(t) ? s.filter(x => x !== t) : [...s, t]);

  const save = async () => {
    setBusy(true);
    await supabase.from("profiles").update({ themes, area, budget, intro, is_public: true }).eq("id", profile.id);
    setBusy(false);
    onDone();
  };

  return (
    <div style={{ minHeight: "100dvh", maxWidth: 440, margin: "0 auto", padding: "28px 20px", display: "flex", flexDirection: "column" }}>
      <div style={{ textAlign: "right", fontSize: 12, color: C.sub, fontWeight: 700 }}>{step + 1}/2</div>
      {step === 0 ? (
        <>
          <h2 style={{ fontSize: 20, fontWeight: 800, margin: "8px 0 4px" }}>希望のテーマを選んでください</h2>
          <p style={{ fontSize: 12.5, color: C.sub, marginBottom: 18 }}>(複数選択できます)</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 11 }}>
            {THEMES.map(t => {
              const on = themes.includes(t);
              return (
                <button key={t} onClick={() => toggle(t)} style={{
                  position: "relative", padding: "22px 10px", borderRadius: 14, cursor: "pointer",
                  fontSize: 13.5, fontWeight: 800,
                  border: on ? `2.5px solid ${C.coral}` : `1.5px solid ${C.line}`,
                  background: on ? C.coralSoft : "#fff", color: on ? C.coralDeep : C.ink,
                  boxShadow: on ? "0 4px 14px rgba(240,88,74,.2)" : "0 2px 6px rgba(0,0,0,.04)",
                }}>
                  {on && <Check size={15} strokeWidth={3} style={{ position: "absolute", top: 8, right: 9, color: C.coral }} />}
                  {t}
                </button>
              );
            })}
          </div>
          <div style={{ marginTop: "auto", paddingTop: 24 }}>
            <Btn onClick={() => setStep(1)} disabled={!themes.length}>次へ</Btn>
          </div>
        </>
      ) : (
        <>
          <h2 style={{ fontSize: 20, fontWeight: 800, margin: "8px 0 18px" }}>プロフィールを作成</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Input label="希望エリア" value={area} onChange={setArea} placeholder="例:大阪府内 / 通勤60分圏内" />
            <Input label="予算" value={budget} onChange={setBudget} placeholder="例:4,500万円前後" />
            <Input label="ひとこと(住宅会社に表示されます)" value={intro} onChange={setIntro} textarea placeholder="例:はじめまして!理想の住まいを一緒に見つけたいです。" />
          </div>
          <div style={{ marginTop: "auto", paddingTop: 24, display: "flex", flexDirection: "column", gap: 10 }}>
            <Btn onClick={save} disabled={busy}>{busy ? "保存中…" : "このプロフィールで公開する"}</Btn>
            <Btn ghost onClick={() => setStep(0)}>戻る</Btn>
          </div>
        </>
      )}
    </div>
  );
}

/* ===== 住宅会社プロフィール設定 ===== */
function CompanySetup({ profile, onDone }) {
  const [tagline, setTagline] = useState(profile.tagline || "");
  const [area, setArea] = useState(profile.area || "");
  const [tsubo, setTsubo] = useState(profile.tsubo || "");
  const [intro, setIntro] = useState(profile.intro || "");
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    await supabase.from("profiles").update({ tagline, area, tsubo, intro }).eq("id", profile.id);
    setBusy(false);
    onDone();
  };
  return (
    <div style={{ minHeight: "100dvh", maxWidth: 440, margin: "0 auto", padding: "28px 20px", display: "flex", flexDirection: "column" }}>
      <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>会社プロフィールを作成</h2>
      <p style={{ fontSize: 12.5, color: C.sub, marginBottom: 18 }}>施主の方に表示される情報です</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Input label="キャッチコピー" value={tagline} onChange={setTagline} placeholder="例:自然素材 × 高性能" />
        <Input label="施工エリア" value={area} onChange={setArea} placeholder="例:大阪府全域" />
        <Input label="坪単価の目安" value={tsubo} onChange={setTsubo} placeholder="例:70〜90万円" />
        <Input label="会社紹介" value={intro} onChange={setIntro} textarea placeholder="例:自然素材のぬくもりと高性能を両立した、心地よい暮らしをご提案します。" />
      </div>
      <div style={{ marginTop: "auto", paddingTop: 24 }}>
        <Btn onClick={save} disabled={busy}>{busy ? "保存中…" : "保存してはじめる"}</Btn>
      </div>
    </div>
  );
}

/* ===== 施主:いいね一覧 ===== */
function BuyerLikes({ me, onMatched }) {
  const [likes, setLikes] = useState(null);
  const [myLikedIds, setMyLikedIds] = useState(new Set());
  const [matchedIds, setMatchedIds] = useState(new Set());

  const load = useCallback(async () => {
    const [{ data: recv }, { data: sent }, { data: ms }] = await Promise.all([
      supabase.from("likes").select("*, from:profiles!likes_from_id_fkey(*)").eq("to_id", me.id).order("created_at", { ascending: false }),
      supabase.from("likes").select("to_id").eq("from_id", me.id),
      supabase.from("matches").select("company_id").eq("buyer_id", me.id),
    ]);
    setLikes(recv || []);
    setMyLikedIds(new Set((sent || []).map(x => x.to_id)));
    setMatchedIds(new Set((ms || []).map(x => x.company_id)));
  }, [me.id]);

  useEffect(() => { load(); }, [load]);

  const likeBack = async (company) => {
    await supabase.from("likes").upsert(
      { from_id: me.id, to_id: company.id },
      { onConflict: "from_id,to_id", ignoreDuplicates: true }
    );
    await supabase.from("matches").upsert(
      { buyer_id: me.id, company_id: company.id },
      { onConflict: "buyer_id,company_id", ignoreDuplicates: true }
    );
    const { data: m } = await supabase.from("matches").select("*")
      .eq("buyer_id", me.id).eq("company_id", company.id).single();
    await load();
    if (m) onMatched(company, m);
  };

  if (likes === null) return <Spinner />;
  return (
    <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 11 }}>
      <h2 style={{ fontSize: 17, fontWeight: 800, textAlign: "center" }}>いいね!一覧</h2>
      {likes.length === 0 && (
        <div style={{ textAlign: "center", padding: "48px 20px", color: C.sub, fontSize: 13, lineHeight: 2, background: "#fff", borderRadius: 16, border: `1px dashed ${C.line}` }}>
          まだ「いいね!」は届いていません。<br />プロフィールを公開して待ちましょう☺️
        </div>
      )}
      {likes.map(lk => {
        const co = lk.from;
        const isMatched = matchedIds.has(co.id);
        return (
          <div key={lk.id} style={{ display: "flex", gap: 12, background: "#fff", borderRadius: 15, padding: 13, border: `1px solid ${C.line}`, boxShadow: "0 2px 8px rgba(0,0,0,.04)", alignItems: "center" }}>
            <Avatar profile={co} size={50} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14.5, fontWeight: 800 }}>{co.name}</div>
              <div style={{ fontSize: 11, color: C.coral, fontWeight: 700 }}>{co.tagline || "いいね!が届きました"}</div>
              {co.intro && <p style={{ fontSize: 11.5, color: C.sub, marginTop: 3, lineHeight: 1.5, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{co.intro}</p>}
            </div>
            {isMatched ? (
              <span style={{ fontSize: 11, fontWeight: 800, color: C.green, background: "#E9F6EE", padding: "6px 11px", borderRadius: 99, flexShrink: 0 }}>マッチ済</span>
            ) : (
              <button onClick={() => likeBack(co)} style={{
                width: 46, height: 46, borderRadius: 99, border: "none", cursor: "pointer", flexShrink: 0,
                background: C.coral, display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 4px 12px rgba(240,88,74,.35)",
              }}><Heart size={20} color="#fff" fill="#fff" /></button>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ===== 住宅会社:施主をさがす ===== */
function CompanyBrowse({ me }) {
  const [buyers, setBuyers] = useState(null);
  const [sent, setSent] = useState(new Set());

  useEffect(() => {
    (async () => {
      const [{ data: bs }, { data: ls }] = await Promise.all([
        supabase.from("profiles").select("*").eq("role", "buyer").eq("is_public", true).order("created_at", { ascending: false }),
        supabase.from("likes").select("to_id").eq("from_id", me.id),
      ]);
      setBuyers(bs || []);
      setSent(new Set((ls || []).map(x => x.to_id)));
    })();
  }, [me.id]);

  const sendLike = async (buyer) => {
    await supabase.from("likes").upsert(
      { from_id: me.id, to_id: buyer.id },
      { onConflict: "from_id,to_id", ignoreDuplicates: true }
    );
    setSent(s => new Set([...s, buyer.id]));
  };

  if (buyers === null) return <Spinner />;
  return (
    <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 11 }}>
      <h2 style={{ fontSize: 17, fontWeight: 800, textAlign: "center" }}>施主をさがす</h2>
      {buyers.length === 0 && (
        <div style={{ textAlign: "center", padding: "48px 20px", color: C.sub, fontSize: 13, background: "#fff", borderRadius: 16, border: `1px dashed ${C.line}` }}>
          公開中の施主プロフィールはまだありません。
        </div>
      )}
      {buyers.map(b => (
        <div key={b.id} style={{ background: "#fff", borderRadius: 16, padding: 15, border: `1px solid ${C.line}`, boxShadow: "0 2px 8px rgba(0,0,0,.04)" }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <Avatar profile={b} size={48} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14.5, fontWeight: 800 }}>{b.name} さん</div>
              <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginTop: 5 }}>
                {(b.themes || []).slice(0, 4).map(t => (
                  <span key={t} style={{ fontSize: 10, fontWeight: 700, color: C.coralDeep, background: C.coralSoft, padding: "3px 8px", borderRadius: 99 }}>{t}</span>
                ))}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 5, marginTop: 11, fontSize: 12, color: C.ink }}>
            {b.area && <div style={{ display: "flex", gap: 7, alignItems: "center" }}><MapPin size={13} color={C.coral} />{b.area}</div>}
            {b.budget && <div style={{ display: "flex", gap: 7, alignItems: "center" }}><Wallet size={13} color={C.coral} />{b.budget}</div>}
            {b.intro && <div style={{ display: "flex", gap: 7 }}><Sparkles size={13} color={C.coral} style={{ flexShrink: 0, marginTop: 2 }} /><span style={{ color: C.sub, lineHeight: 1.6 }}>{b.intro}</span></div>}
          </div>
          <div style={{ marginTop: 12 }}>
            {sent.has(b.id) ? (
              <div style={{ textAlign: "center", fontSize: 12.5, fontWeight: 800, color: C.green, background: "#E9F6EE", padding: 11, borderRadius: 999 }}>いいね!送信済み ✓</div>
            ) : (
              <Btn onClick={() => sendLike(b)} style={{ padding: 12, fontSize: 13.5 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Heart size={15} fill="#fff" />いいね!を送る</span>
              </Btn>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ===== マッチ一覧 ===== */
function MatchList({ me, onOpenChat }) {
  const [matches, setMatches] = useState(null);
  useEffect(() => {
    (async () => {
      const col = me.role === "buyer" ? "buyer_id" : "company_id";
      const { data } = await supabase.from("matches")
        .select("*, buyer:profiles!matches_buyer_id_fkey(*), company:profiles!matches_company_id_fkey(*)")
        .eq(col, me.id).order("created_at", { ascending: false });
      setMatches(data || []);
    })();
  }, [me.id, me.role]);

  if (matches === null) return <Spinner />;
  return (
    <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 11 }}>
      <h2 style={{ fontSize: 17, fontWeight: 800, textAlign: "center" }}>マッチ・トーク</h2>
      {matches.length === 0 && (
        <div style={{ textAlign: "center", padding: "48px 20px", color: C.sub, fontSize: 13, lineHeight: 2, background: "#fff", borderRadius: 16, border: `1px dashed ${C.line}` }}>
          まだマッチはありません。<br />{me.role === "buyer" ? "「いいね!」が届いたらいいね返しでマッチ!" : "施主に「いいね!」を送ってみましょう。"}
        </div>
      )}
      {matches.map(m => {
        const other = me.role === "buyer" ? m.company : m.buyer;
        return (
          <button key={m.id} onClick={() => onOpenChat(m, other)} style={{
            display: "flex", gap: 12, background: "#fff", borderRadius: 15, padding: 13,
            border: `1px solid ${C.line}`, boxShadow: "0 2px 8px rgba(0,0,0,.04)",
            alignItems: "center", cursor: "pointer", textAlign: "left", width: "100%",
          }}>
            <Avatar profile={other} size={48} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14.5, fontWeight: 800, color: C.ink }}>{other.name}{other.role === "buyer" ? " さん" : ""}</div>
              <div style={{ fontSize: 11.5, color: C.sub, marginTop: 2 }}>{other.tagline || other.area || "トークをはじめましょう"}</div>
            </div>
            <MessageCircle size={20} color={C.coral} />
          </button>
        );
      })}
    </div>
  );
}

/* ===== チャット ===== */
function Chat({ me, match, other, onBack }) {
  const [msgs, setMsgs] = useState(null);
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data } = await supabase.from("messages").select("*").eq("match_id", match.id).order("created_at");
      if (active) setMsgs(data || []);
    })();
    const ch = supabase.channel(`chat-${match.id}`)
      .on("postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `match_id=eq.${match.id}` },
        payload => setMsgs(m => (m || []).some(x => x.id === payload.new.id) ? m : [...(m || []), payload.new])
      ).subscribe();
    return () => { active = false; supabase.removeChannel(ch); };
  }, [match.id]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const send = async () => {
    const t = input.trim();
    if (!t) return;
    setInput("");
    const { data } = await supabase.from("messages")
      .insert({ match_id: match.id, sender_id: me.id, content: t }).select().single();
    if (data) setMsgs(m => (m || []).some(x => x.id === data.id) ? m : [...(m || []), data]);
  };

  return (
    <div style={{ height: "100dvh", maxWidth: 440, margin: "0 auto", display: "flex", flexDirection: "column", background: C.bg }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 14px 12px", borderBottom: `1px solid ${C.line}`, background: "#fff" }}>
        <button onClick={onBack} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: C.ink }}><ChevronLeft size={24} /></button>
        <Avatar profile={other} size={36} />
        <div style={{ fontSize: 14.5, fontWeight: 800 }}>{other.name}{other.role === "buyer" ? " さん" : ""}</div>
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: "14px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
        {msgs === null ? <Spinner /> : msgs.length === 0 ? (
          <div style={{ textAlign: "center", fontSize: 12.5, color: C.sub, padding: 30, lineHeight: 2 }}>
            マッチしました!🎉<br />最初のメッセージを送ってみましょう。
          </div>
        ) : msgs.map(m => {
          const mine = m.sender_id === me.id;
          return (
            <div key={m.id} style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start", gap: 7, alignItems: "flex-end" }}>
              {!mine && <Avatar profile={other} size={26} />}
              <div style={{
                maxWidth: "75%", padding: "10px 14px", fontSize: 13.5, lineHeight: 1.65,
                background: mine ? C.coral : "#fff", color: mine ? "#fff" : C.ink,
                borderRadius: mine ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                border: mine ? "none" : `1px solid ${C.line}`,
                whiteSpace: "pre-wrap", wordBreak: "break-word",
              }}>{m.content}</div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      <div style={{ display: "flex", gap: 8, padding: "10px 12px calc(12px + env(safe-area-inset-bottom))", borderTop: `1px solid ${C.line}`, background: "#fff" }}>
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && !e.nativeEvent.isComposing) send(); }}
          placeholder="メッセージを入力"
          style={{ flex: 1, padding: "11px 15px", borderRadius: 999, border: `1.5px solid ${C.line}`, background: C.bg, outline: "none", color: C.ink }} />
        <button onClick={send} style={{
          width: 44, height: 44, borderRadius: 99, border: "none", background: C.coral,
          display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0,
        }}><Send size={18} color="#fff" /></button>
      </div>
    </div>
  );
}

/* ===== マッチ演出 ===== */
function MatchCelebration({ company, onTalk, onClose }) {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 100, display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", padding: 28,
      background: "radial-gradient(120% 90% at 50% 0%, #2E2228 0%, #17121A 60%, #100C12 100%)",
    }}>
      <style>{`@keyframes pulseH{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}`}</style>
      <div style={{
        width: 110, height: 110, borderRadius: 99,
        background: "radial-gradient(circle at 35% 30%, #FF8A7A, #E8402E)",
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 0 70px rgba(240,88,74,.55)", animation: "pulseH 1.8s ease-in-out infinite",
      }}><Heart size={52} color="#fff" fill="#fff" /></div>
      <h2 style={{ color: "#fff", fontSize: 24, fontWeight: 900, margin: "28px 0 12px" }}>マッチしました!</h2>
      <p style={{ color: "rgba(255,255,255,.75)", fontSize: 14, lineHeight: 1.9, textAlign: "center" }}>
        {company.name}さんとマッチしました<br />トークを始めてみましょう。
      </p>
      <div style={{ width: "100%", maxWidth: 360, marginTop: 36, display: "flex", flexDirection: "column", gap: 12 }}>
        <Btn onClick={onTalk}>トークをはじめる</Btn>
        <button onClick={onClose} style={{
          padding: 14, borderRadius: 999, border: "1.5px solid rgba(255,255,255,.4)",
          background: "transparent", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer",
        }}>あとで見る</button>
      </div>
    </div>
  );
}

/* ===== マイページ ===== */
function MyPage({ me, onEdit }) {
  return (
    <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
      <h2 style={{ fontSize: 17, fontWeight: 800, textAlign: "center" }}>マイページ</h2>
      <div style={{ background: "#fff", borderRadius: 16, padding: 16, border: `1px solid ${C.line}` }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Avatar profile={me} size={54} />
          <div>
            <div style={{ fontSize: 16, fontWeight: 800 }}>{me.name}{me.role === "buyer" ? " さん" : ""}</div>
            <div style={{ fontSize: 11.5, color: C.sub, marginTop: 2 }}>{me.role === "buyer" ? "施主アカウント" : "住宅会社アカウント"}</div>
          </div>
        </div>
        {me.role === "buyer" ? (
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 6, fontSize: 12.5 }}>
            {me.area && <div>📍 {me.area}</div>}
            {me.budget && <div>💰 {me.budget}</div>}
            {!!(me.themes || []).length && (
              <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginTop: 3 }}>
                {me.themes.map(t => <span key={t} style={{ fontSize: 10.5, fontWeight: 700, color: C.coralDeep, background: C.coralSoft, padding: "3px 9px", borderRadius: 99 }}>{t}</span>)}
              </div>
            )}
          </div>
        ) : (
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 6, fontSize: 12.5 }}>
            {me.tagline && <div>✨ {me.tagline}</div>}
            {me.area && <div>📍 {me.area}</div>}
            {me.tsubo && <div>💰 坪単価 {me.tsubo}</div>}
          </div>
        )}
        {me.intro && <p style={{ marginTop: 10, fontSize: 12.5, color: C.sub, lineHeight: 1.7, background: C.bg, padding: "10px 12px", borderRadius: 11 }}>{me.intro}</p>}
      </div>
      <button onClick={onEdit} style={{
        display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
        padding: 13, borderRadius: 999, border: `1.5px solid ${C.coral}`, background: "#fff",
        color: C.coral, fontSize: 13.5, fontWeight: 800, cursor: "pointer",
      }}><Pencil size={14} />プロフィールを編集</button>
      <button onClick={() => supabase.auth.signOut()} style={{
        display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
        padding: 13, borderRadius: 999, border: `1.5px solid ${C.line}`, background: "#fff",
        color: C.sub, fontSize: 13.5, fontWeight: 700, cursor: "pointer",
      }}><LogOut size={14} />ログアウト</button>
    </div>
  );
}

/* ===== ルート ===== */
export default function App() {
  const [session, setSession] = useState(undefined); // undefined=確認中
  const [profile, setProfile] = useState(null);
  const [tab, setTab] = useState("main");
  const [editing, setEditing] = useState(false);
  const [chat, setChat] = useState(null);          // {match, other}
  const [celebration, setCelebration] = useState(null); // {company, match}

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s ?? null);
      if (!s) { setProfile(null); setChat(null); setTab("main"); }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    supabase.from("profiles").select("*").eq("id", session.user.id).single()
      .then(({ data }) => setProfile(data ?? false));
  }, [session]);

  if (session === undefined) return <Spinner />;
  if (!session) return <AuthScreen />;
  if (profile === null) return <Spinner />;
  if (profile === false) return (
    <div style={{ padding: 40, textAlign: "center", fontSize: 13, color: C.sub }}>
      プロフィールの読み込みに失敗しました。<br />再度ログインしてください。
      <div style={{ marginTop: 16 }}><Btn onClick={() => supabase.auth.signOut()}>ログアウト</Btn></div>
    </div>
  );

  const refresh = async () => {
    const { data } = await supabase.from("profiles").select("*").eq("id", profile.id).single();
    setProfile(data);
    setEditing(false);
  };

  // 初回セットアップ or 編集
  const needsBuyerSetup = profile.role === "buyer" && (!(profile.themes || []).length || editing);
  const needsCompanySetup = profile.role === "company" && (!profile.tagline || editing);
  if (needsBuyerSetup) return <Onboarding profile={profile} onDone={refresh} />;
  if (needsCompanySetup) return <CompanySetup profile={profile} onDone={refresh} />;

  if (chat) return <Chat me={profile} match={chat.match} other={chat.other} onBack={() => setChat(null)} />;

  const openChatFromCelebration = () => {
    const c = celebration;
    setCelebration(null);
    setChat({ match: c.match, other: c.company });
  };

  const tabs = profile.role === "buyer"
    ? [["main", "いいね", Heart], ["matches", "マッチ", MessageCircle], ["my", "マイページ", User]]
    : [["main", "さがす", Search], ["matches", "マッチ", MessageCircle], ["my", "マイページ", User]];

  return (
    <div style={{ height: "100dvh", maxWidth: 440, margin: "0 auto", display: "flex", flexDirection: "column", background: C.bg }}>
      <div style={{ padding: "14px 16px 4px" }}><Logo size={15} /></div>
      <div style={{ flex: 1, overflow: "auto" }}>
        {tab === "main" && profile.role === "buyer" && (
          <BuyerLikes me={profile} onMatched={(company, match) => setCelebration({ company, match })} />
        )}
        {tab === "main" && profile.role === "company" && <CompanyBrowse me={profile} />}
        {tab === "matches" && <MatchList me={profile} onOpenChat={(match, other) => setChat({ match, other })} />}
        {tab === "my" && <MyPage me={profile} onEdit={() => setEditing(true)} />}
      </div>
      <div style={{ display: "flex", borderTop: `1px solid ${C.line}`, background: "#fff", padding: "8px 6px calc(10px + env(safe-area-inset-bottom))" }}>
        {tabs.map(([id, label, Icon]) => {
          const active = tab === id;
          return (
            <button key={id} onClick={() => setTab(id)} style={{
              flex: 1, background: "none", border: "none", cursor: "pointer",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
              color: active ? C.coral : "#B9ADA7",
            }}>
              <Icon size={22} strokeWidth={active ? 2.4 : 1.8} fill={active && Icon === Heart ? C.coral : "none"} />
              <span style={{ fontSize: 10, fontWeight: active ? 800 : 500 }}>{label}</span>
            </button>
          );
        })}
      </div>
      {celebration && (
        <MatchCelebration company={celebration.company} onTalk={openChatFromCelebration} onClose={() => setCelebration(null)} />
      )}
    </div>
  );
}
