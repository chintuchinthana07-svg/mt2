let rawText = "";
let doctorName = "";
let medicines = [];

// OCR scan
function scanText() {
    let file = document.getElementById("upload").files[0];
    if (!file) {
        alert("Please upload a prescription image first");
        return;
    }

    document.getElementById("result").innerText = "🔍 Scanning...";

    Tesseract.recognize(file, 'eng', { logger: m => console.log(m) })
    .then(({ data: { text } }) => { 
        rawText = text; 
        processText(text); 
    });
}

// Process OCR text
function processText(text) {
    let lines = text.split("\n");
    medicines = [];
    doctorName = "";

    lines.forEach(line => {
        let clean = line.trim();
        if (/dr\.|md|clinic/i.test(clean)) {
            if (!doctorName.includes(clean)) doctorName += clean + " | ";
        }
        if (/(tab|tablet|cap|capsule|syrup|mg|ml)/i.test(clean)) {
            if (!medicines.includes(clean)) medicines.push(clean);
        }
    });

    if (doctorName.endsWith(" | ")) doctorName = doctorName.slice(0, -3);
    displayResult();
}

// Display scanned data
function displayResult() {
    let output = "👨‍⚕️ Doctor(s): " + (doctorName || "Not found") + "\n\n💊 Medicines:\n";
    if (medicines.length === 0) output += "No medicines detected";
    else medicines.forEach((med, i) => { output += (i+1) + ". " + med + "\n"; });

    document.getElementById("result").innerText = output;
}

// Save prescription
function saveData() {
    if (medicines.length === 0) {
        alert("No medicines to save");
        return;
    }
    let data = { doctors: doctorName, medicines: medicines, timestamp: new Date().toLocaleString() };
    localStorage.setItem("prescriptionData", JSON.stringify(data));
    alert("✅ Prescription saved successfully!");
}

// Save next checkup reminder
function saveReminder() {
    const date = document.getElementById("nextCheckup").value;
    if (!date) {
        alert("Select a date first");
        return;
    }

    localStorage.setItem("nextCheckupDate", date);
    document.getElementById("savedReminder").innerText = `📅 Next checkup date saved: ${date}`;

    const today = new Date().toISOString().slice(0,10);
    if (date === today) alert("⚠️ Your checkup is today!");
}

// Load saved reminder on page load
window.onload = () => {
    const savedDate = localStorage.getItem("nextCheckupDate");
    if (savedDate) {
        document.getElementById("savedReminder").innerText = `📅 Next checkup date: ${savedDate}`;
        document.getElementById("nextCheckup").value = savedDate;
    }
};