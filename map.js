// map.js

/* ================= MAP SETUP ================= */

const map = L.map("map").setView([20.5937, 78.9629], 5); // India

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors"
}).addTo(map);

/* ================= WAIT FOR FIREBASE ================= */

function waitForFirestore() {
    return new Promise((resolve) => {
        const check = () => {
            if (
                window.firestoreDB &&
                typeof window.firestoreCollection === "function" &&
                typeof window.firestoreGetDocs === "function"
            ) {
                resolve();
            } else {
                requestAnimationFrame(check);
            }
        };
        check();
    });
}

/* ================= LOAD HEATMAP ================= */

async function loadHeatmapData() {
    await waitForFirestore(); // 🔑 KEY LINE

    try {
        const snapshot = await window.firestoreGetDocs(
            window.firestoreCollection(window.firestoreDB, "incidents")
        );

        const heatPoints = [];

        snapshot.forEach(doc => {
            const data = doc.data();

            if (typeof data.lat === "number" && typeof data.lng === "number") {
                heatPoints.push([
                    data.lat,
                    data.lng,
                    0.6
                ]);
            }
        });

        if (heatPoints.length === 0) {
            console.warn("⚠️ No incident data found");
            return;
        }

        L.heatLayer(heatPoints, {
            radius: 28,
            blur: 22,
            maxZoom: 12,
            minOpacity: 0.4,
            gradient: {
                0.2: "#956fda",
                0.4: "#9c6fd6",
                0.6: "#e777b4",
                0.8: "#eb4343"
            }
        }).addTo(map);

        console.log("🔥 Heatmap loaded with", heatPoints.length, "points");

    } catch (error) {
        console.error("❌ Error loading heatmap:", error);
    }
}

/* ================= INIT ================= */

loadHeatmapData();
