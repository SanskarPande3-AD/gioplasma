// ================= GET HTML ELEMENTS =================
const Form = document.getElementById("dist");
const InputDist = document.getElementById("maxd");
const div = document.getElementById("123");
const div1 = document.getElementById("1234");

// ================= USER LOCATION =================
const userLat = Number(localStorage.getItem("latitude")) || 18.5204;
const userLng = Number(localStorage.getItem("longitude")) || 73.8567;

// ================= MAP INITIALIZE =================
const map = L.map("map").setView([userLat, userLng], 12);

// ================= TILE LAYER =================
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors",
}).addTo(map);

// ================= MARKER LAYERS =================
const donorsLayer = L.layerGroup().addTo(map);
const banksLayer = L.layerGroup().addTo(map);

// ================= ICONS =================
const donorIcon = L.icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

const bankIcon = L.icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

// ================= LOAD DONORS + BANKS =================
async function getDonors() {
  try {
    const res = await fetch("/searchDonors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bloodgroup: window.localStorage.getItem("bloodgroup"),
      }),
    });

    const data = await res.json();
    console.log("Search Data:", data);

    donorsLayer.clearLayers();
    banksLayer.clearLayers();

    // ---------- DONORS ----------
    if (data?.data?.donors?.length) {
      data.data.donors.forEach((donor) => {
        if (!donor?.location?.coordinates) return;

        const lat = donor.location.coordinates[1];
        const lng = donor.location.coordinates[0];

        const marker = L.marker([lat, lng], { icon: donorIcon }).bindPopup(`
            <b>${donor.name || "Donor"}</b><br>
            Blood Group: ${donor.bloodGroup || ""}<br>
            Contact: ${donor.contact || ""}
          `);

        donorsLayer.addLayer(marker);
      });
    }

    // ---------- BLOOD BANKS ----------
    if (data?.data?.banks?.length) {
      data.data.banks.forEach((bank) => {
        if (!bank?.location?.coordinates) return;

        const lat = bank.location.coordinates[1];
        const lng = bank.location.coordinates[0];

        const marker = L.marker([lat, lng], { icon: bankIcon }).bindPopup(`
            <b>${bank.name || "Blood Bank"}</b><br>
            Contact: ${bank.contact || ""}<br>
            Availability: ${bank.availibility || ""}
          `);

        banksLayer.addLayer(marker);
      });
    }
  } catch (err) {
    console.log("Map Loading Error:", err);
  }
}

// ================= SHOW LIST + FILTER =================
async function showList(e) {
  e.preventDefault();

  document.getElementById("err").style.display = "none";

  try {
    const res = await fetch("/showlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bloodgroup: localStorage.getItem("bloodgroup"),
        lng: localStorage.getItem("longitude"),
        lat: localStorage.getItem("latitude"),
        dist: InputDist.value * 1000,
      }),
    });

    const data = await res.json();
    console.log("List Data:", data);

    if (!data?.data?.donorslist?.length && !data?.data?.banklist?.length) {
      document.getElementById("err").style.display = "block";
    }

    // ---------- DONOR LIST ----------
    div.innerHTML = (data?.data?.donorslist || [])
      .map(
        (d) => `
      <div class="col-12 Box col-sm-10 col-md-5 px-4">
        <p>Name: <span>${d.name}</span></p>
        <p>Blood Group: <span>${d.bloodGroup}</span></p>
        <p>Contact: <span>${d.contact}</span></p>
        <p>Address: <span>${d.location?.formattedAddress || ""}</span></p>
      </div>
    `,
      )
      .join("");

    // ---------- BANK LIST ----------
    div1.innerHTML = (data?.data?.banklist || [])
      .map(
        (b) => `
      <div class="col-12 Box col-sm-10 col-md-5 px-4">
        <p>Name: <span>${b.name}</span></p>
        <p>Contact: <span>${b.contact}</span></p>
        <p>Availability: <span>${b.availibility}</span></p>
        <p>Address: <span>${b.location?.formattedAddress || ""}</span></p>
      </div>
    `,
      )
      .join("");

    // Reload markers after filter
    getDonors();
  } catch (err) {
    console.log("List Error:", err);
  }
}

// ================= EVENTS =================
Form.addEventListener("submit", showList);

// ================= INITIAL LOAD =================
getDonors();
