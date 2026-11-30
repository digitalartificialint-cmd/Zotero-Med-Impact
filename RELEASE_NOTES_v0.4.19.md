# Zotero Med-Impact v0.4.19

**Türkçe** · [English](#english)

Zotero Med-Impact, Zotero 8, 9 ve 10 ile uyumlu bir bibliyometri ve dergi metrikleri eklentisidir. Seçili Zotero kayıtlarını DOI, ISSN ve dergi adı bilgilerini kullanarak atıf sayıları, dergi metrikleri, quartile verileri ve özel item listesi kolonlarıyla zenginleştirir.

Bu sürüm Zotero 10 için bir uyumluluk sürümüdür. Yeni özellik eklemez; v0.4.18'deki metrik, quartile, etiketleme, kolon, API ve sağ tık menüsü davranışlarını değiştirmez.

## v0.4.19'daki Yenilikler

- Eklenti manifestine Zotero 10.0.x uyumluluğu eklendi.
- Eklenti sürümü `0.4.18` → `0.4.19` olarak güncellendi.
- `strict_max_version` değeri `9.0.*` → `10.0.*` olarak güncellendi.
- Zotero 8 ve Zotero 9 desteği korundu (`strict_min_version: 8.0`).
- Kod, Zotero 10'da kaldırılan veya davranışı değişen API'lere karşı tarandı:
  - `ZoteroPane.getSelectedLibraryID()`, `getSelectedCollection()`, `getSelectedGroup()` (artık hata fırlatıyor)
  - `ItemTree#collectionTreeRow` ve `Zotero.MenuManager` bağlamındaki `collectionTreeRow`
  - `Zotero.CookieSandbox`
  - `Zotero.Search` içindeki `fulltextWord` koşulu
  - `Zotero.HTTP.download()` dönüş değeri
- Eklenti bu API'lerin hiçbirini kullanmadığı için işlevsel kod değişikliği gerekmedi.
- README dosyalarındaki uyumluluk bilgisi güncellendi.

## Kurulum

1. Bu GitHub Release sayfasından `zotero-med-impact-0.4.19.xpi` dosyasını indirin.
2. Zotero'yu açın.
3. `Tools > Add-ons` (`Araçlar > Eklentiler`) ekranına gidin.
4. Dişli simgesine tıklayıp `Install Add-on From File...` seçin.
5. `zotero-med-impact-0.4.19.xpi` dosyasını seçin.
6. Zotero yeniden başlatma isterse yeniden başlatın.

Önceki bir sürüm kuruluysa yeni `.xpi` doğrudan üzerine kurulabilir; API anahtarları ve CSV ayarı Zotero tercihlerinde saklandığı için korunur.

## Ana Özellikler

- DOI üzerinden makale atıf bilgisini OpenAlex ve Crossref ile getirir.
- Clarivate WoS/JCR API anahtarı girildiyse JCR verilerini kullanır.
- Elsevier Scopus API anahtarı girildiyse Scopus Serial Title verilerini kullanır.
- Yerel SCImago/CSV quartile dosyasını standart açık kaynak fallback olarak kullanır.
- Sağ tık menüsüne iki komut ekler:
  - `Dergi Metriklerini Getir`
  - `Quartile Uygula`
- Zotero `Tools/Araçlar` menüsüne metrik, CSV, SCImago ve API ayar komutları ekler.
- Zotero item listesine özel kolonlar ekler:
  - `Quartile`
  - `JCR IF`
  - `JCR Q`
  - `CiteScore`
  - `Scopus Q`
  - `SJR`
  - `Impact / Metrik`
  - `Metrik Kaynağı`
- Türkçe ve İngilizce arayüz metinleri içerir.

## Sağ Tık Menüsü Kullanımı

Zotero kütüphanesinde bir veya daha fazla kayıt seçip item listesinde sağ tıklayın.

`Dergi Metriklerini Getir`:

- Seçili kayıtlar için DOI, ISSN ve dergi bilgilerini çözer.
- Ayarlara göre mevcut metrik kaynaklarını çağırır.
- Atıf, dergi metriği, kaynak ve quartile bilgisini Zotero etiketlerine yazar.
- Örnek etiketler:
  - `Citations: 132`
  - `Journal Impact (OpenAlex ratio): 36.28`
  - `Journal Works: 336015`
  - `Metric Source: Local CSV`
  - `Quartile: Q1`
  - `JCR Impact Factor: ...`
  - `Scopus CiteScore: ...`

`Quartile Uygula`:

- Seçili kayıtlara yalnızca tercih edilen quartile bilgisini uygular.
- Genel API akışını değiştirmeden mevcut API/CSV ayarlarını kullanır.
- Yalnızca hızlı quartile etiketlemesi istendiğinde kullanışlıdır.

Sağ tık menüsü v0.4.17'den gelen tekrar önleme davranışını korur; art arda sağ tıklamalar menüde yinelenen öğe oluşturmaz.

## Tools/Araçlar Menüsü

`Dergi Metriklerini Getir (Seçili Kayıt)`:

- Sağ tık menüsündeki metrik getirme işleminin aynısını çalıştırır.

`Seçili Kayıtlara Yerel CSV Quartile Uygula`:

- Seçili kayıtlara yerel CSV dosyasındaki quartile bilgisini uygular.

`SCImago Quartile Güncelle`:

- SCImago export adresini varsayılan tarayıcıda açar:
  - https://www.scimagojr.com/journalrank.php?out=xls
- Eklenti dosyayı otomatik indirmez; dosyayı kullanıcı manuel indirir.

`Quartile CSV Dosyası Seç`:

- Manuel indirilen SCImago/CSV dosyasını seçmeyi sağlar.
- Seçilen dosya yolunu Zotero tercihlerinde yerel olarak saklar.
- Standart dosya seçme akışı budur; ayrı bir `SCImago Quartile Dosyası Seç` komutu yoktur.

`Quartile CSV Yolunu Göster`:

- Kullanılan CSV dosya yolunu gösterir.

`Quartile CSV Ayarını Temizle`:

- Kayıtlı CSV dosya yolunu Zotero tercihlerinden siler.

`Clarivate WoS/JCR API Anahtarı Gir`:

- Clarivate API anahtarını Zotero tercihlerinde yerel olarak saklar.

`Elsevier Scopus API Anahtarı Gir`:

- Elsevier/Scopus API anahtarını Zotero tercihlerinde yerel olarak saklar.

`Elsevier InstToken Gir (Opsiyonel)`:

- Kurumsal erişim için gereken opsiyonel Elsevier InstToken değerini saklar.

`API Ayar Durumunu Göster`:

- Clarivate, Scopus, InstToken ve CSV ayarlarının dolu/boş durumunu gösterir.

`API Ayarlarını Temizle`:

- Kayıtlı Clarivate, Scopus ve InstToken değerlerini temizler.

## Veri Kaynağı Önceliği

Eklenti mevcut veri kaynaklarını genel olarak şu sırayla kullanır:

1. DOI metadata'sı OpenAlex ve Crossref üzerinden çözülür.
2. Clarivate/JCR API anahtarı varsa JCR metrikleri istenir.
3. Elsevier/Scopus API anahtarı varsa Scopus metrikleri istenir.
4. Yerel SCImago/CSV dosyası tanımlıysa açık kaynak quartile fallback olarak kullanılır.
5. Tercih edilen quartile, mevcut mantığa göre Zotero etiketlerine ve özel kolonlara yazılır.

## SCImago CSV İndirme ve İçe Aktarma

1. Zotero'da `Tools > SCImago Quartile Güncelle` seçeneğine tıklayın.
2. Tarayıcıda şu adres açılır:
   - https://www.scimagojr.com/journalrank.php?out=xls
3. SCImago dosyasını manuel indirin.
4. Zotero'da `Tools > Quartile CSV Dosyası Seç` seçeneğine tıklayın.
5. İndirdiğiniz SCImago/CSV dosyasını seçin.
6. Seçili kayıtlarda `Quartile Uygula` veya `Dergi Metriklerini Getir` komutunu kullanın.

CSV dosyasında en az bir ISSN kolonu ve bir quartile kolonu bulunmalıdır.

Desteklenen ISSN başlıkları:

- `issn`
- `issn1`
- `issn 1`
- `e-issn`
- `eissn`

Desteklenen quartile başlıkları:

- `best quartile`
- `quartile`

Örnek:

```csv
Title,ISSN,E-ISSN,Best Quartile
Journal A,1234-5678,8765-4321,Q1
Journal B,1111-2222,,Q2
```

## API Anahtarları

### Clarivate WoS/JCR

Kullanım amacı:

- JCR Impact Factor
- JCR Quartile
- Web of Science/JCR dergi metrikleri

Erişim:

- Clarivate Developer Portal: https://developer.clarivate.com/
- Web of Science APIs: https://developer.clarivate.com/apis/wos

Genel adımlar:

1. Clarivate Developer Portal'a giriş yapın.
2. Gerekiyorsa bir uygulama kaydı oluşturun.
3. Kurum aboneliğinize uygun API erişimi için başvurun.
4. API anahtarını Zotero'da `Tools > Clarivate WoS/JCR API Anahtarı Gir` menüsünden girin.

Clarivate erişimi genellikle kurum aboneliğine ve onaya bağlıdır.

### Elsevier Scopus

Kullanım amacı:

- Scopus CiteScore
- Scopus Quartile
- SJR
- SNIP
- Scopus Serial Title metadata'sı

Erişim:

- Elsevier Developer Portal: https://dev.elsevier.com/
- Scopus API dokümanı: https://dev.elsevier.com/documentation/ScopusAPI
- API kimlik doğrulama dokümanı: https://dev.elsevier.com/tecdoc_api_authentication.html

Genel adımlar:

1. Elsevier Developer Portal'a giriş yapın.
2. API anahtarı talep edin.
3. Kurumunuz/hesabınız için Scopus erişimi olduğundan emin olun.
4. API anahtarını Zotero'da `Tools > Elsevier Scopus API Anahtarı Gir` menüsünden girin.
5. Kurumunuz InstToken istiyorsa `Tools > Elsevier InstToken Gir (Opsiyonel)` menüsünden girin.

### OpenAlex

Kullanım amacı:

- DOI ile kayıt bulma
- Makale atıf sayısı
- Kaynak/dergi metadata'sı
- ISSN çözümleme

Dokümantasyon:

- OpenAlex API: https://developers.openalex.org/api-reference/introduction
- Rate limit/kimlik doğrulama: https://docs.openalex.org/how-to-use-the-api/rate-limits-and-authentication

Bu eklentide ayrı bir OpenAlex API anahtarı ayarı yoktur; OpenAlex yerleşik DOI sorgu akışı içinde kullanılır.

### Crossref

Kullanım amacı:

- DOI metadata'sı
- ISSN metadata'sı
- Yayın metadata doğrulaması
- Crossref `is-referenced-by-count` alanı

Dokümantasyon:

- Crossref REST API: https://www.crossref.org/documentation/retrieve-metadata/rest-api/

Crossref, DOI ve ISSN metadata'sı için yardımcı kaynak olarak kullanılır.

## Gizlilik ve Yerel Saklama

- API anahtarları Zotero tercihlerinde yerel olarak saklanır.
- Seçilen CSV dosya yolu Zotero tercihlerinde yerel olarak saklanır.
- Eklenti API anahtarlarını GitHub'a veya eklentiye ait bir sunucuya göndermez.
- Ağ istekleri yalnızca ilgili sağlayıcı servislerine yapılır: Clarivate, Elsevier, OpenAlex ve Crossref.

## Uyumluluk Notları

- Paket hedefi: Zotero 8, Zotero 9 ve Zotero 10.0.x (güncel kararlı sürüm 10.0.9).
- `strict_min_version`: `8.0`
- `strict_max_version`: `10.0.*`
- Zotero 11 (Firefox 153 tabanlı beta) henüz desteklenmiyor; kararlı sürüm çıktığında ayrıca test edilecek.
- Şu fonksiyonların davranışı değiştirilmedi:
  - `ensureItemMenu()`
  - `_registerToolsMenu()`
  - `registerColumn()`
  - `fetchAndTag()`
  - `applyPreferredQuartileToItem()`
  - `resolvePreferredQuartileData()`

## Doğrulama

- `api.js` JavaScript sözdizimi kontrolü geçti.
- `bootstrap.js` JavaScript sözdizimi kontrolü geçti.
- XPI manifest kontrolü geçti: sürüm `0.4.19`, Zotero max sürümü `10.0.*`.
- Zotero 10 API değişikliklerine karşı kod taraması yapıldı; uyumsuz kullanım bulunmadı.

## Release Dosyası

- `zotero-med-impact-0.4.19.xpi`

---

<a id="english"></a>

# Zotero Med-Impact v0.4.19 (English)

Zotero Med-Impact is a Zotero 8, 9 and 10 compatible bibliometrics and journal metrics add-on. It enriches selected Zotero items with citation counts, journal metrics, quartile data, and custom item-list columns by using DOI, ISSN, and journal title metadata.

This release is a compatibility release for Zotero 10. It does not add new features and does not change the existing metric, quartile, tagging, column, API, or context-menu behavior from v0.4.18.

## What's New in v0.4.19

- Added Zotero 10.0.x compatibility in the add-on manifest.
- Updated add-on version from `0.4.18` to `0.4.19`.
- Updated `strict_max_version` from `9.0.*` to `10.0.*`.
- Zotero 8 and Zotero 9 remain supported (`strict_min_version: 8.0`).
- Reviewed the code against APIs that were removed or changed in Zotero 10:
  - `ZoteroPane.getSelectedLibraryID()`, `getSelectedCollection()`, `getSelectedGroup()` (now throw)
  - `ItemTree#collectionTreeRow` and `collectionTreeRow` in `Zotero.MenuManager` contexts
  - `Zotero.CookieSandbox`
  - the `fulltextWord` condition in `Zotero.Search`
  - the return value of `Zotero.HTTP.download()`
- The add-on uses none of these APIs, so no functional code changes were needed.
- Updated the compatibility section in the README files.

## Installation

1. Download `zotero-med-impact-0.4.19.xpi` from this GitHub Release.
2. Open Zotero.
3. Go to `Tools > Add-ons`.
4. Click the gear icon and choose `Install Add-on From File...`.
5. Select `zotero-med-impact-0.4.19.xpi`.
6. Restart Zotero if Zotero asks for a restart.

If an earlier version is installed, you can install the new `.xpi` over it. API keys and the CSV setting are kept, because they are stored in Zotero preferences.

## Main Features

- Fetches article-level citation information by DOI using OpenAlex and Crossref.
- Uses Clarivate WoS/JCR API data when a JCR API key is configured.
- Uses Elsevier Scopus Serial Title data when a Scopus API key is configured.
- Uses a local SCImago/CSV quartile file as the standard open-source fallback source.
- Adds two item right-click menu commands:
  - `Dergi Metriklerini Getir`
  - `Quartile Uygula`
- Adds metric, CSV, SCImago, and API settings commands under Zotero `Tools`.
- Adds custom Zotero item-list columns:
  - `Quartile`
  - `JCR IF`
  - `JCR Q`
  - `CiteScore`
  - `Scopus Q`
  - `SJR`
  - `Impact / Metrik`
  - `Metrik Kaynağı`
- Includes Turkish and English locale files.

## Right-Click Menu Usage

Select one or more Zotero items, then right-click in the item list.

`Dergi Metriklerini Getir`:

- Resolves DOI, ISSN, and journal metadata for selected items.
- Calls the available metric sources according to the configured settings.
- Writes citation, journal metric, source, and quartile information as Zotero tags.
- Example tags:
  - `Citations: 132`
  - `Journal Impact (OpenAlex ratio): 36.28`
  - `Journal Works: 336015`
  - `Metric Source: Local CSV`
  - `Quartile: Q1`
  - `JCR Impact Factor: ...`
  - `Scopus CiteScore: ...`

`Quartile Uygula`:

- Applies only the preferred quartile information to selected items.
- Uses the configured API/CSV availability without changing the general API flow.
- Useful when you only want fast quartile tagging.

The right-click menu keeps the v0.4.17 duplicate-protection behavior. Repeated right-clicks should not create duplicate menu entries.

## Tools Menu

`Dergi Metriklerini Getir (Seçili Kayıt)`:

- Runs the same metric-fetching workflow available from the item right-click menu.

`Seçili Kayıtlara Yerel CSV Quartile Uygula`:

- Applies local CSV quartile information to the currently selected items.

`SCImago Quartile Güncelle`:

- Opens the SCImago export URL in the default browser:
  - https://www.scimagojr.com/journalrank.php?out=xls
- The add-on does not automatically download the file. The user downloads the file manually.

`Quartile CSV Dosyası Seç`:

- Lets the user choose the manually downloaded SCImago/CSV file.
- Saves the selected file path locally in Zotero preferences.
- This is the standard file-selection workflow. There is no separate `SCImago Quartile Dosyası Seç` command.

`Quartile CSV Yolunu Göster`:

- Shows the currently configured CSV file path.

`Quartile CSV Ayarını Temizle`:

- Clears the saved CSV file path from Zotero preferences.

`Clarivate WoS/JCR API Anahtarı Gir`:

- Saves the Clarivate API key locally in Zotero preferences.

`Elsevier Scopus API Anahtarı Gir`:

- Saves the Elsevier/Scopus API key locally in Zotero preferences.

`Elsevier InstToken Gir (Opsiyonel)`:

- Saves the optional Elsevier InstToken value for institutional access workflows.

`API Ayar Durumunu Göster`:

- Shows whether Clarivate, Scopus, InstToken, and CSV settings are configured.

`API Ayarlarını Temizle`:

- Clears saved Clarivate, Scopus, and InstToken values.

## Data Source Priority

The add-on uses available data sources in this general order:

1. DOI metadata is resolved through OpenAlex and Crossref.
2. If a Clarivate/JCR API key is configured, JCR metrics are requested.
3. If an Elsevier/Scopus API key is configured, Scopus metrics are requested.
4. If a local SCImago/CSV file is configured, it is used as the open-source quartile fallback.
5. The preferred quartile is written to Zotero tags and custom columns according to the existing logic.

## SCImago CSV Download and Import

1. In Zotero, click `Tools > SCImago Quartile Güncelle`.
2. Your browser opens:
   - https://www.scimagojr.com/journalrank.php?out=xls
3. Download the SCImago file manually.
4. In Zotero, click `Tools > Quartile CSV Dosyası Seç`.
5. Select the downloaded SCImago/CSV file.
6. Use `Quartile Uygula` or `Dergi Metriklerini Getir` on selected Zotero items.

The CSV file should contain at least one ISSN-like column and one quartile-like column.

Supported ISSN header examples:

- `issn`
- `issn1`
- `issn 1`
- `e-issn`
- `eissn`

Supported quartile header examples:

- `best quartile`
- `quartile`

Example:

```csv
Title,ISSN,E-ISSN,Best Quartile
Journal A,1234-5678,8765-4321,Q1
Journal B,1111-2222,,Q2
```

## API Keys

### Clarivate WoS/JCR

Used for:

- JCR Impact Factor
- JCR Quartile
- Web of Science/JCR journal metrics

Where to get access:

- Clarivate Developer Portal: https://developer.clarivate.com/
- Web of Science APIs: https://developer.clarivate.com/apis/wos

General steps:

1. Sign in to the Clarivate Developer Portal.
2. Create/register an application if required.
3. Request API access according to your institutional subscription.
4. Enter the API key in Zotero via `Tools > Clarivate WoS/JCR API Anahtarı Gir`.

Clarivate access usually depends on institutional subscription and approval.

### Elsevier Scopus

Used for:

- Scopus CiteScore
- Scopus Quartile
- SJR
- SNIP
- Scopus Serial Title metadata

Where to get access:

- Elsevier Developer Portal: https://dev.elsevier.com/
- Scopus API documentation: https://dev.elsevier.com/documentation/ScopusAPI
- API authentication documentation: https://dev.elsevier.com/tecdoc_api_authentication.html

General steps:

1. Sign in to the Elsevier Developer Portal.
2. Request an API key.
3. Make sure Scopus access is available for your institution/account.
4. Enter the API key in Zotero via `Tools > Elsevier Scopus API Anahtarı Gir`.
5. If your institution requires an InstToken, enter it via `Tools > Elsevier InstToken Gir (Opsiyonel)`.

### OpenAlex

Used for:

- DOI lookup
- Article citation count
- Source/journal metadata
- ISSN resolution

Documentation:

- OpenAlex API: https://developers.openalex.org/api-reference/introduction
- Rate limits/authentication: https://docs.openalex.org/how-to-use-the-api/rate-limits-and-authentication

This add-on does not currently expose a separate OpenAlex API key setting. OpenAlex is used through the built-in DOI lookup flow.

### Crossref

Used for:

- DOI metadata
- ISSN metadata
- Publication metadata validation
- Crossref `is-referenced-by-count`

Documentation:

- Crossref REST API: https://www.crossref.org/documentation/retrieve-metadata/rest-api/

Crossref is used as an auxiliary DOI and ISSN metadata source.

## Privacy and Local Storage

- API keys are stored locally in Zotero preferences.
- The selected CSV file path is stored locally in Zotero preferences.
- The add-on does not send API keys to GitHub or to an add-on-owned server.
- Network requests are made only to the relevant provider services: Clarivate, Elsevier, OpenAlex, and Crossref.

## Compatibility Notes

- Package target: Zotero 8, Zotero 9 and Zotero 10.0.x (current stable: 10.0.9).
- `strict_min_version`: `8.0`
- `strict_max_version`: `10.0.*`
- Zotero 11 (beta, Firefox 153 base) is not supported yet; it will be tested separately once a stable release is out.
- No behavior changes were made to:
  - `ensureItemMenu()`
  - `_registerToolsMenu()`
  - `registerColumn()`
  - `fetchAndTag()`
  - `applyPreferredQuartileToItem()`
  - `resolvePreferredQuartileData()`

## Validation

- `api.js` JavaScript syntax check passed.
- `bootstrap.js` JavaScript syntax check passed.
- XPI manifest check passed with version `0.4.19` and Zotero max version `10.0.*`.
- Code was reviewed against the Zotero 10 API changes; no incompatible usage was found.

## Release Asset

- `zotero-med-impact-0.4.19.xpi`
