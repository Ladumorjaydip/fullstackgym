import React, { useState, useEffect, useRef } from 'react';

function parseMarkdown(text) {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/\*\*(.*?)\*\*/g).map((p, j) =>
      j % 2 === 1 ? <strong key={j}>{p}</strong> : p
    );
    if (/^[-•]\s/.test(line)) return <div key={i} style={{ display:'flex', gap:'0.5rem', marginBottom:'0.2rem' }}><span style={{ color:'#10b981', flexShrink:0 }}>▸</span><span>{parts.slice(1)}</span></div>;
    if (/^\d+\.\s/.test(line)) { const n = line.match(/^(\d+)\./)[1]; return <div key={i} style={{ display:'flex', gap:'0.5rem', marginBottom:'0.2rem' }}><span style={{ color:'#10b981', fontWeight:700, flexShrink:0, minWidth:'1.2rem' }}>{n}.</span><span>{parts.slice(1)}</span></div>; }
    if (/^#+\s/.test(line)) return <div key={i} style={{ fontWeight:800, fontSize:'0.9rem', color:'#10b981', margin:'0.5rem 0 0.2rem' }}>{line.replace(/^#+\s/,'')}</div>;
    if (line.trim() === '') return <div key={i} style={{ height:'0.4rem' }} />;
    return <div key={i} style={{ marginBottom:'0.1rem' }}>{parts}</div>;
  });
}

const QUICK = [
  { label:'💪 Chest Workout',    msg:'Give me a complete chest workout plan with sets and reps' },
  { label:'🏃 Weight Loss Plan', msg:'Create a weekly workout plan for weight loss' },
  { label:'🥗 Pre-workout Meal', msg:'What should I eat 1 hour before a workout?' },
  { label:'💤 Recovery Tips',    msg:'How do I recover faster after an intense workout?' },
  { label:'🦵 Leg Day Plan',     msg:'Give me a leg day workout routine' },
  { label:'📈 Gain Weight',      msg:'How do I gain muscle weight with a clean bulk diet?' },
];

function TypingDots() {
  return (
    <div style={{ display:'flex', gap:4, alignItems:'center', padding:'2px 0' }}>
      {[0,1,2].map(i => <div key={i} style={{ width:6, height:6, borderRadius:'50%', background:'#10b981', animation:'fdot 1.2s infinite', animationDelay:`${i*0.2}s` }} />)}
      <style>{`@keyframes fdot{0%,60%,100%{transform:translateY(0);opacity:0.4}30%{transform:translateY(-5px);opacity:1}}`}</style>
    </div>
  );
}

export default function FitBot() {
  const [open, setOpen]   = useState(false);
  const [input, setInput] = useState('');
  const [msgs, setMsgs]   = useState([{ role:'bot', text:"💪 Hey! I'm **FitBot**, your personal fitness & wellness assistant!\n\nI can help you with:\n- Pre-workout plans & routines\n- Exercise form & explanations\n- Meal timing & nutrition tips\n- Weight gain or weight loss strategies\n\nWhat's your fitness goal today? 🔥" }]);
  const [busy, setBusy]   = useState(false);
  const [hist, setHist]   = useState([]);
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  const user = (() => { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } })();

  // Build user profile from stored user data
  const userProfile = user ? { name: user.name, goal: 'general fitness' } : {};

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior:'smooth' });
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [msgs, open]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg || busy) return;
    setInput('');
    setMsgs(p => [...p, { role:'user', text:msg }]);
    setBusy(true);
    try {
      const r = await fetch('/api/chat/fitbot', {
        method:'POST',
        headers:{ 'Content-Type':'application/json', ...(user?.token ? { 'Authorization':`Bearer ${user.token}` } : {}) },
        body: JSON.stringify({ message:msg, history:hist, userProfile }),
      });
      const d = await r.json();
      const reply = d.reply || 'Sorry, I could not get a response.';
      setMsgs(p => [...p, { role:'bot', text:reply }]);
      setHist(p => [...p, { role:'user', text:msg }, { role:'bot', text:reply }]);
    } catch { setMsgs(p => [...p, { role:'bot', text:'⚠️ Network error. Make sure the backend is running!' }]); }
    finally { setBusy(false); }
  };

  const onKey = (e) => { if (e.key==='Enter' && !e.shiftKey) { e.preventDefault(); send(); } };

  return (
    <>
      {/* Floating Button */}
      <button id="fitbot-toggle" onClick={()=>setOpen(p=>!p)} title="FitBot — Your Fitness AI"
        style={{ position:'fixed', bottom:'2rem', left:'2rem', zIndex:9998, width:58, height:58, borderRadius:'50%', border:'none', cursor:'pointer', background:'linear-gradient(135deg,#10b981,#059669)', boxShadow:'0 4px 20px rgba(16,185,129,0.45)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.5rem', transition:'transform 0.3s cubic-bezier(0.34,1.56,0.64,1)', transform: open?'scale(0.9) rotate(15deg)':'scale(1)' }}>
        {open ? '✕' : '🤖'}
      </button>

      {/* Chat Window */}
      <div style={{ position:'fixed', bottom:'6.5rem', left:'2rem', zIndex:9997, width:375, height:560, background:'var(--bg-card,#13131f)', border:'1px solid rgba(16,185,129,0.22)', borderRadius:'1.5rem', boxShadow:'0 24px 64px rgba(0,0,0,0.5)', display:'flex', flexDirection:'column', overflow:'hidden', backdropFilter:'blur(20px)', transition:'all 0.3s cubic-bezier(0.34,1.56,0.64,1)', transform: open?'translateY(0) scale(1)':'translateY(20px) scale(0.95)', opacity: open?1:0, pointerEvents: open?'all':'none' }}>

        {/* Header */}
        <div style={{ padding:'1rem 1.25rem', background:'linear-gradient(135deg,rgba(16,185,129,0.12),rgba(5,150,105,0.06))', borderBottom:'1px solid rgba(16,185,129,0.12)', display:'flex', alignItems:'center', gap:'0.75rem', flexShrink:0 }}>
          <div style={{ width:38, height:38, borderRadius:'0.65rem', background:'linear-gradient(135deg,#10b981,#059669)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1rem', flexShrink:0, boxShadow:'0 4px 12px rgba(16,185,129,0.3)' }}>🤖</div>
          <div style={{ flex:1 }}>
            <p style={{ margin:0, fontWeight:800, fontSize:'0.875rem', color:'var(--text-primary,#fff)' }}>FitBot AI</p>
            <p style={{ margin:0, fontSize:'0.62rem', color:'#10b981', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.1em' }}>● Fitness & Wellness Expert</p>
          </div>
          {user && <div style={{ padding:'0.2rem 0.5rem', borderRadius:999, background:'rgba(16,185,129,0.15)', border:'1px solid rgba(16,185,129,0.25)', fontSize:'0.6rem', fontWeight:700, color:'#10b981', textTransform:'uppercase' }}>{user.name?.split(' ')[0]}</div>}
          <button onClick={()=>setOpen(false)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-muted,#888)', fontSize:'1rem', lineHeight:1 }}>✕</button>
        </div>

        {/* Quick chips */}
        <div style={{ padding:'0.6rem 1rem 0.4rem', display:'flex', gap:'0.4rem', overflowX:'auto', flexShrink:0, scrollbarWidth:'none' }}>
          {QUICK.map((q,i) => (
            <button key={i} onClick={()=>send(q.msg)}
              style={{ flexShrink:0, padding:'0.3rem 0.7rem', borderRadius:999, background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.2)', color:'#10b981', fontSize:'0.7rem', fontWeight:700, cursor:'pointer', whiteSpace:'nowrap', transition:'background 0.2s' }}
              onMouseEnter={e=>e.currentTarget.style.background='rgba(16,185,129,0.22)'} onMouseLeave={e=>e.currentTarget.style.background='rgba(16,185,129,0.1)'}>
              {q.label}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div style={{ flex:1, overflowY:'auto', padding:'0.6rem 1rem', display:'flex', flexDirection:'column', gap:'0.65rem', scrollbarWidth:'thin' }}>
          {msgs.map((m,i) => (
            <div key={i} style={{ display:'flex', justifyContent: m.role==='user'?'flex-end':'flex-start', gap:'0.5rem', alignItems:'flex-end' }}>
              {m.role==='bot' && <div style={{ width:26, height:26, borderRadius:'0.5rem', background:'linear-gradient(135deg,#10b981,#059669)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.7rem', flexShrink:0 }}>🤖</div>}
              <div style={{ maxWidth:'83%', padding:'0.65rem 0.85rem', borderRadius: m.role==='user'?'1.1rem 1.1rem 0.25rem 1.1rem':'1.1rem 1.1rem 1.1rem 0.25rem', background: m.role==='user'?'linear-gradient(135deg,#10b981,#059669)':'var(--bg-elevated,#1a1a2e)', color: m.role==='user'?'#fff':'var(--text-primary,#eee)', fontSize:'0.78rem', lineHeight:1.6, fontWeight: m.role==='user'?700:400, border: m.role==='bot'?'1px solid var(--border,rgba(255,255,255,0.07))':'none', boxShadow: m.role==='user'?'0 4px 12px rgba(16,185,129,0.25)':'0 2px 8px rgba(0,0,0,0.15)' }}>
                {m.role==='bot' ? parseMarkdown(m.text) : m.text}
              </div>
            </div>
          ))}
          {busy && (
            <div style={{ display:'flex', gap:'0.5rem', alignItems:'flex-end' }}>
              <div style={{ width:26, height:26, borderRadius:'0.5rem', background:'linear-gradient(135deg,#10b981,#059669)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.7rem' }}>🤖</div>
              <div style={{ padding:'0.65rem 0.85rem', borderRadius:'1.1rem 1.1rem 1.1rem 0.25rem', background:'var(--bg-elevated,#1a1a2e)', border:'1px solid var(--border,rgba(255,255,255,0.07))' }}><TypingDots /></div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ padding:'0.65rem 1rem', borderTop:'1px solid rgba(16,185,129,0.1)', display:'flex', gap:'0.5rem', flexShrink:0 }}>
          <textarea ref={inputRef} value={input} onChange={e=>setInput(e.target.value)} onKeyDown={onKey} placeholder="Ask about workouts, nutrition, weight loss..." rows={1}
            style={{ flex:1, resize:'none', background:'var(--bg-elevated,#1a1a2e)', border:'1px solid rgba(16,185,129,0.18)', borderRadius:'0.8rem', color:'var(--text-primary,#fff)', padding:'0.55rem 0.85rem', fontSize:'0.78rem', fontFamily:'inherit', outline:'none', lineHeight:1.5, maxHeight:80, overflowY:'auto', transition:'border-color 0.2s' }}
            onFocus={e=>e.target.style.borderColor='rgba(16,185,129,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(16,185,129,0.18)'}
          />
          <button onClick={()=>send()} disabled={busy||!input.trim()}
            style={{ width:38, height:38, borderRadius:'0.8rem', border:'none', cursor: busy||!input.trim()?'not-allowed':'pointer', background: busy||!input.trim()?'rgba(16,185,129,0.15)':'linear-gradient(135deg,#10b981,#059669)', color: busy||!input.trim()?'rgba(16,185,129,0.35)':'#fff', fontSize:'0.9rem', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.2s', alignSelf:'flex-end', flexShrink:0 }}>
            ➤
          </button>
        </div>
      </div>
    </>
  );
}
