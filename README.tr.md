# AI Performance Diagnostics

Claude veya başka bir sohbet asistanı için tekrarlanabilir Türkçe muhakeme soruları üretir ve JSON yanıtını yerelde puanlar. Aynı test kodu ve profil, aynı soruları ve cevap anahtarını üretir. Araç Node.js 22 veya sonrası ile çevrimdışı çalışır.

[English](README.md) · [Katkı rehberi](CONTRIBUTING.md) · [MIT lisansı](LICENSE)

## Dene

```sh
node scripts/diagnostics.cjs prompt 123 quick
node scripts/diagnostics.cjs score 123 quick examples/synthetic-response.json
```

İlk komut soruları yazdırır. İkinci komut yapay örnek yanıtı puanlar ve **8/10** sonucunu verir. Claude’da denemek için soruları yeni bir sohbete elle yapıştır. JSON yanıtını `response.json` olarak kaydet ve ikinci komutta örnek dosya yerine bu dosyayı kullan.

| Profil | Soru | Puanlanan cevap |
| --- | ---: | ---: |
| `quick` | 5 | 10 |
| `deep` | 8 | 16 |
| `challenge` | 12 | 24 |

Aynı sorular üzerinde yanıtları kıyaslarken test kodunu ve profili sabit tut. Sonuç, o testteki doğru tam sayı cevaplarını sayar. Soru zorluğu ve gerçek işlerdeki performansla ilişkisi henüz kalibre edilmedi.

[İlk Türkçe ve İngilizce referans vaka](examples/quick-123.md) beş sorunun çözümünü gösterir. İçinde üç oyunculu bir oyun ağacı örneği de vardır. Elle doğrulanan cevap anahtarı yerel araçta **10/10** verir.

Yerel testleri çalıştırmak için `node --test` kullan.
