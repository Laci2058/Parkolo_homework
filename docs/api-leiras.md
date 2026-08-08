# API-leírás

## 1. Általános információk

Az API REST alapú, JSON formátumot használ.

Alap URL:

``` text
http://localhost:3000
```

Swagger UI:

``` text
http://localhost:3000/api-docs
```

## 2. Parking Spots

### GET /parking-spots

Az összes parkolóhely lekérése.

#### Kérés

``` http
GET /parking-spots
```

#### Típus szerinti szűrés

A `type` paraméter opcionális.

``` http
GET /parking-spots?type=accessible
```

Lehetséges értékek:

-   `family`
-   `ev-only`
-   `accessible`
-   `standard`

#### Sikeres válasz

HTTP `200 OK`

``` json
[
  {
    "_id": "66abc123...",
    "name": "A-01",
    "type": "accessible"
  },
  {
    "_id": "66abc124...",
    "name": "A-02",
    "type": "family"
  }
]
```

Ha nincs `type` paraméter, minden parkolóhely visszaadásra kerül.

### GET /parking-spots/:parkingSpotName

Egy parkolóhely lekérése név alapján.

#### Példa

``` http
GET /parking-spots/A-01
```

#### Sikeres válasz

HTTP `200 OK`

``` json
{
  "_id": "66abc123...",
  "name": "A-01",
  "type": "accessible"
}
```

#### Ha nem létezik

HTTP `404 Not Found`

``` json
{
  "message": "Parking spot not found"
}
```

## 3. Parking spot foglalásainak lekérése

### GET /parking-spots/:parkingSpotName/reservations

Lekéri egy adott parkolóhely összes foglalását.

#### Példa

``` http
GET /parking-spots/A-01/reservations
```

#### Sikeres válasz

HTTP `200 OK`

``` json
[
  {
    "_id": "66abc125...",
    "parkingSpot": "A-01",
    "requester": "John Doe",
    "startTime": "2026-08-10T10:00:00.000Z",
    "endTime": "2026-08-10T12:00:00.000Z"
  }
]
```

A foglalások `startTime` szerint növekvő sorrendben kerülnek
visszaadásra.

Ha nincs foglalás:

``` json
[]
```

## 4. Reservation létrehozása

### POST /reservations

Új foglalás létrehozása.

#### Request body

``` json
{
  "parkingSpotName": "A-01",
  "startTime": "2026-08-10T10:00:00.000Z",
  "endTime": "2026-08-10T12:00:00.000Z",
  "requester": "John Doe"
}
```

Mind a négy mező kötelező.

#### Sikeres válasz

HTTP `201 Created`

``` json
{
  "_id": "66abc125...",
  "parkingSpot": "A-01",
  "startTime": "2026-08-10T10:00:00.000Z",
  "endTime": "2026-08-10T12:00:00.000Z",
  "requester": "John Doe"
}
```

#### Hiányzó adat

HTTP `400 Bad Request`

``` json
{
  "message": "All fields are required"
}
```

#### Hibás időintervallum

Ha az `endTime` nem későbbi, mint a `startTime`:

HTTP `400 Bad Request`

``` json
{
  "message": "End time must be after start time"
}
```

#### Nem létező parkolóhely

HTTP `404 Not Found`

``` json
{
  "message": "Parking spot not found"
}
```

#### Ütköző foglalás

HTTP `409 Conflict`

``` json
{
  "message": "Parking spot is already reserved for this period"
}
```

## 5. Foglalás lekérése

### GET /reservations/:id

Egy foglalás lekérése MongoDB ID alapján.

#### Példa

``` http
GET /reservations/66abc125...
```

#### Sikeres válasz

HTTP `200 OK`

``` json
{
  "_id": "66abc125...",
  "parkingSpot": "A-01",
  "startTime": "2026-08-10T10:00:00.000Z",
  "endTime": "2026-08-10T12:00:00.000Z",
  "requester": "John Doe"
}
```

#### Nem létező ID

HTTP `404 Not Found`

``` json
{
  "message": "Reservation not found"
}
```

#### Hibás ID formátum

HTTP `400 Bad Request`

``` json
{
  "message": "Invalid reservation ID"
}
```

## 6. Foglalás törlése

### DELETE /reservations/:id

Egy foglalás törlése ID alapján.

#### Példa

``` http
DELETE /reservations/66abc125...
```

#### Sikeres válasz

HTTP `204 No Content`

Sikeres törlés esetén a response body üres.

#### Nem létező foglalás

HTTP `404 Not Found`

``` json
{
  "message": "Reservation not found"
}
```

#### Hibás ID formátum

HTTP `400 Bad Request`

``` json
{
  "message": "Invalid reservation ID"
}
```

## 7. HTTP státuszkódok

  | Státuszkód | Jelentés |
  |---|---|
  | `200` | Sikeres lekérdezés |
  | `201` | Sikeresen létrehozott foglalás |
  | `204` | Sikeres törlés |
  | `400` | Hibás kérés vagy érvénytelen azonosító |
  | `404` | A keresett erőforrás nem található |
  | `409` | Foglalási időszak ütközik egy meglévő foglalással |
  | `500` | Szerver- vagy adatbázishiba |

## 8. Swagger UI használata

Az API műveletek a következő címen érhetők el:

``` text
http://localhost:3000/api-docs
```

A Swagger UI-ban:

1.  válaszd ki a kívánt endpointot
2.  kattints a **Try it out** gombra
3.  add meg a paramétereket vagy request body-t
4.  kattints az **Execute** gombra
5.  a Swagger megjeleníti a HTTP választ és a response body-t
