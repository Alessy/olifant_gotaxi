# Objava na gotaxi.si

1. **Varnostna kopija.** Shranite kopijo stare strani WordPress (datoteke in bazo), preden jo zamenjate.
2. **Podatki podjetja.** OLIFANT d.o.o., Srednje Bitnje 5g, 4209 Žabnica, enako kot na olifant.si. Ob spremembi jih popravite v `index.html`, `en/index.html` (v obeh tudi v vrstici `application/ld+json`) in `zasebnost.html`.
3. **Nalaganje.** V spletni mapi (običajno `public_html`) odstranite staro stran in tja razširite `gotaxi-objava.zip`. Paket je v mapi poleg `gotaxi` in vsebuje tudi skrito datoteko `.htaccess`. Če je v spletni mapi še kaj drugega, na primer mapa druge strani, tega ne brišite.
4. **Preizkus.** S telefona pokličite in pošljite poskusni SMS, z računalnika poskusno e-pošto.
5. **Google.** V Google Search Console prijavite `https://gotaxi.si/sitemap.xml`.
6. **Facebook.** Povezavo do strani delite v zasebnem sporočilu in preverite, ali se pokaže slika z zemljevidom.

Angleška stran je na naslovu `/en/`. Stari naslov `/taxi-bled-lake/` nanjo trajno preusmeri `.htaccess`, zato to datoteko obvezno naložite.

Ceste na zemljevidu so izračunane iz podatkov OpenStreetMap in vrisane v obe strani. Relief (`slike/relief.svg`) je izračunan iz javnih podatkov o višinah Mapzen Terrain Tiles. Navedba virov (© OpenStreetMap v nogi in razdelek »Viri zemljevida« v `zasebnost.html`) je pogoj za uporabo teh podatkov, zato je ne odstranjujte.
