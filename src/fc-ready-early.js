// Dismiss Farcaster host splash ASAP (before heavy Three.js boot). No top-level await (Vite target).
(async()=>{
  try{
    const { sdk } = await import('@farcaster/miniapp-sdk');
    await sdk.actions.ready();
  }catch(_){ /* normal browser / no host bridge */ }
})();
