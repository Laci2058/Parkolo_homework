# Felhasználói kézikönyv

## 1. A rendszer célja

A Parking Reservation rendszer parkolóhelyek nyilvántartására és parkolóhelyek adott időszakra történő lefoglalására szolgál.

A rendszer segítségével a felhasználó:

- megtekintheti a rendelkezésre álló parkolóhelyeket,
- szűrheti a parkolóhelyeket típus alapján,
- megtekintheti egy adott parkolóhely adatait,
- megtekintheti az adott parkolóhelyhez tartozó foglalásokat,
- új foglalást hozhat létre,
- lekérhet egy korábbi foglalást,
- törölhet egy foglalást.

## 2. A rendszer indítása

A rendszer Docker segítségével futtatható.

A projekt gyökérkönyvtárában futtasd:

```bash
docker compose up --build
```

Az alkalmazás sikeres indítása után a backend a következő címen érhető el:

```text
http://localhost:3000
```

A MongoDB adatbázis külön Docker konténerben fut.

A Swagger felület a fejlesztői és tesztelési célú használathoz itt érhető el:

```text
http://localhost:3000/api-docs
```

## 3. Parkolóhelyek megtekintése

A rendszer indulásakor a seed adatok automatikusan létrehozhatók a projektben található seed script segítségével.

A parkolóhelyek között többféle típus található:

- `family` – családi parkolóhely,
- `ev-only` – kizárólag elektromos járművek számára,
- `accessible` – akadálymentes parkolóhely,
- `standard` – normál parkolóhely.

A parkolóhelyek listája típus szerint szűrhető. A szűrés használata nem kötelező, így szűrés nélkül az összes parkolóhely megtekinthető.

## 4. Parkolóhely kiválasztása

A parkolóhelyek listájából kiválasztható egy konkrét hely. A parkolóhely adatai között szerepel többek között:

- a parkolóhely neve,
- a parkolóhely típusa.

Egy adott parkolóhelyhez tartozó foglalások is megtekinthetők.

## 5. Foglalás létrehozása

Új foglalás létrehozásakor a következő adatokat kell megadni:

- a parkolóhely neve,
- a foglalás kezdő időpontja,
- a foglalás befejező időpontja,
- a foglalást létrehozó személy neve.

A kezdő időpontnak korábbinak kell lennie a befejező időpontnál.

A rendszer ellenőrzi azt is, hogy a kiválasztott parkolóhely létezik-e, valamint hogy az adott időszakban nincs-e már rá érvényes foglalás.

Ha az időszak ütközik egy meglévő foglalással, az új foglalás nem hozható létre.

Egymást közvetlenül követő foglalások engedélyezettek. Például egy 10:00–12:00 közötti foglalást követhet egy 12:00–13:00 közötti foglalás.

## 6. Foglalás megtekintése

Egy már létrehozott foglalás azonosító alapján kereshető meg.

A foglalás adatai között szerepel:

- a foglalás azonosítója,
- a lefoglalt parkolóhely,
- a kezdő időpont,
- a befejező időpont,
- a foglalást létrehozó személy.

## 7. Foglalás törlése

Egy foglalás azonosító alapján törölhető.

Sikeres törlés után a foglalás nem lesz többé elérhető a rendszerben.

Ha a megadott azonosítóhoz nem tartozik foglalás, a rendszer jelzi, hogy a foglalás nem található.

## 8. Hibás adatok kezelése

A rendszer ellenőrzi a felhasználó által megadott adatokat.

Gyakori hibák:

- hiányzó kötelező adat,
- nem létező parkolóhely,
- a kezdő időpont későbbi vagy megegyezik a befejező időponttal,
- már foglalt időszakra történő foglalási kísérlet,
- nem létező vagy hibás foglalásazonosító.

Hiba esetén a rendszer megfelelő hibaüzenetet ad vissza, amely alapján a probléma azonosítható és javítható.

## 9. Adatok újratöltése

A fejlesztési környezetben a seed script segítségével a kezdeti tesztadatok újra létrehozhatók.

A seedelés törli a meglévő parkolóhelyeket és foglalásokat, majd létrehozza a megadott kezdeti adatokat.

Ezért a seed script használata előtt érdemes figyelembe venni, hogy a korábban létrehozott adatok törlődnek.

## 10. Tesztek futtatása

A projekt automatikus teszteket is tartalmaz a rendszer működésének ellenőrzésére.

A tesztek között találhatók:

- unit tesztek a controllerek működésének ellenőrzésére,
- integration tesztek az API és az adatbázis együttműködésének ellenőrzésére.

A tesztek futtatásához a projektben konfigurált npm test script használható.

```bash
npm test
```

Docker környezetben:

```bash
docker compose exec api npm test
```
