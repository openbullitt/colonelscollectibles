# Colonel's Collectibles website

## 1. Put it on GitHub
1. Create a repository and upload everything in this folder to the `main` branch.
   The `.github` folder is hidden on some computers. Check that `.github/workflows/deploy.yml` made it up;
   if not, use **Add file > Create new file**, type that path, and paste in the contents.
2. **Settings > Pages > Source:** choose **GitHub Actions**.
3. **Actions** tab > **Publish site** > **Run workflow**.

## 2. Connect colonelscollectibles.com
1. **Settings > Pages > Custom domain:** enter `colonelscollectibles.com` and save.
2. At your domain registrar, add four `A` records for `@`:
   185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
3. Add a `CNAME` record: `www` -> `YOUR-GITHUB-USERNAME.github.io`
4. Once DNS updates (can take up to a day), tick **Enforce HTTPS**.

## 3. Links and card photos
Your logo is already in place. In `js/config.js` add your Facebook, Instagram and eBay links.
Put photos of your own cards in `assets/cards/` and list them in `myCards` to mix them into the background.

## 4. Turn on the contact form
Send one test message from the live site. FormSubmit emails an activation link to the contact inbox.
Click it (check spam). That email also gives a random code: put `btoa("thecode")`'s result in `formKey`
so your address is no longer in the site files.

## 5. Show eBay listings
1. Join https://developer.ebay.com and create a **Production** keyset.
2. eBay disables new production keys until you handle "Marketplace account deletion" notifications.
   This site stores no eBay user data, so apply for the exemption.
3. Under **User Tokens**, choose Production and **Auth'n'Auth**, sign in as the selling account, and copy the token.
4. In GitHub: **Settings > Secrets and variables > Actions > New repository secret**,
   name `EBAY_AUTH_TOKEN`, paste the token. **Never put the token in any file.**
5. Run the **Publish site** workflow.

Listings refresh about hourly. Renew the token when it expires.
GitHub pauses scheduled runs in public repositories after 60 days without activity; re-enable from the Actions tab.

### How listings are sorted (by title)
- Include **Pokemon** or **MTG** in titles so they land in the right tab. Others go under "More".
- Sports cards show under Kentucky Sports only if the title names a Kentucky school or team.
- Titles that look like non-Kentucky sports cards are hidden. This is a keyword guess, so spot-check.

## 6. Add shows
Edit `data/events.json`, using `data/events.example.json` as the pattern. Past shows hide themselves.

## 7. The future online store
GitHub Pages does not allow running an online store. Use a store platform such as Shopify
and point `shop.colonelscollectibles.com` at it, then link the "Online store" section there.
