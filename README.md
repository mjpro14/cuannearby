# CuanNearby License Admin (Vercel)

A small admin portal that stores device licenses in a **private GitHub repository** using a plain-text `licenses.txt` file.

## 1. GitHub setup

1. Create a private GitHub repository.
2. Add a file named `licenses.txt` at the repository root. It can initially be empty.
3. Create a GitHub fine-grained Personal Access Token restricted to this repository, with **Contents: Read and write** permission.
4. Keep the token secret. Never put it in `index.html`.

Each line uses this format:

```text
CuanNearby|ANDROID_ID_HERE
GBPASSCODE|ANOTHER_DEVICE_SERIAL
```

## 2. Deploy to Vercel

Upload this project to GitHub, then import that repository in Vercel.

In **Vercel → Project → Settings → Environment Variables**, add:

| Variable | Value |
|---|---|
| `ADMIN_PASSWORD` | Your strong admin login password |
| `SESSION_SECRET` | A long random secret (at least 32 characters) |
| `GITHUB_TOKEN` | The fine-grained GitHub token |
| `GITHUB_OWNER` | GitHub username or organization |
| `GITHUB_REPO` | Private repository name |
| `GITHUB_BRANCH` | Branch name, usually `main` |
| `GITHUB_FILE_PATH` | `licenses.txt` |

Redeploy after adding or changing environment variables.

## 3. Use

Open the deployed Vercel URL and sign in using `ADMIN_PASSWORD`. Add a service and device serial. The server updates the private GitHub file automatically.

## 4. Android app integration note

This project only provides the admin panel and its GitHub-backed storage API. It does **not** yet provide the public license-check endpoint used by the Android app. The app's current checker expects a GET request like:

`/check.php?Service=...&serial=...`

A separate read-only verification endpoint should be added and then the Android `CHECK_URL` changed to that endpoint. Do not expose the GitHub token or admin credentials in the Android APK.

## Security notes

- Use a private GitHub repository.
- Use a fine-grained token with access only to this repository and Contents read/write.
- Use a strong unique admin password and a random `SESSION_SECRET`.
- If the token is exposed, revoke it in GitHub and create a replacement.
- The app uses an HttpOnly, SameSite=Strict session cookie with an 8-hour expiry.
