// report.js

let selectedLat = null;
let selectedLng = null;
let marker = null;

/* ================= MAP ================= */

const map = L.map("map").setView([20.5937, 78.9629], 5); // India

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors"
}).addTo(map);

// User selects FINAL incident location
map.on("click", function (e) {
    selectedLat = e.latlng.lat;
    selectedLng = e.latlng.lng;

    if (marker) {
        marker.remove();
    }

    marker = L.marker([selectedLat, selectedLng]).addTo(map);

    console.log("📍 Final location selected:", selectedLat, selectedLng);
});

/* ================= SUBMIT ================= */

document.getElementById("submitReport").addEventListener("click", async () => {

    const incidentType = document.getElementById("incidentType").value;
    const incidentTime = document.getElementById("incidentTime").value;

    // Validation
    if (!selectedLat || !selectedLng) {
        alert("Please select the incident location on the map.");
        return;
    }

    if (!incidentType) {
        alert("Please select the type of harassment.");
        return;
    }

    if (!incidentTime) {
        alert("Please select the time of incident.");
        return;
    }

    const safeLat = Number(selectedLat.toFixed(3));
    const safeLng = Number(selectedLng.toFixed(3));
    const incidentDate = new Date(incidentTime);

    try {
        await window.addDoc(
            window.collection(window.db, "incidents"),
            {
                lat: safeLat,
                lng: safeLng,
                type: incidentType,
                incidentTime: incidentDate,
                reportedAt: window.serverTimestamp(),
                source: "map-pin"
            }
        );

        alert("Report submitted successfully ✅");

        // Reset UI
        marker.remove();
        marker = null;
        selectedLat = null;
        selectedLng = null;
        document.getElementById("incidentType").value = "";
        document.getElementById("incidentTime").value = "";

    } catch (error) {
        console.error("Firestore error:", error);
        alert("Report is not submitted");
    }
});

