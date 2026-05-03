import React from 'react';
import { Link } from 'react-router-dom';
import { DumbbellIcon, MapPinIcon, PhoneIcon, MailIcon, ClockIcon, InstagramIcon, YoutubeIcon, TwitterIcon, FacebookIcon } from './Icons';

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      {/* Amber top glow line */}
      <div style={{ height: 2, background: 'linear-gradient(90deg, transparent, var(--amber), transparent)', opacity: 0.6 }} />

      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '3rem 2rem 2rem' }}>
        {/* Main grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2.5rem', marginBottom: '3rem' }}>

          {/* Brand column */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.5rem', fontWeight: 900, letterSpacing: '-0.03em', marginBottom: '0.75rem' }}>
              <DumbbellIcon size={22} style={{ color: 'var(--amber)' }} />
              FITN<span style={{ color: 'var(--amber)' }}>FINE</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.825rem', lineHeight: 1.7, maxWidth: 240 }}>
              Your ultimate fitness destination. State-of-the-art equipment, expert trainers, and a community that pushes you forward.
            </p>
            <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1.25rem' }}>
              <SocialBtn icon={<InstagramIcon size={14} />} href="#" title="Instagram" />
              <SocialBtn icon={<YoutubeIcon size={14} />} href="#" title="YouTube" />
              <SocialBtn icon={<TwitterIcon size={14} />} href="#" title="Twitter" />
              <SocialBtn icon={<FacebookIcon size={14} />} href="#" title="Facebook" />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <FooterHeading>Quick Links</FooterHeading>
            <FooterLink to="/">Home</FooterLink>
            <FooterLink to="/trainer">Our Trainers</FooterLink>
            <FooterLink to="/program">Facility Plans</FooterLink>
            <FooterLink to="/plans">Subscriptions</FooterLink>
            <FooterLink to="/login">Login / Sign Up</FooterLink>
          </div>

          {/* Services */}
          <div>
            <FooterHeading>Services</FooterHeading>
            <FooterText>Personal Training</FooterText>
            <FooterText>Group Classes</FooterText>
            <FooterText>Nutrition Guidance</FooterText>
            <FooterText>Online Coaching</FooterText>
            <FooterText>Membership Plans</FooterText>
          </div>

          {/* Contact */}
          <div>
            <FooterHeading>Contact Us</FooterHeading>
            <ContactItem icon={<MapPinIcon size={13} />} text="Swift Road, Sector-144, SR Layout, Mumbai" />
            <ContactItem icon={<PhoneIcon size={13} />} text="+91 98765 43210" />
            <ContactItem icon={<MailIcon size={13} />} text="hello@fitnfine.in" />
            <ContactItem icon={<ClockIcon size={13} />} text="Mon–Sat: 5AM – 10PM" />

            {/* CTA */}
            <div style={{ marginTop: '1.25rem' }}>
              <Link to="/plans" style={{ textDecoration: 'none' }}>
                <span className="btn-primary" style={{ fontSize: '0.75rem', padding: '0.5rem 1rem' }}>
                  <DumbbellIcon size={13} /> Join Now
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
          <p style={{ color: 'var(--text-subtle)', fontSize: '0.75rem', margin: 0 }}>
            © {year} <span style={{ color: 'var(--amber)', fontWeight: 700 }}>FitnFine</span>. All rights reserved.
          </p>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span style={{ color: 'var(--text-subtle)', fontSize: '0.75rem', cursor: 'pointer' }}>Privacy Policy</span>
            <span style={{ color: 'var(--text-subtle)', fontSize: '0.75rem', cursor: 'pointer' }}>Terms of Service</span>
            <span style={{ color: 'var(--text-subtle)', fontSize: '0.75rem', cursor: 'pointer' }}>Cookie Policy</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

/* ── Sub-components ─────────────────────────────────────────────── */
const FooterHeading = ({ children }) => (
  <h4 style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--amber)', marginBottom: '0.875rem', marginTop: 0 }}>
    {children}
  </h4>
);

const FooterLink = ({ to, children }) => (
  <Link
    to={to}
    style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.825rem', textDecoration: 'none', marginBottom: '0.5rem', transition: 'color 0.15s' }}
    onMouseEnter={e => e.target.style.color = 'var(--amber)'}
    onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}
  >
    {children}
  </Link>
);

const FooterText = ({ children }) => (
  <p style={{ color: 'var(--text-muted)', fontSize: '0.825rem', marginBottom: '0.5rem', marginTop: 0 }}>{children}</p>
);

const ContactItem = ({ icon, text }) => (
  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.6rem' }}>
    <span style={{ color: 'var(--amber)', marginTop: '0.1rem', flexShrink: 0 }}>{icon}</span>
    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', lineHeight: 1.5 }}>{text}</span>
  </div>
);

const SocialBtn = ({ icon, href, title }) => (
  <a
    href={href} title={title} target="_blank" rel="noopener noreferrer"
    style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--bg-elevated)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', textDecoration: 'none', transition: 'all 0.2s' }}
    onMouseEnter={e => { e.currentTarget.style.background = 'var(--amber-glow)'; e.currentTarget.style.borderColor = 'var(--amber)'; e.currentTarget.style.color = 'var(--amber)'; }}
    onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-elevated)'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-muted)'; }}
  >
    {icon}
  </a>
);

export default Footer;