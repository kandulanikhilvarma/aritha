# Design

## Where the look comes from

Indian laundry has its own colour: *neel*, the indigo powder that whitens cotton. It is the main colour here. The orange is soapnut held to the light. Green belongs to the paddy in the picture and to "good" results, nowhere else.

| Name | Value | Used for |
|---|---|---|
| Neel | `#1b3fa0` | Links, the price section, the border |
| Ink | `#0d1c4d` | Text |
| Wash | `#f3f6fc` | Quiet sections |
| Haldi | `#f6a81c` | Main buttons, warnings, soapnuts |
| Leaf | `#3d7a1f` | Best or safe results |

## Type

One family, [Anek](https://github.com/EkType/Anek), made in India for Indian scripts. English, Hindi and Telugu look related because they are. Headings are heavy and slightly narrow. Body text starts at 18px. Hindi and Telugu get more line height, since their marks sit above and below the letters.

## One repeated detail

The blue border with white dots is printed on the sheet in the hero picture. The same border closes the hero, each page header, the passport label and the footer.

## Pictures

All pictures are 3D scenes built with Python in Blender. No stock photos, no image generator.

- `art/field.py`: paddy at dawn with a washing line. The cloth moves in a 60-frame loop.
- `art/shelf.py`: paddy, soapnuts, a peel jar and a clay pot on one shelf. The home page shows it as four pictures side by side.
- `art/render.sh`: renders everything. It takes hours on a small laptop.

## Rules

- White background, dark text, readable in sun.
- Colour never carries meaning alone. Every hour in the spray guide also says why.
- The video waits until the page has loaded. Phones, data-saver users and people who ask for less motion get the still picture.
- Touch targets are at least 44px high.
- Plain words. If a sentence needs reading twice, rewrite it.
