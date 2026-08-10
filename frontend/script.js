/**
 * TrimURL - Frontend Script
 * Modern interactive logic for URL Shortening API
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const urlForm = document.getElementById('urlForm');
    const longUrlInput = document.getElementById('longUrlInput');
    const shortenBtn = document.getElementById('shortenBtn');
    const btnSpinner = document.getElementById('btnSpinner');
    const btnText = shortenBtn.querySelector('.btn-text');
    const btnIcon = shortenBtn.querySelector('.btn-icon');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    
    // Result Card Elements
    const resultCard = document.getElementById('resultCard');
    const originalUrlDisplay = document.getElementById('originalUrlDisplay');
    const shortUrlOutput = document.getElementById('shortUrlOutput');
    const copyBtn = document.getElementById('copyBtn');
    const openLinkBtn = document.getElementById('openLinkBtn');
    const toggleQrBtn = document.getElementById('toggleQrBtn');
    const qrBtnText = document.getElementById('qrBtnText');
    const qrContainer = document.getElementById('qrContainer');
    const qrImage = document.getElementById('qrImage');

    // History Elements
    const historySection = document.getElementById('historySection');
    const historyList = document.getElementById('historyList');
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');

    // Toast Element
    const toast = document.getElementById('toast');
    const toastText = document.getElementById('toastText');

    // Determine API Base URL dynamically (defaults to FastAPI backend at port 8000)
    const API_BASE_URL = (window.location.port === '8000')
        ? window.location.origin
        : 'http://localhost:8000';

    // Initial state setup
    loadHistory();

    // Event Listener: Form Submit
    urlForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideError();

        let targetUrl = longUrlInput.value.trim();
        if (!targetUrl) return;

        // Auto prepend protocol if missing
        if (!/^https?:\/\//i.test(targetUrl)) {
            targetUrl = 'https://' + targetUrl;
            longUrlInput.value = targetUrl;
        }

        // Show loading state
        setLoadingState(true);

        try {
            const response = await fetch(`${API_BASE_URL}/shorten`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ url: targetUrl }),
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.detail || 'Failed to shorten URL. Please check the backend connection.');
            }

            const data = await response.json();
            displayResult(data);
            saveToHistory(data);
        } catch (error) {
            showError(error.message || 'An unexpected error occurred.');
        } finally {
            setLoadingState(false);
        }
    });

    // Display Result Function
    function displayResult(data) {
        originalUrlDisplay.textContent = data.original_url;
        shortUrlOutput.value = data.short_url;
        openLinkBtn.href = data.short_url;

        // Generate QR code URL
        const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(data.short_url)}`;
        qrImage.src = qrApiUrl;

        // Reset QR view state
        qrContainer.classList.add('hidden');
        qrBtnText.textContent = 'Show QR Code';

        // Reveal result card with smooth scroll into view
        resultCard.classList.remove('hidden');
        resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Copy to Clipboard Event
    copyBtn.addEventListener('click', () => {
        if (shortUrlOutput.value) {
            copyToClipboard(shortUrlOutput.value);
        }
    });

    // Toggle QR Code View
    toggleQrBtn.addEventListener('click', () => {
        const isHidden = qrContainer.classList.contains('hidden');
        if (isHidden) {
            qrContainer.classList.remove('hidden');
            qrBtnText.textContent = 'Hide QR Code';
        } else {
            qrContainer.classList.add('hidden');
            qrBtnText.textContent = 'Show QR Code';
        }
    });

    // Helper: Copy to Clipboard
    function copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('Shortened link copied to clipboard!');
        }).catch(() => {
            // Fallback for older browsers
            shortUrlOutput.select();
            document.execCommand('copy');
            showToast('Shortened link copied to clipboard!');
        });
    }

    // Toast Notification helper
    function showToast(message) {
        toastText.textContent = message;
        toast.classList.remove('hidden');

        setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    }

    // Loading State Handler
    function setLoadingState(isLoading) {
        shortenBtn.disabled = isLoading;
        if (isLoading) {
            btnText.textContent = 'Shortening...';
            btnIcon.classList.add('hidden');
            btnSpinner.classList.remove('hidden');
        } else {
            btnText.textContent = 'Shorten';
            btnIcon.classList.remove('hidden');
            btnSpinner.classList.add('hidden');
        }
    }

    // Error Handlers
    function showError(msg) {
        errorText.textContent = msg;
        errorMessage.classList.remove('hidden');
    }

    function hideError() {
        errorMessage.classList.add('hidden');
    }

    // Local Storage History Management
    function getHistory() {
        try {
            return JSON.parse(localStorage.getItem('trimurl_history')) || [];
        } catch {
            return [];
        }
    }

    function saveToHistory(item) {
        let history = getHistory();
        // Avoid duplicate short urls
        history = history.filter(h => h.short_url !== item.short_url);
        history.unshift({
            ...item,
            timestamp: new Date().toISOString()
        });

        // Limit to 10 recent items
        if (history.length > 10) history.pop();

        localStorage.setItem('trimurl_history', JSON.stringify(history));
        renderHistory(history);
    }

    function loadHistory() {
        const history = getHistory();
        renderHistory(history);
    }

    function renderHistory(history) {
        if (!history || history.length === 0) {
            historySection.classList.add('hidden');
            return;
        }

        historyList.innerHTML = '';
        history.forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.innerHTML = `
                <div class="history-urls">
                    <a href="${item.short_url}" target="_blank" class="history-short">
                        <i class="fa-solid fa-link"></i> ${item.short_url}
                    </a>
                    <span class="history-original" title="${item.original_url}">
                        ${item.original_url}
                    </span>
                </div>
                <div class="history-actions">
                    <button class="btn btn-secondary copy-history-btn" data-url="${item.short_url}" title="Copy Link">
                        <i class="fa-solid fa-copy"></i>
                    </button>
                    <a href="${item.short_url}" target="_blank" class="btn btn-icon-only" title="Open Link">
                        <i class="fa-solid fa-up-right-from-square"></i>
                    </a>
                </div>
            `;
            historyList.appendChild(historyItem);
        });

        // Attach event listener for history copy buttons
        document.querySelectorAll('.copy-history-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const urlToCopy = e.currentTarget.getAttribute('data-url');
                if (urlToCopy) {
                    copyToClipboard(urlToCopy);
                }
            });
        });

        historySection.classList.remove('hidden');
    }

    // Clear History Event
    clearHistoryBtn.addEventListener('click', () => {
        localStorage.removeItem('trimurl_history');
        renderHistory([]);
        showToast('History cleared.');
    });
});
