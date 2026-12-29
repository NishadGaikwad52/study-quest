# Study Quest

A single-page active recall study app for CBSE Class 9. Studying and Gemini requests run in the browser. Optional Cloud Sync uses a Vercel Function and a private Blob store.

## Features

- Practice, Test and Exam modes for active recall
- Built-in CBSE Class 9 question bank (Physics, Chemistry, Biology, Math, History, Civics, Geography, Marathi)
- Upload your own notes or PDFs to the library
- Optional Gemini API key for generating fresh questions
- Passphrase-protected Cloud Sync for chapters, document text, saved questions, and the Gemini key
- XP, levels, streaks and progress tracking saved in localStorage

## Run locally

Open `index.html` in a modern browser to study locally. Cloud Sync requires the deployed app or a Vercel development server connected to a private Blob store.

## Deploy on Vercel

1. Go to https://vercel.com/new and import this GitHub repository.
2. Leave the framework preset as Other. No build command or output directory is needed.
3. Click Deploy. Vercel serves `index.html` at the root URL.
4. To enable Cloud Sync, connect a **private Vercel Blob** store to the project and redeploy. The function reads the project’s Blob credentials (`BLOB_STORE_ID` with Vercel OIDC, or `BLOB_READ_WRITE_TOKEN`).

## Sync between devices

1. On the device with your library, open **Settings → Cloud Sync**. Generate a passphrase or enter a unique one of at least 20 characters and keep a private copy.
2. Select **Upload this device**. On your other device, open the same site, enter the same passphrase, and select **Download cloud copy**.
3. After making changes, upload again and download on the other device. If someone has uploaded a newer copy, download it before uploading again. Downloading can replace the device’s existing library with your confirmation.

The browser encrypts the library and Gemini key before uploading. The passphrase grants read and write access to the cloud copy, and there is no password recovery. The cloud copy is limited to 4 MB. XP, streaks, and progress stay on each device.

## Files

- `index.html`: the complete application (HTML, CSS and JavaScript in one file)
- `api/sync.js`: stores and retrieves encrypted cloud copies
- `README.md`: this file
