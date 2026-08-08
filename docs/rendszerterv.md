# Rendszerterv

## 1. A rendszer célja

A Parking Reservation rendszer célja egy parkolóhely-foglalási rendszer megvalósítása, amely lehetővé teszi a parkolóhelyek nyilvántartását, lekérdezését és szűrését, valamint a parkolóhelyek adott időintervallumra történő lefoglalását.

A megoldás REST API-ra épül, az adatokat MongoDB tárolja, az alkalmazás pedig Node.js és Express környezetben fut. A rendszer Docker konténerekben is futtatható.

A megoldás főbb követelményei:

- parkolóhelyek lekérdezése,
- parkolóhelyek típus szerinti szűrése,
- egy adott parkolóhely lekérdezése,
- egy parkolóhely foglalásainak lekérdezése,
- új foglalás létrehozása,
- foglalás lekérdezése azonosító alapján,
- foglalás törlése,
- foglalási időintervallumok ütközésének ellenőrzése,
- automatizált unit és integration tesztek biztosítása.

---

## 2. Technológiai háttér

A rendszer az alábbi technológiákat használja:

| Technológia | Szerepe |
|---|---|
| Node.js | Backend futtatási környezet |
| Express.js | REST API és HTTP kérések kezelése |
| MongoDB | Perzisztens adatbázis |
| Mongoose | MongoDB és Node.js közötti adatkezelés |
| Swagger / OpenAPI | API dokumentáció és manuális tesztelés |
| Jest | Unit tesztelési keretrendszer |
| Supertest | HTTP API integration tesztelése |
| Docker | Az alkalmazás és az adatbázis konténerizálása |
| Docker Compose | A konténerek együtt történő indítása és konfigurálása |

---

## 3. A rendszer felépítése

A backend rétegekre és különálló komponensekre van bontva.

### 3.1. Express alkalmazás

Az Express alkalmazás fogadja a HTTP kéréseket, és a megfelelő routerhez továbbítja azokat.

Az alkalmazás felelős többek között:

- az HTTP kérések kezeléséért,
- a JSON request body feldolgozásáért,
- a routingért,
- a Swagger UI kiszolgálásáért.

### 3.2. Routerek

A routing két fő területre van bontva:

- parkolóhelyek,
- foglalások.

A parkolóhelyekhez tartozó router kezeli a parkolóhelyek lekérdezését és a parkolóhelyhez tartozó foglalások listázását.

A foglalásokhoz tartozó router kezeli a foglalás létrehozását, lekérdezését és törlését.

### 3.3. Controllerek

Az üzleti logika a controller rétegben található.

A `parkingSpotController` feladata:

- az összes parkolóhely lekérdezése,
- típus szerinti szűrés,
- egy parkolóhely lekérdezése név alapján.

A `reservationController` feladata:

- új foglalás létrehozása,
- foglalási időintervallumok ütközésének ellenőrzése,
- egy parkolóhely foglalásainak lekérdezése,
- egy foglalás lekérdezése azonosító alapján,
- egy foglalás törlése azonosító alapján.

### 3.4. Mongoose modellek

A MongoDB adatok kezelésére Mongoose modellek szolgálnak.

Két fő modell található a rendszerben:

- `ParkingSpot`
- `Reservation`

A modellek meghatározzák az adatstruktúrát és az adattípusokat.

---

## 4. Adatmodell

### 4.1. ParkingSpot

A parkolóhely dokumentum az alábbi adatokat tartalmazza:

| Mező | Típus | Leírás |
|---|---|---|
| `_id` | ObjectId | MongoDB által generált egyedi azonosító |
| `name` | String | A parkolóhely neve, például `A-01` |
| `type` | String | A parkolóhely típusa |

A `type` mező négy lehetséges értéket vehet fel:

- `family`
- `ev-only`
- `accessible`
- `standard`

A típus enumként van kezelve, ezért más érték nem adható meg.

### 4.2. Reservation

A foglalás dokumentum az alábbi adatokat tartalmazza:

| Mező | Típus | Leírás |
|---|---|---|
| `_id` | ObjectId | A foglalás egyedi azonosítója |
| `parkingSpot` | String | A lefoglalt parkolóhely neve |
| `startTime` | Date | A foglalás kezdete |
| `endTime` | Date | A foglalás vége |
| `requester` | String | A foglalást létrehozó személy |

A foglalás a parkolóhely nevét tárolja, nem a `ParkingSpot` dokumentum ObjectId-ját. Ez egyszerűsíti az API használatát, mivel a felhasználónak elegendő a parkolóhely nevét ismernie.

---

## 5. Parkolóhelyek szűrése

A parkolóhelyek lekérdezésekor opcionálisan megadható a `type` szűrő.

Ha nincs megadva szűrési feltétel, a rendszer az összes parkolóhelyet visszaadja.

Ha a `type` paraméter meg van adva, az adatbázis-lekérdezés csak a megadott típusú parkolóhelyeket választja ki.

A szűrést az adatbázis szintjén célszerű elvégezni, nem pedig az összes dokumentum lekérése után az alkalmazás memóriájában. Nagyobb adatmennyiségnél ez kevesebb adat átvitelét és kisebb memóriahasználatot eredményez.

---

## 6. Foglalás létrehozása

Foglalás létrehozásakor a rendszer először ellenőrzi a bemeneti adatokat.

Ellenőrzésre kerül:

1. minden kötelező mező meg van-e adva,
2. a kezdő időpont korábbi-e a befejező időpontnál,
3. létezik-e a megadott parkolóhely,
4. van-e már átfedő foglalás az adott időszakban.

Az időintervallumok ütközésének vizsgálata az alábbi feltétellel történik:

```text
meglévő.startTime < új.endTime
ÉS
meglévő.endTime > új.startTime
```

Ez lehetővé teszi az egymást közvetlenül követő foglalásokat.

Például:

- 10:00–12:00 és 12:00–13:00 → engedélyezett,
- 10:00–12:00 és 11:00–13:00 → ütközés,
- 10:00–12:00 és 09:00–11:00 → ütközés.

---

## 7. Adatbázis-kezelés

A MongoDB dokumentumorientált adatbázisként tárolja a parkolóhelyeket és a foglalásokat.

Az alkalmazás Mongoose-on keresztül kommunikál az adatbázissal.

A MongoDB választása azért megfelelő a projekthez, mert:

- egyszerűen kezelhető,
- jól illeszkedik a JavaScript/Node.js környezethez,
- a parkolóhelyek és foglalások adatstruktúrája viszonylag egyszerű,
- könnyen skálázható,
- megfelelő indexeléssel nagyobb adatmennyiség mellett is jó lekérdezési teljesítmény érhető el.

A foglalásoknál különösen fontos lehet indexet létrehozni a gyakran használt lekérdezési mezőkre, például a `parkingSpot`, `startTime` és `endTime` mezőkre.

---

## 8. Teljesítmény és skálázhatóság

A rendszer tervezése során fontos szempont volt a felesleges adatbázis-műveletek és adatmozgatás elkerülése.

### 8.1. Adatbázis oldali szűrés

A parkolóhely-típus szerinti szűrés MongoDB lekérdezéssel történik. Így nem szükséges az összes parkolóhelyet betölteni az alkalmazás memóriájába.

### 8.2. Indexelés

Nagyobb rendszer esetén indexek használata javasolt a gyakran keresett mezőkön.

Például:

- `ParkingSpot.type`
- `ParkingSpot.name`
- `Reservation.parkingSpot`
- `Reservation.startTime`
- `Reservation.endTime`

A `ParkingSpot.name` mezőn egyedi index is indokolt lehet, mivel egy parkolóhely neve egyértelmű azonosítóként szolgál.

### 8.3. Foglalási ütközések

A foglalás létrehozásakor az alkalmazás csak az adott parkolóhelyhez tartozó, releváns időintervallumokat keresi. Ez megfelelő indexeléssel jelentősen csökkentheti a lekérdezések költségét.

Fontos megjegyezni, hogy nagyon nagy terhelésnél önmagában az alkalmazásszintű ütközésvizsgálat nem garantálja a konkurens foglalások teljes kizárását. Ilyen környezetben tranzakciós vagy egyéb adatbázis-szintű megoldás szükséges lehet.

### 8.4. Horizontális skálázás

Az alkalmazás állapotmentes backendként működik, ezért több példányban is futtatható. Nagyobb terhelés esetén több Node.js példány mögé load balancer helyezhető.

A MongoDB önállóan is támogat olyan skálázási lehetőségeket, mint a replica set és a sharding, így nagyobb rendszer esetén is tovább bővíthető az adatbázis-réteg.

---

## 9. Hibakezelés

A controllerek a váratlan adatbázis- vagy futási hibákat kezelik, és megfelelő HTTP státuszkódot küldenek vissza.

A rendszer a tipikus hibákhoz külön státuszkódokat használ:

| Státuszkód | Jelentés |
|---|---|
| `200` | Sikeres lekérdezés |
| `201` | Sikeresen létrehozott foglalás |
| `204` | Sikeres törlés |
| `400` | Hibás kérés vagy érvénytelen azonosító |
| `404` | A keresett erőforrás nem található |
| `409` | Foglalási időszak ütközik egy meglévő foglalással |
| `500` | Szerver- vagy adatbázishiba |

A válaszok hiba esetén rövid, JSON formátumú üzenetet tartalmaznak.

---

## 10. Docker környezet

A rendszer két fő konténerből áll:

- Node.js backend,
- MongoDB adatbázis.

A konténerek kezelését Docker Compose végzi.

A backend a MongoDB-hez környezeti változón keresztül kapcsolódik, így az adatbázis-kapcsolati információk nem kerülnek közvetlenül a forráskódba.

A Docker használatának előnyei:

- egységes fejlesztői környezet,
- egyszerű telepítés,
- könnyű újraindítás,
- az alkalmazás és az adatbázis elkülönítése,
- reprodukálható futtatási környezet.

---

## 11. Seed adatok

A projekt tartalmaz egy seed scriptet, amely kezdeti adatokat tölt az adatbázisba.

A script:

1. csatlakozik a MongoDB-hez,
2. törli a korábbi parkolóhelyeket,
3. törli a korábbi foglalásokat,
4. létrehozza a kezdeti parkolóhelyeket,
5. létrehozza a kezdeti foglalásokat,
6. lezárja az adatbázis-kapcsolatot.

A seed script elsősorban fejlesztési és tesztelési célra használható.

---

## 12. API dokumentáció

A rendszer OpenAPI 3.0 specifikáció alapján dokumentált.

A Swagger UI segítségével a fejlesztő közvetlenül a böngészőből megtekintheti és tesztelheti az API műveleteit.

Az API részletes leírása külön dokumentumban található.

---

## 13. Tesztelés

A rendszer unit és integration teszteket tartalmaz.

### Unit tesztek

A unit tesztek elsősorban a controllerek működését vizsgálják. Az adatbázis-modellek mockolásával az üzleti logika az adatbázistól függetlenül ellenőrizhető.

Tesztelt esetek például:

- sikeres parkolóhely-lekérdezés,
- nem létező parkolóhely,
- adatbázishiba,
- sikeres foglalás,
- hiányzó kötelező adat,
- hibás időintervallum,
- foglalási ütközés,
- sikeres foglaláslekérdezés,
- foglalás törlése.

### Integration tesztek

Az integration tesztek a teljes HTTP API működését vizsgálják, beleértve az Express alkalmazást és az adatbázis használatát.

A Supertest segítségével valódi HTTP kérések küldhetők az Express alkalmazásnak.

A tesztelési környezetben külön MongoDB példány használata javasolt, hogy a tesztek ne módosítsák a fejlesztési adatbázist.
