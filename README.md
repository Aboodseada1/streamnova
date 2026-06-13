# StreamNova

![StreamNova Banner](./banner-final.png)

Your personal, ultra-fast, and secure media streaming platform. Built with a sleek React (Vite) frontend and a lightweight PHP backend for instant media access and streaming.

## Features
- **Lightning Fast UI:** Built with Vite and React for instant load times and seamless navigation.
- **Cinematic Viewer:** Integrated video and image viewer for high-quality playback.
- **File Management:** Drag-and-drop uploads, folder creation, and direct media manipulation.
- **Secure Sharing:** Generate unique, expiring share links to securely share media with others without exposing your entire library.
- **Dark Mode First:** A stunning, deep-space aesthetic designed to reduce eye strain and look incredibly professional.

## Setup
1. Clone the repository to your PHP server (Nginx/Apache).
2. Run `npm install` and `npm run build` to compile the frontend.
3. Ensure the `files/` and `shares.json` have write permissions (`chmod -R 777 files shares.json`).
4. Serve the directory.
