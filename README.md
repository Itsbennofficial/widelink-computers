# Widelink Computers

Storefront for a Nairobi laptop and CCTV shop, live at **[widelink.crashlift.com](https://widelink.crashlift.com)**.

![Widelink home page](.github/screenshot.jpg)

## What it does

- **Catalogue:** new and refurbished laptops, accessories and CCTV kits with search and full spec sheets
- **3D showroom:** browse products in a three.js scene at `/3d.html`
- **WhatsApp ordering:** the cart becomes a ready-to-send WhatsApp message
- **Poster maker:** the shop can produce its own product posters in the browser

## How it is built

Plain HTML, CSS and JavaScript with no build step. The only library is three.js, kept in `js/vendor/`.

| Path | Contents |
|---|---|
| `js/data.js` | Product catalogue |
| `js/app.js` | Search, cart and product pages |
| `js/showroom.js` | 3D showroom |
| `admin/` | Poster maker |

## Running it

```bash
python3 -m http.server 8195   # http://localhost:8195
```

Product photographs are not in the public repository, so product images will be empty on a fresh clone.

## Rights

Shared as a portfolio piece. The code and brand are not licensed for reuse.
