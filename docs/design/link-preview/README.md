# Link preview

The picture WhatsApp, Slack and the like show for a link to the site; the text beside it is the
page's title and the site's description. This one is for the home page and for game, player and
feud pages. The other main pages draw their own at build time, from `apps/web/src/lib/page-preview.ts`
(each page's line and icon) and `apps/web/src/app/preview/[image]/route.tsx` (the layout). [`link-preview.html`](link-preview.html)
draws it in the site's fonts and colors.

To change it, edit the HTML, then screenshot it at 1200 × 630 into the app, for example with Chrome:

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars \
  --user-data-dir="$(mktemp -d)" --virtual-time-budget=3000 \
  --window-size=1200,630 --screenshot=apps/web/src/app/opengraph-image.png \
  "file://$PWD/docs/design/link-preview/link-preview.html"
```

Its alt text is `apps/web/src/app/opengraph-image.alt.txt`. Chat apps keep a link's preview for a
while, so a new picture shows on links shared from then on.
