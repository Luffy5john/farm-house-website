// ================= SUPABASE CLIENT & DATA RENDERING =================

let supabaseClient = null;

// Helper to escape HTML and prevent XSS
function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Fetch and render gallery
async function loadGallery() {
    if (!supabaseClient) return;
    try {
        const { data, error } = await supabaseClient
            .from('gallery')
            .select('*')
            .order('display_order', { ascending: true });
        
        if (error) throw error;
        if (data && data.length > 0) {
            // Deduplicate dynamically to ensure a clean UI even if the DB has duplicates
            const uniqueImages = [];
            const seenUrls = new Set();
            for (const item of data) {
                if (!seenUrls.has(item.image_url)) {
                    seenUrls.add(item.image_url);
                    uniqueImages.push(item);
                }
            }

            const container = document.getElementById('gallery-container');
            if (container) {
                container.innerHTML = uniqueImages.map(item => {
                    const thumbUrl = item.image_url.replace(/(\.[\w\d]+)$/i, '-thumb$1');
                    return `
                        <img src="${thumbUrl}" data-full="${item.image_url}" alt="${escapeHtml(item.caption || '')}" title="${escapeHtml(item.caption || '')}" loading="lazy">
                    `;
                }).join('');
                bindLightbox();
            }
        }
    } catch (err) {
        console.error("Error loading gallery:", err);
    }
}

// Fetch and render reviews
async function loadReviews() {
    if (!supabaseClient) return;
    try {
        const { data, error } = await supabaseClient
            .from('reviews')
            .select('*')
            .eq('is_approved', true)
            .order('created_at', { ascending: false });
        
        if (error) throw error;
        if (data && data.length > 0) {
            const container = document.getElementById('reviews-container');
            if (container) {
                container.innerHTML = data.map(item => {
                    const stars = '★'.repeat(item.rating) + '☆'.repeat(5 - item.rating);
                    return `
                        <div class="review">
                            <h3>${stars}</h3>
                            <p>"${escapeHtml(item.comment)}"</p>
                            <h4>- ${escapeHtml(item.reviewer_name)}</h4>
                        </div>
                    `;
                }).join('');
            }
        }
    } catch (err) {
        console.error("Error loading reviews:", err);
    }
}

// Fetch and render FAQs
async function loadFAQs() {
    if (!supabaseClient) return;
    try {
        const { data, error } = await supabaseClient
            .from('faqs')
            .select('*')
            .order('display_order', { ascending: true });
        
        if (error) throw error;
        if (data && data.length > 0) {
            const container = document.getElementById('faq-container');
            if (container) {
                container.innerHTML = data.map(item => `
                    <details>
                        <summary>${escapeHtml(item.question)}</summary>
                        <p>${escapeHtml(item.answer)}</p>
                    </details>
                `).join('');
            }
        }
    } catch (err) {
        console.error("Error loading FAQs:", err);
    }
}

// Initialize Supabase client
async function initSupabase() {
    try {
        // Fetch config from serverless endpoint
        const res = await fetch('/api/config');
        if (res.ok) {
            const config = await res.json();
            if (config.SUPABASE_URL && config.SUPABASE_ANON_KEY) {
                window.SUPABASE_URL = config.SUPABASE_URL;
                window.SUPABASE_ANON_KEY = config.SUPABASE_ANON_KEY;
            }
        }
    } catch (e) {
        console.log("Vercel config API not available, trying local config:", e);
    }

    const url = window.SUPABASE_URL || window.SUPABASE_CONFIG?.url || localStorage.getItem('SUPABASE_URL');
    const key = window.SUPABASE_ANON_KEY || window.SUPABASE_CONFIG?.anonKey || localStorage.getItem('SUPABASE_ANON_KEY');

    const isValidUrl = url && url.startsWith('http') && url !== 'YOUR_SUPABASE_URL';
    const isValidKey = key && key !== 'YOUR_SUPABASE_ANON_KEY';

    if (isValidUrl && isValidKey && window.supabase) {
        try {
            supabaseClient = window.supabase.createClient(url, key);
            console.log("Supabase Client initialized successfully 🌿");
            
            // Fetch data
            await Promise.all([
                loadGallery(),
                loadReviews(),
                loadFAQs()
            ]);
        } catch (clientErr) {
            console.error("Failed to create Supabase client:", clientErr);
        }
    } else {
        console.warn("Supabase not configured or placeholders detected. Using static fallbacks.");
    }
}

// On page load
window.addEventListener("load", function(){
    console.log("DIVI'S ECO STAY Website Loaded Successfully 🌿");
    initSupabase();
    slideTestimonials();
});

// ================= TESTIMONIAL CAROUSEL =================

let testimonialIndex = 0;
function slideTestimonials() {
    const slides = document.querySelectorAll(".testimonial-slide");
    if (slides.length === 0) return;
    
    slides.forEach(slide => slide.classList.remove("active"));
    testimonialIndex++;
    if (testimonialIndex > slides.length) {
        testimonialIndex = 1;
    }
    slides[testimonialIndex - 1].classList.add("active");
    setTimeout(slideTestimonials, 5000); // Transition quotes every 5 seconds
}

// ================= NAV SCROLL EFFECT & HAMBURGER =================

window.addEventListener("scroll", function() {
    const nav = document.querySelector(".top-menu");
    if (nav) {
        if (window.scrollY > 50) {
            nav.classList.add("scrolled");
        } else {
            nav.classList.remove("scrolled");
        }
    }
});

const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const navMenuLinks = document.getElementById("nav-menu-links");

if (mobileMenuBtn && navMenuLinks) {
    mobileMenuBtn.addEventListener("click", () => {
        mobileMenuBtn.classList.toggle("active");
        navMenuLinks.classList.toggle("active");
    });
    
    // Close menu when clicking any nav link
    navMenuLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            mobileMenuBtn.classList.remove("active");
            navMenuLinks.classList.remove("active");
        });
    });
}

// ================= SMOOTH SCROLL =================

document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', function(e){
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        const target = document.querySelector(targetId);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({
                behavior: "smooth"
            });
        }
    });
});

// ================= BOOKING FORM =================

const bookingForm = document.getElementById("booking-form");

// Send WhatsApp notification to owner with booking details
function notifyOwnerWhatsApp(name, phone, checkIn, checkOut, guests, requests) {
    const ownerPhone = "918106909167"; // Primary WhatsApp number
    const msg = `🌿 *New Booking Enquiry — DIVI'S ECO STAY*\n\n` +
        `👤 *Name:* ${name}\n` +
        `📞 *Phone:* ${phone}\n` +
        `📅 *Check-In:* ${checkIn || 'Not specified'}\n` +
        `📅 *Check-Out:* ${checkOut || 'Not specified'}\n` +
        `👨‍👩‍👧 *Guests:* ${guests || 'Not specified'}\n` +
        `📝 *Requests:* ${requests || 'None'}\n\n` +
        `Reply to confirm availability.`;
    const url = `https://wa.me/${ownerPhone}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
}

if(bookingForm){
    bookingForm.addEventListener("submit", async function(e){
        e.preventDefault();

        let name = document.getElementById('booking-name').value.trim();
        let phone = document.getElementById('booking-phone').value.trim();
        let checkIn = document.getElementById('booking-checkin').value;
        let checkOut = document.getElementById('booking-checkout').value;
        let guests = parseInt(document.getElementById('booking-guests').value);
        let requests = document.getElementById('booking-requests').value.trim();

        if (name === "" || phone === "") {
            alert("Please enter your Name and Phone Number");
            return;
        }

        // Validate year is reasonable (between 2026 and 2035) to prevent input typo bugs
        const checkInYear = new Date(checkIn).getFullYear();
        const checkOutYear = new Date(checkOut).getFullYear();
        if (checkInYear < 2026 || checkInYear > 2035 || checkOutYear < 2026 || checkOutYear > 2035) {
            alert("Please select a valid check-in and check-out date.");
            return;
        }

        // Save to Supabase (Single Source of Truth)
        if (supabaseClient) {
            try {
                const { error } = await supabaseClient.from('bookings').insert([{
                    full_name: name,
                    phone: phone,
                    email: null,
                    check_in: checkIn,
                    check_out: checkOut,
                    guests: guests,
                    special_requests: requests || null,
                    status: 'pending'
                }]);
                if (error) throw error;
            } catch (err) {
                console.error("Booking DB save failed:", err);
                alert("Failed to submit reservation. Please try again or contact us directly.");
                return; // HALT execution: do not trigger notifications if database save failed
            }
        }

        // Send notification to admin via Vercel serverless function (handles email & automated WhatsApp)
        try {
            await fetch('/api/notify', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, phone, checkIn, checkOut, guests, requests })
            });
        } catch (err) {
            console.error("Failed to trigger backend notifications:", err);
        }

        // Always notify owner via WhatsApp (works online and offline)
        notifyOwnerWhatsApp(name, phone, checkIn, checkOut, guests, requests);

        alert(
            "Thank you " + name + " 🌿\n\nYour enquiry has been received!\n\nOur team will check availability and contact you shortly on " + phone + "."
        );
        bookingForm.reset();
    });
}

// ================= IMAGE CLICK PREVIEW (LIGHTBOX) =================

function bindLightbox() {
    // Select all interactive thumbnails across gallery and room sections
    const galleryImages = document.querySelectorAll(".images img, .room-card img");

    galleryImages.forEach(image => {
        image.onclick = function() {
            const fullUrl = this.getAttribute("data-full") || this.src;
            let popup = document.createElement("div");
            popup.className = "image-popup";
            popup.innerHTML = `
                <img src="${fullUrl}">
                <span>✖</span>
            `;

            document.body.appendChild(popup);

            popup.querySelector("span").onclick = function() {
                popup.remove();
            };

            popup.onclick = function(e) {
                if (e.target === popup) {
                    popup.remove();
                }
            };
        };
    });
}

// Run initially for any static/fallback images
bindLightbox();

// ================= NEWSLETTER FORM =================

function handleNewsletter(event) {
    event.preventDefault();
    const form = event.target;
    const successMsg = document.getElementById('newsletter-success');
    form.style.display = 'none';
    if (successMsg) successMsg.style.display = 'block';
}

// ================= DATE VALIDATION =================

let dates = document.querySelectorAll('input[type="date"]');

if(dates.length >= 2){
    dates[0].addEventListener("change", function(){
        dates[1].min = this.value;
    });
}

// ================= AUTO YEAR FOOTER =================

let year = new Date().getFullYear();
let footerText = document.querySelector(".footer-bottom p");

if (footerText) {
    footerText.innerHTML = "© " + year + " DIVI'S ECO STAY | All Rights Reserved 🌿";
}

// ================= BACK TO TOP BUTTON =================

let topButton = document.getElementById("back-to-top");

if (topButton) {
    window.addEventListener("scroll", function(){
        if(window.scrollY > 500){
            topButton.style.display = "flex";
        } else {
            topButton.style.display = "none";
        }
    });
}

// ================= CARD ANIMATIONS =================

const animatedCards = document.querySelectorAll(".card, .room-card");

const cardObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if(entry.isIntersecting){
            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";
        }
    });
});

animatedCards.forEach(card => {
    card.style.opacity = "0";
    card.style.transform = "translateY(30px)";
    card.style.transition = "all 0.6s ease";
    cardObserver.observe(card);
});