# Playground

Interaktivní p5.js projekty pro `/playground` na webu.

## Vývoj

```bash
yarn playground
```

Spustí samostatný Vite server na http://localhost:5173 (bez Next.js a Sanity, startuje za zlomek sekundy).
Vlevo je seznam sketchů, vpravo běží vybraný. Uložení souboru sketch znovu spustí bez reloadu stránky.
Klávesa `\` skryje boční panel, sketch se pak roztáhne na celé okno.

## Nový projekt

1. Vytvoř `playground/sketches/<slug>/sketch.ts`:

   ```ts
   import type {Sketch} from '../../types';

   const sketch: Sketch = (p, {container}) => {
       p.setup = () => {
           p.createCanvas(container.clientWidth, container.clientHeight);
       };
       p.draw = () => {
           p.background(0);
           p.circle(p.mouseX, p.mouseY, 40);
       };
       p.windowResized = () => {
           p.resizeCanvas(container.clientWidth, container.clientHeight);
       };
   };

   export default sketch;
   ```

2. Přidej záznam do `playground/registry.ts` (slug, název, popis cs/en, rok, `load`).
   Volitelně `cover: '/playground/<slug>/cover.jpg'` — náhled v mřížce na `/playground`.
   Bez coveru se v mřížce místo obrázku ukáže ikona `code.svg` (velká jako kurzor, řídí ji tlačítko GET BIG!).

Hotovo — sketch se objeví v dev serveru i na webu (`/playground` a `/playground/<slug>`, včetně sitemapy).

## Pravidla

- **Instance mode.** Žádné globální `setup()`/`draw()` — vše přes `p.` (`p.createCanvas`, `p.random`, …).
  Na webu se sketch při odchodu ze stránky ničí přes `p.remove()`, globální stav by v prohlížeči zůstal viset.
- **Velikost z kontejneru, ne z okna.** Na webu má canvas celou šířku kromě 300px levého sloupce (na telefonu 80 % výšky).
- **Události myši chodí z celého okna.** `p.mousePressed` se zavolá i při kliku do textu vedle canvasu —
  když na tom záleží, zkontroluj, že je `p.mouseX/mouseY` uvnitř `0..p.width / 0..p.height`.
- **Assety** dej do `/public` a načítej absolutní cestou (`/playground/<slug>/foo.png`) — funguje v obou prostředích.
  V p5 2.x je `preload()` pryč; načítání dělej v `p.setup = async () => { img = await p.loadImage(…) }`.
- **Senzory** (gyroskop, natočení zařízení) ber přes `playground/lib/sensors.ts` — řeší povolení na iOS
  (ikona play, klepnutí do canvasu), hlášky bez dat a úklid listenerů. Na telefonu fungují jen přes HTTPS.

  ```ts
  const motion = createDeviceMotion(p);            // nebo createDeviceOrientation(p)
  p.setup = async () => {
      const canvas = p.createCanvas(container.clientWidth, container.clientHeight);
      await motion.setup(canvas);
  };
  p.draw = () => {
      p.background(0);
      if (motion.drawState()) return;              // play / zamítnuto / žádná data
      const {x, y, z} = motion.value!;
  };
  ```
