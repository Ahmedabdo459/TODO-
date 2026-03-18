const monthNames = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];
let habits = JSON.parse(localStorage.getItem("habits_v3")) || [
  "الصلاة",
  "الرياضة",
];
let allData = JSON.parse(localStorage.getItem("master_progress_v3")) || {};

let now = new Date();
let currentMonth = now.getMonth();
let currentYear = now.getFullYear();

// تفعيل الوضع الليلي
const toggle = document.getElementById("dark-mode-toggle");
toggle.onclick = () => {
  document.body.classList.toggle("dark-mode");
  localStorage.setItem(
    "theme",
    document.body.classList.contains("dark-mode") ? "dark" : "light",
  );
};
if (localStorage.getItem("theme") === "dark")
  document.body.classList.add("dark-mode");

function init() {
  const select = document.getElementById("month-select");
  monthNames.forEach(
    (m, i) => (select.innerHTML += `<option value="${i}">${m}</option>`),
  );
  select.value = currentMonth;
  render();
}

function render() {
  const header = document.getElementById("days-header");
  const body = document.getElementById("habit-body");
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const monthKey = `${currentYear}-${currentMonth}`;
  const monthData = allData[monthKey] || {};

  // بناء الهيدر
  header.innerHTML = '<th class="sticky-col">العادة</th>';
  for (let i = 1; i <= daysInMonth; i++) header.innerHTML += `<th>${i}</th>`;

  // بناء الصفوف
  body.innerHTML = "";
  habits.forEach((habit, idx) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td class="sticky-col"><span>${habit}</span><button class="delete-btn" onclick="deleteHabit(${idx})">×</button></td>`;

    for (let i = 1; i <= daysInMonth; i++) {
      const td = document.createElement("td");
      const cell = document.createElement("div");
      const key = `${habit}-${i}`;
      cell.className = "cell " + (monthData[key] || "");
      cell.onclick = () => {
        if (
          !cell.classList.contains("done") &&
          !cell.classList.contains("missed")
        ) {
          cell.classList.add("done");
          monthData[key] = "done";
        } else if (cell.classList.contains("done")) {
          cell.classList.replace("done", "missed");
          monthData[key] = "missed";
        } else {
          cell.classList.remove("missed");
          delete monthData[key];
        }
        allData[monthKey] = monthData;
        save();
      };
      td.appendChild(cell);
      tr.appendChild(td);
    }
    body.appendChild(tr);
  });
  updateStats(daysInMonth, monthData);
}

function updateStats(days, data) {
  const calc = (s, e) => {
    let d = 0,
      t = 0;
    habits.forEach((h) => {
      for (let i = s; i <= e; i++) {
        if (i <= days) {
          t++;
          if (data[`${h}-${i}`] === "done") d++;
        }
      }
    });
    return t ? Math.round((d / t) * 100) : 0;
  };
  document.getElementById("w1").innerText = calc(1, 7) + "%";
  document.getElementById("w2").innerText = calc(8, 14) + "%";
  document.getElementById("w3").innerText = calc(15, 21) + "%";
  document.getElementById("w4").innerText = calc(22, 28) + "%";
  document.getElementById("w5").innerText = calc(29, 31) + "%";
  document.getElementById("month-stat").innerText = calc(1, 31) + "%";
}

function changeMonth(diff) {
  currentMonth += diff;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }
  document.getElementById("month-select").value = currentMonth;
  render();
}

function loadSelectedMonth() {
  currentMonth = parseInt(document.getElementById("month-select").value);
  render();
}

function save() {
  localStorage.setItem("habits_v3", JSON.stringify(habits));
  localStorage.setItem("master_progress_v3", JSON.stringify(allData));
  updateStats(
    new Date(currentYear, currentMonth + 1, 0).getDate(),
    allData[`${currentYear}-${currentMonth}`] || {},
  );
}

function addHabit() {
  const inp = document.getElementById("new-habit-input");
  if (inp.value.trim()) {
    habits.push(inp.value.trim());
    inp.value = "";
    save();
    render();
  }
}

function deleteHabit(idx) {
  if (confirm("حذف العادة؟")) {
    habits.splice(idx, 1);
    save();
    render();
  }
}

init();
