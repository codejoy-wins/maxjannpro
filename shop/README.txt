CLOUDLAND SHOP   /   MAX JANN

Installation
Extract the ZIP and place the included shop folder beside the site's homepage.
Replace the previous shop folder. The page should live at /shop/index.html.
Keep the assets and fonts directories beside shop.css and shop.js.
There is no build step or external dependency for the shop interface.

Check the page
Open shop/index.html locally or serve the parent directory in Live Server.
Use /shop/#music to go straight to the album, or /shop/#collector for the CDs.
If an old page still appears after deployment, check the redirect for /shop/
and reload with the cache disabled. The new page has a Cyberalbum strip above
the lookbook. The two older filenames now point to the same page.

Cover artwork
assets/album.jpg is the only Cyberalbum cover. Replace that file for a future
cover change. In index.html, update the version on album.jpg?v= throughout
to a new, consistent value to refresh cached copies. The search and gallery
use the music section's image URL. assets/cover.webp is the magazine cover.

Shop configuration
The SHOP object at the top of shop.js holds the contact and optional product
checkout links. Only enter verified HTTPS product URLs. The default settings
allow inquiries only. Nothing in this shop collects payments or reserves copies.
Collector inquiries open a draft addressed to Max with the song and copy number.
The pre-save link changes its label at midnight Central on January 17, 2027.
Keep the Apple Music and album player links in index.html up to date.
When editing shop.js or shop.css, update that file's version in index.html.

Music and apparel
The 27-second Add Vice for a Friend samples use the original bundled audio.
The two physical discs are a concept featuring the Afterglows. The booklet
links to the web player with the original recordings. Track pairs add to 42.
The shop keeps saved apparel choices in the visitor's browser. Apparel and
chess images include concept renders. The magazine art is from Issue 00.
