PrepAnalytics BD — Netlify + Firebase দ্রুত সেটআপ গাইড
=====================================================

১. এই ZIP ফাইলটি Extract করুন। ভেতরের সব ফাইল সরাসরি রুট ফোল্ডারেই আছে।
২. firebase-sync.js ফাইলটি Notepad বা VS Code-এ ওপেন করে আপনার Firebase Project Settings থেকে পাওয়া firebaseConfig বসিয়ে Save করুন।
৩. Firebase Console -> Authentication (Email/Password) চালু করে অ্যাডমিন ইমেইল-পাসওয়ার্ড বানান এবং User UID কপি করুন।
৪. Firebase Console -> Firestore Database -> Rules ট্যাবে firestore.rules ফাইলের কোড পেস্ট করে YOUR_ADMIN_UID_1 এর জায়গায় আপনার UID বসিয়ে Publish করুন।
৫. পুরো ফোল্ডারটি (index.html, admin-uploader.html, firebase-sync.js, manifest.json, sw.js, icon-192.png, icon-512.png) সরাসরি Netlify Drop-এ আপলোড করুন।
৬. লাইভ হওয়ার পর your-site.netlify.app/admin-uploader.html লিংকে গিয়ে PrepAnalytics_Sample_Questions.csv (বা আপনার নিজের Excel/CSV ফাইল) আপলোড করলেই সব প্রশ্ন ক্লাউডে লাইভ হয়ে যাবে।
