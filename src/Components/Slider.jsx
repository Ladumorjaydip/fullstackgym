import React from 'react';
import slide1 from "../images/slide1.jpg";
import slide2 from "../images/slide2.jpg";
import slide3 from "../images/slide3.webp";
import slide4 from "../images/slide4.webp";
import slide5 from "../images/slide5.jpg";
import slide6 from "../images/slide6.jpg";
import slide7 from "../images/slide7.jpg";
import slide8 from "../images/slide8.jpg";

const Slider = () => {
  const images = [slide1, slide2, slide3, slide4, slide5, slide6, slide7, slide8];

  return (
    <section className="py-24 bg-slate-900/50 overflow-hidden">
      <div className="px-12 mb-12">
        <h2 className="text-sm font-bold text-primary-500 uppercase tracking-[0.3em] mb-4">Gym Gallery</h2>
        <h1 className="text-5xl font-black text-white">LIMITED <span className="text-primary-500">STOCKS</span> & GEAR</h1>
      </div>

      <div className="flex gap-4 animate-scroll">
        <div className="flex gap-4 animate-marquee whitespace-nowrap">
          {images.map((img, i) => (
            <img 
              key={i} 
              src={img} 
              alt="Shop" 
              className="w-64 h-80 object-cover rounded-3xl border border-slate-800 hover:border-primary-500 transition-colors"
            />
          ))}
        </div>
        {/* Duplicate for seamless loop */}
        <div className="flex gap-4 animate-marquee whitespace-nowrap" aria-hidden="true">
          {images.map((img, i) => (
            <img 
              key={i + 10} 
              src={img} 
              alt="Shop" 
              className="w-64 h-80 object-cover rounded-3xl border border-slate-800 hover:border-primary-500 transition-colors"
            />
          ))}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-100%); }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
      `}} />
    </section>
  );
};

export default Slider;