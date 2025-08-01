// This file contains PWA-related functionalities.

let deferredPrompt;

/**
 * Initializes PWA features, specifically the 'beforeinstallprompt' event listener.
 */
export function initPwa() {
    window.addEventListener('beforeinstallprompt', (e) => {
        // Prevent Chrome 67 and earlier from automatically showing the prompt
        e.preventDefault();
        // Stash the event so it can be triggered later.
        deferredPrompt = e;
        // Update UI to notify the user they can add to home screen
        const installButton = document.getElementById('install-button');
        if (installButton) {
            installButton.classList.remove('hidden');
        }
    });
}

/**
 * Handles the click event on the install button to show the PWA installation prompt.
 */
export function handleInstallClick() {
    const installButton = document.getElementById('install-button');
    if (deferredPrompt) {
        // Show the prompt
        deferredPrompt.prompt();
        // Wait for the user to respond to the prompt
        deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                console.log('User accepted the A2HS prompt');
                if (installButton) {
                    installButton.classList.add('hidden'); // Hide button after install
                }
            } else {
                console.log('User dismissed the A2HS prompt');
            }
            deferredPrompt = null;
        });
    }
}

/**
 * Registers the service worker for offline capabilities.
 */
export function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/service-worker.js')
            .then((registration) => {
                console.log('Service Worker registered with scope:', registration.scope);
            })
            .catch((error) => {
                console.error('Service Worker registration failed:', error);
            });
    }
}