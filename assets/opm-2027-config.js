/* Set only approved 2027 endpoints on the target copy. Keep all credentials server-side. */
window.OPM_GATEWAY_URL = window.OPM_GATEWAY_URL || "https://script.google.com/macros/s/AKfycbwe-WYNdimsKagk2NoyWXNMxrPsifrmZRhxB8Ow9dbOpm18Bu6zW7k9m2npnpz3ehddjg/exec";
window.SHEET_API_URL = window.SHEET_API_URL || "https://script.google.com/macros/s/AKfycbzv3UsSBGnrJWsb33IpFddXfziweP05InFX5cLuajX7iTL2YrStvLslfhcP3B5zESz1/exec";
window.OPM_LAB_URL = window.OPM_LAB_URL || "https://script.google.com/macros/s/AKfycbwe5qHEyZ-53SybrsbDhjO1SKjrQ5KxvPH-3gcgPz_V68_degYVeqBPxYxv_H-dx5Ty8g/exec";
window.OPM_DOCUMENT_URL = window.OPM_DOCUMENT_URL || "https://script.google.com/macros/s/AKfycbzy_wtlkMbpC35KxVLP7ZvNOwjbvMj93KjcumkkVXUQK95m9p69KySu03gjkTAW6agr/exec";
window.CHRONIC_API_URL = ""; // Read only through scoped gateway.

/* Owner-reviewed public metadata only. Destination stays off until a separate
   authenticated service has been approved; never put APK URLs or tokens here. */
window.OPM_TAQREERI = Object.freeze({
  packageName: "com.taqreeri.work",
  version: "6.9.5",
  versionCode: 695,
  date: "",
  note: "تثبيت Android يدوي بعد اعتماد صفحة الدخول الخاصة.",
  approved: false,
  originalSigner: false,
  privatePageApproved: false,
  privateOrigin: ""
});
