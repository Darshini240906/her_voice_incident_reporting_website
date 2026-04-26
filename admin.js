import { initializeApp } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";
import {
    getFirestore,
    collection,
    doc,
    getDocs,
    updateDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.9.0/firebase-firestore.js";

// Demo-only client-side passphrase. Do not treat this as secure authentication.
const ADMIN_PASSWORD = "HerVoiceAdmin2026!";
const loginPanel = document.getElementById("login-panel");
const dashboard = document.getElementById("dashboard");
const loginError = document.getElementById("login-error");
const summaryCards = document.getElementById("summaryCards");
const incidentStats = document.getElementById("incident-stats");
const incidentTableBody = document.getElementById("incident-table-body");
const loginForm = document.getElementById("login-form");

const firebaseConfig = window.HERVOICE_FIREBASE_CONFIG;

if (!firebaseConfig) {
    throw new Error("Missing Firebase config. Create firebase-config.js from firebase-config.example.js.");
}

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

function isAuthenticated() {
    return sessionStorage.getItem("hervoiceAdminAuth") === "true";
}

function showError(message) {
    loginError.textContent = message;
    loginError.classList.remove("hidden");
}

function clearError() {
    loginError.textContent = "";
    loginError.classList.add("hidden");
}

function showDashboard() {
    loginPanel.classList.add("hidden");
    dashboard.classList.remove("hidden");
    loadIncidents();
}

async function loadIncidents() {
    try {
        const snapshot = await getDocs(collection(db, "incidents"));
        const incidents = snapshot.docs.map(docSnapshot => {
            const data = docSnapshot.data();
            return {
                id: docSnapshot.id,
                type: data.type || "Unknown",
                source: data.source || "Unknown",
                lat: data.lat,
                lng: data.lng,
                assignedOfficer: data.assignedOfficer || "Unassigned",
                assignmentStatus: data.assignmentStatus || "pending",
                incidentTime: data.incidentTime ? data.incidentTime.toDate() : null,
                reportedAt: data.reportedAt ? data.reportedAt.toDate() : null
            };
        });

        incidents.sort((a, b) => (b.reportedAt?.getTime() || 0) - (a.reportedAt?.getTime() || 0));

        renderSummary(incidents);
        renderChartAnalytics(incidents);
        renderStats(incidents);
        renderTable(incidents);
    } catch (error) {
        console.error("Admin load error:", error);
        showError("Unable to load incident data. Please check the dashboard configuration.");
    }
}

function renderSummary(incidents) {
    const total = incidents.length;
    const urgent = incidents.filter(i => i.incidentTime && (Date.now() - i.incidentTime.getTime()) < 1000 * 60 * 60 * 24).length;
    const assignedCount = incidents.filter(i => i.assignmentStatus === "assigned").length;
    const types = [...new Set(incidents.map(i => i.type))];

    summaryCards.innerHTML = `
        <div class="summary-card">
            <strong>${total}</strong>
            <span>Total reports</span>
        </div>
        <div class="summary-card">
            <strong>${urgent}</strong>
            <span>Last 24 hours</span>
        </div>
        <div class="summary-card">
            <strong>${assignedCount}</strong>
            <span>Assigned officers</span>
        </div>
        <div class="summary-card">
            <strong>${types.length}</strong>
            <span>Harassment categories</span>
        </div>
    `;
}

function renderStats(incidents) {
    const counts = incidents.reduce((acc, incident) => {
        acc[incident.type] = (acc[incident.type] || 0) + 1;
        return acc;
    }, {});

    incidentStats.innerHTML = Object.entries(counts)
        .map(([type, count]) => `
            <div class="incident-stat">
                <span>${type}</span>
                <span>${count}</span>
            </div>
        `)
        .join("") || `<div class="incident-stat"><span>No reports yet</span><span>0</span></div>`;
}

function renderTable(incidents) {
    incidentTableBody.innerHTML = incidents
        .map(incident => `
            <tr>
                <td>${formatDate(incident.incidentTime)}</td>
                <td>${incident.type}</td>
                <td>${formatLocation(incident.lat, incident.lng)}</td>
                <td>${incident.source}</td>
                <td>${incident.assignedOfficer}</td>
                <td><button class="assign-btn" onclick="window.assignOfficer('${incident.id}')">${incident.assignmentStatus === "assigned" ? "Reassign" : "Assign"}</button></td>
            </tr>
        `)
        .join("");
}

function renderChartAnalytics(incidents) {
    const counts = incidents.reduce((acc, incident) => {
        acc[incident.type] = (acc[incident.type] || 0) + 1;
        return acc;
    }, {});

    const total = incidents.length || 1;
    const assignedCount = incidents.filter(i => i.assignmentStatus === "assigned").length;
    const unassignedCount = total - assignedCount;

    const typeRows = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .map(([type, count]) => {
            const width = Math.round((count / total) * 100);
            return `
                <div class="chart-bar">
                    <div class="chart-bar-label"><span>${type}</span><strong>${count}</strong></div>
                    <div class="chart-bar-track"><div class="chart-bar-fill" style="width: ${width}%"></div></div>
                </div>
            `;
        })
        .join("");

    const assignmentPercent = Math.round((assignedCount / total) * 100);

    document.getElementById("chartContainer").innerHTML = `
        <div class="chart-card glass">
            <h2>Report type distribution</h2>
            <div class="chart-bar-row">${typeRows}</div>
        </div>
        <div class="chart-card glass">
            <h2>Assignment status</h2>
            <div class="chart-bar-row">
                <div class="chart-bar">
                    <div class="chart-bar-label"><span>Assigned</span><strong>${assignedCount}</strong></div>
                    <div class="chart-bar-track"><div class="chart-bar-fill" style="width: ${assignmentPercent}%"></div></div>
                </div>
                <div class="chart-bar">
                    <div class="chart-bar-label"><span>Unassigned</span><strong>${unassignedCount}</strong></div>
                    <div class="chart-bar-track"><div class="chart-bar-fill" style="width: ${100 - assignmentPercent}%; background: linear-gradient(90deg, #f08b47, #f0c64b);"></div></div>
                </div>
            </div>
            <div class="assignment-summary">${assignmentPercent}% of reports have been assigned to officers.</div>
        </div>
    `;
}


function formatDate(value) {
    return value ? value.toLocaleString() : "Unknown";
}

function formatLocation(lat, lng) {
    return typeof lat === "number" && typeof lng === "number"
        ? `${lat.toFixed(3)}, ${lng.toFixed(3)}`
        : "Not set";
}

async function assignOfficer(incidentId) {
    const officerName = prompt("Enter the officer or team to assign to this incident:");
    if (!officerName) return;

    try {
        const incidentRef = doc(db, "incidents", incidentId);
        await updateDoc(incidentRef, {
            assignedOfficer: officerName,
            assignmentStatus: "assigned",
            assignedAt: serverTimestamp()
        });

        loadIncidents();
    } catch (error) {
        console.error("Assignment update error:", error);
        alert("Unable to assign officer. Please try again.");
    }
}

loginForm.addEventListener("submit", event => {
    event.preventDefault();
    const password = document.getElementById("adminPassword").value.trim();
    clearError();

    if (password === ADMIN_PASSWORD) {
        sessionStorage.setItem("hervoiceAdminAuth", "true");
        showDashboard();
    } else {
        showError("Incorrect passphrase. Please try again.");
    }
});

if (isAuthenticated()) {
    showDashboard();
}

window.assignOfficer = assignOfficer;
