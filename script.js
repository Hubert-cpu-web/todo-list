const db = supabase.createClient("https://ekoqjctybyrbwbubotdb.supabase.co", "sb_publishable_7WqD4uCZ-5rpZDq3BojbGQ_xW8Hi4Fu")
const $ = (id) => document.getElementById(id);

async function tampilkan() {
  const { data, error } = await db.from("tugas").select("*").order("id");
  if (error) return alert(error.message);

  $("daftar").innerHTML = "";
  data.forEach((item) => {
    const li = document.createElement("li");
    if (item.selesai) li.classList.add("selesai");

    const teks = document.createElement("span");
    teks.textContent = item.teks;

    const hapus = document.createElement("button");
    hapus.textContent = "Hapus";
    hapus.onclick = (e) => {
      e.stopPropagation();
      simpan(db.from("tugas").delete().eq("id", item.id));
    };

    li.onclick = () =>
      simpan(db.from("tugas").update({ selesai: !item.selesai }).eq("id", item.id));

    li.append(teks, hapus);
    $("daftar").appendChild(li);
  });

  const beres = data.filter((t) => t.selesai).length;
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
  $("isian").value = "";
  simpan(db.from("tugas").insert({ teks: teks }));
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

mulai();

