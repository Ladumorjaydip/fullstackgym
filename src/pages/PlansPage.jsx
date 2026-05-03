import React, { useState, useEffect } from 'react';
import { UserIcon, CheckIcon, ArrowRightIcon, FlameIcon, StarIcon, ShieldIcon } from '../Components/Icons';

const PlansPage = () => {
  const [trainerPlans, setTrainerPlans] = useState([]);
  const [gymPlans, setGymPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => { 
    const u = JSON.parse(localStorage.getItem('user'));
    setUser(u);
    fetchAllData(u); 
  }, []);

  const fetchAllData = async (u) => {
    try {
      const [tRes, gRes] = await Promise.all([
        fetch('/api/trainer-plans'),
        fetch('/api/plans')
      ]);
      const tData = await tRes.json();
      const gData = await gRes.json();
      setTrainerPlans(Array.isArray(tData) ? tData : []);
      setGymPlans(Array.isArray(gData) ? gData : []);
    } catch (error) { 
      console.error("Failed to fetch plans", error); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleSubscribe = async (plan, type) => {
    if (!user) { alert("Please login to subscribe"); return; }
    
    const isTrial = type === 'trial';
    const confirmMsg = isTrial 
      ? "Start your 5-Day Free Trial?" 
      : `Subscribe to ${plan.name} for ₹${plan.price}? (Pending Owner Approval)`;
      
    if (!window.confirm(confirmMsg)) return;
    
    setProcessing(true);
    try {
      const body = isTrial 
        ? { isTrial: true } 
        : type === 'gym' 
          ? { planId: plan._id } 
          : { trainerPlanId: plan._id, trainerId: plan.trainer._id };

      const response = await fetch('/api/subscriptions/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify(body)
      });
      
      if (response.ok) { 
        alert(isTrial ? "Trial started! Enjoy your 5 days." : "Request sent! Please wait for Owner to accept."); 
        window.location.href = "/subscriptions"; 
      } else { 
        const errorData = await response.json(); 
        alert(errorData.message || "Subscription failed"); 
      }
    } catch { 
      alert("Network error processing request"); 
    } finally { 
      setProcessing(false); 
    }
  };

  const PlanCard = ({ plan, type }) => {
    const isTrial = type === 'trial';
    const isGym = type === 'gym';
    
    return (
      <div
        className="glass"
        style={{ 
          borderRadius: '1.5rem', padding: '2rem', display: 'flex', flexDirection: 'column', 
          position: 'relative', overflow: 'hidden', transition: 'all 0.25s ease',
          border: isTrial ? '2px solid var(--amber)' : '1px solid var(--border)'
        }}
      >
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: isTrial ? 'var(--amber)' : isGym ? '#818cf8' : '#10b981' }} />
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '1.25rem' }}>
          <div style={{ width: 44, height: 44, borderRadius: '0.75rem', background: 'var(--bg-elevated)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isTrial ? 'var(--amber)' : 'var(--text-muted)' }}>
            {isTrial ? <FlameIcon size={24} /> : isGym ? <ShieldIcon size={22} /> : <UserIcon size={22} />}
          </div>
          <div>
            <p style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-subtle)', margin: '0 0 0.2rem' }}>
              {isTrial ? "New Member Special" : isGym ? "Base Membership" : `Trainer: ${plan.trainer?.name}`}
            </p>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>{plan.name}</h3>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '1rem' }}>
          <span style={{ fontSize: '3rem', fontWeight: 900, color: 'var(--text-primary)', lineHeight: 1 }}>
            ₹{isTrial ? "0" : plan.price}
          </span>
          <span style={{ color: 'var(--text-subtle)', fontWeight: 700, fontSize: '0.875rem' }}>
            / {isTrial ? "5" : plan.durationDays} Days
          </span>
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.25rem', lineHeight: 1.6, flexGrow: 1 }}>
          {isTrial ? "Experience the full gym power for 5 days. No strings attached!" : plan.description || "Get access to our world-class facilities and expert guidance."}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
          {(plan.features || ["Gym Access", "Locker Room", "Expert Advice"]).map((feature, idx) => (
            <div key={idx} style={{ display: 'flex', gap: '0.6rem', fontSize: '0.85rem', color: 'var(--text-primary)', alignItems: 'center' }}>
              <CheckIcon size={14} style={{ color: isTrial ? 'var(--amber)' : '#818cf8', flexShrink: 0 }} />
              <span>{feature}</span>
            </div>
          ))}
        </div>

        <button 
          onClick={() => handleSubscribe(plan, type)} 
          disabled={processing} 
          className="btn-primary" 
          style={{ width: '100%', justifyContent: 'center', padding: '0.875rem', background: isTrial ? 'var(--amber)' : '' }}
        >
          {processing ? 'Processing...' : <><span>{isTrial ? 'Start Free Trial' : 'Subscribe Now'}</span> <ArrowRightIcon size={15} /></>}
        </button>
      </div>
    );
  };

  if (loading) return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
      <p style={{ color: 'var(--text-muted)', fontWeight: 700 }}>Loading Plans...</p>
    </div>
  );

  return (
    <div style={{ minHeight: '80vh', background: 'var(--bg-base)', padding: '2.5rem' }}>
      <header style={{ textAlign: 'center', maxWidth: 700, margin: '0 auto 4rem' }}>
        <p className="section-label">Select Your Plan</p>
        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 1rem', letterSpacing: '-0.02em' }}>
          Unleash Your <span style={{ color: 'var(--amber)' }}>Potential</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.6, margin: 0 }}>
          From free trials to elite performance packages, we have the perfect fit for your fitness journey.
        </p>
      </header>

      {/* 1. Free Trial Section */}
      <div style={{ marginBottom: '4rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <FlameIcon style={{ color: 'var(--amber)' }} /> Risk-Free Trial
        </h2>
        <div style={{ maxWidth: 350 }}>
          <PlanCard plan={{ name: "5-Day Free Trial" }} type="trial" />
        </div>
      </div>

      {/* 2. Base Gym Membership Section */}
      <div style={{ marginBottom: '4rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ShieldIcon style={{ color: '#818cf8' }} /> Base Gym Fees (Compulsory)
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {gymPlans.map(plan => <PlanCard key={plan._id} plan={plan} type="gym" />)}
        </div>
      </div>

      {/* 3. Trainer Plans Section */}
      <div style={{ marginBottom: '4rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <StarIcon style={{ color: '#10b981' }} /> Specialized Trainer Plans
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {trainerPlans.map(plan => <PlanCard key={plan._id} plan={plan} type="trainer" />)}
        </div>
      </div>
    </div>
  );
};

export default PlansPage;
