// =========================================================
// form.js — Modul 3: validasi formulir & pesan WhatsApp
// =========================================================

function inisialisasiForm() {
  const form = document.querySelector("#form-pesan");
  const hasilPesan = document.querySelector("#hasil-pesan");
  const ringkasan = document.querySelector("#ringkasan");
  const tautanWa = document.querySelector("#tautan-wa");

  if (!form) {
    console.error("Elemen #form-pesan tidak ditemukan di HTML.");
    return;
  }

  // Nomor WhatsApp toko (FIKTIF, hanya untuk latihan)
  const NOMOR_TOKO = "6282191058821";

  // Pilih produk otomatis jika ada parameter ?produk=... dari halaman katalog
  const parameterUrl = new URLSearchParams(window.location.search);
  const produkDipilih = parameterUrl.get("produk");
  if (produkDipilih !== null && form.elements["produk"]) {
    const selectProduk = form.elements["produk"];
    const adaOpsi = Array.from(selectProduk.options).some(
      (opsi) => opsi.value === produkDipilih
    );
    if (adaOpsi) {
      selectProduk.value = produkDipilih;
    }
  }

  // 1. Aturan validasi: fungsi pemeriksa + pesan kesalahan untuk tiap kolom
  const aturan = {
    nama: {
      cek: (nilai) => nilai.trim().length >= 3,
      pesan: "Nama wajib diisi, minimal 3 huruf.",
    },
    wa: {
      cek: (nilai) => /^08\d{8,11}$/.test(nilai.trim()),
      pesan: "Nomor WhatsApp diawali 08 dan terdiri atas 10–13 digit angka.",
    },
    email: {
      // email boleh kosong; jika diisi, formatnya harus benar
      cek: (nilai) =>
        nilai.trim() === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nilai.trim()),
      pesan: "Format surel belum benar, contoh: nama@domain.com.",
    },
    produk: {
      cek: (nilai) => nilai !== "",
      pesan: "Silakan pilih produk.",
    },
    jumlah: {
      cek: (nilai) =>
        nilai.trim() !== "" &&
        Number.isInteger(Number(nilai)) &&
        Number(nilai) >= 1 &&
        Number(nilai) <= 50,
      pesan: "Jumlah harus bilangan bulat 1 sampai 50.",
    },
  };

  // 2. Menampilkan (atau menghapus) pesan kesalahan sebuah kolom
  function tampilkanError(input, pesan) {
    const targetId = input.id || input.name;
    const wadahError = document.querySelector(`#error-${targetId}`);
    if (wadahError) {
      wadahError.textContent = pesan;
    }
    input.setAttribute("aria-invalid", pesan !== "" ? "true" : "false");
  }

  // 3. Memeriksa satu kolom; hasilnya true (valid) atau false
  function validasiKolom(input) {
    if (!input) return true;

    if (input.type === "checkbox") {
      const dicentang = input.checked;
      tampilkanError(
        input,
        dicentang ? "" : "Centang persetujuan terlebih dahulu."
      );
      return dicentang;
    }

    const aturanKolom = aturan[input.name];
    if (!aturanKolom) return true;

    const valid = aturanKolom.cek(input.value);
    tampilkanError(input, valid ? "" : aturanKolom.pesan);
    return valid;
  }

  // 4. Daftar kolom yang perlu diperiksa
  const kolomDiperiksa = ["nama", "wa", "email", "produk", "jumlah", "setuju"]
    .map((nama) => form.elements[nama])
    .filter(Boolean);

  // 5. Periksa kolom secara langsung saat mengetik, mengubah pilihan, atau meninggalkan kolom
  kolomDiperiksa.forEach((input) => {
    const periksaLangsung = () => {
      validasiKolom(input);
    };
    input.addEventListener("input", periksaLangsung);
    input.addEventListener("change", periksaLangsung);
    if (input.type !== "checkbox") {
      input.addEventListener("blur", periksaLangsung);
    }
  });

  // 6. Periksa semua kolom ketika formulir dikirim
  form.addEventListener("submit", (event) => {
    event.preventDefault(); // cegah halaman dimuat ulang

    let kolomSalahPertama = null;
    kolomDiperiksa.forEach((input) => {
      const valid = validasiKolom(input);
      if (!valid && kolomSalahPertama === null) {
        kolomSalahPertama = input;
      }
    });

    if (kolomSalahPertama !== null) {
      if (hasilPesan) hasilPesan.hidden = true;
      kolomSalahPertama.focus(); // arahkan pengguna ke kesalahan pertama
      return;
    }

    // 7. Semua valid: susun pesan WhatsApp dari data formulir ke nomor toko
    const data = new FormData(form);
    const nama = (data.get("nama") || "").toString().trim();
    const produk = (data.get("produk") || "-").toString();
    const jumlah = (data.get("jumlah") || "-").toString();
    const pengambilan = (data.get("pengambilan") || "-").toString();
    const catatan = (data.get("catatan") || "").toString().trim() || "-";

    const pesan = [
      "Assalamu'alaikum, saya ingin memesan:",
      `Nama: ${nama}`,
      `Produk: ${produk}`,
      `Jumlah: ${jumlah}`,
      `Pengambilan: ${pengambilan}`,
      `Catatan: ${catatan}`,
    ].join("\n");

    if (ringkasan) ringkasan.textContent = pesan; // textContent aman dari XSS
    if (tautanWa) {
      tautanWa.href = `https://wa.me/${NOMOR_TOKO}?text=${encodeURIComponent(pesan)}`;
    }
    if (hasilPesan) {
      hasilPesan.hidden = false;
      hasilPesan.scrollIntoView({ behavior: "smooth" });
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", inisialisasiForm);
} else {
  inisialisasiForm();
}
