import { registerStudent, getStudents, updateStudent, adminLogin, adminLogout, getSettings, saveSettings, getBanners } from "./firebase.js";
window.NMAFirebase = { registerStudent, getStudents, updateStudent, adminLogin, adminLogout, getSettings, saveSettings, getBanners };
window.dispatchEvent(new Event("nma-firebase-ready"));
