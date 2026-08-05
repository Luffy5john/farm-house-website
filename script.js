// ================= PAGE LOADER =================

window.addEventListener("load", function(){

    console.log("DIVI'S ECO STAY Website Loaded Successfully 🌿");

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


const bookingForm = document.querySelector("form");


if(bookingForm){


bookingForm.addEventListener("submit", function(e){


e.preventDefault();



let name = document.querySelector('input[type="text"]').value;

let phone = document.querySelector('input[type="tel"]').value;

let email = document.querySelector('input[type="email"]').value;

let guests = document.querySelector('input[type="number"]').value;



if(name==="" || phone===""){


alert("Please enter your Name and Phone Number");


return;


}




alert(

"Thank you " + name +

" 🌿\n\nYour booking request has been received.\n\nWe will contact you soon."

);



bookingForm.reset();



});


}






// ================= IMAGE CLICK PREVIEW =================


const galleryImages = document.querySelectorAll(".images img");


galleryImages.forEach(image=>{


image.addEventListener("click",function(){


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



});


});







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


const whatsapp = document.querySelector(".whatsapp");


if(whatsapp){


whatsapp.addEventListener("click",function(){


console.log("Opening WhatsApp Booking Chat 💬");


});


}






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