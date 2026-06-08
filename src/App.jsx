import React, { useState, useEffect, useRef } from 'react';
import ScrollyVideo from 'scrolly-video/dist/ScrollyVideo.js';

// --- Islamic 8-Pointed Star (Rub el Hizb) Component ---
function RubElHizb({ className = '', style = {} }) {
    return (
        <svg 
            className={`rub-el-hizb-svg ${className}`} 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="1.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            style={{ width: '1em', height: '1em', display: 'inline-block', verticalAlign: 'middle', ...style }}
        >
            <rect x="5" y="5" width="14" height="14" />
            <rect x="5" y="5" width="14" height="14" transform="rotate(45 12 12)" />
            <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
    );
}

function App() {
    // --- React States ---
    const [progress, setProgress] = useState(0);
    const [isLoaded, setIsLoaded] = useState(false);
    const [isEntered, setIsEntered] = useState(false);
    const [particles, setParticles] = useState([]);
    
    // Audio State
    const [isPlaying, setIsPlaying] = useState(false);
    
    // Story Overlays Active State
    const [activeStory, setActiveStory] = useState(0); // 0 = none, 1, 2, 3

    // Personalized Guest Name State
    const [guestName, setGuestName] = useState('');
    
    // Countdown Timer State
    const [timeLeft, setTimeLeft] = useState({
        days: '00',
        hours: '00',
        minutes: '00',
        seconds: '00',
        isExpired: false
    });

    // --- React References (Refs) for High-Performance loops ---
    const [videoSrc, setVideoSrc] = useState('');
    const videoContainerRef = useRef(null);
    const scrollyVideoInstanceRef = useRef(null);
    const audioRef = useRef(null);
    
    // --- Pre-loader Particle Generation ---
    useEffect(() => {
        const particleList = [];
        for (let i = 0; i < 15; i++) {
            particleList.push({
                id: i,
                size: Math.random() * 80 + 20,
                left: Math.random() * 100,
                delay: Math.random() * 5,
                duration: Math.random() * 4 + 4
            });
        }
        setParticles(particleList);
    }, []);

    // --- Extract Guest Name from URL (pathname or query parameter) ---
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        let name = params.get('name') || params.get('to') || params.get('guest');
        
        if (!name) {
            const path = window.location.pathname;
            const pathName = decodeURIComponent(path.replace(/^\/|\/$/g, '')).trim();
            if (pathName && pathName !== 'index.html' && !pathName.includes('.') && !pathName.includes('assets')) {
                name = pathName;
            }
        }
        
        if (name) {
            setGuestName(name);
        }
    }, []);
    // --- Video Preloading Effect ---
    useEffect(() => {
        const videoUrl = '/scroll-video1.mp4';
        const xhr = new XMLHttpRequest();
        xhr.open('GET', videoUrl, true);
        xhr.responseType = 'blob';
        
        xhr.onprogress = (event) => {
            if (event.lengthComputable) {
                const percent = Math.round((event.loaded / event.total) * 100);
                setProgress(percent);
            }
        };
        
        xhr.onload = () => {
            if (xhr.status === 200) {
                const blob = xhr.response;
                const videoObjectUrl = URL.createObjectURL(blob);
                setVideoSrc(videoObjectUrl);
                setIsLoaded(true);
            } else {
                console.error('Failed to load scroll video, falling back to direct URL.');
                setVideoSrc(videoUrl);
                setIsLoaded(true);
            }
        };
        
        xhr.onerror = () => {
            console.error('Error preloading scroll video, falling back to direct URL.');
            setVideoSrc(videoUrl);
            setIsLoaded(true);
        };
        
        xhr.send();
    }, []);

    // --- High-Performance Video Scroll Transition Effect ---
    useEffect(() => {
        if (!isEntered || !videoContainerRef.current) return;
        
        const instance = new ScrollyVideo({
            src: videoSrc || '/scroll-video.mp4',
            scrollyVideoContainer: videoContainerRef.current,
            cover: true,
            sticky: false,
            full: true,
            trackScroll: false,
            useWebCodecs: true
        });
        
        scrollyVideoInstanceRef.current = instance;

        // Scroll Event Listener
        const handleScroll = () => {
            const heroSection = document.getElementById('hero-scroll-section');
            if (!heroSection) return;
            
            const scrollTop = window.scrollY;
            const totalScrollable = heroSection.scrollHeight - window.innerHeight;
            
            if (totalScrollable > 0) {
                const scrollFraction = Math.min(1, Math.max(0, scrollTop / totalScrollable));
                
                // Manually set video percentage in scrolly-video
                if (scrollyVideoInstanceRef.current) {
                    scrollyVideoInstanceRef.current.setVideoPercentage(scrollFraction);
                }
                
                // Story Overlays triggers based on scroll progress percentage
                if (scrollFraction >= 0.03 && scrollFraction <= 0.26) {
                    setActiveStory(1);
                } else if (scrollFraction >= 0.35 && scrollFraction <= 0.64) {
                    setActiveStory(2);
                } else if (scrollFraction >= 0.73 && scrollFraction <= 0.96) {
                    setActiveStory(3);
                } else {
                    setActiveStory(0);
                }
            }
        };
        
        window.addEventListener('scroll', handleScroll);
        
        // Cleanups
        return () => {
            window.removeEventListener('scroll', handleScroll);
            if (scrollyVideoInstanceRef.current) {
                scrollyVideoInstanceRef.current.destroy();
                scrollyVideoInstanceRef.current = null;
            }
        };
    }, [isEntered, videoSrc]);

    // --- Countdown Timer Effect ---
    useEffect(() => {
        if (!isEntered) return;
        
        const targetDate = new Date('December 15, 2026 13:30:00 EST').getTime();
        
        const updateTime = () => {
            const now = new Date().getTime();
            const distance = targetDate - now;
            
            if (distance < 0) {
                setTimeLeft(prev => ({ ...prev, isExpired: true }));
                clearInterval(countdownInterval);
                return;
            }
            
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            
            setTimeLeft({
                days: String(days).padStart(2, '0'),
                hours: String(hours).padStart(2, '0'),
                minutes: String(minutes).padStart(2, '0'),
                seconds: String(seconds).padStart(2, '0'),
                isExpired: false
            });
        };
        
        updateTime();
        const countdownInterval = setInterval(updateTime, 1000);
        
        return () => clearInterval(countdownInterval);
    }, [isEntered]);

    // --- Scroll-reveal Elements Observer Effect ---
    useEffect(() => {
        if (!isEntered) return;
        
        const sections = document.querySelectorAll('.reveal-section');
        const options = {
            root: null,
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, options);
        
        sections.forEach(section => {
            observer.observe(section);
        });
        
        return () => observer.disconnect();
    }, [isEntered]);

    // --- Enter Button Click Triggers ---
    const handleEnterInvitation = () => {
        setIsEntered(true);
        
        // Start background ambient audio
        if (audioRef.current) {
            audioRef.current.volume = 0.4;
            audioRef.current.play()
                .then(() => setIsPlaying(true))
                .catch(err => {
                    console.log("Autoplay blocked by browser. Music toggling ready.", err);
                });
        }
    };


    return (
        <>
            {/* Premium Preloader */}
            {!isEntered && (
                <div id="preloader" className="preloader-container" onClick={guestName && isLoaded ? handleEnterInvitation : undefined} style={{ cursor: guestName && isLoaded ? 'pointer' : 'default' }}>
                    <video 
                        autoPlay 
                        loop 
                        muted 
                        playsInline 
                        className="preloader-bg-video"
                    >
                        <source src="/bg-video.mp4" type="video/mp4" />
                        Your browser does not support the video tag.
                    </video>
                    <div className="preloader-glass">
                        {guestName ? (
                            <div className="personalized-preloader">
                                <h2 className="guest-dear font-serif">Dear</h2>
                                <h1 className="guest-name-title shimmer-gold">{guestName}</h1>
                                <div className="guest-stars">✦</div>
                                
                                <div className="preloader-progress-box" style={{ width: '100%', margin: '20px 0' }}>
                                    <div className="preloader-progress-bar" style={{ height: '1px', background: 'rgba(255, 255, 255, 0.1)' }}>
                                        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                                    </div>
                                </div>
                                
                                <button 
                                    className={`enter-btn btn-gold ${!isLoaded ? 'disabled' : ''}`} 
                                    disabled={!isLoaded}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleEnterInvitation();
                                    }}
                                    style={{
                                        background: 'transparent',
                                        border: 'none',
                                        boxShadow: 'none',
                                        padding: '0',
                                        margin: '0 auto',
                                        display: 'block'
                                    }}
                                >
                                    <span className="tap-to-open">✦ &nbsp; tap to open &nbsp; ✦</span>
                                </button>
                            </div>
                        ) : (
                            <>
                                <h1 className="preloader-title shimmer-gold">Mustafa &amp; Fathima</h1>
                                <p className="preloader-subtitle">The Sacred Union</p>
                                
                                <div className="preloader-progress-box">
                                    <div className="preloader-progress-bar">
                                        <div id="progress-fill" className="progress-fill" style={{ width: `${progress}%` }}></div>
                                    </div>
                                    <span id="progress-text" className="progress-text">{progress}% Loaded</span>
                                </div>
                                
                                <button 
                                    id="enter-btn" 
                                    className={`enter-btn btn-gold ${!isLoaded ? 'disabled' : ''}`} 
                                    disabled={!isLoaded}
                                    onClick={handleEnterInvitation}
                                >
                                    <span>Enter Invitation</span>
                                    <i className="fa-solid fa-chevron-right btn-arrow"></i>
                                </button>
                                <p id="enter-hint" className="enter-hint">
                                    {!isLoaded ? "Please wait while the memories load..." : "Memories loaded. Tap to unveil our invitation."}
                                </p>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Ambient Audio Player element (hidden, auto-plays on entry) */}
            <audio id="bg-music" loop ref={audioRef}>
                <source src="/bg-music.mp3" type="audio/mpeg" />
                Your browser does not support the audio element.
            </audio>

            {/* Main Content (revealed after Enter) */}
            <div id="main-content" className={`app-container ${!isEntered ? 'hidden' : ''}`}>
                
                {/* Scroll Sequence Section */}
                <section id="hero-scroll-section" className="hero-scroll-section">
                    <div className="canvas-sticky-wrapper" ref={videoContainerRef}>
                        <div className="canvas-overlay-shade"></div>
                        
                        {/* Story Overlay 1 */}
                        <div className={`story-overlay ${activeStory === 1 ? 'active' : ''}`} id="story-1">
                            {guestName ? (
                                <div className="personalized-story">
                                    <span className="story-meta" style={{ display: 'block', marginBottom: '8px', lineHeight: '1.6' }}>
                                        In the name of Allah,<br />
                                        The Most Beneficent, The Most Merciful
                                    </span>
                                    <div className="personalized-dear-box" style={{ margin: '24px 0' }}>
                                        <span className="personalized-star">✦</span>
                                        <p className="personalized-dear font-serif" style={{ fontSize: '1.4rem', margin: '4px 0', color: 'var(--clr-gold-light)' }}>Dear</p>
                                        <h2 className="personalized-guest">{guestName}</h2>
                                        <span className="personalized-star">✦</span>
                                    </div>
                                    <p className="story-body personalized-body">
                                        The Manjavalli Family<br />
                                        requests the honour of your presence<br />
                                        at the Nikkah &amp; Valima of
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <span className="story-meta">In the name of Allah, the Most Beneficent, the Most Merciful</span>
                                    <h2 className="story-heading">The Sacred Wedding Invitation</h2>
                                    <p className="story-body">To share in our joy and witness our sacred Nikah ceremony.</p>
                                </>
                            )}
                        </div>
                    </div>
                    {/* Spacer to stretch sequence over scrolling */}
                    <div className="scroll-height-spacer"></div>
                </section>

                {/* Quranic Verse Section */}
                <section id="quran-verse-section" className="quran-verse-section reveal-section" style={{ padding: '80px 0 20px 0' }}>
                    <div className="container">
                        <div className="quran-card">
                            <div className="quran-content">
                                {/* Gold Bismillah Calligraphy Vector */}
                                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
                                    <svg width="240" height="70" viewBox="0 0 300 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M15 50 Q75 10 150 50 T285 50" stroke="url(#goldGradient)" strokeWidth="1.5" strokeLinecap="round"/>
                                        <text x="50%" y="60" dominantBaseline="middle" textAnchor="middle" fill="url(#goldGradient)" fontFamily="'Cormorant Garamond', Georgia, serif" fontSize="26" letterSpacing="1">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</text>
                                        <defs>
                                            <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                                <stop offset="0%" stopColor="var(--clr-gold-dark)"/>
                                                <stop offset="50%" stopColor="var(--clr-gold-light)"/>
                                                <stop offset="100%" stopColor="var(--clr-gold-dark)"/>
                                            </linearGradient>
                                        </defs>
                                    </svg>
                                </div>
                                <div className="quran-arabic">
                                    وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً
                                </div>
                                <p className="quran-translation">
                                    "And of His signs is that He created for you from yourselves mates that you may find tranquility in them; and He placed between you affection and mercy. Indeed in that are signs for a people who give thought."
                                </p>
                                <div className="quran-ref">Surah Ar-Rum — 30:21</div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* The Couple Section */}
                <section id="love-story-section" className="love-story-section reveal-section islamic-pattern-bg-light">
                    <div className="section-bg-ornament"></div>
                    <div className="container">
                        <div className="section-header">
                            <span className="section-badge">Our Journey</span>
                            <h2 className="section-title">The Couple</h2>
                            <div className="header-divider"><RubElHizb className="divider-heart" /></div>
                        </div>

                        <div className="couple-grid">
                            {/* Groom Card */}
                            <div className="couple-card groom-card" id="groom-card">
                                <div className="islamic-arch-frame">
                                    <div className="couple-image-wrapper" style={{ borderRadius: '170px 170px 0 0' }}>
                                        <img src="https://i.pinimg.com/736x/28/f5/81/28f5813b36cd8a5e9c482bfc22ae8791.jpg" alt="Mustafa" className="couple-photo" />
                                        <div className="couple-role-tag">The Groom</div>
                                    </div>
                                </div>
                                <div className="couple-details">
                                    <h3 className="couple-name">Mustafa Ahmed</h3>
                                    <p className="couple-bio">
                                        An elegant, warm-hearted software architect who values family, faith, and growth. Devoted to creating a beautiful, peaceful life, Mustafa found his perfect partner, best friend, and absolute blessing in Fathima.
                                    </p>
                                    <div className="couple-social">
                                        <a href="#" aria-label="Groom Instagram"><i className="fa-brands fa-instagram"></i></a>
                                        <a href="#" aria-label="Groom Facebook"><i className="fa-brands fa-facebook-f"></i></a>
                                    </div>
                                </div>
                            </div>

                            {/* Islamic geometric Bahai divider */}
                            <div className="love-knot-center">
                                <div className="love-knot-circle">
                                    <RubElHizb className="center-knot-icon" />
                                </div>
                            </div>

                            {/* Bride Card */}
                            <div className="couple-card bride-card" id="bride-card">
                                <div className="islamic-arch-frame">
                                    <div className="couple-image-wrapper" style={{ borderRadius: '170px 170px 0 0' }}>
                                        <img src="https://i.pinimg.com/736x/87/18/52/87185251f7584038db95c16c7d9d362d.jpg" alt="Fathima" className="couple-photo" />
                                        <div className="couple-role-tag">The Bride</div>
                                    </div>
                                </div>
                                <div className="couple-details">
                                    <h3 className="couple-name">Fathima Zahra</h3>
                                    <p className="couple-bio">
                                        A talented graphic designer and calligrapher with a gentle spirit and vibrant smile. Her creativity, kindness, and grace illuminate every path she treads. She is thrilled to begin this lifelong journey of faith and love with Mustafa.
                                    </p>
                                    <div className="couple-social">
                                        <a href="#" aria-label="Bride Instagram"><i className="fa-brands fa-instagram"></i></a>
                                        <a href="#" aria-label="Bride Facebook"><i className="fa-brands fa-facebook-f"></i></a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Countdown Section */}
                <section id="countdown-section" className="countdown-section reveal-section">
                    <div className="countdown-glass-container">
                        <span className="section-badge" style={{ color: 'var(--clr-gold-light)', display: 'block', marginBottom: '14px', letterSpacing: '4px' }}>Save The Date</span>
                        <h3 className="countdown-heading" style={{ fontSize: '2.8rem', marginBottom: '8px', fontWeight: '300' }}>December 15, 2026</h3>
                        <p className="countdown-description font-serif italic-text" style={{ color: 'var(--clr-gold-light)', fontSize: '1.2rem', marginBottom: '32px', opacity: 0.9 }}>
                            The St. Regis &bull; New York, NY
                        </p>
                        
                        {!timeLeft.isExpired ? (
                            <div className="countdown-timer" id="wedding-countdown">
                                <div className="countdown-box">
                                    <span id="days" className="time-num">{timeLeft.days}</span>
                                    <span className="time-label">Days</span>
                                </div>
                                <div className="countdown-divider">:</div>
                                <div className="countdown-box">
                                    <span id="hours" className="time-num">{timeLeft.hours}</span>
                                    <span className="time-label">Hours</span>
                                </div>
                                <div className="countdown-divider">:</div>
                                <div className="countdown-box">
                                    <span id="minutes" className="time-num">{timeLeft.minutes}</span>
                                    <span className="time-label">Mins</span>
                                </div>
                                <div className="countdown-divider">:</div>
                                <div className="countdown-box">
                                    <span id="seconds" className="time-num">{timeLeft.seconds}</span>
                                    <span className="time-label">Secs</span>
                                </div>
                            </div>
                        ) : (
                            <div className="countdown-timer">
                                <div className="time-num accent-text italic-text" style={{ fontSize: '2rem', width: '100%', letterSpacing: '1px' }}>
                                    Today is our Wedding Day! Alhamdulillah.
                                </div>
                            </div>
                        )}
                        
                        <div className="countdown-date-badge" style={{ marginTop: '30px' }}>
                            <i className="fa-regular fa-calendar-check"></i>
                            <span>Nikah Ceremony &bull; December 15, 2026</span>
                        </div>
                    </div>
                </section>

                {/* Event Details Section */}
                <section id="details-section" className="details-section reveal-section islamic-pattern-bg-light">
                    <div className="container">
                        <div className="section-header">
                            <span className="section-badge">When &amp; Where</span>
                            <h2 className="section-title">The Wedding Events</h2>
                            <div className="header-divider"><RubElHizb className="divider-location" /></div>
                        </div>

                        <div className="events-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
                            {/* Mehndi Card */}
                            <div className="event-card glass-card card-hover-effect">
                                <div className="event-icon-box">
                                    <i className="fa-solid fa-wand-magic-sparkles"></i>
                                </div>
                                <h3 className="event-type">The Mehndi Celebration</h3>
                                <div className="halal-badge event-tag-mehndi">Henna &amp; Music Night</div>
                                
                                <div className="event-time-details">
                                    <p className="event-date"><i className="fa-regular fa-calendar"></i> Sunday, December 13, 2026</p>
                                    <p className="event-time"><i className="fa-regular fa-clock"></i> 6:00 PM - 10:00 PM</p>
                                </div>
                                
                                <div className="event-location-details">
                                    <h4 className="venue-name">The Grand Chandelier Hall</h4>
                                    <p className="venue-address">150 Central Park West, New York, NY 10023</p>
                                </div>

                                <p className="event-notes">
                                    Join us for a vibrant night of henna, traditional music, and colorful festivities. A warm feast will follow. Traditional bright attire is requested.
                                </p>
                                
                                <a href="https://maps.google.com/?q=Central+Park+West+New+York" target="_blank" rel="noopener noreferrer" className="btn-outline-gold">
                                    <i className="fa-solid fa-map-location-dot"></i>
                                    <span>View on Google Maps</span>
                                </a>
                            </div>

                            {/* Nikah Card */}
                            <div className="event-card glass-card card-hover-effect">
                                <div className="event-icon-box">
                                    <i className="fa-solid fa-mosque"></i>
                                </div>
                                <h3 className="event-type">The Sacred Nikah</h3>
                                <div className="halal-badge event-tag-nikah">Marriage Contract</div>
                                
                                <div className="event-time-details">
                                    <p className="event-date"><i className="fa-regular fa-calendar"></i> Tuesday, December 15, 2026</p>
                                    <p className="event-time"><i className="fa-regular fa-clock"></i> 1:30 PM - 3:30 PM</p>
                                </div>
                                
                                <div className="event-location-details">
                                    <h4 className="venue-name">Dar-us-Salam Islamic Center</h4>
                                    <p className="venue-address">20 W 26th St, New York, NY 10010</p>
                                </div>

                                <p className="event-notes">
                                    The solemn marriage contract signing, followed by spiritual reminders, prayers, and light refreshments. Modest elegant attire is appreciated.
                                </p>
                                
                                <a href="https://maps.google.com/?q=Dar+us+Salam+Islamic+Center+New+York" target="_blank" rel="noopener noreferrer" className="btn-outline-gold">
                                    <i className="fa-solid fa-map-location-dot"></i>
                                    <span>View on Google Maps</span>
                                </a>
                            </div>

                            {/* Walima Card */}
                            <div className="event-card glass-card card-hover-effect">
                                <div className="event-icon-box">
                                    <i className="fa-solid fa-utensils"></i>
                                </div>
                                <h3 className="event-type">The Grand Walima</h3>
                                <div className="halal-badge event-tag-walima">Wedding Feast</div>
                                
                                <div className="event-time-details">
                                    <p className="event-date"><i className="fa-regular fa-calendar"></i> Wednesday, December 16, 2026</p>
                                    <p className="event-time"><i className="fa-regular fa-clock"></i> 6:00 PM - 11:30 PM</p>
                                </div>
                                
                                <div className="event-location-details">
                                    <h4 className="venue-name">Grand Astor Ballroom</h4>
                                    <p className="venue-address">The St. Regis, 2 E 55th St, New York, NY 10022</p>
                                </div>

                                <p className="event-notes">
                                    Celebrate the union of Mustafa and Fathima at the formal banquet dinner hosted by the groom's family. Black-tie/formal attire requested.
                                </p>
                                
                                <a href="https://maps.google.com/?q=The+St.+Regis+New+York" target="_blank" rel="noopener noreferrer" className="btn-outline-gold">
                                    <i className="fa-solid fa-map-location-dot"></i>
                                    <span>View on Google Maps</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Blessing & Hosts Section */}
                <section id="blessing-section" className="blessing-section reveal-section islamic-pattern-bg-light">
                    <div className="container small-container">
                        <div className="blessing-card">
                           <i className="fa-solid fa-mosque fs-5"></i>
                            <p className="blessing-message">
                                May Allah bless this union<br />
                                with love, mercy &amp; everlasting happiness.<br />
                                We humbly seek your presence &amp; duas.
                            </p>
                            
                            <div className="hosts-divider">
                                <span className="hosts-divider-line"></span>
                                <span className="hosts-divider-text">Hosted with love by</span>
                                <span className="hosts-divider-line"></span>
                            </div>
                            
                            <div className="hosts-names">
                                <h3 className="host-parent-names">
                                    Manjavalli M.A. Mohamed Ismail<br />
                                    &amp; M.I. Shajitha Banu
                                </h3>
                                <p className="host-family-names">
                                    M.A. Ashraf Ali &amp; Bros &nbsp;&bull;&nbsp; Mrs. &amp; Mr. Abubakker &amp; Sons
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="app-footer">
                    <div className="footer-bg-glow"></div>
                    <div className="container">
                        <div className="footer-logo">M &bull; F</div>
                        <h2 className="footer-heading">Mustafa &amp; Fathima</h2>
                        <p className="footer-tagline">May Allah bless this union with love, mercy, and endless tranquility.</p>
                        <div className="footer-divider"><RubElHizb /></div>
                        <p className="footer-copyright">&copy; 2026 Mustafa &amp; Fathima. Built with love for our wedding.</p>
                    </div>
                </footer>

            </div>
        </>
    );
}

export default App;
