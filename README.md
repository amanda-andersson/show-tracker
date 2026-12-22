# Previously On...

Previously On... is a personal TV show diary where you can keep track of shows you want to watch, are currently watching, gave up on or have already finished.

I built this project with React and TypeScript as part of my Frontend Developer education at Medieinstitutet.

## Features

- Add, edit and delete TV shows
- View details about each show
- Filter shows by watching status
- Rate shows from 1 to 5 stars
- Keep track of watched seasons
- Add notes about shows
- Save the selected status filter when refreshing the page

## Built with

- React
- TypeScript
- Vite
- React Router
- CSS
- Shelf API

## Getting Started

To run the project locally:

1. Clone the repository:

   ```bash
   git clone https://github.com/amanda-andersson/show-tracker.git
   ```

2. Open the project folder:

   ```bash
   cd show-tracker
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

## Custom Hooks

I use two custom hooks in this project:

- **useShows** – Fetches TV shows from the API and handles loading and errors.
- **useLocalStorage** – Saves the selected status filter so it stays the same after refreshing the page.

I used these hooks to keep some of the logic separate from the components and make the code easier to follow.

## Testing – INL1

### Testverktyg

Jag har valt att använda Cypress för E2E-testning eftersom det är verktyget som används i kursens undervisning. Med Cypress kan jag testa hela användarflöden i en riktig webbläsare.

### Testmiljö

Show Tracker använder ett externt API för att spara TV-serier. För att undvika att testerna påverkar mina befintliga serier har jag skapat en separat testmiljö med en egen API-samling.

- **Utvecklingsmiljö:** port 5173
- **Testmiljö:** port 5174

Starta testmiljön:

```bash
npm run dev:test
```

Starta Cypress i en separat terminal:

```bash
npx cypress open
```

Testerna kan även köras direkt i terminalen:

```bash
npx cypress run
```

### E2E-tester

| Testfall                                          | Förväntat resultat                                      | Resultat              |
| ------------------------------------------------- | ------------------------------------------------------- | --------------------- |
| Ladda startsidan                                  | Startsidan laddas korrekt.                              | Godkänt               |
| Lägga till en serie                               | Serien sparas och visas på startsidan.                  | Godkänt               |
| Redigera en serie                                 | Den uppdaterade titeln sparas och visas på detaljsidan. | Godkänt efter buggfix |
| Radera en serie                                   | Serien raderas och visas inte längre på startsidan.     | Godkänt               |
| Filtrera efter status                             | Endast serier med vald status visas.                    | Godkänt               |
| Ogiltigt antal sedda säsonger (negativt testfall) | Felmeddelande visas och serien sparas inte.             | Godkänt               |

**Testresultat: 6 av 6 godkända tester.**

![Samtliga sex E2E-tester godkända](docs/inl1/e2e-tests-passed.png)

### Hantering av testdata

Varje testserie får en unik titel för att undvika att tidigare sparade serier påverkar testresultatet. Testerna använder en separat API-samling och skapade testserier raderas automatiskt vid slutförda testkörningar.

### Identifierad bugg – Redigering av en serie

Under E2E-testningen upptäckte jag att redigering av en serie ibland misslyckades. Trots att en ny titel hade skrivits in visades den gamla titeln på detaljsidan efter sparandet.

Med hjälp av Codex undersökte jag orsaken till problemet. Felsökningen visade att två API-anrop kunde göras när redigeringsformuläret öppnades i utvecklingsmiljön. Ett försenat API-svar kunde då skriva över den nya titeln innan användaren hann spara.

Detta är ett så kallat race condition, där resultatet påverkas av i vilken ordning asynkrona händelser slutförs.

#### Åtgärd

Buggen åtgärdades genom att lägga till en cleanup-funktion i befintlig `useEffect` i `EditShow.tsx`. Funktionen gör att inaktuella API-svar ignoreras och inte längre kan skriva över användarens inmatning.

#### Resultat

Efter åtgärden körde Codex den dåvarande testsviten fem gånger i följd utan några misslyckade tester. Jag verifierade även själv att redigeringstestet fungerade i Cypress.

Cypress-testet behövde inte ändras för att bli godkänt.

**Före buggfix:** Redigeringstestet misslyckades eftersom den gamla titeln visades.

![Misslyckat redigeringstest före buggfix](docs/inl1/bug-before-fix.png)

**Efter buggfix:** Redigeringstestet går igenom och den uppdaterade titeln visas korrekt.

![Godkänt redigeringstest efter buggfix](docs/inl1/bug-after-fix.png)

### Kvalitetssäkring

#### ESLint

Jag valde att använda ESLint för att upptäcka potentiella kodfel och säkerställa att koden följer projektets kodregler.

Vid den första körningen upptäcktes sju fel i Cypress-relaterade filer. Två av felen gällde oanvända parametrar och fem gällde syntaxen i testernas assertioner.

Efter att felen åtgärdats körde jag ESLint igen utan några fel eller varningar. Samtliga sex Cypress-tester fungerade fortfarande efter ändringarna.

Kör ESLint:

```bash
npm run lint
```

#### Prettier

Jag valde Prettier som min andra kvalitetssäkringsteknik för att säkerställa en konsekvent kodformatering. Jag anpassade konfigurationen efter projektets befintliga kodstil och begränsade formateringskontrollen till Cypress-filerna.

Vid den första körningen upptäcktes formateringsavvikelser i `cypress.config.ts`. Prettier åtgärdade dessa genom att ändra citattecken och ta bort semikolon.

Efter formateringen kördes Prettier, ESLint och samtliga sex Cypress-tester utan fel.

Kontrollera kodformateringen:

```bash
npm run format:check
```

**Före formatering:**

![Prettier upptäcker formateringsavvikelser](docs/inl1/prettier-before.png)

**Efter formatering:**

![Godkänd formateringskontroll med Prettier](docs/inl1/prettier-after.png)

### AI-användning och kritisk granskning

Jag har använt ChatGPT och Codex i VS Code som stöd vid planering, implementation, felsökning och kvalitetssäkring.

Mitt arbetssätt har varit att be Codex presentera en plan innan några kodändringar genomfördes. Jag har sedan granskat planen tillsammans med ChatGPT innan jag godkänt implementationen.

Vid planeringen av testmiljön identifierade vi en risk med att använda samma API-samling för testning och vanlig användning. Jag bad därför Codex att undersöka API-dokumentationen och kontrollera stödet för separata samlingar innan implementationen godkändes.

Ett annat exempel var redigeringstestet, som ibland misslyckades. Istället för att ändra testet för att få det att gå igenom undersökte vi orsaken och åtgärdade buggen i applikationskoden.

AI hjälpte mig även att identifiera och åtgärda ESLint-fel i den genererade testkoden.

Det som fungerade bra var att dela upp arbetet i mindre steg och granska varje plan innan implementationen påbörjades. Jag har också själv kört tester och kontroller för att verifiera resultatet.

En viktig lärdom är att AI-genererad kod behöver granskas och testas. Att ett test går igenom vid en enskild körning betyder inte nödvändigtvis att funktionen alltid fungerar korrekt.

## Testing – INL2

### Testverktyg

För enhets- och integrationstester har jag använt Vitest tillsammans med React Testing Library och jsdom. Testerna ligger i en separat mapp, `src/__tests__`, och är konfigurerade så att de inte påverkar de befintliga Cypress-testerna från INL1.

### Testmiljö

Till skillnad från E2E-testerna i INL1 använder testerna i INL2 mockade API-anrop. Testerna är därför inte beroende av nätverket eller det externa API:et.

I `setup.ts` finns en gemensam konfiguration som blockerar riktiga fetch-anrop och återställer testmiljön mellan varje test.

### Köra testerna

Installera projektets beroenden:

```bash
npm install
```

Kör samtliga enhets- och integrationstester:

```bash
npm test
```

För att visa samtliga testnamn i terminalen:

```bash
npm test -- --reporter=verbose
```

För att köra testerna automatiskt vid kodändringar:

```bash
npm run test:watch
```

### Testtabell

| Testfil                   | Typ         | Vad testas                                        | Vad mockas                |
| ------------------------- | ----------- | ------------------------------------------------- | ------------------------- |
| `useLocalStorage.test.ts` | Enhet       | Returnerar standardvärdet när sparat värde saknas | Inget                     |
| `useLocalStorage.test.ts` | Enhet       | Läser ett tidigare sparat värde                   | Inget                     |
| `useLocalStorage.test.ts` | Enhet       | Uppdaterar och sparar ett värde                   | Inget                     |
| `useLocalStorage.test.ts` | Enhet       | Bevarar en tom sträng (gränsfall)                 | Inget                     |
| `useLocalStorage.test.ts` | Enhet       | Hanterar ogiltig JSON (gränsfall och buggtest)    | Inget                     |
| `Home.test.tsx`           | Integration | Hämtar och visar serier                           | `fetch`                   |
| `Home.test.tsx`           | Integration | Visar felmeddelande vid serverfel                 | `fetch`                   |
| `ShowDetails.test.tsx`    | Integration | Avbryter borttagning av en serie                  | `fetch`, `window.confirm` |

Enhetstesterna testar den egna hooken `useLocalStorage` isolerat. Integrationstesterna testar hur flera delar av applikationen fungerar tillsammans.

### Mockning

#### Mockat API-anrop

Jag har mockat `fetch` för att kunna simulera både lyckade API-anrop och serverfel utan att kommunicera med det riktiga API:et.

Exempel på ett mockat serverfel:

```ts
vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 500 }))
```

#### Mockad funktion

I integrationstestet för `ShowDetails` har jag mockat `window.confirm()` för att simulera att användaren väljer att avbryta borttagningen av en serie.

```ts
vi.spyOn(window, 'confirm').mockReturnValue(false)
```

Testet kontrollerar att bekräftelsefunktionen anropas, att inget DELETE-anrop görs och att serien fortfarande visas.

### Identifierad bugg – Ogiltig JSON i localStorage

Under arbetet med enhetstesterna upptäcktes en bugg i `useLocalStorage.ts`. Om ett sparat värde innehöll ogiltig JSON kunde hooken krascha eftersom `JSON.parse()` saknade felhantering.

#### Före buggfix

Testet `returns the initial value when stored JSON is invalid` misslyckades med ett `SyntaxError`. De övriga fyra enhetstesterna passerade.

![Misslyckat enhetstest före buggfix](docs/inl2/bug-before-fix.png)

#### Åtgärd

Jag lade till en `try/catch` runt `JSON.parse()` så att hooken returnerar standardvärdet om det sparade värdet inte går att tolka.

```ts
if (cachedValue === null) return initialValue

try {
  return JSON.parse(cachedValue)
} catch {
  return initialValue
}
```

Det befintliga `useEffect` sparar sedan standardvärdet som giltig JSON.

#### Efter buggfix

Samma test kördes igen utan att testkoden ändrades. Samtliga fem enhetstester passerade, vilket visar att buggen är åtgärdad och att de tidigare testade beteendena fortfarande fungerar.

![Godkända enhetstester efter buggfix](docs/inl2/bug-after-fix.png)

### Testresultat

- Enhetstester: 5 av 5 godkända.
- Integrationstester: 3 av 3 godkända.
- Totalt: 8 av 8 godkända tester i INL2.

![Samtliga godkända enhets- och integrationstester](docs/inl2/all-tests-passed.png)

Jag har även kontrollerat att samtliga sex Cypress-tester från INL1 fortfarande passerar efter ändringarna i INL2.

ESLint, Prettier, TypeScript och produktionsbygget har också kontrollerats utan fel.

### Reflektion och AI-användning

Det jag tycker är bra med mockning är att man kan testa olika situationer utan att behöva använda det riktiga API:et. Jag kunde till exempel testa vad som händer om API:et inte fungerar eller om användaren ångrar sig när en serie ska tas bort. Nackdelen är att man inte vet om kommunikationen med det riktiga API:et faktiskt fungerar. Därför tycker jag att det är bra att även ha E2E-testerna från INL1 kvar.

Jag har använt ChatGPT och Codex som hjälp under uppgiften. Vi har utgått från lärarens kursmaterial och tagit en sak i taget. Jag har själv kört testerna och kontrollerat resultaten innan vi gått vidare. Det var intressant att se hur ett enhetstest kunde visa ett fel som jag inte hade tänkt på när jag byggde applikationen. Det har också blivit lättare för mig att förstå skillnaden mellan enhetstester, integrationstester och E2E-tester.

## Links

- **GitHub:** https://github.com/amanda-andersson/show-tracker
- **Live Demo:** https://show-tracker-wheat.vercel.app/

## Author

Amanda Andersson (@amanda-andersson)
