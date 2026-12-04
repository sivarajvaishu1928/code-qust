export const firebaseConfig = {
  apiKey: "AIzaSyCOGEu6NjdWD3CdvvbUMjogajcUlsn342o",
  authDomain: "code-quest-a5ccf.firebaseapp.com",
  projectId: "code-quest-a5ccf",
  storageBucket: "code-quest-a5ccf.firebasestorage.app",
  messagingSenderId: "801695439826",
  appId: "1:801695439826:web:20518ec8230c68fa18c60b"
};

export const firebaseConfigured = Object.values(firebaseConfig).every(value =>
  typeof value === "string" &&
  value.length > 0 &&
  !value.startsWith("YOUR_")
);
