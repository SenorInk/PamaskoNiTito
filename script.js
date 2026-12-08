/* ==========================================
   THE MONEY ROULETTE
   COMPLETE UPDATED JAVASCRIPT
========================================== */


// ==========================================
// 1. ELEMENTS
// ==========================================

const canvas = document.getElementById("wheelCanvas");
const ctx = canvas.getContext("2d");

const wheel = document.getElementById("wheel");
const spinButton = document.getElementById("spinButton");

const winModal = document.getElementById("winModal");


// ==========================================
// 2. PRIZE DISTRIBUTION
// ==========================================

const prizes = [
    "₱20",
    "₱50",
    "₱100",
    "₱500",
    "₱1,000",
    "₱100",
    "₱50",
    "₱20"
];


// Prize colors

const prizeColors = {
    "₱20": "#E53935",
    "₱50": "#FB8C00",
    "₱100": "#43A047",
    "₱500": "#1E88E5",
    "₱1,000": "#8E24AA"
};


// Only ₱100 segments are winners

const winningIndices = [2, 5];


// Calculate segment angle automatically

const segmentAngle = 360 / prizes.length;


// ==========================================
// 3. SPIN VARIABLES
// ==========================================

let currentRotation = 0;
let isSpinning = false;

const SPIN_DURATION = 6000;
const FULL_ROTATIONS = 8;
const DRIFT_CHANCE = 0.35;


// ==========================================
// 4. PESO IMAGES
// ==========================================

const pesoFiles = {

    "₱20": "Pesos-img/20.jpg",
    "₱50": "Pesos-img/50.jpg",
    "₱100": "Pesos-img/100.jpg",
    "₱500": "Pesos-img/500.jpg",
    "₱1,000": "Pesos-img/1000.jpg"

};

const pesoImages = {};


// Load all peso images

Object.entries(pesoFiles).forEach(([prize, path]) => {

    const img = new Image();

    img.onload = () => {

        drawWheel();

        console.log("Loaded image:", prize);

    };

    img.onerror = () => {

        console.error("Image failed to load:", path);

        drawWheel();

    };

    img.src = path;

    pesoImages[prize] = img;

});


// ==========================================
// 5. DRAW ROULETTE WHEEL
// ==========================================

function drawWheel() {

    const center = canvas.width / 2;
    const radius = canvas.width / 2;

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    prizes.forEach((prize, index) => {

        // Segment angles

        const startAngle =
            (index * segmentAngle - 90) * Math.PI / 180;

        const endAngle =
            ((index + 1) * segmentAngle - 90) * Math.PI / 180;


        // Draw colored segment

        ctx.beginPath();

        ctx.moveTo(center, center);

        ctx.arc(
            center,
            center,
            radius,
            startAngle,
            endAngle
        );

        ctx.closePath();

        ctx.fillStyle = prizeColors[prize];

        ctx.fill();


        // Segment border

        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 3;

        ctx.stroke();


        // ==================================
        // IMAGE POSITION
        // ==================================

        const middleAngle =
            (index * segmentAngle + segmentAngle / 2 - 90)
            * Math.PI / 180;


        // Position image toward outer edge

        const imageRadius = radius * 0.70;

        const x =
            center + imageRadius * Math.cos(middleAngle);

        const y =
            center + imageRadius * Math.sin(middleAngle);


        // Get corresponding peso image

        const img = pesoImages[prize];

        ctx.save();

        ctx.translate(x, y);


        // Rotate image along segment

        ctx.rotate(middleAngle + Math.PI / 2);


        // ==================================
        // DRAW PESO IMAGE WITHOUT STRETCHING
        // ==================================

        if (img && img.complete && img.naturalWidth > 0) {

            // Maximum image dimensions

            const maxWidth = 180;
            const maxHeight = 200;


            // Original image dimensions

            const originalWidth = img.naturalWidth;
            const originalHeight = img.naturalHeight;


            // Calculate scale while preserving proportions

            const scale = Math.min(
                maxWidth / originalWidth,
                maxHeight / originalHeight
            );


            // Final image dimensions

            const imageWidth = originalWidth * scale;
            const imageHeight = originalHeight * scale;


            // Draw image with original proportions

            ctx.drawImage(
                img,
                -imageWidth / 2,
                -imageHeight / 2,
                imageWidth,
                imageHeight
            );

        } else {

            // Fallback text if image is unavailable

            ctx.fillStyle = "#FFFFFF";

            ctx.font = "bold 30px Arial";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            ctx.fillText(prize, 0, 0);

        }

        ctx.restore();

    });

}


// ==========================================
// 6. ANIMATION EASING
// ==========================================

function easeOutQuint(t) {

    return 1 - Math.pow(1 - t, 5);

}


function easeOutCubic(t) {

    return 1 - Math.pow(1 - t, 3);

}


// ==========================================
// 7. SPIN ROULETTE
// ==========================================

function spinWheel() {

    // Prevent multiple spins

    if (isSpinning) return;


    isSpinning = true;


    // Disable center image button

    spinButton.disabled = true;

    spinButton.classList.add("spinning");




    // Current wheel position

    const currentBase =
        ((currentRotation % 360) + 360) % 360;


    // Number of full rotations

    const additionalSpins = 360 * FULL_ROTATIONS;


    // Determine suspenseful scenario

    const isDriftScenario =
        Math.random() < DRIFT_CHANCE;


    // ==================================
    // SELECT WINNING SEGMENT
    // ==================================

    let targetIndex;

    if (isDriftScenario) {

        // Randomly select one of the two ₱100 segments

        targetIndex =
            winningIndices[
                Math.floor(Math.random() * winningIndices.length)
            ];

    } else {

        targetIndex =
            winningIndices[
                Math.floor(Math.random() * winningIndices.length)
            ];

    }


    // Slight random stopping variation

    const offset =
        Math.random() * (segmentAngle * 0.6)
        - (segmentAngle * 0.3);


    // Target segment center

    const targetAngle =
        targetIndex * segmentAngle +
        segmentAngle / 2 +
        offset;


    // Calculate final wheel rotation

    const targetMod =
        ((360 - targetAngle) % 360 + 360) % 360;


    const rotationDifference =
        (targetMod - currentBase + 360) % 360;


    const targetRotation =
        currentRotation +
        additionalSpins +
        rotationDifference;


    // ==================================
    // START ANIMATION
    // ==================================

    const startRotation = currentRotation;

    const startTime = performance.now();


    const easing = isDriftScenario
        ? easeOutCubic
        : easeOutQuint;


    function animate(now) {

        const elapsed = now - startTime;

        const progress = Math.min(
            elapsed / SPIN_DURATION,
            1
        );

        const easedProgress = easing(progress);


        // Update rotation

        currentRotation =
            startRotation +
            (targetRotation - startRotation) * easedProgress;


        // Apply wheel rotation

        wheel.style.transform =
            `rotate(${currentRotation}deg)`;


        if (progress < 1) {

            requestAnimationFrame(animate);

        } else {

            // Ensure exact final position

            currentRotation = targetRotation;

            wheel.style.transform =
                `rotate(${currentRotation}deg)`;


            // Finish spin

            finishSpin();

        }

    }


    requestAnimationFrame(animate);

}


// ==========================================
// 8. FINISH SPINNING
// ==========================================

function finishSpin() {

    isSpinning = false;


    // Enable center image button again

    spinButton.disabled = false;

    spinButton.classList.remove("spinning");



    // Display winning popup

    setTimeout(() => {

        winModal.classList.add("show");

    }, 400);

}


// ==========================================
// 9. CLOSE WINNING MODAL
// ==========================================

function closeModal() {

    winModal.classList.remove("show");

}


// ==========================================
// 10. INITIALIZE GAME
// ==========================================


// Draw roulette immediately

drawWheel();


// Log prize distribution

console.log("TheMoneyRoulette initialized!");

console.log("Prize distribution:", prizes);

console.log("Total segments:", prizes.length);

console.log("Winning segments:", winningIndices);