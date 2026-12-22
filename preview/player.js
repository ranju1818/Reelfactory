// Inside the player frame: ask the dashboard's in-memory project, or start one when the player is opened alone.
if (parent !== window && parent.__rfPreview) window.fetch = parent.__rfPreview; else location.replace('/');
if (window.fetch === parent.__rfPreview) await import('/engine/page.js');
