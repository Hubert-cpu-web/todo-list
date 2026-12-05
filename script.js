const db = supabase.createClient("https://ekoqjctybyrbwbubotdb.supabase.co", "sb_publishable_7WqD4uCZ-5rpZDq3BojbGQ_xW8Hi4Fu")
const $ = (id) => document.getElementById(id);

function infoDeadline(tanggal) {
  const hariIni = new Date();
  hariIni.setHours(0, 0, 0, 0);
  const hari = Math.round((new Date(tanggal + "T00:00:00") - hariIni) / 86400000);

  if (hari < 0) return "🔴 Terlambat " + -hari + " hari";
  if (hari === 0) return "🔴 Hari ini!";
  if (hari <= 2) return "🟡 " + hari + " hari lagi";
  return "🟢 " + hari + " hari lagi";
}

async function tampilkan() {
  const { data, error } = await db.from("tugas").select("*").order("id");
  if (error) return alert(error.message);

  $("daftar").innerHTML = "";
  data.forEach((item) => {
    const li = document.createElement("li");
    if (item.selesai) li.classList.add("selesai");

    const teks = document.createElement("span");
    teks.textContent = item.teks;

    if (item.deadline && !item.selesai) {
      const ket = document.createElement("small");
      ket.textContent = infoDeadline(item.deadline);
      teks.append(document.createElement("br"), ket);
    }

    const edit = document.createElement("button");
    edit.textContent = "✏️";
    edit.onclick = (e) => {
      e.stopPropagation();
      const baru = prompt("Ubah tugas:", item.teks);
      if (baru && baru.trim()) {
        simpan(db.from("tugas").update({ teks: baru.trim() }).eq("id", item.id));
      }
    };

    const hapus = document.createElement("button");
    hapus.textContent = "Hapus";
    hapus.onclick = (e) => {
      e.stopPropagation();
      simpan(db.from("tugas").delete().eq("id", item.id));
    };

    li.onclick = () =>
      simpan(db.from("tugas").update({ selesai: !item.selesai }).eq("id", item.id));

    const aksi = document.createElement("div");
    aksi.className = "aksi";
    aksi.append(edit, hapus);

    li.append(teks, aksi);
    $("daftar").appendChild(li);
  });

  const beres = data.filter((t) => t.selesai).length;
  $("kebun").textContent = beres > 0 ? "🍊".repeat(beres) : "🌱";
  $("isiBar").style.width = (data.length ? (beres / data.length) * 100 : 0) + "%";
  $("info").textContent = data.length
    ? beres + " dari " + data.length + " tugas selesai 🧡"
    : "Belum ada tugas, santai dulu 🎧";
}

async function simpan(perintah) {
  const { error } = await perintah;
  if (error) alert(error.message);
  tampilkan();
}

function tambahTugas() {
  const teks = $("isian").value.trim();
  if (!teks) return;
  const deadline = $("tanggal").value || null;
  $("isian").value = "";
  $("tanggal").value = "";
  simpan(db.from("tugas").insert({ teks: teks, deadline: deadline }));
}

$("tombol").onclick = tambahTugas;
$("isian").onkeydown = (e) => { if (e.key === "Enter") tambahTugas(); };

$("masuk").onclick = async () => {
  const { error } = await db.auth.signInWithPassword({
    email: $("email").value,
    password: $("sandi").value,
  });
  if (error) return alert(error.message);
  $("login").style.display = "none";
  tampilkan();
};

async function mulai() {
  const { data } = await db.auth.getSession();
  if (data.session) {
    $("login").style.display = "none";
    tampilkan();
  } else {
    $("info").textContent = "Masuk dulu ya 🍊";
  }
}

$("keluar").onclick = async () => {
  await db.auth.signOut();
  location.reload();
};

mulai();

function pakaiTema(nama) { 
  document.body.className = nama;
  localStorage.setItem("tema", nama);
}

document.querySelectorAll(".tema button").forEach((btn) => {
  btn.onclick = () => pakaiTema(btn.dataset.tema);
});

pakaiTema(localStorage.getItem("tema") || "jeruk");