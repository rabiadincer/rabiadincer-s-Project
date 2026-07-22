// Akıllı Asistan Arka Plan Karar Motoru
const { createClient } = require('@supabase/supabase-js');

// Supabase Bağlantısı (URL ve Key temizleme eklendi)
const rawUrl = process.env.SUPABASE_URL || '';
const SUPABASE_URL = rawUrl.trim().replace(/\/+$/, '');
const SUPABASE_KEY = (process.env.SUPABASE_KEY || '').trim();

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function asistanRaporla() {
  console.log("🤖 Asistan çalışıyor: İhtiyaç ve İstek Listesi Taranıyor...");

  // 1. Veritabanından tüm ürünleri çek
  const { data: urunler, error } = await supabase
    .from('ihtiyaclar')
    .select('*');

  if (error) {
    console.error("Veri çekme hatası:", error);
    return;
  }

  if (!urunler || urunler.length === 0) {
    console.log("Listede henüz kayıtlı ürün yok.");
    return;
  }

  const bugun = new Date();
  const ayinGunu = bugun.getDate(); // Ayın kaçıncı günündeyiz?

  const acilIhtiyaclar = urunler.filter(u => u.kategori === 'acil_ihtiyac' && !u.alindi_mi);
  const ekstraIstekler = urunler.filter(u => u.kategori === 'ekstra_istek' && !u.alindi_mi);

  console.log(`📌 Ayın ${ayinGunu}. günündeyiz.`);
  console.log(`Alınmamış Acil İhtiyaç Sayısı: ${acilIhtiyaclar.length}`);
  console.log(`Alınmamış Ekstra İstek Sayısı: ${ekstraIstekler.length}`);

  // 2. Akıl Veren Karar Algoritması
  ekstraIstekler.forEach(ekstra => {
    if (ekstra.mevcut_fiyat && ekstra.hedef_fiyat && ekstra.mevcut_fiyat <= ekstra.hedef_fiyat) {
      if (acilIhtiyaclar.length > 0 && ayinGunu > 15) {
        console.log(`💡 BİLDİRİM TAVSİYESİ: "${ekstra.urun_adi}" ürünü ${ekstra.mevcut_fiyat} TL ile indirime girdi! Ayın ortasını geçtiniz ve henüz alınmamış ${acilIhtiyaclar.length} acil ihtiyacınız var. Bütçeniz elveriyorsa bu fırsatı değerlendirebilirsiniz.`);
      } else {
        console.log(`🎯 BİLDİRİM TAVSİYESİ: Ekstra listenizdeki "${ekstra.urun_adi}" hedeflediğiniz dip fiyata (${ekstra.mevcut_fiyat} TL) düştü!`);
      }
    }
  });
}

asistanRaporla();
