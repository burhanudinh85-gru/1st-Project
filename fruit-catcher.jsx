import { useState, useEffect, useRef, useCallback } from "react";

const FRUITS = [
  { emoji: "🍎", name: "Apple", catch: true, points: 10 },
  { emoji: "🍊", name: "Orange", catch: true, points: 10 },
  { emoji: "🍋", name: "Lemon", catch: true, points: 15 },
  { emoji: "🍇", name: "Grapes", catch: true, points: 20 },
  { emoji: "🍓", name: "Strawberry", catch: true, points: 25 },
  { emoji: "🍑", name: "Peach", catch: true, points: 15 },
  { emoji: "🫐", name: "Blueberry", catch: true, points: 20 },
  { emoji: "🍉", name: "Watermelon", catch: true, points: 30 },
  { emoji: "🍄", name: "Mushroom", catch: false, points: -20 },
  { emoji: "💀", name: "Skull", catch: false, points: -30 },
  { emoji: "🌵", name: "Cactus", catch: false, points: -25 },
  { emoji: "🔥", name: "Fire", catch: false, points: -20 },
];

const PANDA_WIDTH = 80;
const GAME_WIDTH = 480;
const GAME_HEIGHT = 600;
const FRUIT_SIZE = 40;
let idCounter = 0;

function createAudio() {
  let ctx = null;
  const get = () => { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); return ctx; };
  const play = (fn) => { try { fn(get()); } catch (e) {} };
  const beep = (freq, type, duration, vol, delay, c) => {
    const o = c.createOscillator(), g = c.createGain();
    o.connect(g); g.connect(c.destination);
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, c.currentTime + delay);
    g.gain.linearRampToValueAtTime(vol, c.currentTime + delay + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + duration);
    o.start(c.currentTime + delay); o.stop(c.currentTime + delay + duration + 0.05);
  };
  return {
    catchFruit: () => play(c => { beep(520,"sine",0.08,0.3,0,c); beep(780,"sine",0.1,0.2,0.06,c); }),
    combo: (n) => play(c => { const f=[440,550,660,880,1100][Math.min(n-2,4)]; beep(f,"triangle",0.15,0.35,0,c); beep(f*1.5,"sine",0.12,0.2,0.08,c); }),
    badFruit: () => play(c => { const o=c.createOscillator(),g=c.createGain(); o.connect(g); g.connect(c.destination); o.type="sawtooth"; o.frequency.setValueAtTime(300,c.currentTime); o.frequency.exponentialRampToValueAtTime(80,c.currentTime+0.25); g.gain.setValueAtTime(0.35,c.currentTime); g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+0.25); o.start(c.currentTime); o.stop(c.currentTime+0.3); }),
    gameOver: () => play(c => { [300,250,200,150].forEach((f,i) => beep(f,"sawtooth",0.2,0.25,i*0.15,c)); }),
    levelUp: () => play(c => { [523,659,784,1047].forEach((f,i) => beep(f,"triangle",0.12,0.3,i*0.1,c)); }),
  };
}
const audio = createAudio();

function Panda({ isHappy, isOuch, width = 80 }) {
  return (
    <svg width={width} height={width*1.1} viewBox="0 0 80 88" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="40" cy="62" rx="28" ry="22" fill="white" stroke="#222" strokeWidth="2"/>
      {isHappy ? (<><ellipse cx="13" cy="52" rx="9" ry="6" fill="#222" transform="rotate(-40 13 52)"/><ellipse cx="67" cy="52" rx="9" ry="6" fill="#222" transform="rotate(40 67 52)"/></>) : isOuch ? (<><ellipse cx="11" cy="60" rx="9" ry="6" fill="#222" transform="rotate(20 11 60)"/><ellipse cx="69" cy="60" rx="9" ry="6" fill="#222" transform="rotate(-20 69 60)"/></>) : (<><ellipse cx="13" cy="60" rx="9" ry="6" fill="#222" transform="rotate(-15 13 60)"/><ellipse cx="67" cy="60" rx="9" ry="6" fill="#222" transform="rotate(15 67 60)"/></>)}
      <ellipse cx="28" cy="80" rx="10" ry="7" fill="#222"/>
      <ellipse cx="52" cy="80" rx="10" ry="7" fill="#222"/>
      <ellipse cx="40" cy="32" rx="24" ry="22" fill="white" stroke="#222" strokeWidth="2"/>
      <ellipse cx="18" cy="13" rx="9" ry="9" fill="#222"/>
      <ellipse cx="62" cy="13" rx="9" ry="9" fill="#222"/>
      <ellipse cx="18" cy="13" rx="5" ry="5" fill="#555"/>
      <ellipse cx="62" cy="13" rx="5" ry="5" fill="#555"/>
      <ellipse cx="28" cy="30" rx="9" ry="8" fill="#222"/>
      <ellipse cx="52" cy="30" rx="9" ry="8" fill="#222"/>
      {isOuch ? (<><text x="22" y="34" fontSize="10" fill="white">x</text><text x="46" y="34" fontSize="10" fill="white">x</text></>) : (<><ellipse cx="28" cy="30" rx="4.5" ry="5" fill="white"/><ellipse cx="52" cy="30" rx="4.5" ry="5" fill="white"/><ellipse cx={isHappy?29:28} cy="31" rx="2.5" ry="3" fill="#111"/><ellipse cx={isHappy?53:52} cy="31" rx="2.5" ry="3" fill="#111"/><ellipse cx="30" cy="29" rx="1" ry="1" fill="white"/><ellipse cx="54" cy="29" rx="1" ry="1" fill="white"/></>)}
      <ellipse cx="40" cy="38" rx="5" ry="3.5" fill="#ffb7c5"/>
      <ellipse cx="40" cy="37" rx="3" ry="2" fill="#ff8fab"/>
      {isHappy ? <path d="M33 42 Q40 50 47 42" stroke="#555" strokeWidth="1.8" fill="none" strokeLinecap="round"/> : isOuch ? <path d="M33 46 Q40 42 47 46" stroke="#555" strokeWidth="1.8" fill="none" strokeLinecap="round"/> : <path d="M35 43 Q40 47 45 43" stroke="#555" strokeWidth="1.8" fill="none" strokeLinecap="round"/>}
      <ellipse cx="40" cy="62" rx="12" ry="10" fill="#f0f0f0"/>
    </svg>
  );
}

export default function FruitCatcher() {
  const [phase, setPhase] = useState("menu");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [pandaX, setPandaX] = useState(GAME_WIDTH/2 - PANDA_WIDTH/2);
  const [fallingItems, setFallingItems] = useState([]);
  const [particles, setParticles] = useState([]);
  const [combo, setCombo] = useState(0);
  const [popups, setPopups] = useState([]);
  const [pandaMood, setPandaMood] = useState("normal");
  const [muted, setMuted] = useState(false);

  const pandaXRef = useRef(pandaX);
  const livesRef = useRef(3);
  const comboRef = useRef(0);
  const levelRef = useRef(1);
  const gameAreaRef = useRef(null);
  const animFrameRef = useRef(null);
  const lastSpawnRef = useRef(0);
  const gameActiveRef = useRef(false);
  const keysRef = useRef({ left: false, right: false });
  const mutedRef = useRef(false);

  useEffect(() => { pandaXRef.current = pandaX; }, [pandaX]);
  useEffect(() => { mutedRef.current = muted; }, [muted]);

  const playSound = useCallback((fn) => { if (!mutedRef.current) fn(); }, []);

  const setMoodFor = (mood, ms = 400) => {
    setPandaMood(mood);
    setTimeout(() => setPandaMood("normal"), ms);
  };

  const spawnFruit = useCallback((timestamp) => {
    const lv = levelRef.current;
    if (timestamp - lastSpawnRef.current < Math.max(600, 1400 - lv * 80)) return null;
    lastSpawnRef.current = timestamp;
    const isBad = Math.random() < Math.min(0.25 + lv * 0.03, 0.45);
    const pool = isBad ? FRUITS.filter(f => !f.catch) : FRUITS.filter(f => f.catch);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    return { id: ++idCounter, x: Math.random()*(GAME_WIDTH-FRUIT_SIZE), y: -FRUIT_SIZE, speed: 1.8+lv*0.3+Math.random()*1.2, fruit: chosen, wobble: Math.random()*Math.PI*2, wobbleSpeed: 0.02+Math.random()*0.03, scale: 0.8+Math.random()*0.5 };
  }, []);

  const addPopup = (text, x, y, color) => {
    const id = ++idCounter;
    setPopups(p => [...p, { id, text, x, y, color }]);
    setTimeout(() => setPopups(p => p.filter(pp => pp.id !== id)), 900);
  };

  const addParticles = (x, y, color) => {
    const newP = Array.from({ length: 10 }, () => ({ id: ++idCounter, x, y, color }));
    setParticles(p => [...p, ...newP]);
    setTimeout(() => setParticles(p => p.filter(pp => !newP.find(n => n.id === pp.id))), 700);
  };

  const gameLoop = useCallback((timestamp) => {
    if (!gameActiveRef.current) return;

    setScore(s => {
      const lv = Math.floor(s / 200) + 1;
      if (lv !== levelRef.current) { levelRef.current = lv; setLevel(lv); playSound(() => audio.levelUp()); }
      return s;
    });

    setPandaX(prev => {
      let next = prev;
      if (keysRef.current.left) next -= 5;
      if (keysRef.current.right) next += 5;
      next = Math.max(0, Math.min(GAME_WIDTH - PANDA_WIDTH, next));
      pandaXRef.current = next;
      return next;
    });

    const newFruit = spawnFruit(timestamp);

    setFallingItems(items => {
      let updated = items.map(item => ({ ...item, y: item.y + item.speed, wobble: item.wobble + item.wobbleSpeed }));
      if (newFruit) updated = [...updated, newFruit];
      const px = pandaXRef.current;
      const catchTop = GAME_HEIGHT - 78;
      const catchBot = GAME_HEIGHT - 40;
      const remaining = [];
      for (const item of updated) {
        const cx = item.x + FRUIT_SIZE/2, cy = item.y + FRUIT_SIZE;
        const inPanda = cy >= catchTop && cy <= catchBot+20 && cx >= px+4 && cx <= px+PANDA_WIDTH-4;
        if (inPanda) {
          const pts = item.fruit.points;
          const newCombo = item.fruit.catch ? comboRef.current + 1 : 0;
          comboRef.current = newCombo;
          const bonus = item.fruit.catch && newCombo > 1 ? Math.floor(newCombo*0.5)*5 : 0;
          setScore(s => Math.max(0, s + pts + bonus));
          setCombo(newCombo);
          if (!item.fruit.catch) {
            setLives(l => { const nl = l-1; livesRef.current = nl; if (nl<=0) { gameActiveRef.current = false; playSound(() => audio.gameOver()); setTimeout(() => setPhase("gameover"), 200); } return nl; });
            setMoodFor("ouch", 600); addParticles(cx, catchTop, "#ff4444");
            addPopup(pts.toString(), cx, catchTop-20, "#ff6666");
            playSound(() => audio.badFruit());
          } else {
            setMoodFor("happy", 350); addParticles(cx, catchTop, "#ffdd44");
            addPopup(bonus > 0 ? `+${pts+bonus} x${newCombo}` : `+${pts}`, cx, catchTop-20, "#aaff66");
            if (newCombo > 1) playSound(() => audio.combo(newCombo)); else playSound(() => audio.catchFruit());
          }
        } else if (item.y > GAME_HEIGHT) {
          if (item.fruit.catch) { comboRef.current = 0; setCombo(0); }
        } else { remaining.push(item); }
      }
      return remaining;
    });

    animFrameRef.current = requestAnimationFrame(gameLoop);
  }, [spawnFruit, playSound]);

  const startGame = () => {
    idCounter = 0;
    setScore(0); setLives(3); setLevel(1); setCombo(0);
    setFallingItems([]); setParticles([]); setPopups([]);
    setPandaMood("normal");
    setPandaX(GAME_WIDTH/2 - PANDA_WIDTH/2);
    pandaXRef.current = GAME_WIDTH/2 - PANDA_WIDTH/2;
    livesRef.current = 3; comboRef.current = 0; levelRef.current = 1;
    lastSpawnRef.current = 0; gameActiveRef.current = true;
    setPhase("playing");
  };

  useEffect(() => {
    if (phase === "playing") animFrameRef.current = requestAnimationFrame(gameLoop);
    return () => { if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current); };
  }, [phase, gameLoop]);

  useEffect(() => {
    const down = (e) => { if (e.key==="ArrowLeft") keysRef.current.left=true; if (e.key==="ArrowRight") keysRef.current.right=true; };
    const up = (e) => { if (e.key==="ArrowLeft") keysRef.current.left=false; if (e.key==="ArrowRight") keysRef.current.right=false; };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);

  const handlePointerMove = (e) => {
    if (phase !== "playing") return;
    const rect = gameAreaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const newX = Math.max(0, Math.min(GAME_WIDTH-PANDA_WIDTH, clientX-rect.left-PANDA_WIDTH/2));
    setPandaX(newX); pandaXRef.current = newX;
  };

  const heartDisplay = Array.from({length:3},(_,i) => i<lives?"❤️":"🖤").join(" ");

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#0f4c2a,#1a6b3c,#0d3320)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", fontFamily:"'Nunito','Segoe UI',sans-serif", userSelect:"none", padding:"10px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@700;900&display=swap');
        @keyframes floatIn{from{opacity:0;transform:translateY(-20px) scale(0.8)}to{opacity:1;transform:translateY(0) scale(1)}}
        @keyframes fadeUp{0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-55px)}}
        @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
        @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
        @keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
        @keyframes twinkle{0%,100%{opacity:0.4}50%{opacity:0.8}}
        .gbtn{padding:14px 40px;font-size:20px;font-family:'Nunito',sans-serif;font-weight:900;border:none;border-radius:50px;cursor:pointer;transition:transform 0.15s,box-shadow 0.15s;box-shadow:0 6px 20px rgba(0,0,0,0.3);}
        .gbtn:hover{transform:scale(1.07)}.gbtn:active{transform:scale(0.97)}
      `}</style>

      {phase === "menu" && (
        <div style={{textAlign:"center",animation:"floatIn 0.5s ease",maxWidth:460}}>
          <div style={{animation:"bounce 1.5s infinite",display:"inline-block"}}><Panda isHappy width={110}/></div>
          <h1 style={{color:"#fff",fontSize:46,margin:"8px 0 4px",fontWeight:900,textShadow:"0 4px 20px rgba(0,200,100,0.4)"}}>🐼 Panda Catcher</h1>
          <p style={{color:"#a8ffcc",fontSize:17,marginBottom:28}}>Help the panda catch yummy fruits!</p>
          <div style={{background:"rgba(0,0,0,0.25)",borderRadius:20,padding:"18px 28px",marginBottom:28,color:"#fff"}}>
            <div style={{fontSize:15,lineHeight:2.4}}>
              <div>🍎🍊🍋🍇🍓🍑🫐🍉 — <span style={{color:"#aaff66"}}>CATCH for points!</span></div>
              <div>🍄💀🌵🔥 — <span style={{color:"#ff8888"}}>DODGE or lose a life!</span></div>
              <div style={{color:"#ffd700",marginTop:4}}>🔥 Combos give bonus points!</div>
            </div>
          </div>
          <div style={{color:"rgba(255,255,255,0.5)",fontSize:13,marginBottom:22}}>← → Arrow Keys | Mouse / Touch</div>
          <button className="gbtn" onClick={startGame} style={{background:"linear-gradient(135deg,#56ab2f,#a8e063)",color:"#1a3a00"}}>🎮 Let's Go!</button>
        </div>
      )}

      {(phase === "playing" || phase === "gameover") && (
        <div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",width:GAME_WIDTH,marginBottom:8,color:"#fff"}}>
            <div style={{fontSize:22}}>{heartDisplay}</div>
            <div style={{fontSize:30,fontWeight:900,color:"#ffd700",animation:"pulse 1.2s infinite"}}>{score}</div>
            <div style={{display:"flex",gap:10,alignItems:"center"}}>
              <span style={{fontSize:14,color:"#a8ffcc"}}>Lv.{level}</span>
              <button onClick={()=>setMuted(m=>!m)} style={{background:"rgba(255,255,255,0.15)",border:"none",borderRadius:8,color:"#fff",fontSize:18,cursor:"pointer",padding:"2px 8px"}}>{muted?"🔇":"🔊"}</button>
            </div>
          </div>
          {combo > 1 && <div style={{textAlign:"center",color:"#ff9900",fontSize:18,marginBottom:4,fontWeight:900,animation:"pulse 0.5s infinite"}}>🔥 x{combo} COMBO!</div>}

          <div ref={gameAreaRef} onMouseMove={handlePointerMove} onTouchMove={handlePointerMove}
            style={{position:"relative",width:GAME_WIDTH,height:GAME_HEIGHT,background:"linear-gradient(180deg,#87ceeb 0%,#c8eeff 45%,#90ee90 72%,#228b22 100%)",borderRadius:20,overflow:"hidden",border:"3px solid rgba(255,255,255,0.35)",boxShadow:"0 0 50px rgba(0,150,50,0.4)",cursor:"none"}}>

            {[{x:30,y:30,s:1},{x:200,y:55,s:0.7},{x:350,y:18,s:0.9},{x:130,y:95,s:0.6},{x:410,y:75,s:0.75}].map((c,i)=>(
              <div key={i} style={{position:"absolute",left:c.x,top:c.y,fontSize:36*c.s,opacity:0.55,animation:`twinkle ${3+i*0.7}s infinite`}}>☁️</div>
            ))}

            <div style={{position:"absolute",bottom:0,left:0,right:0,height:36,background:"linear-gradient(180deg,#4caf50,#2e7d32)",borderTop:"3px solid #81c784"}}>
              {[...Array(12)].map((_,i)=><div key={i} style={{position:"absolute",left:`${i*9+2}%`,bottom:28,fontSize:16,opacity:0.7}}>🌿</div>)}
            </div>

            {fallingItems.map(item=>(
              <div key={item.id} style={{position:"absolute",left:item.x+Math.sin(item.wobble)*8,top:item.y,fontSize:FRUIT_SIZE*item.scale,lineHeight:1,filter:item.fruit.catch?"drop-shadow(0 3px 6px rgba(0,0,0,0.25))":"drop-shadow(0 0 10px rgba(255,50,50,0.9))",transform:`rotate(${Math.sin(item.wobble)*18}deg)`,zIndex:10}}>
                {item.fruit.emoji}
              </div>
            ))}

            {particles.map(p=>(
              <div key={p.id} style={{position:"absolute",left:p.x,top:p.y,width:9,height:9,borderRadius:"50%",background:p.color,pointerEvents:"none",animation:"fadeUp 0.7s forwards",zIndex:20}}/>
            ))}

            {popups.map(p=>(
              <div key={p.id} style={{position:"absolute",left:p.x-36,top:p.y,color:p.color,fontSize:22,fontWeight:900,pointerEvents:"none",animation:"fadeUp 0.9s forwards",zIndex:30,textShadow:"0 2px 8px rgba(0,0,0,0.7)",whiteSpace:"nowrap"}}>{p.text}</div>
            ))}

            <div style={{position:"absolute",left:pandaX,bottom:28,width:PANDA_WIDTH,zIndex:15,animation:pandaMood==="ouch"?"shake 0.3s":pandaMood==="happy"?"bounce 0.3s":"none"}}>
              <Panda isHappy={pandaMood==="happy"} isOuch={pandaMood==="ouch"} width={PANDA_WIDTH}/>
            </div>

            {phase === "gameover" && (
              <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.72)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",animation:"floatIn 0.4s ease",zIndex:50}}>
                <div style={{animation:"bounce 1s infinite"}}><Panda isOuch width={90}/></div>
                <div style={{color:"#fff",fontSize:38,fontWeight:900,marginTop:10}}>Game Over!</div>
                <div style={{color:"#ffd700",fontSize:30,marginBottom:28,fontWeight:900}}>Score: {score}</div>
                <button className="gbtn" onClick={startGame} style={{background:"linear-gradient(135deg,#56ab2f,#a8e063)",color:"#1a3a00"}}>🔄 Play Again</button>
                <button className="gbtn" onClick={()=>setPhase("menu")} style={{background:"rgba(255,255,255,0.12)",color:"#fff",marginTop:12,fontSize:16}}>🏠 Menu</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
