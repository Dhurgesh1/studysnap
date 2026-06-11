// ======================
// MOBILE MENU
// ======================

const menuBtn =
document.querySelector(".menu-btn");

const mobileMenu =
document.querySelector(".mobile-menu");

menuBtn.addEventListener("click",()=>{

mobileMenu.classList.toggle("active");

});

// ======================
// FAQ ACCORDION
// ======================

const faqQuestions =
document.querySelectorAll(".faq-question");

faqQuestions.forEach(question=>{

question.addEventListener("click",()=>{

const answer =
question.nextElementSibling;

document
.querySelectorAll(".faq-answer")
.forEach(item=>{

if(item!==answer){

item.style.display="none";

}

});

answer.style.display =
answer.style.display==="block"
? "none"
: "block";

});

});

// ======================
// CURSOR GLOW
// ======================

const glow =
document.querySelector(".cursor-glow");

document.addEventListener(
"mousemove",
(e)=>{

glow.style.left =
e.clientX-175+"px";

glow.style.top =
e.clientY-175+"px";

}
);

// ======================
// NAVBAR SHADOW
// ======================

const navbar =
document.querySelector(".navbar");

window.addEventListener(
"scroll",
()=>{

if(window.scrollY>30){

navbar.style.boxShadow =
"0 10px 30px rgba(0,0,0,.12)";

}
else{

navbar.style.boxShadow =
"none";

}

}
);

// ======================
// SCROLL REVEAL
// ======================

const reveals =
document.querySelectorAll(

".feature-card,\
.twin-card,\
.step-card,\
.testimonial-card,\
.price-card,\
.stat-card,\
.analysis-card,\
.about-content,\
.about-image"

);

const revealElements=()=>{

reveals.forEach(el=>{

const top =
el.getBoundingClientRect().top;

if(top<window.innerHeight-100){

el.style.opacity="1";

el.style.transform=
"translateY(0)";

}

});

};

reveals.forEach(el=>{

el.style.opacity="0";

el.style.transform=
"translateY(40px)";

el.style.transition=
".7s ease";

});

window.addEventListener(
"scroll",
revealElements
);

revealElements();

// ======================
// COUNTER ANIMATION
// ======================

const counters =
document.querySelectorAll(
".stat-card h2"
);

const runCounter=(counter)=>{

const target =
counter.innerText;

const number =
parseInt(
target.replace(/\D/g,"")
);

let current=0;

const speed =
Math.max(
1,
Math.floor(number/80)
);

const update=()=>{

current+=speed;

if(current<number){

counter.innerText =
target.includes("%")
? current+"%"
: current.toLocaleString()+"+";

requestAnimationFrame(update);

}
else{

counter.innerText=target;

}

};

update();

};

const statsObserver =
new IntersectionObserver(

(entries)=>{

entries.forEach(entry=>{

if(entry.isIntersecting){

runCounter(

entry.target.querySelector("h2")

);

statsObserver.unobserve(
entry.target
);

}

});

},
{
threshold:.4
}

);

document
.querySelectorAll(".stat-card")
.forEach(card=>{

statsObserver.observe(card);

});

// ======================
// ACTIVE NAV LINKS
// ======================

const sections =
document.querySelectorAll("section");

const navLinks =
document.querySelectorAll(
".nav-links a"
);

window.addEventListener(
"scroll",
()=>{

let current="";

sections.forEach(section=>{

const sectionTop =
section.offsetTop-150;

if(
window.scrollY>=sectionTop
){

current=
section.getAttribute("id");

}

});

navLinks.forEach(link=>{

link.classList.remove(
"active-link"
);

if(
link.getAttribute("href")===
"#"+current
){

link.classList.add(
"active-link"
);

}

});

}
);

// ======================
// PARALLAX BLOBS
// ======================

const blob1 =
document.querySelector(".blob1");

const blob2 =
document.querySelector(".blob2");

const blob3 =
document.querySelector(".blob3");

document.addEventListener(
"mousemove",
(e)=>{

const x =
e.clientX/window.innerWidth;

const y =
e.clientY/window.innerHeight;

blob1.style.transform =
`translate(${x*20}px,${y*20}px)`;

blob2.style.transform =
`translate(${-x*30}px,${-y*30}px)`;

blob3.style.transform =
`translate(${x*15}px,${-y*15}px)`;

}
);

// ======================
// CONTACT FORM DEMO
// ======================

const form =
document.querySelector(
".contact-form"
);

if(form){

form.addEventListener(
"submit",
(e)=>{

e.preventDefault();

alert(
"Thank you! Your message has been sent."
);

form.reset();

}
);

}

// ======================
// PRELOADER READY
// ======================

window.addEventListener(
"load",
()=>{

document.body.classList.add(
"loaded"
);

}
);
window.addEventListener("load",()=>{

const preloader =
document.getElementById("preloader");

setTimeout(()=>{

preloader.classList.add("hide");

setTimeout(()=>{

preloader.remove();

},600);

},1000);

});