import React, { useState, useEffect } from 'react';
import train1 from "../images/train1.jpg";
import train2 from "../images/train2.jpg";
import train3 from "../images/train3.webp";

const Trainers = () => {
    const [trainers, setTrainers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) setUser(JSON.parse(userData));
        fetchTrainers();
    }, []);

    const fetchTrainers = async () => {
        try {
            const response = await fetch("/api/trainers");
            const data = await response.json();
            // Map images for demo if they are missing
            const demoImgs = [train1, train2, train3];
            const enrichedData = data.map((t, i) => ({
                ...t,
                img: t.image || demoImgs[i % 3]
            }));
            setTrainers(enrichedData);
            setLoading(false);
        } catch (error) {
            console.error("Fetch failed", error);
            setLoading(false);
        }
    };

    const handlePay = async (trainerId, trainerName) => {
        if (!user) {
            alert("Please login to book a trainer");
            return;
        }

        try {
            const response = await fetch("/api/bookings/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    customerId: user._id,
                    trainerId: trainerId,
                    amount: 500 // Flat fee for demo
                })
            });

            if (response.ok) {
                alert(`Payment request sent to ${trainerName}! Trainer has 1 hour to accept.`);
            } else {
                alert("Failed to initiate payment");
            }
        } catch (error) {
            console.error("Booking error", error);
        }
    };

    if (loading) return <div className="py-24 text-center text-white">Loading Trainers...</div>;

    return (
        <section className="py-24 px-6 md:px-12 bg-slate-900/30" id="trainer">
            <div className="text-center mb-16">
                <h2 className="text-sm font-bold text-primary-500 uppercase tracking-[0.3em] mb-4">Our Elite Team</h2>
                <h1 className="text-5xl font-black text-white">
                    TRAIN WITH <span className="text-primary-500 underline decoration-primary-500/30 decoration-8 underline-offset-8">TOP TRAINERS</span>
                </h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {trainers.map((trainer, index) => (
                    <div key={index} className="group relative overflow-hidden rounded-3xl bg-slate-800 transition-all hover:-translate-y-2 border border-slate-700/50">
                        <div className="aspect-[3/4] overflow-hidden">
                            <img
                                src={trainer.img}
                                alt={trainer.name}
                                className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700"
                            />
                        </div>

                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent opacity-80 transition-opacity"></div>

                        <div className="absolute bottom-0 left-0 right-0 p-8 transform translate-y-6 group-hover:translate-y-0 transition-all duration-500">
                            <p className="text-primary-500 font-bold text-sm mb-2 uppercase tracking-widest">{trainer.specialization}</p>
                            <h3 className="text-2xl font-black text-white mb-2">{trainer.name}</h3>
                            <p className="text-slate-400 text-xs mb-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500">Experience: {trainer.experience} Years</p>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity delay-200">
                                    <SocialIcon label="IG" />
                                    <SocialIcon label="YT" />
                                </div>
                                <button
                                    onClick={() => handlePay(trainer._id, trainer.name)}
                                    className="bg-primary-600 hover:bg-primary-500 text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-primary-600/20 active:scale-95"
                                >
                                    Pay ₹500
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

const SocialIcon = ({ label, href = "#" }) => (
    <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold text-white hover:bg-primary-600 hover:text-white transition-all border border-white/5"
    >
        {label}
    </a>
);



export default Trainers;