document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('focus-toggle');
  const statusText = document.getElementById('status-text');

  // Read the last state from storage
  chrome.storage.local.get(['focusMode'], (result) => {
    const isActive = result.focusMode || false;
    toggle.checked = isActive;
    updateUI(isActive);
  });

  // When the toggle changes
  toggle.addEventListener('change', () => {
    const isActive = toggle.checked;
    
    // Save the state
    chrome.storage.local.set({ focusMode: isActive }, () => {
      updateUI(isActive);
      
      // Send a message to the active tab
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, { action: 'toggleFocus', status: isActive });
        }
      });
    });
  });

  function updateUI(isActive) {
    if (isActive) {
      statusText.textContent = 'Focus Mode: ON';
      statusText.classList.add('active');
    } else {
      statusText.textContent = 'Focus Mode: OFF';
      statusText.classList.remove('active');
    }
  }
});
