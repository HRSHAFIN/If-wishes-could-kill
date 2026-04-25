document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const pageLanding = document.getElementById('page-landing');
    const pageInput = document.getElementById('page-input');
    const pageProcessing = document.getElementById('page-processing');
    const pageResult = document.getElementById('page-result');
    
    const btnStart = document.getElementById('btn-start');
    const wishForm = document.getElementById('wish-form');
    const btnReset = document.getElementById('btn-reset');
    
    const processingText = document.getElementById('processing-text');
    const displayName = document.getElementById('display-name');
    const countdownEl = document.getElementById('countdown');
    const consequenceMsg = document.getElementById('consequence-message');

    let countdownInterval;

    // --- Check Existing Pact ---
    // If a user already made a wish, send them straight to the result/countdown screen.
    const activePact = localStorage.getItem('darkWishData');
    if (activePact) {
        const data = JSON.parse(activePact);
        showResultPage(data);
    }

    // --- Navigation Logic ---
    btnStart.addEventListener('click', () => {
        switchPage(pageLanding, pageInput);
    });

    wishForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('user-name').value;
        const dob = document.getElementById('user-dob').value;
        const wish = document.getElementById('user-wish').value;

        // Set deadline: 24 hours from now (Change 24 * 60 * 60 * 1000 to a smaller number like 10000 for a 10s demo)
        const durationMS = 24 * 60 * 60 * 1000; 
        const deadline = new Date().getTime() + durationMS;

        const pactData = { name, dob, wish, deadline };
        localStorage.setItem('darkWishData', JSON.stringify(pactData));

        simulateProcessing(pactData);
    });

    btnReset.addEventListener('click', () => {
        localStorage.removeItem('darkWishData');
        clearInterval(countdownInterval);
        document.body.style.animation = ""; // Remove any global flickers
        switchPage(pageResult, pageLanding);
        wishForm.reset();
        consequenceMsg.classList.add('hidden');
    });

    // --- Utility Functions ---

    function switchPage(hidePage, showPage) {
        hidePage.classList.remove('fade-in');
        hidePage.classList.add('hidden');
        showPage.classList.remove('hidden');
        // trigger reflow
        void showPage.offsetWidth; 
        showPage.classList.add('fade-in');
    }

    function simulateProcessing(data) {
        switchPage(pageInput, pageProcessing);
        
        const messages = [
            "Connecting to the void...",
            "Analyzing your soul...",
            "Weighing the consequence...",
            "Pact accepted."
        ];

        let msgIndex = 0;
        const msgInterval = setInterval(() => {
            msgIndex++;
            if (msgIndex < messages.length) {
                processingText.innerText = messages[msgIndex];
                processingText.setAttribute('data-text', messages[msgIndex]);
            } else {
                clearInterval(msgInterval);
                setTimeout(() => showResultPage(data), 800);
            }
        }, 1200);
    }

    function showResultPage(data) {
        // Hide all other pages just in case
        pageLanding.classList.add('hidden');
        pageInput.classList.add('hidden');
        pageProcessing.classList.add('hidden');
        
        displayName.innerText = data.name;
        
        pageResult.classList.remove('hidden');
        pageResult.classList.add('fade-in');

        startCountdown(data.deadline);
    }

    function startCountdown(deadline) {
        clearInterval(countdownInterval);

        function updateTimer() {
            const now = new Date().getTime();
            const distance = deadline - now;

            if (distance <= 0) {
                clearInterval(countdownInterval);
                countdownEl.innerText = "00:00:00";
                triggerConsequence();
                return;
            }

            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);

            // Format to maintain 2 digits (e.g., 09:05:02)
            countdownEl.innerText = 
                String(hours).padStart(2, '0') + ":" + 
                String(minutes).padStart(2, '0') + ":" + 
                String(seconds).padStart(2, '0');
        }

        updateTimer(); // Initial call
        countdownInterval = setInterval(updateTimer, 1000);
    }

    function triggerConsequence() {
        // Visual effects for consequence
        document.body.style.animation = "flicker 0.2s 5";
        countdownEl.classList.add('text-red-800');
        countdownEl.classList.remove('text-rose-600', 'drop-shadow-[0_0_10px_rgba(225,29,72,0.8)]');
        
        consequenceMsg.classList.remove('hidden');
        consequenceMsg.classList.add('fade-in');
    }
});