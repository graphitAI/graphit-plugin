# Embedding: a dashboard in the user's own page

Load when the user wants a dashboard shown in a page or app of their own. For people outside the org, who have no Graphit account, read `partner-share.md` instead.

## The code

Give the user this line with the dashboard's id filled in. There is nothing to turn on and no command to run; the same line is in the app under Share > Embed.

```html
<iframe src="https://graphit-app.com/embed/<dashboard-id>" title="Graphit dashboard" width="100%" height="800" style="border: 0"></iframe>
```

## What people see

Everyone signs in to Graphit inside that page, then sees the published dashboard, view only, with the data their own access allows. It is the same access as in Graphit: share the dashboard with a team or the org so they can open it, and their data access profiles decide the data. Someone without access sees "You can't open this dashboard" and can sign in with another account.

The first time on each site a person clicks **Sign in**, which opens a small Graphit window. The dashboard then opens directly on later visits. Safari asks again after it is closed and reopened. Signing out of Graphit does not sign a person out of dashboards embedded on other sites.

## When it does not show

Three settings of the page that holds the dashboard can stop it. Its owner changes them:

| What happens | Setting |
|---|---|
| The sign-in window says to close it and click **Sign in** again | The page sends `Cross-Origin-Opener-Policy: same-origin`, the default in Django and in Helmet for Express. Change it to `same-origin-allow-popups`. |
| The frame stays empty | The page must use https, and its `Content-Security-Policy` must allow `https://graphit-app.com` in `frame-src`. |
| No sign-in window opens, or signing in there does nothing | An iframe with a `sandbox` attribute needs `allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox`. |
