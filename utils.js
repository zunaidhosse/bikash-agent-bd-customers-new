export const formatCurrency = (amount) => `${amount.toFixed(2)} TK`;

export const getLocalDateKey = () => {
    const today = new Date();
    // Adjust for timezone to get the local date string, not UTC
    const offset = today.getTimezoneOffset();
    const adjustedToday = new Date(today.getTime() - (offset * 60 * 1000));
    return adjustedToday.toISOString().split('T')[0];
};

// --- Web Audio API Sound Player ---
let audioContext;

/**
 * Plays a sound from a given URL using the Web Audio API.
 * Creates an AudioContext on the first user interaction.
 * @param {string} url - The URL of the sound file.
 * @param {number} volume - The volume to play the sound at (0.0 to 1.0).
 */
export function playSound(url, volume = 0.7) {
    if (!audioContext) {
        // The AudioContext must be created after a user gesture on the page.
        // We'll call `initAudioContext` from a click handler in script.js.
        console.warn("AudioContext not initialized. Call initAudioContext() on first user interaction.");
        return;
    }

    fetch(url)
        .then(response => response.arrayBuffer())
        .then(arrayBuffer => audioContext.decodeAudioData(arrayBuffer))
        .then(audioBuffer => {
            const source = audioContext.createBufferSource();
            source.buffer = audioBuffer;
            
            const gainNode = audioContext.createGain();
            gainNode.gain.setValueAtTime(volume, audioContext.currentTime);

            source.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            source.start(0);
        })
        .catch(error => console.error(`Error playing sound ${url}:`, error));
}


/**
 * Initializes the AudioContext. Must be called from a user gesture event handler.
 */
export function initAudioContext() {
    if (!audioContext) {
        try {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
            console.log("AudioContext initialized.");
        } catch (e) {
            console.error("Web Audio API is not supported in this browser.", e);
        }
    }
}