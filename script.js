console.log("JavaScript Pertemuan 8 aktif");

const eventName = "TechStarter Day";
const maxSeats = 40;
const STORAGE_KEY = "techstarter.registrations.v1";

let editingId = null;

function loadRegistrations() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Data localStorage tidak valid:", error);
    return [];
  }
}

let registrations = loadRegistrations();

function saveRegistrations() {
  const json = JSON.stringify(registrations);
  localStorage.setItem(STORAGE_KEY, json);
}

function getUsedSeats(excludeId = null) {
  return registrations.reduce((total, item) => {
    if (excludeId !== null && item.id === excludeId) {
      return total;
    }
    return total + item.seats;
  }, 0);
}

function checkSeats(requested) {
  const remaining = maxSeats - getUsedSeats();

  if (!Number.isInteger(requested) || requested <= 0) {
    return "Masukkan jumlah kursi berupa bilangan bulat lebih dari 0.";
  }

  if (requested <= remaining) {
    return `Tersedia. Sisa saat ini ${remaining} kursi.`;
  }

  return `Tidak cukup. Hanya tersisa ${remaining} kursi.`;
}

function registerSeats(requested) {
  const remaining = maxSeats - getUsedSeats();

  if (!Number.isInteger(requested) || requested <= 0) {
    return "Input tidak valid.";
  }

  if (requested > remaining) {
    return `Gagal. Hanya tersisa ${remaining} kursi.`;
  }

  registrations.push({
    id: Date.now(),
    name: `Peserta ${registrations.length + 1}`,
    seats: requested
  });
  saveRegistrations();
  renderRegistrations();
  return `Berhasil. Total terpakai sekarang ${getUsedSeats()}/${maxSeats}.`;
}

// Komponen Cek Kursi (Pertemuan 7)
const seatForm = document.querySelector("#seatForm");
const seatRequestInput = document.querySelector("#seatRequest");
const seatMessage = document.querySelector("#seatMessage");

function setSeatStatus(message, type) {
  if (!seatMessage) return;
  seatMessage.textContent = message;
  seatMessage.classList.remove("neutral", "success", "error");
  seatMessage.classList.add(type);
}

if (seatForm && seatRequestInput && seatMessage) {
  seatForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const requested = Number(seatRequestInput.value);
    const remaining = maxSeats - getUsedSeats();

    if (!Number.isInteger(requested) || requested <= 0) {
      setSeatStatus("Masukkan jumlah kursi bulat lebih dari 0.", "error");
      return;
    }

    if (requested <= remaining) {
      setSeatStatus(`Tersedia. Masih ada ${remaining} kursi.`, "success");
    } else {
      setSeatStatus(`Tidak cukup. Sisa kursi hanya ${remaining}.`, "error");
    }
  });

  seatRequestInput.addEventListener("input", function () {
    setSeatStatus("Nilai berubah. Tekan Cek Kursi untuk memeriksa.", "neutral");
  });
}

// Komponen CRUD Registrasi (Pertemuan 8)
const registrationForm = document.querySelector("#registrationForm");
const participantNameInput = document.querySelector("#participantName");
const seatRequestCrudInput = document.querySelector("#seatRequestCrud");
const submitRegistrationBtn = document.querySelector("#submitRegistrationBtn");
const registrationList = document.querySelector("#registrationList");
const registrationSummary = document.querySelector("#registrationSummary");
const crudMessage = document.querySelector("#crudMessage");

function setCrudStatus(message, type) {
  if (!crudMessage) return;
  crudMessage.textContent = message;
  crudMessage.classList.remove("neutral", "success", "error");
  crudMessage.classList.add(type);
}

function startEdit(item) {
  editingId = item.id;
  if (participantNameInput) participantNameInput.value = item.name;
  if (seatRequestCrudInput) seatRequestCrudInput.value = String(item.seats);
  if (submitRegistrationBtn) submitRegistrationBtn.textContent = "Update Registrasi";
  if (participantNameInput) participantNameInput.focus();
  setCrudStatus("Mode edit aktif. Ubah data lalu tekan Update Registrasi.", "neutral");
}

function deleteRegistration(id) {
  registrations = registrations.filter((item) => item.id !== id);
  if (editingId === id) {
    editingId = null;
    if (registrationForm) registrationForm.reset();
    if (submitRegistrationBtn) submitRegistrationBtn.textContent = "Simpan Registrasi";
  }
  saveRegistrations();
  renderRegistrations();
  setCrudStatus("Registrasi dihapus.", "success");
}

function renderRegistrations() {
  if (!registrationList || !registrationSummary) return;

  registrationList.replaceChildren();

  for (const item of registrations) {
    const li = document.createElement("li");
    li.className = "registration-item";

    const textSpan = document.createElement("span");
    textSpan.textContent = `${item.name} : ${item.seats} kursi`;

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "registration-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", function () {
      startEdit(item);
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Hapus";
    deleteButton.addEventListener("click", function () {
      deleteRegistration(item.id);
    });

    actionsDiv.append(editButton, deleteButton);
    li.append(textSpan, actionsDiv);
    registrationList.append(li);
  }

  const used = getUsedSeats();
  const remaining = maxSeats - used;
  registrationSummary.textContent =
    registrations.length === 0
      ? `Belum ada registrasi. 0/${maxSeats} kursi terpakai, sisa ${remaining}.`
      : `${registrations.length} registrasi, ${used}/${maxSeats} kursi terpakai, sisa ${remaining}.`;
}

if (registrationForm && participantNameInput && seatRequestCrudInput) {
  registrationForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = participantNameInput.value.trim();
    const seats = Number(seatRequestCrudInput.value);

    if (name.length < 2) {
      setCrudStatus("Nama minimal 2 karakter.", "error");
      return;
    }

    if (!Number.isInteger(seats) || seats <= 0) {
      setCrudStatus("Jumlah kursi harus bilangan bulat positif.", "error");
      return;
    }

    const usedWithoutCurrent = getUsedSeats(editingId);
    if (usedWithoutCurrent + seats > maxSeats) {
      setCrudStatus("Kursi tidak mencukupi.", "error");
      return;
    }

    if (editingId === null) {
      registrations.push({ id: Date.now(), name, seats });
      setCrudStatus("Registrasi ditambahkan.", "success");
    } else {
      const index = registrations.findIndex((item) => item.id === editingId);
      if (index !== -1) {
        registrations[index] = { ...registrations[index], name, seats };
      }
      editingId = null;
      if (submitRegistrationBtn) submitRegistrationBtn.textContent = "Simpan Registrasi";
      setCrudStatus("Registrasi diperbarui.", "success");
    }

    saveRegistrations();
    renderRegistrations();
    registrationForm.reset();
  });

  participantNameInput.addEventListener("input", function () {
    if (editingId === null) {
      setCrudStatus("Masukkan nama dan jumlah kursi lalu tekan Simpan Registrasi.", "neutral");
    }
  });
}

// Tombol legacy P6 tetap aman jika elemennya ada di halaman
const checkSeatBtn = document.querySelector("#checkSeatBtn");
if (checkSeatBtn) {
  checkSeatBtn.addEventListener("click", function () {
    const requested = Number(prompt("Berapa kursi yang ingin dicek?"));
    const result = checkSeats(requested);
    console.log(result);
    alert(result);
  });
}

renderRegistrations();