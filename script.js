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
                container.innerHTML = uniqueImages.map(item => `
                    <img src="${item.image_url}" alt="${escapeHtml(item.caption || '')}" title="${escapeHtml(item.caption || '')}">
                `).join('');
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

// Fetch and render pricing
async function loadPricing() {
    if (!supabaseClient) return;
    try {
        const { data, error } = await supabaseClient
            .from('pricing')
            .select('*')
            .order('display_order', { ascending: true });
        
        if (error) throw error;
        if (data && data.length > 0) {
            const container = document.getElementById('pricing-container');
            if (container) {
                container.innerHTML = `
                    <table>
                        <thead>
                            <tr>
                                <th>Stay Type</th>
                                <th>Rate</th>
                                <th>Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.map(item => `
                                <tr>
                                    <td>${escapeHtml(item.stay_type)}</td>
                                    <td>${escapeHtml(item.price)}</td>
                                    <td>${escapeHtml(item.details || '')}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
            }
        }
    } catch (err) {
        console.error("Error loading pricing:", err);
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

    if (url && key && window.supabase) {
        supabaseClient = window.supabase.createClient(url, key);
        console.log("Supabase Client initialized successfully 🌿");
        
        // Fetch data
        await Promise.all([
            loadGallery(),
            loadReviews(),
            loadFAQs(),
            loadPricing()
        ]);
    } else {
        console.warn("Supabase not configured. Using static fallbacks.");
    }
}

window.addEventListener("load", function(){
    console.log("DIVI'S ECO STAY Website Loaded Successfully 🌿");
    initSupabase();
});




// ================= SMOOTH SCROLL =================

document.querySelectorAll('.top-menu a').forEach(link => {

    link.addEventListener('click', function(e){

        const target = document.querySelector(this.getAttribute('href'));

        if(target){

            e.preventDefault();

            target.scrollIntoView({

                behavior:"smooth"

            });

        }

    });

});


// ================= SHARE WEBSITE =================

function shareWebsite() {

    const shareData = {
        title: "DIVI'S ECO STAY",
        text: "🌿 Enjoy weekends with family & friends at DIVI'S ECO STAY. Relax • Recharge • Reconnect!",
        url: window.location.href
    };

    if (navigator.share) {

        navigator.share(shareData)
            .then(() => console.log("Shared Successfully"))
            .catch(err => console.log(err));

    } else {

        navigator.clipboard.writeText(window.location.href);

        alert("Website link copied! You can now paste and share it.");

    }

}


// ================= BOOKING FORM =================


const bookingForm = document.getElementById("booking-form");


if(bookingForm){


bookingForm.addEventListener("submit", async function(e){


e.preventDefault();


let name = document.getElementById('booking-name').value;

let phone = document.getElementById('booking-phone').value;

let email = document.getElementById('booking-email').value;

let checkIn = document.getElementById('booking-checkin').value;

let checkOut = document.getElementById('booking-checkout').value;

let guests = parseInt(document.getElementById('booking-guests').value);

let requests = document.getElementById('booking-requests').value;



if(name==="" || phone===""){


alert("Please enter your Name and Phone Number");


return;


}


if(supabaseClient) {
    try {
        const { error } = await supabaseClient.from('bookings').insert([{
            full_name: name,
            phone: phone,
            email: email || null,
            check_in: checkIn,
            check_out: checkOut,
            guests: guests,
            special_requests: requests || null,
            status: 'pending'
        }]);

        if (error) throw error;

        alert(
            "Thank you " + name +
            " 🌿\n\nYour booking request has been received.\n\nWe will contact you soon."
        );
        bookingForm.reset();
    } catch (err) {
        console.error("Booking submission failed:", err);
        alert("There was an error saving your booking request. Please check your connection or contact us directly.");
    }
} else {
    alert(
        "Thank you " + name +
        " 🌿\n\nYour booking request has been received (Offline Mode).\n\nWe will contact you soon."
    );
    bookingForm.reset();
}


});


}






// ================= IMAGE CLICK PREVIEW =================


function bindLightbox() {
    const galleryImages = document.querySelectorAll(".images img");

    galleryImages.forEach(image=>{
        image.onclick = function(){
            let popup = document.createElement("div");
            popup.className="image-popup";
            popup.innerHTML = `
                <img src="${this.src}">
                <span>✖</span>
            `;

            document.body.appendChild(popup);

            popup.querySelector("span").onclick=function(){
                popup.remove();
            };

            popup.onclick=function(e){
                if(e.target===popup){
                    popup.remove();
                }
            };
        };
    });
}

// Run initially for any static/fallback images
bindLightbox();







// ================= DATE VALIDATION =================


let dates = document.querySelectorAll('input[type="date"]');


if(dates.length >= 2){


dates[0].addEventListener("change",function(){


dates[1].min=this.value;


});


}







// ================= AUTO YEAR FOOTER =================


let year = new Date().getFullYear();


let footerText = document.querySelector("footer p");


if(footerText){

footerText.innerHTML =

"© " + year + " DIVI'S ECO STAY | All Rights Reserved 🌿";

}







// ================= SCROLL TOP BUTTON =================


let topButton = document.createElement("button");


topButton.innerHTML="⬆";


topButton.className="top-button";


document.body.appendChild(topButton);




window.addEventListener("scroll",function(){


if(window.scrollY > 500){


topButton.style.display="block";


}

else{


topButton.style.display="none";


}


});




topButton.onclick=function(){


window.scrollTo({

top:0,

behavior:"smooth"

});


};






// ================= WHATSAPP BOOKING MESSAGE =================


const whatsapps = document.querySelectorAll(".whatsapp");


whatsapps.forEach(wa => {
    wa.addEventListener("click",function(){
        console.log("Opening WhatsApp Booking Chat 💬");
    });
});






// ================= CARD ANIMATION =================


const cards = document.querySelectorAll(".card");


const observer = new IntersectionObserver(entries=>{


entries.forEach(entry=>{


if(entry.isIntersecting){


entry.target.style.opacity="1";

entry.target.style.transform="translateY(0)";


}


});


});



cards.forEach(card=>{


card.style.opacity="0";

card.style.transform="translateY(40px)";

card.style.transition="0.6s";


observer.observe(card);



});