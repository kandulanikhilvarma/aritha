# Aritha

Free tools that join Indian farms and homes. Compare crop buyers, find a safe hour to spray, make cleaners from farm produce, and put a grower's name on a batch.

**[Open aritha.vercel.app](https://aritha.vercel.app)**, in English, [Hindi](https://aritha.vercel.app/hi) or [Telugu](https://aritha.vercel.app/te). No account, no app store.

![Aritha home page: cloth drying on a line over a paddy field at dawn](docs/home.jpg)

_Aritha_ (uh-REE-tha) is an everyday Indian name for soapnut, a fruit that grows on a farm and washes a home.

## What you can do

| Tool | What it answers |
|---|---|
| [Compare buyers](https://aritha.vercel.app/farm#price) | Who leaves you with the most money after fees, spoilage and transport? Is anyone below the support price? |
| [Find a time to spray](https://aritha.vercel.app/farm#spray) | Which hours have light wind, no rain and the right air? |
| [Value your crop residue](https://aritha.vercel.app/farm#residue) | What would the straw earn, or give back to the soil, if it were not burnt? |
| [Mix jeevamrit](https://aritha.vercel.app/farm#soil) | How much of each thing for my acres? |
| [Clean at home](https://aritha.vercel.app/clean) | How do I make soapnut liquid and peel cleaner, where do they work, and what must never be mixed? |
| [Batch passport](https://aritha.vercel.app/passport) | Who grew this, how, and which claims has a certifier checked? |
| [Schemes](https://aritha.vercel.app/schemes) | Which central schemes fit, and where is the official site? |

Pages you have opened keep working without signal. Answers can be read aloud when the phone has a voice for that language.

![Three phone screens: Telugu home page, price tool, and a scanned batch passport](docs/phones.jpg)

## Architecture

There is no framework, no database and no package to install. A small script turns text and data into plain pages.

```mermaid
flowchart LR
  text["src/en, hi, te<br/>words"] --> build["scripts/build.mjs"]
  data["src/data.mjs<br/>prices, schemes, sources"] --> build
  pages["src/pages.mjs<br/>templates"] --> build
  build --> dist["17 plain pages"]
  dist --> phone["Phone browser"]
  calc["site/js/calc.mjs<br/>tested sums"] --> phone
  phone -- "place name only" --> weather["Open-Meteo weather"]
  phone -- "batch facts" --> qr["QR code link"]
```

A batch passport is stored inside its own link. Nothing is saved on a server, so nobody can look up a grower.

## Run it yourself

You need Node 22 or newer.

```sh
git clone https://github.com/kandulanikhilvarma/aritha.git
cd aritha
npm run dev
```

Open http://localhost:4173. Run the checks with `npm test`.

The pictures are 3D scenes written in Python for Blender. See [docs/DESIGN.md](docs/DESIGN.md) for how they are made, and [docs/PLAN.md](docs/PLAN.md) for the research and what comes next.

## Sources and limits

Every number on the site links to where it was read. The [full list](https://aritha.vercel.app/why) also says what we could not find. Please know that:

- Hindi and Telugu were written with AI help and need a check by native speakers.
- There are no live mandi prices. You type in the offers you received.
- The spray guide uses Australian limits, because we found no Indian standard with exact numbers. The product label comes first.
- Passport links are not signed. A passport is as honest as the person who fills it in.
- The tools have not been tested with farmers yet.

Weather data by [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0). Type is [Anek](https://github.com/EkType/Anek) (SIL Open Font License). QR codes use [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT).

## License

Code and pictures are under the [MIT License](LICENSE).

[LinkedIn](https://www.linkedin.com/in/nikhilvarmakandula) · [Email](mailto:kandulanikhilvarma@gmail.com) · [Portfolio](https://kandula.studio)
