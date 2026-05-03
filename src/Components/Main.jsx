import React from 'react';
import men from "../images/men.png";
import Trainers from './Trainers';
import Slider from './Slider';
import Programs from './Programs';
import { FlameIcon, PlayIcon, ArrowRightIcon } from './Icons';

const Main = () => {
  return (
    <div style={{ background: 'var(--bg-base)' }}>
      {/* Hero Section */}
      <section style={{ position: 'relative', minHeight: '88vh', display: 'flex', alignItems: 'center', padding: '0 3rem', overflow: 'hidden' }}>
        {/* Ambient glow */}
        <div style={{ position: 'absolute', top: '10%', right: '-5%', width: '45%', height: '70%', background: 'radial-gradient(ellipse, rgba(245,158,11,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />

        {/* Content */}
        <div style={{ position: 'relative', zIndex: 10, maxWidth: 640 }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
            padding: '0.35rem 1rem', borderRadius: 999,
            background: 'var(--amber-glow)', border: '1px solid rgba(245,158,11,0.25)',
            color: 'var(--amber)', fontWeight: 800, fontSize: '0.7rem',
            letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '1.5rem',
          }}>
            <FlameIcon size={13} /> 30% Off on Membership
          </span>

          <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', fontWeight: 900, color: 'var(--text-primary)', lineHeight: 1.05, letterSpacing: '-0.03em', margin: '0 0 1.25rem' }}>
            LET'S TAKE THE{' '}
            <br />
            <span style={{ background: 'linear-gradient(135deg, var(--amber) 0%, #ef4444 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              FIRST STEP
            </span>
          </h1>

          <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', margin: '0 0 2.5rem', maxWidth: 480, lineHeight: 1.7 }}>
            Elevate your fitness journey with state-of-the-art equipment and world-class training programs designed for your success.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <a href="/plans" style={{ textDecoration: 'none' }}>
              <button className="btn-primary" style={{ padding: '0.875rem 2rem', fontSize: '0.875rem' }}>
                Get Started Now <ArrowRightIcon size={15} />
              </button>
            </a>
            <button style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.875rem' }}>
              <span style={{ width: 44, height: 44, borderRadius: '50%', border: '1px solid var(--border-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-elevated)', flexShrink: 0 }}>
                <PlayIcon size={14} />
              </span>
              Watch Demo
            </button>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem', marginTop: '3.5rem' }}>
            <StatPill value="12k+" label="Active Members" />
            <div style={{ width: 1, height: 40, background: 'var(--border-strong)' }} />
            <StatPill value="50+" label="Expert Trainers" />
            <div style={{ width: 1, height: 40, background: 'var(--border-strong)' }} />
            <StatPill value="95%" label="Success Rate" />
          </div>
        </div>

        {/* Hero image */}
        <div style={{ position: 'absolute', right: 0, bottom: 0, width: '50%', display: 'flex', justifyContent: 'flex-end' }}>
          <img
            src={men} alt="Fitness Hero"
            style={{ width: '100%', maxWidth: 700, transition: 'transform 0.7s ease' }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.03)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          />
        </div>
      </section>

      <Trainers />
      <Slider />
      <Programs />
    </div>
  );
};

const StatPill = ({ value, label }) => (
  <div>
    <h4 style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 0.2rem' }}>{value}</h4>
    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>{label}</p>
  </div>
);

export default Main;