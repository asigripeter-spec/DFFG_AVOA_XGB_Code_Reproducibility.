# Name, age and email sign-up form

A static form hosted on **GitHub Pages**. Submissions go to a **private Google Sheet** that only you can open, so nothing is stored in the GitHub repository and visitors never see other people's entries.

- `index.html`: the form people fill in (name, age, email)
- `apps-script.gs`: the small Google script that saves each entry to your sheet

## 1. Create your private sheet and script (about 5 minutes)

1. Go to <https://sheets.new> and create a new Google Sheet, for example "Sign-up responses".
2. In the sheet, open **Extensions → Apps Script**.
3. Delete the starter code, paste in the contents of `apps-script.gs`, and click **Save**.
4. Click **Deploy → New deployment**. Click the gear icon and choose **Web app**.
   - **Execute as:** Me
   - **Who has access:** Anyone
5. Click **Deploy**, authorise the script with your Google account, and copy the **Web app URL**. It ends in `/exec`.

"Who has access: Anyone" only lets people *send* an entry. It doesn't let them read the sheet. The sheet stays private to your Google account.

## 2. Connect the form

Open `index.html` and paste the URL into this line:

```js
const SCRIPT_URL = 'https://script.google.com/macros/s/XXXX/exec';
```

## 3. Publish on GitHub Pages

1. Put `index.html` at the root of a GitHub repository (or in a `docs/` folder) and push it.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)` (or `/docs`), and click **Save**.
4. After a minute your link appears at the top of that page, for example
   `https://<your-username>.github.io/<repo-name>/`. Share that link.

On a free GitHub account, Pages only works for **public** repositories. That's fine here: the form's code is public, but the responses live only in your Google Sheet.

## Seeing the entries

Open your Google Sheet. Each submission is a new row in the **Responses** tab with the time, name, age and email. To get an email for each new response, use **Tools → Notification settings** in the sheet.

## If you change the script later

Use **Deploy → Manage deployments → Edit → Version: New version**. This keeps the same URL, so you don't need to update `index.html`.
