// =========================
// COUNTDOWN
// =========================


const target = new Date("2026-08-22T00:00:00");


const daysEl = document.getElementById("cd-days");
const hoursEl = document.getElementById("cd-hours");
const minsEl = document.getElementById("cd-mins");
const secsEl = document.getElementById("cd-secs");


function pad(num){

return String(num).padStart(2,"0");

}



function updateCountdown(){


let diff = target - new Date();


if(diff < 0){

diff = 0;

}



const days =
Math.floor(
diff/(1000*60*60*24)
);



const hours =
Math.floor(
(diff/(1000*60*60))%24
);



const mins =
Math.floor(
(diff/(1000*60))%60
);



const secs =
Math.floor(
(diff/1000)%60
);



daysEl.textContent = pad(days);

hoursEl.textContent = pad(hours);

minsEl.textContent = pad(mins);

secsEl.textContent = pad(secs);


}



updateCountdown();

setInterval(updateCountdown,1000);





// =========================
// SCROLL REVEAL
// =========================


const revealElements =
document.querySelectorAll(".reveal");


const observer =
new IntersectionObserver(entries=>{


entries.forEach(entry=>{


if(entry.isIntersecting){

entry.target.classList.add("in");

observer.unobserve(entry.target);

}


});


},
{
threshold:.15
});



revealElements.forEach(el=>{

observer.observe(el);

});





// =========================
// SPARKLES
// =========================


const sparkleBox =
document.getElementById("sparkles");


const sparkleCount =
window.innerWidth < 700 ? 14 : 26;


if (sparkleBox) {
    for (let i = 0; i < sparkleCount; i++) {


        const sparkle =
            document.createElement("div");


        sparkle.className = "sparkle";


        sparkle.style.left =
            Math.random() * 100 + "vw";


        sparkle.style.top =
            (60 + Math.random() * 40) + "vh";


        sparkle.style.animationDuration =
            (10 + Math.random() * 14) + "s";


        sparkle.style.animationDelay =
            Math.random() * 10 + "s";


        sparkleBox.appendChild(sparkle);


    }
}





// =========================
// CANDLE
// =========================


const candle =
document.getElementById("candleWrap");


const wishMessage =
document.getElementById("wishMessage");


const hint =
document.getElementById("candleHint");


const burst =
document.getElementById("wishBurst");



let blown=false;



function createBurst(){


burst.innerHTML="";


for(let i=0;i<20;i++){


const particle =
document.createElement("div");


particle.className="wish-particle";


const angle =
Math.random()*Math.PI*2;


const distance =
40+Math.random()*60;



const x =
Math.cos(angle)*distance;


const y =
Math.sin(angle)*distance;



particle.style.setProperty(
"--tx",
`translate(${x}px,${y}px)`
);



burst.appendChild(particle);


}



requestAnimationFrame(()=>{

burst.classList.add("active");

});


}



function blowCandle(){


if(blown)return;


blown=true;


candle.classList.add("blown");


hint.style.opacity=0;


createBurst();



setTimeout(()=>{

wishMessage.classList.add("show");

},400);


}



candle.addEventListener(
"click",
blowCandle
);



candle.addEventListener(
"keydown",
e=>{


if(e.key==="Enter" || e.key===" "){

blowCandle();

}


});

function showSecret(){

document.getElementById("secret")
.style.display="block";

}


// =========================
// FLOATING HEARTS
// =========================

const hearts =
document.getElementById("hearts");


for(let i=0;i<15;i++){

    const heart =
    document.createElement("div");


    heart.className="heart";

    heart.innerHTML="♥";


    heart.style.left =
    Math.random()*100+"vw";


    heart.style.animationDelay =
    Math.random()*10+"s";


    heart.style.animationDuration =
    (8+Math.random()*8)+"s";


    hearts.appendChild(heart);

}

// =========================
// INTRO SCREEN
// =========================


function openSurprise(){

const intro =
document.getElementById("intro");


intro.classList.add("hide");



window.scrollTo({

top:0,

behavior:"smooth"

});

}