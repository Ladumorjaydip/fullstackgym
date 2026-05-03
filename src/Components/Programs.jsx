import React from 'react';
import pro1 from "../images/pro1.jpg";
import pro2 from "../images/pro2.webp";
import pro3 from "../images/pro3.jpg";

const Programs = () => {
  const programs = [
    { name: "Flexibility & Dance", img: pro1, desc: "Enhance your movement and express yourself.", videoUrl: "https://www.youtube.com/watch?v=eaRQF-7Troc" },
    { name: "High Intensity Cardio", img: pro2, desc: "Burn calories and boost your heart health.", videoUrl: "https://www.youtube.com/watch?v=v7AYKMP6rOE" },
    { name: "Heavy Strength Training", img: pro3, desc: "Build muscle mass and pure raw power.", videoUrl: "https://www.youtube.com/watch?v=U9O8G5_Y6Z0" },
  ];

  return (
    <section style={{ padding: '6rem 3rem', background: 'var(--bg-base)' }} id="program">
      <div className="flex justify-between items-end mb-16">
        <div>
          <h2 style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--amber)', textTransform: 'uppercase', letterSpacing: '0.25em', marginBottom: '0.75rem' }}>What We Offer</h2>
          <h1 style={{ fontSize: 'clamp(2rem,5vw,3.5rem)', fontWeight: 900, color: 'var(--text-primary)', margin: 0 }}>OUR <span style={{ color: 'var(--amber)' }}>PROGRAMS</span></h1>
        </div>
        <button style={{ color: 'var(--text-muted)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
        >
          View All Programs ↗
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {programs.map((pro, index) => (
          <div key={index} className="glass group rounded-[2.5rem] overflow-hidden p-4 transition-all hover:bg-white/5">
            <div className="relative rounded-[2rem] overflow-hidden aspect-video mb-6">
              <img src={pro.img} alt={pro.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors"></div>
            </div>
            <div className="px-4 pb-4">
              <h3 className="text-2xl font-bold text-white mb-2">{pro.name}</h3>
              <p className="text-slate-400 mb-6">{pro.desc}</p>
              <button
                onClick={() => window.open(pro.videoUrl, "_blank")}
                className="w-full py-3 rounded-2xl border border-slate-700 text-white font-bold group-hover:bg-white group-hover:text-black transition-all"
              >
                Watch Demo 🎥
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Programs;