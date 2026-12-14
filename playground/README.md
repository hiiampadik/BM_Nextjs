# Playground

Interaktivní p5.js (a three.js) projekty pro `/playground` na webu.

## Vývoj

```bash
yarn dev
```

Sketche běží na Next.js dev serveru: http://localhost:3000/playground (mřížka) a http://localhost:3000/playground/<slug>.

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

2. Přidej záznam do `playground/registry.ts` (slug, název cs/en, `load`).
   Volitelně `cover: '/playground/<slug>/cover.jpg'` — náhled v mřížce na `/playground`.
   Bez coveru se v mřížce místo obrázku ukáže ikona `code.svg` (velká jako kurzor, řídí ji tlačítko GET BIG!).

### Sketch bez p5

Když se hodí jiný nástroj (three.js, čisté WebGL), dej záznamu `runtime: 'dom'` a ze `sketch.ts`
exportuj `DomSketch`: dostane `ctx`, sám si vytvoří canvas v `ctx.container` a vrátí funkci, která ho zastaví
a uklidí po sobě (listenery, WebGL zdroje, canvas). Příklad: `sketches/sketch_03` (three.js).

### Nahrávání obrázků

Ovládací prvek `{type: 'upload', …}` přidá do panelu box na výběr souborů. Soubory přetažené kamkoliv
na stránku jdou do stejného handleru — sketch ho přiřadí do `ctx.uploads[<klíč prvku>] = (files) => …`.
`target` (klíč selectu) pojmenuje při přetahování, kam obrázky půjdou.

Upload může mít `gallery: [{label, images}]` — pod boxem pak je tlačítko, které otevře plovoucí okno se záložkou pro každý seznam
obrázků (cesty do `/public`). Obrázky z něj jdou tahat na stránku stejně jako soubory. Výběr vrstvy (`type: 'choice'`) je řada
segmentů s ikonami a posuvníky se stejným `group` se skládají do sekce, která je zpočátku sbalená.

Hotovo — sketch se objeví na `/playground` a `/playground/<slug>` (včetně sitemapy).

## Pravidla

- **Instance mode.** Žádné globální `setup()`/`draw()` — vše přes `p.` (`p.createCanvas`, `p.random`, …).
  Na webu se sketch při odchodu ze stránky ničí přes `p.remove()`, globální stav by v prohlížeči zůstal viset.
- **Velikost z kontejneru, ne z okna.** Na webu má canvas celou šířku kromě 300px levého sloupce (na telefonu 80 % výšky).
- **Události myši chodí z celého okna.** `p.mousePressed` se zavolá i při kliku do textu vedle canvasu —
  když na tom záleží, zkontroluj, že je `p.mouseX/mouseY` uvnitř `0..p.width / 0..p.height`.
  Nad canvasem ale leží i tlačítko na zobrazení panelu, takže spolehlivější je `event.target === canvas.elt`
  (`p.mousePressed` dostává událost jako parametr).
- **Assety** dej do `/public` a načítej absolutní cestou (`/playground/<slug>/foo.png`).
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
