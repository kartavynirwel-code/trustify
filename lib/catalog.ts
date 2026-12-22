export const partners = [
  "Tata AIG",
  "ICICI Lombard",
  "Bajaj General Insurance (formerly Bajaj Allianz)",
  "Go Digit",
  "HDFC ERGO",
  "Generali Central (formerly Future Generali)",
  "Care Health Insurance",
  "New India Assurance",
  "Oriental Insurance",
  "National Insurance",
  "Kiwi General Insurance",
  "Liberty Insurance",
  "Zuno Insurance",
  "United India Insurance",
  "SBI General Insurance",
  "IFFCO Tokio General Insurance",
  "Shriram General Insurance",
  "IndusInd General Insurance (formerly Reliance General)",
  "Magma General Insurance",
];
export const types = ["Motor", "Health", "Home", "Travel", "Business"] as const;
export const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
  }).format(n / 100);
export function contact() {
  // Only public click-to-chat links use this default. Automated alerts still require configuration.
  const configured =
    process.env.OWNER_WHATSAPP_NUMBER?.trim() || "+919329347029";
  const number = configured.replace(/[\s()-]/g, "").replace(/^\+/, "");
  return /^91[6-9]\d{9}$/.test(number || "") ? "https://wa.me/" + number : "";
}
