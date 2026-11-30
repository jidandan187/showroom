(function(){
  const config = window.THOMY_FIREBASE_CONFIG;
  const valid = config && config.apiKey && config.apiKey !== "ISI_API_KEY" && config.projectId && config.projectId !== "ISI_PROJECT_ID";
  if(!valid){ console.warn("Thomy Showroom: konfigurasi Firebase belum diisi di firebase-config.js"); return; }
  try{
    if(!window.firebase || !firebase.apps.length) firebase.initializeApp(config);
    window.thomyAuth = firebase.auth();
    window.thomyDb = firebase.firestore();
  }catch(error){ console.error("Firebase gagal diinisialisasi:",error); }
})();
