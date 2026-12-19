// STEP 1: Paste your published Google Sheets CSV link between the quotation marks below.
const GOOGLE_SHEETS_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTYz7GKCS3NEeSsWYaHmr2IlEcRAJ9jd6oGd084sZRv-clfd_m95Ou5gABRVzJ7oxxvC2DM0ftzPH3S/pub?gid=406226355&single=true&output=csv";
Chart.register(ChartDataLabels);
const activityMetrics = [
  ["Books Received", "No. of Books Received"],
  ["Books Transferred", "No. of Books Transferred"],
  ["Books Cost Recovered", "No. of Books Cost Recovered"],
  ["Books Ready for Binding", "No. of Books Ready for Binding"],
  ["Books Sent to Binding", "No. of Books Sent to Binding"],
  ["Books Pending from Binder", "No. of Books Pending from Binder"],
  ["Special Issues", "No. of Special Issues"],
  ["Books Added", "No. of Books Added"],
  ["Books Written Off", "No. of Books Written Off"],
  ["Books Replaced", "No. of Books Replaced"]
];
const collectionMetrics = [
  ["Book Bank Books", "No. of Book Bank Books"],
  ["Non-Book Materials", "No of Non Book Materias"],
  ["E-Books Added", "No of E-Books Added"],
  ["Department Library Books", "No of Books in Department Libraries"],
  ["Standards", "No of Standards"],
  ["Back Volumes", "No of Back Volumes"]
];
const allMetrics = [...activityMetrics, ...collectionMetrics];
let records = [];
let activitiesChart = null;
let collectionChart = null;

const number = value => {
  const parsed = Number(String(value ?? "").replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : 0;
};
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const fmt = value => Number(value || 0).toLocaleString("en-IN");
const monthName = row => row.Month || row.month || row["Reporting Month"] || "Unnamed month";

function setStatus(message, kind="") {
  const el = document.getElementById("connectionStatus");
  el.className = `status ${kind}`;
  el.innerHTML = `<span class="status-dot"></span>${escapeHtml(message)}`;
}
function getMetric(row, header) { return number(row[header]); }

async function loadData() {
  if (!GOOGLE_SHEETS_CSV_URL.startsWith("http")) {
    setStatus("CSV link not added yet", "error");
    document.getElementById("comparisonBody").innerHTML =
      '<tr><td colspan="5">Open script.js and replace PASTE_YOUR_PUBLISHED_CSV_LINK_HERE with your Google Sheets published CSV link.</td></tr>';
    return;
  }
  setStatus("Loading Google Sheets data…");
  try {
    const response = await fetch(GOOGLE_SHEETS_CSV_URL, {cache:"no-store"});
    if (!response.ok) throw new Error(`Google Sheets returned ${response.status}`);
    const csv = await response.text();
    const parsed = Papa.parse(csv, {header:true, skipEmptyLines:true, transformHeader:h=>h.trim()});
    if (parsed.errors.length) console.warn("CSV parsing warnings:", parsed.errors);
    records = parsed.data.filter(row => monthName(row) !== "Unnamed month");
    if (!records.length) throw new Error("No monthly rows found. Check that the published tab is Monthly_Data and includes a Month column.");
    populateSelectors();
    renderDashboard();
    setStatus(`Connected · ${records.length} monthly records`, "ok");
    document.getElementById("lastUpdated").textContent = new Date().toLocaleString("en-IN");
  } catch (error) {
    console.error(error);
    setStatus("Could not load data", "error");
    document.getElementById("comparisonBody").innerHTML =
      `<tr><td colspan="5">Unable to load the sheet. Check the published CSV link and internet connection. Details: ${escapeHtml(error.message)}</td></tr>`;
  }
}
function populateSelectors() {
  const first = document.getElementById("monthOne");
  const second = document.getElementById("monthTwo");
  const previousFirst = first.value, previousSecond = second.value;
  const options = records.map((row,index)=>`<option value="${index}">${escapeHtml(monthName(row))}</option>`).join("");
  first.innerHTML = options;
  second.innerHTML = options;
  first.value = records.some(r=>monthName(r)===previousFirst) ? records.findIndex(r=>monthName(r)===previousFirst) : "0";
  second.value = records.some(r=>monthName(r)===previousSecond) ? records.findIndex(r=>monthName(r)===previousSecond) : String(Math.min(1,records.length-1));
  if (records.length > 1 && first.value === second.value) second.value = "1";
}
function selectedRows() {
  return [records[Number(document.getElementById("monthOne").value)] || records[0],
          records[Number(document.getElementById("monthTwo").value)] || records[records.length-1]];
}
function renderDashboard() {
  if (!records.length) return;
  const [a,b] = selectedRows();
  document.getElementById("monthOneHeading").textContent = monthName(a);
  document.getElementById("monthTwoHeading").textContent = monthName(b);
  document.getElementById("academicYear").textContent = `Academic year: ${a["Academic Year"] || b["Academic Year"] || "—"}`;
  const kpis = [
    ["Books received", "No. of Books Received"],
    ["Books added", "No of Books Added"],
    ["Ready for binding", "No. of Books Ready for Binding"],
    ["Pending from binder", "No. of Books Pending from Binder"]
  ];
  document.getElementById("kpiGrid").innerHTML = kpis.map(([label,key])=>{
    const av=getMetric(a,key), bv=getMetric(b,key), diff=bv-av;
    return `<article class="kpi-card"><span class="kpi-label">${label}</span><strong>${fmt(bv)}</strong><small>${escapeHtml(monthName(b))} · ${diff>0?"+":""}${fmt(diff)} vs ${escapeHtml(monthName(a))}</small></article>`;
  }).join("");
  document.getElementById("comparisonBody").innerHTML = allMetrics.map(([label,key])=>{
    const av=getMetric(a,key), bv=getMetric(b,key), diff=bv-av;
    const trend=diff>0?"Increased":diff<0?"Decreased":"No change";
    const cls=diff>0?"positive":diff<0?"negative":"neutral";
    return `<tr><td>${escapeHtml(label)}</td><td>${fmt(av)}</td><td>${fmt(bv)}</td><td class="${cls}">${diff>0?"+":""}${fmt(diff)}</td><td class="${cls}">${trend}</td></tr>`;
  }).join("");
  drawChart("activitiesChart", activityMetrics, a, b, "activities");
  drawChart("collectionChart", collectionMetrics, a, b, "collection");
}
function drawChart(canvasId, metrics, a, b, type) {
  const ctx=document.getElementById(canvasId);
  const config={
    type:"bar",
    data:{labels:metrics.map(m=>m[0]),datasets:[
      {label:monthName(a),data:metrics.map(m=>getMetric(a,m[1])),backgroundColor:"#2c70aa",borderRadius:5},
      {label:monthName(b),data:metrics.map(m=>getMetric(b,m[1])),backgroundColor:"#19a08e",borderRadius:5}
    ]},
    options:{responsive:true,maintainAspectRatio:false,indexAxis:"y",
      plugins:{legend:{position:"bottom"},tooltip:{mode:"index",intersect:false}},
      scales:{x:{beginAtZero:true,grid:{color:"#edf1f5"}},y:{grid:{display:false},ticks:{font:{size:10}}}}}
  };
  if (type==="activities" && activitiesChart) activitiesChart.destroy();
  if (type==="collection" && collectionChart) collectionChart.destroy();
  const chart=new Chart(ctx,config);
  if(type==="activities") activitiesChart=chart; else collectionChart=chart;
}
document.getElementById("monthOne").addEventListener("change",renderDashboard);
document.getElementById("monthTwo").addEventListener("change",renderDashboard);
document.getElementById("refreshButton").addEventListener("click",loadData);
loadData();
