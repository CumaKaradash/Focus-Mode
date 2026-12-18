// General selectors to hide
const GENERAL_SELECTORS = [
  'aside', 
  'nav:not([role="navigation"])', // Main navigation is sometimes needed, so we select carefully
  'footer',
  '.sidebar', 
  '.ad', 
  '.advertisement', 
  '.social-share', 
  '.comments', 
  '#comments', 
  '.recommendations',
  '.related-posts',
  '.widget-area'
];

// YouTube-specific selectors
const YOUTUBE_SELECTORS = [
  '#related', 
  '#comments', 
  '#secondary', 
  '#merch-shelf',
  '#ticket-shelf'
];

let isFocusModeActive = false;

// Check the state when the page loads
chrome.storage.local.get(['focusMode'], (result) => {
  isFocusModeActive = result.focusMode || false;
  if (isFocusModeActive) {
    applyFocusMode(true);
  }
});

// Listen for messages from the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'toggleFocus') {
    isFocusModeActive = request.status;
    applyFocusMode(isFocusModeActive);
  }
});

function applyFocusMode(active) {
  const isYouTube = window.location.hostname.includes('youtube.com');
  const selectors = isYouTube ? [...GENERAL_SELECTORS, ...YOUTUBE_SELECTORS] : GENERAL_SELECTORS;

  selectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    elements.forEach(el => {
      if (active) {
        // Never hide the player on YouTube
        if (isYouTube && (el.id === 'player' || el.closest('#player-container'))) {
          return;
        }
        el.style.display = 'none';
      } else {
        el.style.display = ''; // Restore the original state
      }
    });
  });

  // Add a simple style rule for dynamically loaded content
  const styleId = 'focus-mode-style';
  let styleTag = document.getElementById(styleId);

  if (active) {
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = styleId;
      document.head.appendChild(styleTag);
    }
    
    let cssRules = selectors.map(s => `${s} { display: none !important; }`).join(' ');
    
    // YouTube only: keep the player visible
    if (isYouTube) {
      cssRules += ' #player, #player-container, #movie_player { display: block !important; }';
    }
    
    styleTag.textContent = cssRules;
  } else if (styleTag) {
    styleTag.remove();
  }
}

// Some sites load content dynamically, so watch for changes
const observer = new MutationObserver(() => {
  if (isFocusModeActive) {
    applyFocusMode(true);
  }
});

observer.observe(document.body, { childList: true, subtree: true });
