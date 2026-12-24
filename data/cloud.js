/* Members' pages: Firebase settings. The web config is not a secret; access is controlled by firestore.rules.
   The manual has no member list of its own: it uses Psych Tickler's (programs/{join code}/members), so one approval opens both apps. */
window.CLOUD_CONFIG = {
  firebase: {
    apiKey: 'AIzaSyCPGCe84bMyj3aZnLRfrLwSFKy3AI1QtgY',
    authDomain: 'batch-tickler.firebaseapp.com',
    projectId: 'batch-tickler',
    storageBucket: 'batch-tickler.firebasestorage.app',
    messagingSenderId: '356707405669',
    appId: '1:356707405669:web:cbc941c3629bdf0444db8c'
  },
  root: 'programs',
  owners: ['isaymotion@gmail.com'],
  tickler: 'https://isaymotion.github.io/psychtickler/#/sync'
};
